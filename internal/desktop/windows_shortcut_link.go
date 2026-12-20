package desktop

import (
	"bytes"
	"encoding/binary"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"unicode/utf16"
)

// windowsShortcutHasLauncherShim recognizes any takeover written by this
// product from raw bytes: the target must be wscript.exe AND the arguments must
// reference the fixed launcher script name. It is used to refuse cross-data-dir
// takeover even when the shortcut is managed by another data directory.
func windowsShortcutHasLauncherShim(raw []byte) bool {
	const hostName = "wscript.exe"
	if len(raw) == 0 {
		return false
	}
	return (bytesContainsFoldUTF16LE(raw, windowsLauncherScriptName) || bytesContainsFoldASCII(raw, windowsLauncherScriptName)) &&
		(bytesContainsFoldUTF16LE(raw, hostName) || bytesContainsFoldASCII(raw, hostName))
}

// windowsShortcutManagedBytes recognizes a takeover owned by scriptPath only.
// A shortcut pointing at another data directory's launcher shim is deliberately
// rejected so restore cannot overwrite the active owner.
func windowsShortcutManagedBytes(raw []byte, scriptPath string) bool {
	scriptPath = strings.TrimSpace(scriptPath)
	if scriptPath == "" || !windowsShortcutHasLauncherShim(raw) {
		return false
	}
	return bytesContainsFoldUTF16LE(raw, scriptPath) || bytesContainsFoldASCII(raw, scriptPath)
}

func foldASCIIByte(b byte) byte {
	if b >= 'A' && b <= 'Z' {
		return b + ('a' - 'A')
	}
	return b
}

func bytesContainsFoldASCII(haystack []byte, needle string) bool {
	n := len(needle)
	if n == 0 || len(haystack) < n {
		return false
	}
	for i := 0; i <= len(haystack)-n; i++ {
		matched := true
		for j := 0; j < n; j++ {
			if foldASCIIByte(haystack[i+j]) != foldASCIIByte(needle[j]) {
				matched = false
				break
			}
		}
		if matched {
			return true
		}
	}
	return false
}

func bytesContainsFoldUTF16LE(haystack []byte, needle string) bool {
	units := utf16.Encode([]rune(needle))
	if len(units) == 0 || len(haystack) < len(units)*2 {
		return false
	}
	fold := func(unit uint16) uint16 {
		if unit >= 'A' && unit <= 'Z' {
			return unit + ('a' - 'A')
		}
		return unit
	}
	for i := 0; i <= len(haystack)-len(units)*2; i++ {
		matched := true
		for j, want := range units {
			if fold(binary.LittleEndian.Uint16(haystack[i+j*2:])) != fold(want) {
				matched = false
				break
			}
		}
		if matched {
			return true
		}
	}
	return false
}

// windowsShortcutElevatedBytes reports the shell link RunAsUser flag
// (MS-SHLLINK LinkFlags 0x2000, header byte 0x15 bit 0x20), which Explorer
// uses for "Run as administrator". Files that are not shell links compare
// false so unknown formats never block a takeover.
func windowsShortcutElevatedBytes(raw []byte) bool {
	if len(raw) < 0x18 || raw[0] != 0x4C || raw[1] != 0x00 || raw[2] != 0x00 || raw[3] != 0x00 {
		return false
	}
	if !bytes.Equal(raw[0x04:0x14], windowsShellLinkCLSID) {
		return false
	}
	return raw[0x15]&0x20 != 0
}

var windowsShellLinkCLSID = []byte{
	0x01, 0x14, 0x02, 0x00, 0x00, 0x00, 0x00, 0x00,
	0xC0, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x46,
}

func windowsScriptHostPath() (string, error) {
	root := os.Getenv("SystemRoot")
	if root == "" {
		root = `C:\Windows`
	}
	candidates := []string{
		filepath.Join(root, "System32", "wscript.exe"),
		filepath.Join(root, "SysWOW64", "wscript.exe"),
	}
	for _, candidate := range candidates {
		if info, err := os.Stat(candidate); err == nil && info.Mode().IsRegular() {
			return candidate, nil
		}
	}
	return "", errors.New("无法定位 Windows Script Host（wscript.exe）")
}

type windowsShortcutRoot struct {
	Dir      string `json:"dir"`
	Location string `json:"location"`
}

func windowsShortcutSearchRoots() []windowsShortcutRoot {
	roots := []windowsShortcutRoot{}
	add := func(base, suffix, location string) {
		if strings.TrimSpace(base) != "" {
			roots = append(roots, windowsShortcutRoot{Dir: filepath.Join(base, suffix), Location: location})
		}
	}
	appData := os.Getenv("APPDATA")
	programData := os.Getenv("ProgramData")
	userProfile := os.Getenv("USERPROFILE")
	publicDesktop := os.Getenv("PUBLIC")
	add(appData, `Microsoft\Windows\Start Menu\Programs`, "start_menu")
	add(programData, `Microsoft\Windows\Start Menu\Programs`, "common_start_menu")
	add(userProfile, "Desktop", "desktop")
	add(publicDesktop, "Desktop", "common_desktop")
	add(appData, `Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar`, "taskbar")
	add(programData, `Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar`, "common_taskbar")
	for _, key := range []string{"OneDrive", "OneDriveConsumer", "OneDriveCommercial"} {
		if root := os.Getenv(key); root != "" {
			add(root, "Desktop", "onedrive_desktop")
			add(root, `Microsoft\Windows\Start Menu\Programs`, "onedrive_start_menu")
		}
	}
	return roots
}
