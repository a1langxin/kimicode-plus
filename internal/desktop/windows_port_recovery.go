package desktop

import (
	"context"
	"errors"
	"fmt"
	"log"
	"os"
	"time"
)

var errRecoveryInspector = errors.New(inspectorCloseGuidance)

const windowsIdleSnapshotLimit = time.Second

type windowsPortRecovery struct {
	State   string `json:"state"`
	Port    int    `json:"port"`
	Process string `json:"process,omitempty"`
	Reason  string `json:"reason,omitempty"`
	host    windowsAttachTarget
	owner   windowsAttachTarget
}

func (s *NativeService) portRecoveryReport(host, state map[string]any, enabled bool) *windowsPortRecovery {
	s.mu.Lock()
	report := s.portRecovery
	s.mu.Unlock()
	if report.State == "" {
		return nil
	}
	pid, _ := attachStatePID(host["pid"])
	attached := host["attachState"] == "attached" || host["attachState"] == "compatibility"
	if report.State == "reopening" || report.State == "failed" && pid == 0 {
		return &report
	}
	switch {
	case !report.host.matches(pid, hostStateStarted(state)) || host["attachState"] == "unattached":
		report.State = "previous"
	case attached && report.State != "avoided":
		report.State = "released"
	case !enabled && !attached:
		report.State = "previous"
	}
	if report.State != "failed" {
		report.Reason = ""
	}
	return &report
}

func (t windowsAttachTarget) matches(pid int, started string) bool {
	return t.PID == pid && t.Started != "" && hostStartedEqual(t.Started, started)
}

type windowsInputGuard struct {
	read func() (uint32, error)
	tick uint32
}

func (g *windowsInputGuard) capture() error {
	tick, err := g.read()
	g.tick = tick
	return err
}

func (g *windowsInputGuard) verify() error {
	tick, err := g.read()
	if err != nil {
		return err
	}
	if tick != g.tick {
		return errReopenSessionsUnknown
	}
	return nil
}

type windowsPortRecoveryOps struct {
	owner     func(context.Context, int) (windowsAttachTarget, string, error)
	lastInput func() (uint32, error)
	idle      func(context.Context, string, int, *windowsInputGuard) (time.Time, error)
	validate  func(context.Context, WindowsProcessInfo) error
	quit      func(WindowsProcessInfo) error
	launch    func(context.Context, AttachConfig, WindowsProcessInfo) (*WindowsLaunchResult, error)
}

// The watcher owns attachOpMu throughout. Release the interprocess gate before
// calling the launcher, which acquires that gate for its own attach transaction.
func (s *NativeService) resolvePortConflict(ctx context.Context, cfg AttachConfig, proc WindowsProcessInfo, ops windowsPortRecoveryOps) time.Duration {
	target := windowsAttachTarget{PID: proc.PID, Started: proc.Started}
	s.mu.Lock()
	last := s.portRecovery
	s.mu.Unlock()
	sameHost := last.host.matches(proc.PID, proc.Started)
	if sameHost && last.State == "failed" {
		return windowsPortRecheck
	}
	owner, name, err := ops.owner(ctx, InspectorPort)
	report := windowsPortRecovery{Port: InspectorPort, Process: name, host: target, owner: owner}
	publish := func(state string) {
		report.State = state
		s.mu.Lock()
		s.portRecovery = report
		s.mu.Unlock()
	}
	if err != nil || owner.PID <= 0 || owner.PID == proc.PID || owner.PID == os.Getpid() || owner.Started == "" ||
		proc.PID <= 0 || proc.Started == "" || s.kap == nil || cfg.Profile != "" || cfg.DataDir == "" || cfg.KimiHome == "" || cfg.Executable == "" {
		report.owner = windowsAttachTarget{}
		publish("unknown")
		return windowsPortRecheck
	}
	if !sameHost || !last.owner.matches(owner.PID, owner.Started) {
		publish("waiting")
		return windowsAttachRetryDelays[0]
	}
	err = func() error {
		gate, err := acquireHostAttachLock(ctx, cfg.DataDir)
		if err != nil {
			return err
		}
		defer gate.Close()
		writes := &s.kap.sessionWrites
		epoch := writes.epoch.Load()
		var checked time.Time
		var input *windowsInputGuard
		for round := range 2 {
			if round == 1 {
				input = &windowsInputGuard{read: ops.lastInput}
			}
			checked, err = ops.idle(ctx, cfg.KimiHome, proc.PID, input)
			if err != nil {
				return err
			}
			if err := ops.validate(ctx, proc); err != nil {
				return err
			}
			if err := ctx.Err(); err != nil {
				return err
			}
			if writes.epoch.Load() != epoch {
				return errReopenSessionsBusy
			}
		}
		if time.Since(checked) > windowsIdleSnapshotLimit {
			return errReopenSessionsUnknown
		}
		if err := recordWindowsAttachState(cfg.DataDir, proc, "reopening", nil); err != nil {
			log.Printf("port recovery: cannot record reopening: %v", err)
			return err
		}
		current, _, err := ops.owner(ctx, InspectorPort)
		if err != nil || !owner.matches(current.PID, current.Started) || ctx.Err() != nil || s.isSafe() || time.Since(checked) > windowsIdleSnapshotLimit {
			report.owner = windowsAttachTarget{}
			err = errors.New("端口占用情况已变化或检查已取消")
		} else if err = input.verify(); err == nil && !writes.tryPause(epoch) {
			err = errReopenSessionsBusy
		}
		if err != nil {
			if restoreErr := recordWindowsAttachFailureUnlocked(cfg.DataDir, proc, errWindowsInspectorBusy); restoreErr != nil {
				log.Printf("port recovery: cannot cancel reopening: %v", restoreErr)
			}
			return err
		}
		defer writes.mu.Unlock()
		publish("reopening")
		return ops.quit(proc)
	}()
	if report.State != "reopening" {
		if errors.Is(err, errReopenSessionsBusy) {
			publish("busy")
		} else {
			publish("unknown")
		}
		return windowsPortRecheck
	}
	var result *WindowsLaunchResult
	if err != nil {
		report.Reason = "Windows 未能让 Kimi Code 正常退出。当前窗口将只尝试原位接入。"
	} else {
		result, err = ops.launch(s.ctx, cfg, proc)
		if errors.Is(err, errRecoveryInspector) {
			report.Reason = inspectorCloseGuidance
		} else if err != nil {
			report.Reason = "无法完成 Kimi Code 的重新启动或接入，请从修改版入口重试。"
		}
		if err == nil && (result == nil || result.Attach == nil || result.Attach.Status != "installed" ||
			result.KimiPID <= 0 || result.Attach.HostPID != result.KimiPID || result.Attach.hostStarted == "") {
			report.Reason = "未收到新客户端的接入确认。"
			err = errors.New(report.Reason)
		}
	}
	if err != nil {
		publish("failed")
		failure := fmt.Errorf("端口避让未完成：%w", err)
		if recordErr := finishWindowsPortFailure(cfg.DataDir, proc, failure); recordErr != nil {
			log.Printf("port recovery: %v", errors.Join(failure, recordErr))
		}
		return windowsPortRecheck
	}
	report.host = windowsAttachTarget{PID: result.KimiPID, Started: result.Attach.hostStarted}
	if result.KimiReused && result.DebugPort == 0 {
		publish("released")
	} else {
		publish("avoided")
	}
	return windowsPortRecheck
}

func finishWindowsPortFailure(dir string, proc WindowsProcessInfo, failure error) error {
	release, acquired, err := tryAcquireHostAttachLockForFallback(dir)
	if err != nil || !acquired {
		return err
	}
	defer release()
	state := ReadAttachState(dir)
	pid, _ := attachStatePID(state["hostPid"])
	if state["status"] != "reopening" || pid != proc.PID || !hostStartedEqual(hostStateStarted(state), proc.Started) {
		return nil
	}
	return recordWindowsAttachFailureUnlocked(dir, proc, failure)
}
