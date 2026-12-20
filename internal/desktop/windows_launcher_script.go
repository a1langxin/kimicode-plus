package desktop

import (
	"encoding/binary"
	"errors"
	"fmt"
	"strconv"
	"strings"
	"unicode/utf16"
)

func escapeVBScriptString(value string) string {
	return strings.ReplaceAll(value, `"`, `""`)
}

// WindowsLaunchArguments renders the command shared by both VBScript launchers.
// It deliberately does not pin a Kimi Code path: every launch re-resolves the
// verified installation from the saved config or a live process.
func WindowsLaunchArguments(executable, dataDir, kimiHome string, debugPort int) ([]string, error) {
	if strings.TrimSpace(executable) == "" {
		return nil, errors.New("缺少增强核心可执行文件路径，无法生成 Windows 启动器")
	}
	if strings.TrimSpace(dataDir) == "" {
		return nil, errors.New("缺少增强数据目录，无法生成 Windows 启动器")
	}
	if debugPort < 0 || debugPort > 65535 {
		return nil, errors.New("Windows 启动器调试端口超出范围")
	}
	args := []string{executable, "launch", "--data-dir", dataDir, "--allow-daily-instance"}
	if strings.TrimSpace(kimiHome) != "" {
		args = append(args, "--kimi-home", kimiHome)
	}
	if debugPort > 0 {
		args = append(args, "--debug-port", strconv.Itoa(debugPort))
	}
	return args, nil
}

func windowsEscapeArguments(args []string) []string {
	escaped := make([]string, len(args))
	for i, arg := range args {
		escaped[i] = windowsEscapeArgument(arg)
	}
	return escaped
}

// windowsEscapeArgumentPortable mirrors syscall.EscapeArg (exec_windows.go
// appendEscapeArg): trailing backslashes are doubled only when the argument is
// quoted (contains a space or tab), and a run of backslashes before an
// embedded quote is flushed plus one. Keeping the algorithms identical makes
// the cross-platform rendering comparable against the real Windows syscall.
func windowsEscapeArgumentPortable(arg string) string {
	if arg == "" {
		return `""`
	}
	needsBackslash := false
	hasSpace := false
	for i := 0; i < len(arg); i++ {
		switch arg[i] {
		case '"', '\\':
			needsBackslash = true
		case ' ', '\t':
			hasSpace = true
		}
	}
	if !needsBackslash && !hasSpace {
		return arg
	}
	if !needsBackslash {
		return `"` + arg + `"`
	}
	var out strings.Builder
	if hasSpace {
		out.WriteByte('"')
	}
	slashes := 0
	for i := 0; i < len(arg); i++ {
		c := arg[i]
		switch c {
		default:
			slashes = 0
		case '\\':
			slashes++
		case '"':
			out.WriteString(strings.Repeat(`\`, slashes))
			out.WriteByte('\\')
			slashes = 0
		}
		out.WriteByte(c)
	}
	if hasSpace {
		// The loop already emitted each trailing backslash once; append one
		// more per slash so the quoted form carries 2N, exactly like the
		// syscall's final flush.
		out.WriteString(strings.Repeat(`\`, slashes))
		out.WriteByte('"')
	}
	return out.String()
}

var windowsEscapeArgument = windowsEscapeArgumentPortable

// EncodeWindowsVBScript returns the UTF-16LE BOM representation wscript.exe
// expects, preserving non-ASCII installation paths.
func EncodeWindowsVBScript(script string) ([]byte, error) {
	units := utf16.Encode([]rune(script))
	data := make([]byte, 2+len(units)*2)
	binary.LittleEndian.PutUint16(data, 0xfeff)
	for i, unit := range units {
		binary.LittleEndian.PutUint16(data[2+i*2:], unit)
	}
	return data, nil
}

func renderWindowsVBScript(args []string, exitAfter bool) string {
	var body strings.Builder
	body.WriteString("Option Explicit\r\nDim shell, cmd\r\nSet shell = CreateObject(\"WScript.Shell\")\r\n")
	for i, arg := range windowsEscapeArguments(args) {
		fmt.Fprintf(&body, "shell.Environment(\"Process\")(\"EKD_ARG_%d\") = \"%s\"\r\n", i, escapeVBScriptString(arg))
	}
	// WScript.Shell.Run 自身会对命令字符串做一次非递归环境变量展开；
	// 不再预先调用 ExpandEnvironmentStrings，避免路径中的字面 %TEMP% 被二次展开。
	body.WriteString("cmd = \"")
	for i := range args {
		if i > 0 {
			body.WriteString(" \" & \"")
		}
		fmt.Fprintf(&body, "%%EKD_ARG_%d%%", i)
	}
	body.WriteString("\"\r\n")
	if exitAfter {
		body.WriteString("WScript.Quit shell.Run(cmd, 0, True)\r\n")
	} else {
		body.WriteString("shell.Run cmd, 0, False\r\n")
	}
	return body.String()
}

// RenderWindowsLauncherVBS builds a silent VBScript launcher at a fixed path so
// Start Menu and Desktop shortcuts open Kimi Code without flashing a console.
func RenderWindowsLauncherVBS(executable, dataDir, kimiHome string, debugPort int) (string, error) {
	args, err := WindowsLaunchArguments(executable, dataDir, kimiHome, debugPort)
	if err != nil {
		return "", err
	}
	return renderWindowsVBScript(args, false), nil
}
