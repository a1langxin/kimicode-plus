package desktop

import (
	"os"
	"reflect"
	"slices"
	"strings"
	"testing"
)

func TestWindowsPowerShellDiscoveryAndShortcutBoundaries(t *testing.T) {
	// 静态结构验证（非执行）：从源码中提取 PowerShell 脚本字面量后按
	// 语法结构断言注册表根、投影字段与 try/catch 边界。真实执行仍需
	// Windows 实机。
	source, err := os.ReadFile("cdp_platform_windows.go")
	if err != nil {
		t.Fatal(err)
	}
	installScript := scriptLiteralFromFunction(t, string(source), "func discoverWindowsKimiInstallations")
	processScript := scriptLiteralFromFunction(t, string(source), "func windowsDiscoverRawPowerShell")

	roots := quotedLiterals(installScript)
	for _, want := range []string{
		`HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*`,
		`HKCU:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*`,
		`HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*`,
		`HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*`,
		`HKCU:\Software\Microsoft\Windows\CurrentVersion\App Paths\Kimi Code.exe`,
		`HKCU:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\App Paths\Kimi Code.exe`,
		`HKLM:\Software\Microsoft\Windows\CurrentVersion\App Paths\Kimi Code.exe`,
		`HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\App Paths\Kimi Code.exe`,
		`Squirrel\Kimi Code`,
	} {
		if !slices.Contains(roots, want) {
			t.Errorf("installation discovery lost registry/squirrel literal %q", want)
		}
	}
	if !slices.Contains(roots, `^\s*Kimi\s*Code\s*$`) {
		t.Error("DisplayName filter literal drifted from ^\\s*Kimi\\s*Code\\s*$")
	}

	// 投影字段必须与 WindowsProcessInfo 的 JSON tag 逐项对应，字段改名
	// 会在编译期与测试期同时暴露。PS 投影无法判定提权状态，elevated 由
	// 原生路径填充，此处排除。
	projection := pscustomObjectKeys(processScript)
	wantKeys := jsonFieldNames(WindowsProcessInfo{})
	wantKeys = slices.DeleteFunc(wantKeys, func(key string) bool { return key == "elevated" })
	for _, key := range wantKeys {
		if !slices.Contains(projection, key) {
			t.Errorf("process discovery projection lost %q (json tags: %v)", key, wantKeys)
		}
	}
	for _, key := range projection {
		if !slices.Contains(wantKeys, key) {
			t.Errorf("process discovery projection has unknown field %q", key)
		}
	}
	tokens := scriptTokensWithBraces(processScript)
	if !slices.Contains(tokens, "GetOwnerSid") {
		t.Error("process discovery lost GetOwnerSid")
	}
	if !slices.ContainsFunc(tokens, func(tok string) bool { return strings.HasSuffix(tok, ".ParentProcessId") }) {
		t.Error("process discovery lost the ParentProcessId projection")
	}
	if slices.ContainsFunc(tokens, func(tok string) bool {
		return strings.HasPrefix(tok, ".Split(")
	}) {
		t.Error("discovery script still truncates icon paths at commas")
	}

	// P2-1（R2）：ConvertFrom-Json 的快捷方式根是带 dir/location 的对象，
	// Test-Path/Get-ChildItem 必须使用 $root.dir，禁止把对象当路径用。
	installTokens := scriptTokensWithBraces(installScript)
	if !slices.Contains(installTokens, "$root.dir") {
		t.Error("installation discovery shortcut loop lost $root.dir")
	}
	if slices.Contains(installTokens, "$root)") {
		t.Error("installation discovery still passes the shortcut root object as a path")
	}

	// P2-1（R4）：重定向桌面来源必须在 PS 侧合并 GetFolderPath，空值
	// 跳过并按规范化路径去重；两个消费点都要覆盖。
	shortcutSource, err := os.ReadFile("windows_shortcuts_backend_windows.go")
	if err != nil {
		t.Fatal(err)
	}
	listScript := scriptLiteralFromFunction(t, string(shortcutSource), "func (windowsShortcutPSBackend) ListKimiShortcuts")
	for name, script := range map[string]string{"installation": installScript, "shortcuts": listScript} {
		scriptToks := scriptTokensWithBraces(script)
		for _, want := range []string{"GetFolderPath('Desktop')", "GetFolderPath('CommonDesktopDirectory')", "$seenRoots"} {
			if !slices.ContainsFunc(scriptToks, func(tok string) bool { return strings.Contains(tok, want) }) {
				t.Errorf("%s discovery lost %q", name, want)
			}
		}
	}
	// 接管识别必须绑定本数据目录的 launcher 脚本完整路径，避免跨目录覆盖。
	managedScript := scriptLiteralFromFunction(t, string(shortcutSource), "func (windowsShortcutPSBackend) ShortcutStillManaged")
	managedTokens := scriptTokensWithBraces(managedScript)
	if !slices.ContainsFunc(managedTokens, func(tok string) bool { return strings.Contains(tok, "$env:EKD_SC_SCRIPT") }) {
		t.Error("managed recognition must compare the current data-dir launcher script path")
	}
	if !slices.ContainsFunc(managedTokens, func(tok string) bool { return strings.Contains(tok, "OrdinalIgnoreCase") }) {
		t.Error("managed recognition must compare script paths case-insensitively")
	}
	if slices.Contains(managedTokens, `'enhanced-kimi-launcher\.vbs'`) {
		t.Error("managed recognition must not match any data-dir launcher")
	}

	// 每个高风险调用必须位于 try 块内（逐进程容错），单行 try/catch 也
	// 必须按花括号配对闭合。
	for _, script := range []string{installScript, processScript} {
		unguarded := riskyCallsOutsideTry(script)
		if len(unguarded) > 0 {
			t.Errorf("script has %d risky calls outside try blocks, e.g. %q", len(unguarded), unguarded[0])
		}
	}
	if !strings.Contains(installScript, "[Environment]::ExpandEnvironmentVariables") {
		t.Error("installation discovery lost [Environment]::ExpandEnvironmentVariables")
	}

	// P2-2（R2）：恢复路径的空 icon/workdir 必须无条件写回。
	retargetScript := scriptLiteralFromFunction(t, string(shortcutSource), "func (windowsShortcutPSBackend) RetargetShortcut")
	assertUnconditionalAssignment(t, retargetScript, "$sc.WorkingDirectory", "$env:EKD_SC_WORKDIR")
	assertUnconditionalAssignment(t, retargetScript, "$sc.IconLocation", "$env:EKD_SC_ICON")
}

func TestWindowsPowerShellTryBoundaryScanner(t *testing.T) {
	// 单行 try/catch 与跨行 try/catch 混排：块内调用受保护，块外调用被
	// 标记。这是对 riskyCallsOutsideTry 花括号配对的直接回归。
	script := "try { Get-ItemProperty X } catch {}\n" +
		"Get-ChildItem Y\n" +
		"try {\n  Invoke-CimMethod Z\n} catch {}\n" +
		"try { Get-ItemProperty A } catch {}\n" +
		"foreach ($x in $xs) {\n  CreateShortcut W\n}\n"
	unguarded := riskyCallsOutsideTry(script)
	if !slices.Equal(unguarded, []string{"Get-ChildItem", "CreateShortcut"}) {
		t.Fatalf("scanner misjudged try boundaries: %v", unguarded)
	}
}

func scriptLiteralFromFunction(t *testing.T, source, fnDecl string) string {
	t.Helper()
	at := strings.Index(source, fnDecl)
	if at < 0 {
		t.Fatalf("function %q not found in platform source", fnDecl)
	}
	marker := "const script = `"
	from := strings.Index(source[at:], marker)
	if from < 0 {
		t.Fatalf("no script literal found in %q", fnDecl)
	}
	from = at + from + len(marker)
	end := strings.IndexByte(source[from:], '`')
	if end < 0 {
		t.Fatalf("unterminated script literal in %q", fnDecl)
	}
	return source[from : from+end]
}

// quotedLiterals returns every single-quoted PowerShell string literal.
func quotedLiterals(script string) []string {
	var literals []string
	for i := 0; i < len(script); i++ {
		if script[i] != '\'' {
			continue
		}
		end := strings.IndexByte(script[i+1:], '\'')
		if end < 0 {
			break
		}
		literals = append(literals, script[i+1:i+1+end])
		i += end + 1
	}
	return literals
}

// pscustomObjectKeys extracts the keys of the first [pscustomobject]@{...}
// block, coupling the test to the actual projection rather than raw text.
func pscustomObjectKeys(script string) []string {
	at := strings.Index(script, "[pscustomobject]@{")
	if at < 0 {
		return nil
	}
	body := script[at+len("[pscustomobject]@{"):]
	depth := 1
	var keys []string
	for _, line := range strings.Split(body, "\n") {
		trimmed := strings.TrimSpace(line)
		if trimmed == "" || strings.HasPrefix(trimmed, "#") {
			continue
		}
		for _, ch := range trimmed {
			switch ch {
			case '{':
				depth++
			case '}':
				depth--
			}
		}
		if depth <= 0 {
			break
		}
		if eq := strings.Index(trimmed, "="); eq > 0 {
			keys = append(keys, strings.TrimSpace(strings.TrimSuffix(strings.TrimSpace(trimmed[:eq]), ",")))
		}
	}
	return keys
}

// jsonFieldNames lists the JSON keys of a struct via its tags.
func jsonFieldNames(v any) []string {
	typ := reflect.TypeOf(v)
	var names []string
	for i := 0; i < typ.NumField(); i++ {
		tag := typ.Field(i).Tag.Get("json")
		if tag == "" || tag == "-" {
			continue
		}
		if comma := strings.Index(tag, ","); comma >= 0 {
			tag = tag[:comma]
		}
		names = append(names, tag)
	}
	return names
}

// scriptTokensWithBraces splits a script into word tokens with braces kept
// standalone even when attached to a word (`} catch {}`, `[pscustomobject]@{`),
// so brace pairing can drive the try-boundary check. PS comment lines are
// dropped: they are not code and must not participate in the boundary scan.
func scriptTokensWithBraces(script string) []string {
	var tokens []string
	var word strings.Builder
	flush := func() {
		if word.Len() > 0 {
			tokens = append(tokens, word.String())
			word.Reset()
		}
	}
	for _, line := range strings.Split(script, "\n") {
		if strings.HasPrefix(strings.TrimSpace(line), "#") {
			continue
		}
		for _, r := range line {
			switch r {
			case '{', '}':
				flush()
				tokens = append(tokens, string(r))
			case ' ', '\t', '\r':
				flush()
			default:
				word.WriteRune(r)
			}
		}
		flush()
	}
	return tokens
}

// riskyCallsOutsideTry walks the token stream pairing braces, so single-line
// `try { ... } catch {}` blocks close correctly and calls after them are no
// longer mistaken for guarded code. Every risky cmdlet call must sit inside an
// open try block.
func riskyCallsOutsideTry(script string) []string {
	risky := []string{"Get-ItemProperty", "Get-ChildItem", "Invoke-CimMethod", "CreateShortcut", "Join-Path"}
	var unguarded []string
	depth := 0
	var tryDepths []int
	prevWord := ""
	for _, tok := range scriptTokensWithBraces(script) {
		switch tok {
		case "{":
			depth++
			if prevWord == "try" {
				tryDepths = append(tryDepths, depth)
			}
			prevWord = ""
		case "}":
			if n := len(tryDepths); n > 0 && tryDepths[n-1] == depth {
				tryDepths = tryDepths[:n-1]
			}
			depth--
			prevWord = ""
		default:
			for _, call := range risky {
				if strings.Contains(tok, call) && len(tryDepths) == 0 {
					unguarded = append(unguarded, tok)
					break
				}
			}
			prevWord = strings.Trim(tok, ",;()")
		}
	}
	return unguarded
}

// assertUnconditionalAssignment checks that the script assigns the target
// field unconditionally (`field = env` without a guarding if).
func assertUnconditionalAssignment(t *testing.T, script, field, env string) {
	t.Helper()
	tokens := scriptTokensWithBraces(script)
	for i := 0; i+2 < len(tokens); i++ {
		if tokens[i] == field && tokens[i+1] == "=" && tokens[i+2] == env {
			if i > 0 && tokens[i-1] == "if" {
				t.Fatalf("%s assignment is still guarded by an if: %v", field, tokens[max(0, i-3):i+3])
			}
			return
		}
	}
	t.Fatalf("%s is not assigned from %s in the script", field, env)
}
