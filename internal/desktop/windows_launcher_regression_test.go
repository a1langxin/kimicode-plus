package desktop

import (
	"encoding/binary"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"testing"
	"unicode/utf16"
)

func TestWindowsRefreshFailureAndTransientErrorPreserveConfigAndConsent(t *testing.T) {
	opts := WindowsLaunchOptions{Executable: `D:\enhanced-kimi.exe`, DataDir: t.TempDir(), KimiHome: `D:\Home`, DebugPort: 9222}
	if shouldRefreshWindowsLauncher(opts, nil, errors.New("launch failed")) {
		t.Fatal("failed launch would refresh the launcher script")
	}
	if !shouldRefreshWindowsLauncher(opts, &WindowsLaunchResult{}, nil) {
		t.Fatal("successful launch would not refresh the launcher script")
	}
	if _, err := windowsLauncherScriptBytes(WindowsLaunchOptions{DataDir: opts.DataDir}); err == nil {
		t.Fatal("invalid launcher options rendered a script")
	}
	dir := t.TempDir()
	if err := RememberWindowsKimiExecutable(dir, `D:\Apps\Kimi Code.exe`); err != nil {
		t.Fatal(err)
	}
	cfg, _ := ReadWindowsLauncherConfig(dir)
	cfg.KimiHome, cfg.AllowDailyInstance = `D:\Home`, true
	raw, _ := json.Marshal(cfg)
	_, _, configPath, _ := WindowsLauncherPaths(dir)
	if err := os.WriteFile(configPath, raw, 0o600); err != nil {
		t.Fatal(err)
	}
	if err := writeAttachState(dir, map[string]any{"status": "installed", "daily": true}); err != nil {
		t.Fatal(err)
	}
	if err := recordWindowsAttachState(dir, windowsAttachTestProc(9, "now"), "error", errors.New("temporary")); err != nil {
		t.Fatal(err)
	}
	state := ReadAttachState(dir)
	if state["status"] != "error" || !WindowsRecordedDailyConsent(state) {
		t.Fatalf("transient error lost ReattachDaily consent: %+v", state)
	}
}

func TestWindowsRelativeUninstallTaskNameMatchesAbsolutePath(t *testing.T) {
	// 相对目录与绝对目录必须命中同一个计划任务名；CLI 默认值一致性由
	// cmd/enhanced-kimi 的 TestEffectiveCommandKimiHomeMatchesLauncherDefaults 覆盖。
	root := t.TempDir()
	t.Chdir(root)
	relative, err := windowsResidentTaskName("data")
	if err != nil {
		t.Fatal(err)
	}
	absolute, err := windowsResidentTaskName(filepath.Join(root, "data"))
	if err != nil || relative != absolute {
		t.Fatalf("relative uninstall targets another task: relative=%q absolute=%q err=%v", relative, absolute, err)
	}
}

// decodeWindowsVBScript validates the UTF-16LE BOM encoding that wscript.exe
// expects and decodes the script text back; test-only counterpart of
// EncodeWindowsVBScript.
func decodeWindowsVBScript(data []byte) (string, error) {
	if len(data) < 2 || data[0] != 0xff || data[1] != 0xfe {
		return "", errors.New("Windows 启动脚本不是 UTF-16LE BOM 编码")
	}
	if len(data)%2 != 0 {
		return "", errors.New("Windows 启动脚本 UTF-16LE 数据不完整")
	}
	units := make([]uint16, (len(data)-2)/2)
	for i := range units {
		units[i] = binary.LittleEndian.Uint16(data[2+i*2:])
	}
	return string(utf16.Decode(units)), nil
}
