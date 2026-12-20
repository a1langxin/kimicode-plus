package desktop

import (
	"bytes"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

type fakeShortcutBackend struct {
	shortcuts  []WindowsShortcutInfo
	failOnPath string
	nonce      string
	retargeted map[string]struct{ target, args, workDir, icon string }
}

func (f *fakeShortcutBackend) ListKimiShortcuts(string) ([]WindowsShortcutInfo, error) {
	return append([]WindowsShortcutInfo(nil), f.shortcuts...), nil
}

func (f *fakeShortcutBackend) RetargetShortcut(lnkPath, targetPath, arguments, workingDir, iconLocation string) error {
	if f.failOnPath != "" && lnkPath == f.failOnPath {
		return errors.New("simulated shortcut write failure")
	}
	if f.retargeted == nil {
		f.retargeted = map[string]struct{ target, args, workDir, icon string }{}
	}
	f.retargeted[lnkPath] = struct{ target, args, workDir, icon string }{targetPath, arguments, workingDir, iconLocation}
	payload := "MODIFIED-LNK:" + targetPath + "|" + arguments
	if f.nonce != "" {
		payload += "|" + f.nonce
	}
	return os.WriteFile(lnkPath, []byte(payload), 0o600)
}

func TestWindowsShortcutBackupRetargetRollbackAndRestore(t *testing.T) {
	// wscript.exe is resolved dynamically now; any host (including macOS CI)
	// can run this test by provisioning a fake Windows root.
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
	dataDir := filepath.Join(dir, "ekd-data")
	startLnk := filepath.Join(dir, "StartMenu", "Kimi Code.lnk")
	deskLnk := filepath.Join(dir, "Desktop", "Kimi Code.lnk")
	if err := os.MkdirAll(filepath.Dir(startLnk), 0o755); err != nil {
		t.Fatal(err)
	}
	if err := os.MkdirAll(filepath.Dir(deskLnk), 0o755); err != nil {
		t.Fatal(err)
	}
	origStart := []byte("ORIGINAL-START-MENU-LNK-BYTES")
	origDesk := []byte("ORIGINAL-DESKTOP-LNK-BYTES")
	if err := os.WriteFile(startLnk, origStart, 0o600); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(deskLnk, origDesk, 0o600); err != nil {
		t.Fatal(err)
	}

	kimiExe := `C:\Users\Alice\AppData\Local\Programs\Kimi Code\Kimi Code.exe`
	baseCfg := WindowsLauncherConfig{
		DataDir:            dataDir,
		Executable:         `C:\Tools\enhanced-kimi.exe`,
		KimiExecutable:     kimiExe,
		AllowDailyInstance: true,
	}
	shortcuts := []WindowsShortcutInfo{
		{Path: startLnk, TargetPath: kimiExe, WorkingDirectory: filepath.Dir(kimiExe), IconLocation: kimiExe + ",0", Location: "start_menu"},
		{Path: deskLnk, TargetPath: kimiExe, WorkingDirectory: filepath.Dir(kimiExe), IconLocation: "", Location: "desktop"},
	}

	// Consent required when AllowDailyInstance is false.
	noConsent := baseCfg
	noConsent.AllowDailyInstance = false
	if _, _, err := InstallWindowsLauncherAndShortcuts(noConsent, &fakeShortcutBackend{shortcuts: shortcuts}); !errors.Is(err, ErrConsentRequired) {
		t.Fatalf("expected ErrConsentRequired, got %v", err)
	}

	// Failure on second shortcut must roll back the first shortcut to exact original bytes!
	failingBackend := &fakeShortcutBackend{shortcuts: shortcuts, failOnPath: deskLnk}
	if _, _, err := InstallWindowsLauncherAndShortcuts(baseCfg, failingBackend); err == nil {
		t.Fatal("expected retarget failure")
	}
	gotStart, _ := os.ReadFile(startLnk)
	if !bytes.Equal(gotStart, origStart) {
		t.Fatalf("first shortcut was not rolled back on mid-way failure: got %q", string(gotStart))
	}

	// Clean install succeeds, backs up both, retargets both, and preserves icon!
	okBackend := &fakeShortcutBackend{shortcuts: shortcuts}
	state, manifest, err := InstallWindowsLauncherAndShortcuts(baseCfg, okBackend)
	if err != nil {
		t.Fatalf("install failed: %v", err)
	}
	if !state.Enabled || state.ShortcutCount != 2 || len(manifest.Entries) != 2 {
		t.Fatalf("unexpected install state: state=%+v manifest=%+v", state, manifest)
	}
	if !WindowsLauncherStatus(dataDir).Enabled {
		t.Fatal("WindowsLauncherStatus should report enabled")
	}
	if okBackend.retargeted[deskLnk].icon != kimiExe+",0" {
		t.Fatalf("desktop shortcut did not preserve Kimi icon: %+v", okBackend.retargeted[deskLnk])
	}
	_, launcherScriptPath, _, _ := WindowsLauncherPaths(dataDir)
	wantArgs := `//B //Nologo "` + launcherScriptPath + `"`
	if okBackend.retargeted[startLnk].args != wantArgs {
		t.Fatalf("shortcut arguments must quote the launcher script path: %q", okBackend.retargeted[startLnk].args)
	}
	if okBackend.retargeted[startLnk].target != wscript {
		t.Fatalf("retarget target must be the resolved wscript host: %q", okBackend.retargeted[startLnk].target)
	}

	// Re-installing after modification must NOT overwrite the original backup bytes!
	if _, _, err := InstallWindowsLauncherAndShortcuts(baseCfg, okBackend); err != nil {
		t.Fatalf("re-install failed: %v", err)
	}

	// One-click restore returns both shortcuts verbatim and marks launcher disabled.
	restoredState, count, err := RestoreWindowsShortcuts(dataDir)
	if err != nil {
		t.Fatalf("restore failed: %v", err)
	}
	if restoredState.Enabled || count != 2 {
		t.Fatalf("unexpected restore state: state=%+v count=%d", restoredState, count)
	}
	gotStart, _ = os.ReadFile(startLnk)
	gotDesk, _ := os.ReadFile(deskLnk)
	if !bytes.Equal(gotStart, origStart) || !bytes.Equal(gotDesk, origDesk) {
		t.Fatalf("restored shortcuts do not match originals verbatim")
	}
	if WindowsLauncherStatus(dataDir).Enabled {
		t.Fatal("WindowsLauncherStatus should report disabled after restore")
	}
}

func windowsShortcutLnkFixture(flagsByte byte) []byte {
	lnk := []byte{0x4C, 0x00, 0x00, 0x00}
	lnk = append(lnk, windowsShellLinkCLSID...)
	lnk = append(lnk, 0x00, flagsByte, 0x00, 0x00)
	return lnk
}

func TestWindowsShortcutElevatedBytes(t *testing.T) {
	if windowsShortcutElevatedBytes(windowsShortcutLnkFixture(0x00)) {
		t.Fatal("plain shell link reported elevated")
	}
	if !windowsShortcutElevatedBytes(windowsShortcutLnkFixture(0x20)) {
		t.Fatal("RunAsUser flag was not detected from lnk bytes")
	}
	notLnk := []byte("ORIGINAL")
	if windowsShortcutElevatedBytes(notLnk) {
		t.Fatal("non-shell-link bytes reported elevated")
	}
	if windowsShortcutElevatedBytes(windowsShortcutLnkFixture(0x20)[:0x10]) {
		t.Fatal("truncated bytes reported elevated")
	}
	wrongCLSID := windowsShortcutLnkFixture(0x20)
	wrongCLSID[0x04] = 0x99
	if windowsShortcutElevatedBytes(wrongCLSID) {
		t.Fatal("wrong CLSID reported elevated")
	}
}

func TestInstallWindowsShortcutsRejectsElevatedLnk(t *testing.T) {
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
	dataDir := filepath.Join(dir, "data")
	lnk := filepath.Join(dir, "Kimi Code.lnk")
	elevated := windowsShortcutLnkFixture(0x20)
	if err := os.WriteFile(lnk, elevated, 0o600); err != nil {
		t.Fatal(err)
	}
	backend := &fakeShortcutBackend{shortcuts: []WindowsShortcutInfo{{Path: lnk, TargetPath: `D:\Kimi Code.exe`}}}
	cfg := WindowsLauncherConfig{DataDir: dataDir, Executable: `D:\enhanced-kimi.exe`, KimiExecutable: `D:\Kimi Code.exe`, AllowDailyInstance: true}
	if _, _, err := InstallWindowsLauncherAndShortcuts(cfg, backend); err == nil || !strings.Contains(err.Error(), "以管理员身份运行") {
		t.Fatalf("elevated shortcut was taken over: %v", err)
	}
	got, _ := os.ReadFile(lnk)
	if !bytes.Equal(got, elevated) {
		t.Fatal("elevated shortcut was modified before rejection")
	}
	// 同一提权位出现在仍受管的快捷方式上时同样拒绝接管。
	if err := os.WriteFile(lnk, elevated, 0o600); err != nil {
		t.Fatal(err)
	}
	if _, _, err := InstallWindowsLauncherAndShortcuts(cfg, &fakeShortcutBackend{shortcuts: []WindowsShortcutInfo{{Path: lnk, TargetPath: `D:\Kimi Code.exe`, Elevated: true}}}); err == nil || !strings.Contains(err.Error(), "以管理员身份运行") {
		t.Fatalf("backend-reported elevated shortcut was taken over: %v", err)
	}
}
