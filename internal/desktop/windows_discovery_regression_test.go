package desktop

import (
	"context"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"testing"
)

func TestWindowsFastPathSurfacesDiagnosticsWhenSlowEmpty(t *testing.T) {
	previousFast, previousSlow := windowsFastDiscovery, windowsSlowDiscovery
	t.Cleanup(func() { windowsFastDiscovery, windowsSlowDiscovery = previousFast, previousSlow })
	fastDiagnostic := fmt.Errorf("检测到 1 个 Kimi Code 进程但无法校验身份：%w", ErrWindowsHostCommandLineUnreadable)
	slowProcesses := func(context.Context) (windowsDiscoverPayload, error) {
		return windowsDiscoverPayload{SID: "slow", Processes: []WindowsProcessInfo{{PID: 1}}}, nil
	}
	slowEmpty := func(context.Context) (windowsDiscoverPayload, error) { return windowsDiscoverPayload{}, nil }
	slowFailure := func(context.Context) (windowsDiscoverPayload, error) {
		return windowsDiscoverPayload{}, errors.New("powershell failed")
	}

	t.Run("slow empty surfaces fast diagnostic", func(t *testing.T) {
		windowsFastDiscovery = func(context.Context, string, windowsDiscoveryIntent) (windowsDiscoverPayload, error) {
			return windowsDiscoverPayload{}, fastDiagnostic
		}
		windowsSlowDiscovery = slowEmpty
		if _, err := windowsDiscoverWithFastPath(context.Background(), "", windowsDiscoverLeased); !errors.Is(err, ErrWindowsHostCommandLineUnreadable) {
			t.Fatalf("fast diagnostic was swallowed by an empty slow result: %v", err)
		}
	})
	t.Run("slow failure surfaces fast diagnostic", func(t *testing.T) {
		windowsFastDiscovery = func(context.Context, string, windowsDiscoveryIntent) (windowsDiscoverPayload, error) {
			return windowsDiscoverPayload{}, fastDiagnostic
		}
		windowsSlowDiscovery = slowFailure
		if _, err := windowsDiscoverWithFastPath(context.Background(), "", windowsDiscoverLeased); !errors.Is(err, ErrWindowsHostCommandLineUnreadable) {
			t.Fatalf("fast diagnostic was swallowed by a slow failure: %v", err)
		}
	})
	t.Run("slow success wins over fast diagnostic", func(t *testing.T) {
		windowsFastDiscovery = func(context.Context, string, windowsDiscoveryIntent) (windowsDiscoverPayload, error) {
			return windowsDiscoverPayload{}, fastDiagnostic
		}
		windowsSlowDiscovery = slowProcesses
		payload, err := windowsDiscoverWithFastPath(context.Background(), "", windowsDiscoverLeased)
		if err != nil || payload.SID != "slow" || len(payload.Processes) != 1 {
			t.Fatalf("successful slow payload was discarded: payload=%+v err=%v", payload, err)
		}
	})
	t.Run("benign fast miss keeps slow semantics", func(t *testing.T) {
		windowsFastDiscovery = func(context.Context, string, windowsDiscoveryIntent) (windowsDiscoverPayload, error) {
			return windowsDiscoverPayload{}, os.ErrNotExist
		}
		windowsSlowDiscovery = slowEmpty
		payload, err := windowsDiscoverWithFastPath(context.Background(), "", windowsDiscoverLeased)
		if err != nil || len(payload.Processes) != 0 {
			t.Fatalf("benign fast miss must keep the empty slow result: payload=%+v err=%v", payload, err)
		}
		windowsSlowDiscovery = slowFailure
		if _, err := windowsDiscoverWithFastPath(context.Background(), "", windowsDiscoverLeased); err == nil || errors.Is(err, ErrWindowsHostCommandLineUnreadable) {
			t.Fatalf("benign fast miss must return the slow error, got %v", err)
		}
	})
}

func TestSelectWindowsMainProcessesUnreadableCommandLine(t *testing.T) {
	sid := "S-1-5-21-1"
	exe := `D:\Apps\Kimi Code\Kimi Code.exe`
	started := "2026-12-09T10:00:00Z"
	elevated := WindowsProcessInfo{PID: 7, SessionID: 1, OwnerSID: sid, Executable: exe, Started: started}
	if _, err := SelectWindowsMainProcesses(sid, []WindowsProcessInfo{elevated}, "", ""); !errors.Is(err, ErrWindowsHostCommandLineUnreadable) {
		t.Fatalf("empty command line with a readable image path must fail explicitly: %v", err)
	}
	// 同快照里的有效主进程优先：提权记录只收集诊断，不短路整批选择。
	normal := WindowsProcessInfo{
		PID: 100, SessionID: 1, OwnerSID: sid, Executable: exe,
		CommandLine: `"` + exe + `" --remote-debugging-port=9222`, Started: started,
	}
	for _, procs := range [][]WindowsProcessInfo{{normal, elevated}, {elevated, normal}} {
		matches, err := SelectWindowsMainProcesses(sid, procs, "", "")
		if err != nil || len(matches) != 1 || matches[0].PID != 100 {
			t.Fatalf("valid process was short-circuited by an unreadable record: matches=%+v err=%v", matches, err)
		}
	}
	blank := elevated
	blank.Executable = ""
	if matches, err := SelectWindowsMainProcesses(sid, []WindowsProcessInfo{blank}, "", ""); err != nil || len(matches) != 0 {
		t.Fatalf("a record without executable or command line must be skipped silently: matches=%+v err=%v", matches, err)
	}
}

func TestResolveWindowsKimiExecutableFallsBackPastUnreadableHost(t *testing.T) {
	root := t.TempDir()
	exe := filepath.Join(root, WindowsKimiExecutableName)
	if err := os.WriteFile(exe, []byte("synthetic"), 0o600); err != nil {
		t.Fatal(err)
	}
	started := "2026-12-09T10:00:00Z"
	procs := []WindowsProcessInfo{
		{PID: 7, SessionID: 1, OwnerSID: "S-1-5-21-1", Executable: `D:\Apps\Kimi Code\Kimi Code.exe`, Started: started},
	}
	saved := &WindowsLauncherConfig{KimiExecutable: exe}
	resolved, err := ResolveWindowsKimiExecutable("", "", saved, WindowsExecutableDiscovery{SID: "S-1-5-21-1", Processes: procs})
	if err != nil || !WindowsPathEqual(resolved, exe) {
		t.Fatalf("unreadable host blocked the saved-candidate fallback: %q err=%v", resolved, err)
	}
}

func TestWindowsElevationDirectionAndLegacyTaskName(t *testing.T) {
	if !windowsElevationRejected(true, false) {
		t.Fatal("host above core must be rejected")
	}
	if windowsElevationRejected(false, true) {
		t.Fatal("elevated core attaching a normal host must be allowed")
	}
	if windowsElevationRejected(false, false) || windowsElevationRejected(true, true) {
		t.Fatal("same-level combinations must not be rejected")
	}
	legacy := windowsLegacyResidentTaskName("data")
	if legacy != windowsLegacyResidentTaskName(filepath.Clean("data")) {
		t.Fatalf("legacy name must hash the raw relative dir: %q", legacy)
	}
	absolutized, err := windowsResidentTaskName("data")
	if err != nil {
		t.Fatal(err)
	}
	if legacy == absolutized {
		t.Fatal("legacy name must differ from the absolutized name for relative dirs")
	}
	abs := t.TempDir()
	legacyForAbs := windowsLegacyResidentTaskName(abs)
	absolute, err := windowsResidentTaskName(abs)
	if err != nil {
		t.Fatal(err)
	}
	if legacyForAbs != absolute {
		t.Fatal("absolute dirs must keep the same task name across versions")
	}
}

func TestWindowsEntrySessionFilter(t *testing.T) {
	previous := windowsProcessSession
	t.Cleanup(func() { windowsProcessSession = previous })
	t.Run("other session filtered", func(t *testing.T) {
		windowsProcessSession = func(uint32) (uint32, error) { return 3, nil }
		if windowsEntrySessionMatches(4242, 1) {
			t.Fatal("another session's instance must be filtered before counting")
		}
	})
	t.Run("same session kept", func(t *testing.T) {
		windowsProcessSession = func(uint32) (uint32, error) { return 1, nil }
		if !windowsEntrySessionMatches(4242, 1) {
			t.Fatal("this session's instance must stay inspectable")
		}
	})
	t.Run("resolution failure marks unresolvable and triggers slow fallback", func(t *testing.T) {
		windowsProcessSession = func(uint32) (uint32, error) { return 0, errors.New("access denied") }
		if windowsEntrySessionMatches(4242, 1) {
			t.Fatal("unresolvable sessions must not be treated as same-session")
		}
		if got := windowsEntrySessionState(4242, 1); got != windowsSessionUnresolvable {
			t.Fatalf("windowsEntrySessionState = %v, want windowsSessionUnresolvable", got)
		}
		if windowsDiscoveryDiagnostic(errWindowsNativeSessionUnresolvable) {
			t.Fatal("session unresolvable fallback sentinel must remain non-diagnostic")
		}
	})
}

func TestWindowsExecutableFromCommandLineBareName(t *testing.T) {
	if got := WindowsExecutableFromCommandLine(`Kimi Code.exe --remote-debugging-port=9222`); got != WindowsKimiExecutableName {
		t.Fatalf("bare unquoted command line = %q, want %q", got, WindowsKimiExecutableName)
	}
	if got := WindowsExecutableFromCommandLine(`kimi code.exe`); got != WindowsKimiExecutableName {
		t.Fatalf("lowercase bare command line = %q, want %q", got, WindowsKimiExecutableName)
	}
}
