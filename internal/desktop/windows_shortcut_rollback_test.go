package desktop

import (
	"bytes"
	"errors"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"testing"
)

type mutatingFailureShortcutBackend struct {
	*fakeShortcutBackend
	failOnPath  string
	mutatePath  string
	mutateBytes []byte
}

func (b *mutatingFailureShortcutBackend) RetargetShortcut(lnkPath, targetPath, arguments, workingDir, iconLocation string) error {
	if lnkPath == b.failOnPath {
		if err := os.WriteFile(b.mutatePath, b.mutateBytes, 0o600); err != nil {
			return err
		}
		return errors.New("simulated shortcut failure after external change")
	}
	return b.fakeShortcutBackend.RetargetShortcut(lnkPath, targetPath, arguments, workingDir, iconLocation)
}

type windowsShortcutTestSetup struct {
	dataDir   string
	lnks      []string
	originals [][]byte
	cfg       WindowsLauncherConfig
	shortcuts []WindowsShortcutInfo
}

func prepareWindowsShortcutTest(t *testing.T, count int) windowsShortcutTestSetup {
	t.Helper()
	origWriteFile := windowsShortcutWriteFile
	origWriteManifest := windowsShortcutWriteManifest
	origRemoveScript := windowsShortcutRemoveScript
	t.Cleanup(func() {
		windowsShortcutWriteFile = origWriteFile
		windowsShortcutWriteManifest = origWriteManifest
		windowsShortcutRemoveScript = origRemoveScript
	})

	root := t.TempDir()
	t.Setenv("SystemRoot", root)
	wscript := filepath.Join(root, "System32", "wscript.exe")
	if err := os.MkdirAll(filepath.Dir(wscript), 0o700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(wscript, []byte("host"), 0o600); err != nil {
		t.Fatal(err)
	}

	dir := t.TempDir()
	setup := windowsShortcutTestSetup{dataDir: filepath.Join(dir, "data 中文")}
	kimiExe := `C:\Users\张三\AppData\Local\Programs\Kimi Code\Kimi Code.exe`
	for i := 0; i < count; i++ {
		lnk := filepath.Join(dir, "Kimi Code "+strconv.Itoa(i+1)+".lnk")
		original := []byte("ORIGINAL-LNK-" + strconv.Itoa(i+1))
		if err := os.WriteFile(lnk, original, 0o600); err != nil {
			t.Fatal(err)
		}
		setup.lnks = append(setup.lnks, lnk)
		setup.originals = append(setup.originals, original)
		setup.shortcuts = append(setup.shortcuts, WindowsShortcutInfo{
			Path:             lnk,
			TargetPath:       kimiExe,
			WorkingDirectory: `C:\Users\张三\AppData\Local\Programs\Kimi Code`,
			Location:         "desktop",
		})
	}
	setup.cfg = WindowsLauncherConfig{
		DataDir:            setup.dataDir,
		Executable:         `C:\Tools\enhanced-kimi.exe`,
		KimiExecutable:     kimiExe,
		AllowDailyInstance: true,
	}
	return setup
}

func TestWindowsShortcutRollbackFailureRecovery(t *testing.T) {
	t.Run("rollback-write-failure-keeps-manifest-for-restore-retry", func(t *testing.T) {
		setup := prepareWindowsShortcutTest(t, 2)
		windowsShortcutWriteFile = func(path string, data []byte) error {
			if cleanWindowsPath(path) == cleanWindowsPath(setup.lnks[0]) {
				return errors.New("simulated rollback sharing violation")
			}
			return writeFileDirect(path, data)
		}

		state, _, err := InstallWindowsLauncherAndShortcuts(
			setup.cfg,
			&fakeShortcutBackend{shortcuts: setup.shortcuts, failOnPath: setup.lnks[1]},
		)
		if err == nil || !strings.Contains(err.Error(), "回滚未完成") || !strings.Contains(err.Error(), "simulated rollback sharing violation") {
			t.Fatalf("expected rollback failure, got %v", err)
		}
		if !state.Enabled || state.Error == "" {
			t.Fatalf("residual takeover state was not reported: %+v", state)
		}
		firstAfterFailure, readErr := os.ReadFile(setup.lnks[0])
		if readErr != nil || bytes.Equal(firstAfterFailure, setup.originals[0]) {
			t.Fatalf("failed rollback unexpectedly restored first shortcut: bytes=%q err=%v", firstAfterFailure, readErr)
		}
		secondAfterFailure, readErr := os.ReadFile(setup.lnks[1])
		if readErr != nil || !bytes.Equal(secondAfterFailure, setup.originals[1]) {
			t.Fatalf("untouched failing shortcut changed: bytes=%q err=%v", secondAfterFailure, readErr)
		}
		manifest, readErr := ReadWindowsShortcutManifest(setup.dataDir)
		if readErr != nil || manifest == nil || !manifest.Enabled {
			t.Fatalf("manifest must stay enabled for recovery: manifest=%+v err=%v", manifest, readErr)
		}
		if !WindowsLauncherStatus(setup.dataDir).Enabled {
			t.Fatal("residual takeover should remain visible until recovery succeeds")
		}

		windowsShortcutWriteFile = writeFileDirect
		restoredState, count, err := RestoreWindowsShortcuts(setup.dataDir)
		if err != nil || restoredState.Enabled || count != 1 {
			t.Fatalf("restore retry failed: state=%+v count=%d err=%v", restoredState, count, err)
		}
		for i, path := range setup.lnks {
			got, readErr := os.ReadFile(path)
			if readErr != nil || !bytes.Equal(got, setup.originals[i]) {
				t.Fatalf("shortcut %d not restored by retry: bytes=%q err=%v", i, got, readErr)
			}
		}

		if _, _, err := InstallWindowsLauncherAndShortcuts(setup.cfg, &fakeShortcutBackend{shortcuts: setup.shortcuts}); err != nil {
			t.Fatalf("repeat install after recovery failed: %v", err)
		}
		restoredState, count, err = RestoreWindowsShortcuts(setup.dataDir)
		if err != nil || restoredState.Enabled || count != 2 {
			t.Fatalf("restore after repeat install failed: state=%+v count=%d err=%v", restoredState, count, err)
		}
		for i, path := range setup.lnks {
			got, readErr := os.ReadFile(path)
			if readErr != nil || !bytes.Equal(got, setup.originals[i]) {
				t.Fatalf("repeat install did not preserve original backup for shortcut %d: bytes=%q err=%v", i, got, readErr)
			}
		}
	})

	t.Run("manifest-disable-failure-keeps-restore-retryable", func(t *testing.T) {
		setup := prepareWindowsShortcutTest(t, 2)
		windowsShortcutWriteManifest = func(dataDir string, manifest *WindowsShortcutManifest) error {
			if !manifest.Enabled {
				return errors.New("simulated manifest sharing violation")
			}
			return writeWindowsShortcutManifest(dataDir, manifest)
		}

		state, _, err := InstallWindowsLauncherAndShortcuts(
			setup.cfg,
			&fakeShortcutBackend{shortcuts: setup.shortcuts, failOnPath: setup.lnks[1]},
		)
		if err == nil || !strings.Contains(err.Error(), "更新备份清单失败") || strings.Contains(err.Error(), "已回滚全部改动") {
			t.Fatalf("expected recoverable manifest commit failure, got %v", err)
		}
		if !state.Enabled || state.Error == "" {
			t.Fatalf("manifest commit failure state = %+v", state)
		}
		for i, path := range setup.lnks {
			got, readErr := os.ReadFile(path)
			if readErr != nil || !bytes.Equal(got, setup.originals[i]) {
				t.Fatalf("shortcut %d was not rolled back before manifest failure: bytes=%q err=%v", i, got, readErr)
			}
		}
		manifest, readErr := ReadWindowsShortcutManifest(setup.dataDir)
		if readErr != nil || manifest == nil || !manifest.Enabled {
			t.Fatalf("on-disk manifest should remain enabled after failed commit: manifest=%+v err=%v", manifest, readErr)
		}

		windowsShortcutWriteManifest = writeWindowsShortcutManifest
		restoredState, count, err := RestoreWindowsShortcuts(setup.dataDir)
		if err != nil || restoredState.Enabled || count != 0 {
			t.Fatalf("restore retry after manifest failure failed: state=%+v count=%d err=%v", restoredState, count, err)
		}
		manifest, readErr = ReadWindowsShortcutManifest(setup.dataDir)
		if readErr != nil || manifest == nil || manifest.Enabled {
			t.Fatalf("manifest was not disabled by retry: manifest=%+v err=%v", manifest, readErr)
		}
		if _, statErr := os.Stat(restoredState.Path); !errors.Is(statErr, os.ErrNotExist) {
			t.Fatalf("launcher script still present after retry: %v", statErr)
		}
	})

	t.Run("repeat-install-rollback-restores-prior-takeover", func(t *testing.T) {
		setup := prepareWindowsShortcutTest(t, 2)
		if _, _, err := InstallWindowsLauncherAndShortcuts(setup.cfg, &fakeShortcutBackend{shortcuts: setup.shortcuts}); err != nil {
			t.Fatalf("initial install failed: %v", err)
		}
		priorManaged := make([][]byte, len(setup.lnks))
		for i, path := range setup.lnks {
			raw, err := os.ReadFile(path)
			if err != nil {
				t.Fatal(err)
			}
			priorManaged[i] = raw
		}

		state, _, err := InstallWindowsLauncherAndShortcuts(
			setup.cfg,
			&fakeShortcutBackend{shortcuts: setup.shortcuts, nonce: "reinstall-attempt", failOnPath: setup.lnks[1]},
		)
		if err == nil || !strings.Contains(err.Error(), "原有快捷方式接管保持启用") {
			t.Fatalf("expected repeat-install rollback, got %v", err)
		}
		if !state.Enabled {
			t.Fatalf("repeat-install failure should keep takeover enabled: %+v", state)
		}
		for i, path := range setup.lnks {
			got, readErr := os.ReadFile(path)
			if readErr != nil || !bytes.Equal(got, priorManaged[i]) {
				t.Fatalf("shortcut %d did not return to its prior managed bytes: got=%q want=%q err=%v", i, got, priorManaged[i], readErr)
			}
		}
		manifest, readErr := ReadWindowsShortcutManifest(setup.dataDir)
		if readErr != nil || manifest == nil || !manifest.Enabled {
			t.Fatalf("manifest changed during failed repeat install: manifest=%+v err=%v", manifest, readErr)
		}
		if !WindowsLauncherStatus(setup.dataDir).Enabled {
			t.Fatal("launcher status should remain enabled after failed repeat install")
		}

		restoredState, count, err := RestoreWindowsShortcuts(setup.dataDir)
		if err != nil || restoredState.Enabled || count != 2 {
			t.Fatalf("restore after repeat-install failure failed: state=%+v count=%d err=%v", restoredState, count, err)
		}
		for i, path := range setup.lnks {
			got, readErr := os.ReadFile(path)
			if readErr != nil || !bytes.Equal(got, setup.originals[i]) {
				t.Fatalf("shortcut %d was not restored from its original backup: got=%q want=%q err=%v", i, got, setup.originals[i], readErr)
			}
		}
	})

	t.Run("rollback-and-retry-preserve-unrelated-shortcut", func(t *testing.T) {
		setup := prepareWindowsShortcutTest(t, 3)
		if _, _, err := InstallWindowsLauncherAndShortcuts(setup.cfg, &fakeShortcutBackend{shortcuts: setup.shortcuts}); err != nil {
			t.Fatalf("initial install failed: %v", err)
		}
		priorManaged := make([][]byte, len(setup.lnks))
		for i, path := range setup.lnks {
			raw, err := os.ReadFile(path)
			if err != nil {
				t.Fatal(err)
			}
			priorManaged[i] = raw
		}
		foreign := []byte("UNRELATED-EXTERNAL-SHORTCUT")
		backend := &mutatingFailureShortcutBackend{
			fakeShortcutBackend: &fakeShortcutBackend{shortcuts: setup.shortcuts, nonce: "repeat-attempt"},
			failOnPath:          setup.lnks[1],
			mutatePath:          setup.lnks[2],
			mutateBytes:         foreign,
		}

		state, _, err := InstallWindowsLauncherAndShortcuts(setup.cfg, backend)
		if err == nil || !state.Enabled {
			t.Fatalf("expected enabled rollback failure state, got state=%+v err=%v", state, err)
		}
		first, err := os.ReadFile(setup.lnks[0])
		if err != nil || !bytes.Equal(first, priorManaged[0]) {
			t.Fatalf("modified shortcut was not rolled back: got=%q want=%q err=%v", first, priorManaged[0], err)
		}
		second, err := os.ReadFile(setup.lnks[1])
		if err != nil || !bytes.Equal(second, priorManaged[1]) {
			t.Fatalf("failing shortcut changed: got=%q want=%q err=%v", second, priorManaged[1], err)
		}
		third, err := os.ReadFile(setup.lnks[2])
		if err != nil || !bytes.Equal(third, foreign) {
			t.Fatalf("unrelated shortcut was overwritten during rollback: got=%q err=%v", third, err)
		}

		restoredState, count, err := RestoreWindowsShortcuts(setup.dataDir)
		if err != nil || restoredState.Enabled || count != 2 {
			t.Fatalf("restore after external change failed: state=%+v count=%d err=%v", restoredState, count, err)
		}
		for i := 0; i < 2; i++ {
			got, readErr := os.ReadFile(setup.lnks[i])
			if readErr != nil || !bytes.Equal(got, setup.originals[i]) {
				t.Fatalf("managed shortcut %d was not restored: got=%q want=%q err=%v", i, got, setup.originals[i], readErr)
			}
		}
		third, err = os.ReadFile(setup.lnks[2])
		if err != nil || !bytes.Equal(third, foreign) {
			t.Fatalf("unrelated shortcut was overwritten during restore: got=%q err=%v", third, err)
		}
	})

	t.Run("restore-cleanup-failures-are-retryable", func(t *testing.T) {
		setup := prepareWindowsShortcutTest(t, 2)
		if _, _, err := InstallWindowsLauncherAndShortcuts(setup.cfg, &fakeShortcutBackend{shortcuts: setup.shortcuts}); err != nil {
			t.Fatalf("initial install failed: %v", err)
		}
		windowsShortcutWriteManifest = func(dataDir string, manifest *WindowsShortcutManifest) error {
			if !manifest.Enabled {
				return errors.New("simulated restore manifest lock")
			}
			return writeWindowsShortcutManifest(dataDir, manifest)
		}

		state, count, err := RestoreWindowsShortcuts(setup.dataDir)
		if err == nil || !strings.Contains(err.Error(), "更新快捷方式备份清单失败") || !state.Enabled {
			t.Fatalf("expected retryable restore manifest failure, got state=%+v count=%d err=%v", state, count, err)
		}
		manifest, readErr := ReadWindowsShortcutManifest(setup.dataDir)
		if readErr != nil || manifest == nil || !manifest.Enabled {
			t.Fatalf("manifest should stay enabled after restore commit failure: manifest=%+v err=%v", manifest, readErr)
		}
		if _, statErr := os.Stat(state.Path); statErr != nil {
			t.Fatalf("launcher script was removed despite manifest commit failure: %v", statErr)
		}
		for i, path := range setup.lnks {
			got, readErr := os.ReadFile(path)
			if readErr != nil || !bytes.Equal(got, setup.originals[i]) {
				t.Fatalf("shortcut %d was not restored before manifest failure: got=%q err=%v", i, got, readErr)
			}
		}

		windowsShortcutWriteManifest = writeWindowsShortcutManifest
		windowsShortcutRemoveScript = func(string) error { return errors.New("simulated launcher script lock") }
		state, count, err = RestoreWindowsShortcuts(setup.dataDir)
		if err == nil || !strings.Contains(err.Error(), "清除启动脚本失败") || state.Enabled {
			t.Fatalf("expected retryable script cleanup failure, got state=%+v count=%d err=%v", state, count, err)
		}
		manifest, readErr = ReadWindowsShortcutManifest(setup.dataDir)
		if readErr != nil || manifest == nil || manifest.Enabled {
			t.Fatalf("manifest should be disabled before script cleanup retry: manifest=%+v err=%v", manifest, readErr)
		}

		windowsShortcutRemoveScript = removeWindowsShortcutScript
		state, count, err = RestoreWindowsShortcuts(setup.dataDir)
		if err != nil || state.Enabled || count != 0 {
			t.Fatalf("restore cleanup retry failed: state=%+v count=%d err=%v", state, count, err)
		}
		if _, statErr := os.Stat(state.Path); !errors.Is(statErr, os.ErrNotExist) {
			t.Fatalf("launcher script still present after cleanup retry: %v", statErr)
		}
	})
}

// windowsShortcutLnkFixture builds a minimal shell-link header with the given
// LinkFlags byte at 0x15 (bit 0x20 = RunAsUser, Explorer 的“以管理员身份运行”）。
