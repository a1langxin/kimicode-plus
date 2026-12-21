package desktop

import (
	"context"
	"errors"
	"fmt"
	"time"
)

var errWindowsInspectorBusy = &NativeError{
	Code:    "WINDOWS_INSPECTOR_BUSY",
	Message: fmt.Sprintf("本机临时调试端口 %d 已被占用，暂时无法直接接入 Kimi Code", InspectorPort),
}

const windowsPortRecheck = 30 * time.Second

type windowsBackgroundAttachDeps struct {
	now             func() time.Time
	serviceAlive    func() bool
	discoverHost    func(ctx context.Context) (WindowsProcessInfo, error)
	targetForPID    func(pid int) (windowsAttachTarget, bool)
	readLease       func() *WindowsLauncherState
	readAttachState func() map[string]any
	attach          func(ctx context.Context, opts AttachOptions) (*AttachResult, error)
	portBusy        func(context.Context, WindowsProcessInfo) time.Duration
	recordInstalled func(proc WindowsProcessInfo, result *AttachResult) error
	recordFailure   func(proc WindowsProcessInfo, err error) error
}

func runWindowsBackgroundAttachStep(ctx context.Context, cfg AttachConfig, retries *windowsAttachRetries, corePID int, deps windowsBackgroundAttachDeps) {
	now := deps.now
	if now == nil {
		now = time.Now
	}
	proc, err := deps.discoverHost(ctx)
	if err != nil {
		retries.deferDiscovery(now().Add(windowsAttachRetryDelays[0]))
		return
	}
	target, found := deps.targetForPID(proc.PID)
	if !found || !retries.due(target, now()) {
		return
	}
	_, hasDebugPort := extractDebugPortArg(windowsArgumentsForMainProcess(proc.CommandLine))
	lease := deps.readLease()
	if hasDebugPort && !windowsLauncherOwnsProcess(lease, proc) || cfg.Profile == "" && IsWindowsDebugInstance(proc, lease) {
		retries.block(target)
		return
	}
	current := func() string {
		return windowsCurrentAttachStateForDir(cfg.DataDir, proc, deps.readAttachState(), hasDebugPort, corePID)
	}
	switch current() {
	case "reopening":
		return
	case "attached", "compatibility":
		retries.success(target)
		return
	}
	result, err := deps.attach(ctx, AttachOptions{
		DataDir: cfg.DataDir, CoreURL: cfg.CoreURL, PairingToken: cfg.PairingToken, CoreVersion: cfg.CoreVersion, Profile: cfg.Profile,
		AllowDailyInstance: cfg.Profile == "",
		SkipCurrent:        true,
	})
	if err == nil && result != nil {
		if !IsAttachStateRecordedResult(result) && deps.recordInstalled != nil {
			_ = deps.recordInstalled(proc, result)
		}
		retries.success(target)
		return
	}
	if err == nil {
		if latest := current(); latest == "attached" || latest == "compatibility" {
			retries.success(target)
			return
		}
		err = errors.New("接入未返回结果")
	}
	if deps.serviceAlive != nil && !deps.serviceAlive() {
		return
	}
	if !IsAttachStateRecorded(err) && !IsAttachPersistFailed(err) && deps.recordFailure != nil {
		_ = deps.recordFailure(proc, err)
	}
	conflict, ok := errors.AsType[*NativeError](err)
	if ok && conflict.Code == errWindowsInspectorBusy.Code && !IsAttachPersistFailed(err) && !hasDebugPort && cfg.Profile == "" {
		delay := windowsPortRecheck
		if deps.portBusy != nil && ctx.Err() == nil {
			delay = deps.portBusy(ctx, proc)
		}
		retries.entries[target] = windowsAttachRetry{NextRetryAt: now().Add(delay)}
		return
	}
	retries.failure(target, now())
}
