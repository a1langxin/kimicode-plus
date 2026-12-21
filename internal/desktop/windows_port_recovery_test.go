package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

func TestWindowsPortConflictSurvivesRetryBudget(t *testing.T) {
	now := time.Now()
	target := windowsAttachTarget{PID: 456, Started: "ft1"}
	proc := WindowsProcessInfo{PID: target.PID, Started: now.UTC().Format(time.RFC3339Nano), Executable: `C:\Kimi\Kimi Code.exe`, CommandLine: `"C:\Kimi\Kimi Code.exe"`}
	retries := newWindowsAttachRetries(123)
	cfg := AttachConfig{DataDir: t.TempDir()}
	occupied := true
	attempts := 0
	deps := windowsBackgroundAttachDeps{
		now:             func() time.Time { return now },
		discoverHost:    func(context.Context) (WindowsProcessInfo, error) { return proc, nil },
		targetForPID:    func(int) (windowsAttachTarget, bool) { return target, true },
		readLease:       func() *WindowsLauncherState { return nil },
		readAttachState: func() map[string]any { return nil },
		attach: func(context.Context, AttachOptions) (*AttachResult, error) {
			attempts++
			if occupied {
				return nil, markAttachStateRecorded(&NativeError{Code: "WINDOWS_INSPECTOR_BUSY", Message: "端口占用"})
			}
			return &AttachResult{HostPID: target.PID, Status: "installed", Transport: "main-loopback-rpc"}, nil
		},
	}
	step := func() { runWindowsBackgroundAttachStep(t.Context(), cfg, retries, 123, deps) }
	for i := 0; i < windowsAttachMaxAttempts+3; i++ {
		step()
		if retries.due(target, now.Add(time.Second)) {
			t.Fatal("conflict caused a tight retry loop")
		}
		now = now.Add(time.Minute)
		if !retries.due(target, now) {
			t.Fatalf("still occupied after %d attempts: watcher stopped before port release", i+1)
		}
	}
	occupied = false
	step()
	if attempts != windowsAttachMaxAttempts+4 || retries.due(target, now.Add(time.Hour)) {
		t.Fatalf("not recovered in place after release: attempts=%d entries=%+v", attempts, retries.entries)
	}
	retries = newWindowsAttachRetries(123)
	deps.attach = func(context.Context, AttachOptions) (*AttachResult, error) {
		return nil, errors.New("端口占用")
	}
	for i := 0; i <= windowsAttachMaxAttempts; i++ {
		step()
		now = now.Add(time.Minute)
	}
	if retries.due(target, now) {
		t.Fatal("ordinary failures must remain bounded, even with identical error text")
	}
}

func TestWindowsPortConflictIdleRecovery(t *testing.T) {
	s := &NativeService{ctx: t.Context(), kap: NewKAPClient(t.TempDir())}
	cfg := AttachConfig{DataDir: t.TempDir(), KimiHome: t.TempDir(), Executable: "test-core.exe"}
	now := time.Now().UTC()
	proc := WindowsProcessInfo{PID: 456, Started: now.Format(time.RFC3339Nano), Executable: `C:\Kimi\Kimi Code.exe`, CommandLine: `"C:\Kimi\Kimi Code.exe"`}
	target := windowsAttachTarget{PID: proc.PID, Started: proc.Started}
	owner := windowsAttachTarget{PID: 923, Started: "first"}
	idle := error(errReopenSessionsBusy)
	checks, quits, launches := 0, 0, 0
	ops := windowsPortRecoveryOps{
		owner: func(_ context.Context, port int) (windowsAttachTarget, string, error) {
			if port != InspectorPort {
				t.Fatal(port)
			}
			return owner, "DevTool.exe", nil
		},
		lastInput: func() (uint32, error) { return 0, nil },
		idle: func(_ context.Context, home string, pid int, _ *windowsInputGuard) (time.Time, error) {
			checks++
			if home != cfg.KimiHome || pid != proc.PID {
				t.Fatal("checked the wrong client")
			}
			return time.Now(), idle
		},
		validate: func(_ context.Context, current WindowsProcessInfo) error {
			if current.PID != proc.PID || ReadAttachState(cfg.DataDir)["status"] != "error" {
				t.Fatal("missing current failure")
			}
			return nil
		},
		quit: func(current WindowsProcessInfo) error {
			quits++
			if current.PID != proc.PID || ReadAttachState(cfg.DataDir)["status"] != "reopening" || s.portRecoveryReport(nil, nil, true).State != "reopening" {
				t.Fatal("quit without recording the correct target")
			}
			return nil
		},
		launch: func(ctx context.Context, got AttachConfig, old WindowsProcessInfo) (*WindowsLaunchResult, error) {
			launches++
			if quits != 1 || got != cfg || old.PID != proc.PID {
				t.Fatal("wrong launcher settings or order")
			}
			ctx, cancel := context.WithTimeout(ctx, time.Second)
			defer cancel()
			gate, err := acquireHostAttachLock(ctx, cfg.DataDir)
			if err != nil {
				t.Fatalf("launcher deadlocked: %v", err)
			}
			defer gate.Close()
			next := WindowsProcessInfo{PID: 987, Started: now.Format(time.RFC3339Nano)}
			result := &AttachResult{HostPID: next.PID, hostStarted: next.Started, Status: "installed", Transport: "main-loopback-rpc"}
			return &WindowsLaunchResult{KimiPID: next.PID, DebugPort: 49152, Attach: result}, recordWindowsAttachInstalledUnlocked(cfg.DataDir, next, result)
		},
	}
	core := os.Getpid()
	retries := newWindowsAttachRetries(core)
	deps := windowsBackgroundAttachDeps{
		now:             func() time.Time { return now },
		discoverHost:    func(context.Context) (WindowsProcessInfo, error) { return proc, nil },
		targetForPID:    func(int) (windowsAttachTarget, bool) { return target, true },
		readLease:       func() *WindowsLauncherState { return nil },
		readAttachState: func() map[string]any { return ReadAttachState(cfg.DataDir) },
		attach: func(ctx context.Context, opts AttachOptions) (*AttachResult, error) {
			return attachWindowsWithFallback(ctx, opts, proc, 0, windowsAttachFallbackDeps{
				tryLive: true,
				liveAttach: func(context.Context, AttachOptions, WindowsProcessInfo) (*AttachResult, error) {
					return nil, errWindowsInspectorBusy
				},
			})
		},
		portBusy: func(ctx context.Context, p WindowsProcessInfo) time.Duration {
			return s.resolvePortConflict(ctx, cfg, p, ops)
		},
	}
	host := map[string]any{"pid": proc.PID, "attachState": "failed"}
	step := func(expected string, delay time.Duration) {
		t.Helper()
		runWindowsBackgroundAttachStep(t.Context(), cfg, retries, core, deps)
		if expected == "avoided" {
			host["pid"], host["attachState"] = 987, "attached"
		}
		report := s.portRecoveryReport(host, deps.readAttachState(), true)
		if report == nil || report.State != expected || retries.entries[target].NextRetryAt.Sub(now) != delay {
			t.Fatalf("want %s with delay %v; got %+v retry=%+v", expected, delay, report, retries.entries[target])
		}
		if expected != "avoided" && (quits != 0 || launches != 0) {
			t.Fatal("premature reopen")
		}
		now = now.Add(delay)
	}
	if s.portRecoveryReport(host, nil, true) != nil {
		t.Fatal("spurious recovery")
	}
	step("waiting", windowsAttachRetryDelays[0])
	owner.Started = "reused"
	step("waiting", windowsAttachRetryDelays[0])
	step("busy", windowsPortRecheck)
	if s.portRecoveryReport(host, deps.readAttachState(), false).State != "previous" {
		t.Fatal("disabled watcher still reports waiting")
	}
	if s.portRecoveryReport(map[string]any{"pid": proc.PID, "attachState": "attached"}, deps.readAttachState(), true).State != "released" {
		t.Fatal("in-place recovery not shown")
	}
	idle = errReopenSessionsUnknown
	step("unknown", windowsPortRecheck)
	idle = nil
	step("avoided", windowsPortRecheck)
	if checks != 4 || quits != 1 || launches != 1 {
		t.Fatalf("idle=%d quit=%d launch=%d", checks, quits, launches)
	}
	report := s.portRecoveryReport(host, deps.readAttachState(), true)
	data, err := json.Marshal(report)
	if err != nil || string(data) != `{"state":"avoided","port":9229,"process":"DevTool.exe"}` {
		t.Fatalf("report: %s %v", data, err)
	}
	if s.portRecoveryReport(host, map[string]any{"hostStarted": "reused"}, true).State != "previous" {
		t.Fatal("reused PID retained stale result")
	}
}

func TestWindowsPortRecoveryGuards(t *testing.T) {
	for _, reason := range []string{"no data", "isolated", "self", "owner missing", "owner changed", "host changed", "canceled", "write failed", "quit failed", "launch failed", "missing receipt", "wrong PID", "new attach"} {
		t.Run(reason, func(t *testing.T) {
			ctx, cancel := context.WithCancel(t.Context())
			defer cancel()
			s := &NativeService{ctx: ctx, kap: NewKAPClient(t.TempDir())}
			cfg := AttachConfig{DataDir: t.TempDir(), KimiHome: t.TempDir(), Executable: "test-core.exe"}
			proc := WindowsProcessInfo{PID: 456, Started: time.Now().UTC().Format(time.RFC3339Nano)}
			owner := windowsAttachTarget{PID: 777, Started: "same"}
			problem := errors.New(reason)
			switch reason {
			case "no data":
				cfg.DataDir = ""
			case "isolated":
				cfg.Profile = "isolated"
			case "self":
				owner.PID = os.Getpid()
			case "write failed":
				if err := os.Mkdir(filepath.Join(cfg.DataDir, "attach-state.json"), 0700); err != nil {
					t.Fatal(err)
				}
			}
			quits, launches := 0, 0
			ops := windowsPortRecoveryOps{
				owner: func(context.Context, int) (windowsAttachTarget, string, error) {
					if reason == "owner missing" {
						return windowsAttachTarget{}, "", problem
					}
					return owner, "Test.exe", nil
				},
				lastInput: func() (uint32, error) { return 0, nil },
				idle: func(context.Context, string, int, *windowsInputGuard) (time.Time, error) {
					if reason == "owner changed" {
						owner.Started += "x"
					}
					return time.Now(), nil
				},
				validate: func(context.Context, WindowsProcessInfo) error {
					if reason == "host changed" {
						return problem
					}
					if reason == "canceled" {
						cancel()
					}
					return nil
				},
				quit: func(WindowsProcessInfo) error {
					quits++
					if reason == "quit failed" {
						return problem
					}
					return nil
				},
				launch: func(context.Context, AttachConfig, WindowsProcessInfo) (*WindowsLaunchResult, error) {
					launches++
					switch reason {
					case "new attach":
						if err := recordWindowsAttachState(cfg.DataDir, WindowsProcessInfo{PID: 555, Started: "next"}, "installed", nil); err != nil {
							t.Fatal(err)
						}
					case "missing receipt":
						return &WindowsLaunchResult{KimiPID: 555}, nil
					case "wrong PID":
						return &WindowsLaunchResult{KimiPID: 555, Attach: &AttachResult{Status: "installed", HostPID: 888, hostStarted: "next"}}, nil
					}
					return nil, problem
				},
			}
			for range 3 {
				s.resolvePortConflict(ctx, cfg, proc, ops)
			}
			switch reason {
			case "quit failed", "launch failed", "missing receipt", "wrong PID", "new attach":
				state := ReadAttachState(cfg.DataDir)
				if quits != 1 || (reason == "quit failed" && launches != 0) || (reason != "quit failed" && launches != 1) || s.portRecoveryReport(nil, state, true).State != "failed" {
					t.Fatalf("quit=%d launch=%d report=%+v", quits, launches, s.portRecovery)
				}
				if reason == "new attach" {
					if state["status"] != "installed" {
						t.Fatal("newer attach lost")
					}
				} else if state["status"] != "error" || !strings.Contains(state["error"].(string), "端口避让未完成") {
					t.Fatalf("failure not recorded: %v", state)
				}
			default:
				if quits != 0 || launches != 0 {
					t.Fatal("unsafe reopen")
				}
			}
		})
	}
}
