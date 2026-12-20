package desktop

import (
	"bytes"
	"encoding/binary"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"unicode/utf16"
)

func TestWindowsShortcutManagedBytesAndSafeRestore(t *testing.T) {
	scriptA := `C:\Users\张三\App Data A\launcher\enhanced-kimi-launcher.vbs`
	scriptB := `C:\Users\张三\App Data B\launcher\enhanced-kimi-launcher.vbs`
	takeoverA := windowsShortcutTakeoverBytesForTest(scriptA)
	takeoverB := windowsShortcutTakeoverBytesForTest(scriptB)

	if windowsShortcutManagedBytes([]byte("ORIGINAL"), scriptA) {
		t.Fatal("plain bytes reported managed")
	}
	if !windowsShortcutManagedBytes(takeoverA, scriptA) {
		t.Fatal("Chinese path with spaces was not recognized as owned by this data directory")
	}
	if !windowsShortcutManagedBytes(windowsShortcutTakeoverBytesForTest(strings.ToUpper(scriptA)), scriptA) {
		t.Fatal("ASCII case differences in the takeover path were not normalized")
	}
	if windowsShortcutManagedBytes(takeoverB, scriptA) {
		t.Fatal("another data directory's takeover was misclassified as owned by this data directory")
	}
	if !windowsShortcutHasLauncherShim(takeoverB) {
		t.Fatal("other data directory's takeover was not recognized for cross-directory refusal")
	}
	if !windowsShortcutManagedBytes(takeoverB, scriptB) {
		t.Fatal("other data directory failed to recognize its own canonical script path")
	}
	// Real Windows .lnk files may store the target in ASCII or UTF-16LE, and
	// may normalize executable casing (WSCRIPT.EXE / WScript.exe).
	asciiTakeover := append([]byte("IDList WSCRIPT.EXE "), []byte(strings.ToUpper(scriptA))...)
	if !windowsShortcutManagedBytes(asciiTakeover, scriptA) {
		t.Fatal("case-insensitive ASCII takeover marker not recognized")
	}
	filenameOnly := append([]byte("wscript.exe "), utf16LEBytesForTest(windowsLauncherScriptName)...)
	if !windowsShortcutHasLauncherShim(filenameOnly) {
		t.Fatal("launcher filename marker was not recognized")
	}
	if windowsShortcutManagedBytes(filenameOnly, scriptA) {
		t.Fatal("filename-only marker without the data-directory path was treated as owned")
	}
	if windowsShortcutManagedBytes(utf16LEBytesForTest(scriptA), scriptA) {
		t.Fatal("arguments-only marker must not be treated as ours without a wscript target")
	}
	if windowsShortcutManagedBytes(nil, scriptA) {
		t.Fatal("empty bytes reported managed")
	}
	if windowsShortcutManagedBytes(takeoverA, "") {
		t.Fatal("empty expected script path reported managed")
	}

	// 无后端的公开恢复入口必须安全：外部改写或其他数据目录接管跳过，
	// 本数据目录接管才恢复为校验过的原始备份字节；快捷方式缺失时允许重建。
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
	dataDir := filepath.Join(dir, "中文 数据 A")
	dataDirB := filepath.Join(dir, "中文 数据 B")
	lnk := filepath.Join(dir, "Kimi Code.lnk")
	original := []byte{'O', 'R', 'I', 'G', 'I', 'N', 'A', 'L', 0x00, 0xff, 'B', 'Y', 'T', 'E', 'S'}
	if err := os.WriteFile(lnk, original, 0o600); err != nil {
		t.Fatal(err)
	}
	backend := &fakeShortcutBackend{shortcuts: []WindowsShortcutInfo{{Path: lnk, TargetPath: `D:\Kimi Code.exe`}}}
	cfg := WindowsLauncherConfig{DataDir: dataDir, Executable: `D:\enhanced-kimi.exe`, KimiExecutable: `D:\Kimi Code.exe`, AllowDailyInstance: true}
	if _, _, err := InstallWindowsLauncherAndShortcuts(cfg, backend); err != nil {
		t.Fatal(err)
	}
	foreign := []byte("FOREIGN-REPOINTED")
	if err := os.WriteFile(lnk, foreign, 0o600); err != nil {
		t.Fatal(err)
	}
	if state, count, err := RestoreWindowsShortcuts(dataDir); err != nil || count != 0 || state.Enabled {
		t.Fatalf("foreign shortcut restore result: state=%+v count=%d err=%v", state, count, err)
	}
	got, _ := os.ReadFile(lnk)
	if !bytes.Equal(got, foreign) {
		t.Fatalf("restore overwrote a foreign shortcut without a backend: %q", got)
	}
	_, scriptPathA, _, _ := WindowsLauncherPaths(dataDir)
	_, scriptPathB, _, _ := WindowsLauncherPaths(dataDirB)
	takeoverB = windowsShortcutTakeoverBytesForTest(scriptPathB)
	if err := os.WriteFile(lnk, takeoverB, 0o600); err != nil {
		t.Fatal(err)
	}
	if state, count, err := RestoreWindowsShortcuts(dataDir); err != nil || count != 0 || state.Enabled {
		t.Fatalf("cross-data-dir restore result: state=%+v count=%d err=%v", state, count, err)
	}
	got, _ = os.ReadFile(lnk)
	if !bytes.Equal(got, takeoverB) {
		t.Fatalf("restore overwrote another data directory's shortcut: %q", got)
	}
	takeoverA = windowsShortcutTakeoverBytesForTest(scriptPathA)
	if err := os.WriteFile(lnk, takeoverA, 0o600); err != nil {
		t.Fatal(err)
	}
	if state, count, err := RestoreWindowsShortcuts(dataDir); err != nil || count != 1 || state.Enabled {
		t.Fatalf("managed shortcut restore result: state=%+v count=%d err=%v", state, count, err)
	}
	got, _ = os.ReadFile(lnk)
	if !bytes.Equal(got, original) {
		t.Fatalf("managed shortcut was not restored from the verified backup bytes: %q", got)
	}
	// lnk 已消失：无后端恢复按重写备份内容处理（文件不存在不构成覆盖风险）。
	if err := os.Remove(lnk); err != nil {
		t.Fatal(err)
	}
	if state, count, err := RestoreWindowsShortcuts(dataDir); err != nil || count != 1 || state.Enabled {
		t.Fatalf("missing-lnk restore result: state=%+v count=%d err=%v", state, count, err)
	}
	got, _ = os.ReadFile(lnk)
	if !bytes.Equal(got, original) {
		t.Fatalf("missing lnk was not recreated from the verified backup bytes: %q", got)
	}
}

func TestWindowsShortcutMultiDataDirIsolation(t *testing.T) {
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
	dataDirA := filepath.Join(dir, "数据 A")
	dataDirB := filepath.Join(dir, "数据 B")
	lnk := filepath.Join(dir, "Kimi Code.lnk")
	original := []byte{'O', 'R', 'I', 'G', 'I', 'N', 'A', 'L', 0x00, 0xfe, 0xff, 'L', 'N', 'K'}
	if err := os.WriteFile(lnk, original, 0o600); err != nil {
		t.Fatal(err)
	}
	shortcuts := []WindowsShortcutInfo{{
		Path:             lnk,
		TargetPath:       `D:\Users\张三\AppData\Local\Programs\Kimi Code\Kimi Code.exe`,
		WorkingDirectory: `D:\Users\张三\AppData\Local\Programs\Kimi Code`,
		Location:         "desktop",
	}}
	cfgA := WindowsLauncherConfig{
		DataDir:            dataDirA,
		Executable:         `D:\Tools\enhanced-kimi.exe`,
		KimiExecutable:     shortcuts[0].TargetPath,
		AllowDailyInstance: true,
	}
	cfgB := cfgA
	cfgB.DataDir = dataDirB
	backendA := &launcherAwareShortcutBackend{fakeShortcutBackend: &fakeShortcutBackend{shortcuts: shortcuts}}
	backendB := &launcherAwareShortcutBackend{fakeShortcutBackend: &fakeShortcutBackend{shortcuts: shortcuts}}

	if _, _, err := InstallWindowsLauncherAndShortcuts(cfgA, backendA); err != nil {
		t.Fatalf("install A failed: %v", err)
	}
	_, scriptPathA, _, _ := WindowsLauncherPaths(dataDirA)
	_, scriptPathB, _, _ := WindowsLauncherPaths(dataDirB)
	managedA, err := os.ReadFile(lnk)
	if err != nil {
		t.Fatal(err)
	}
	if !windowsShortcutManagedBytes(managedA, scriptPathA) {
		t.Fatalf("install A did not write a shortcut owned by data directory A: raw=%q script=%q shim=%v", managedA, scriptPathA, windowsShortcutHasLauncherShim(managedA))
	}
	manifestA, err := ReadWindowsShortcutManifest(dataDirA)
	if err != nil || manifestA == nil || len(manifestA.Entries) != 1 {
		t.Fatalf("read A manifest: manifest=%+v err=%v", manifestA, err)
	}

	// B cannot take over a shortcut already owned by A.
	if _, _, err := InstallWindowsLauncherAndShortcuts(cfgB, backendB); err == nil || !strings.Contains(err.Error(), "其他增强数据目录") {
		t.Fatalf("install B should refuse A's shortcut, got %v", err)
	}
	got, _ := os.ReadFile(lnk)
	if !bytes.Equal(got, managedA) {
		t.Fatal("refused install B modified A's shortcut")
	}
	if manifestB, err := ReadWindowsShortcutManifest(dataDirB); err != nil || manifestB != nil {
		t.Fatalf("refused install B wrote a manifest: manifest=%+v err=%v", manifestB, err)
	}

	// Even if B's takeover bytes appear later, A's re-install and both restore
	// paths must leave B's shortcut untouched.
	takeoverB := windowsShortcutTakeoverBytesForTest(scriptPathB)
	if err := os.WriteFile(lnk, takeoverB, 0o600); err != nil {
		t.Fatal(err)
	}
	if _, _, err := InstallWindowsLauncherAndShortcuts(cfgA, backendA); err == nil || !strings.Contains(err.Error(), "其他增强数据目录") {
		t.Fatalf("re-install A should refuse B's takeover, got %v", err)
	}
	got, _ = os.ReadFile(lnk)
	if !bytes.Equal(got, takeoverB) {
		t.Fatal("A re-install overwrote B's shortcut")
	}
	manifestA, err = ReadWindowsShortcutManifest(dataDirA)
	if err != nil || manifestA == nil || len(manifestA.Entries) != 1 {
		t.Fatalf("A manifest changed after refused re-install: manifest=%+v err=%v", manifestA, err)
	}
	backupBefore, err := os.ReadFile(manifestA.Entries[0].BackupPath)
	if err != nil || !bytes.Equal(backupBefore, original) {
		t.Fatalf("A original backup changed: bytes=%x err=%v", backupBefore, err)
	}

	if state, count, err := RestoreWindowsShortcuts(dataDirA); err != nil || count != 0 || state.Enabled {
		t.Fatalf("public restore over B takeover: state=%+v count=%d err=%v", state, count, err)
	}
	got, _ = os.ReadFile(lnk)
	if !bytes.Equal(got, takeoverB) {
		t.Fatal("public restore A overwrote B's shortcut")
	}
	if err := os.WriteFile(lnk, takeoverB, 0o600); err != nil {
		t.Fatal(err)
	}
	if state, count, err := restoreWindowsShortcuts(dataDirA, backendA); err != nil || count != 0 || state.Enabled {
		t.Fatalf("backend restore over B takeover: state=%+v count=%d err=%v", state, count, err)
	}
	got, _ = os.ReadFile(lnk)
	if !bytes.Equal(got, takeoverB) {
		t.Fatal("backend restore A overwrote B's shortcut")
	}

	// A's own takeover is restored verbatim; missing shortcuts are recreated
	// from the same verified original bytes with or without a backend.
	takeoverA := windowsShortcutTakeoverBytesForTest(scriptPathA)
	if err := os.WriteFile(lnk, takeoverA, 0o600); err != nil {
		t.Fatal(err)
	}
	if state, count, err := restoreWindowsShortcuts(dataDirA, backendA); err != nil || count != 1 || state.Enabled {
		t.Fatalf("backend restore A's own takeover: state=%+v count=%d err=%v", state, count, err)
	}
	got, _ = os.ReadFile(lnk)
	if !bytes.Equal(got, original) {
		t.Fatalf("backend restore did not write back exact original bytes: %x", got)
	}
	if err := os.WriteFile(lnk, takeoverA, 0o600); err != nil {
		t.Fatal(err)
	}
	if err := os.Remove(lnk); err != nil {
		t.Fatal(err)
	}
	if state, count, err := restoreWindowsShortcuts(dataDirA, backendA); err != nil || count != 1 || state.Enabled {
		t.Fatalf("backend missing-lnk restore: state=%+v count=%d err=%v", state, count, err)
	}
	got, _ = os.ReadFile(lnk)
	if !bytes.Equal(got, original) {
		t.Fatalf("backend missing-lnk restore did not recreate exact original bytes: %x", got)
	}
	if err := os.WriteFile(lnk, takeoverA, 0o600); err != nil {
		t.Fatal(err)
	}
	if err := os.Remove(lnk); err != nil {
		t.Fatal(err)
	}
	if state, count, err := RestoreWindowsShortcuts(dataDirA); err != nil || count != 1 || state.Enabled {
		t.Fatalf("public missing-lnk restore: state=%+v count=%d err=%v", state, count, err)
	}
	got, _ = os.ReadFile(lnk)
	if !bytes.Equal(got, original) {
		t.Fatalf("public missing-lnk restore did not recreate exact original bytes: %x", got)
	}
}

// scriptLiteralFromFunction extracts the first PowerShell `const script = \`...`
// literal declared inside the given function of the platform source file.
type managedShortcutBackend struct {
	*fakeShortcutBackend
	managed bool
}

func (b *managedShortcutBackend) ShortcutStillManaged(string, string) (bool, error) {
	return b.managed, nil
}

type launcherAwareShortcutBackend struct {
	*fakeShortcutBackend
}

func (b *launcherAwareShortcutBackend) ShortcutStillManaged(lnkPath, scriptPath string) (bool, error) {
	raw, err := os.ReadFile(lnkPath)
	if errors.Is(err, os.ErrNotExist) {
		return false, nil
	}
	if err != nil {
		return false, err
	}
	return windowsShortcutManagedBytes(raw, scriptPath), nil
}

func utf16LEBytesForTest(value string) []byte {
	units := utf16.Encode([]rune(value))
	out := make([]byte, len(units)*2)
	for i, unit := range units {
		binary.LittleEndian.PutUint16(out[i*2:], unit)
	}
	return out
}

func windowsShortcutTakeoverBytesForTest(scriptPath string) []byte {
	raw := append([]byte("takeover "), utf16LEBytesForTest("WScript.exe")...)
	return append(raw, utf16LEBytesForTest(`//B //Nologo "`+scriptPath+`"`)...)
}
