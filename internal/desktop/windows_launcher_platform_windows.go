package desktop

import (
	"context"
	"errors"
	"os"
	"time"
)

func windowsPlatformLauncherDeps(opts WindowsLaunchOptions) WindowsLauncherDeps {
	return WindowsLauncherDeps{
		CurrentSID:      windowsCurrentSID,
		ListProcesses:   windowsListProcessesForAttach(opts.DataDir, opts.Profile, opts.KimiExecutable),
		ListListeners:   windowsListListeners,
		ListConnections: windowsListConnections,
		SpawnDetached: func(executable string, args []string) (int, error) {
			return windowsSpawnDetached(executable, args, opts.KimiHome)
		},
		SpawnInspectable: func(executable string, args []string) (*os.Process, error) {
			return windowsSpawnInspectable(executable, args, opts.KimiHome)
		},
		AttachRunning: attachRunningWindowsMain,
	}
}

func launchWindowsRecovery(ctx context.Context, opts WindowsLaunchOptions) (*WindowsLaunchResult, error) {
	kimiExe, err := resolveWindowsKimiExecutable(ctx, opts.DataDir, opts.KimiExecutable, WindowsExecutableDiscovery{})
	if err != nil {
		return nil, err
	}
	opts.KimiExecutable = kimiExe
	return runWindowsLauncher(ctx, opts, windowsPlatformLauncherDeps(opts), closeRecoveryInspector)
}

func closeRecoveryInspector(process *os.Process, port int) error {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	for {
		pid, err := windowsInspectorPID(ctx, port)
		if err != nil {
			return errors.Join(errRecoveryInspector, err)
		}
		if pid != 0 {
			if pid != process.Pid {
				return errors.Join(errRecoveryInspector, ErrWindowsPortNotOwned)
			}
			break
		}
		if !windowsCoreProcessAlive(ctx, process.Pid) {
			return nil
		}
		select {
		case <-ctx.Done():
			return errRecoveryInspector
		case <-time.After(100 * time.Millisecond):
		}
	}
	verifyCtx, stop := context.WithTimeout(context.Background(), coreHealthListenerTimeout)
	defer stop()
	listeners, err := windowsListListeners(verifyCtx, port)
	if err != nil {
		return errors.Join(errRecoveryInspector, err)
	}
	if err := VerifyWindowsDebugPortOwner(listeners, port, process.Pid); err != nil {
		return errors.Join(errRecoveryInspector, err)
	}
	if err := ensureWindowsInspectorClosed(port, process.Pid, func(ctx context.Context) error {
		pid, err := windowsInspectorPID(ctx, port)
		if err != nil || pid != process.Pid {
			return errors.Join(ErrWindowsPortNotOwned, err)
		}
		return nil
	}); err != nil {
		return errors.Join(errRecoveryInspector, err)
	}
	return nil
}
