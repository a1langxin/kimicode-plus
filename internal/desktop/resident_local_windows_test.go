//go:build windows

package desktop

import (
	"bytes"
	"context"
	"errors"
	"os"
	"path/filepath"
	"runtime/debug"
	"strings"
	"testing"
)

func mockResident(t *testing.T) (AttachConfig, *NativeService, *[]string) {
	t.Helper()
	dir := t.TempDir()
	c := AttachConfig{DataDir: dir, KimiHome: filepath.Join(dir, "测试 家目录"), Executable: filepath.Join(dir, "本地版 core.exe"), PairingToken: "never-copy-this"}
	s := &NativeService{}
	s.UseAttach(c)
	saved := runResidentTask
	t.Cleanup(func() { runResidentTask = saved })
	var calls []string
	runResidentTask = func(_ context.Context, script string, env ...string) ([]byte, error) {
		if script != residentTaskScript || !strings.Contains(strings.Join(env, "\n"), "EKD_TASK_DIR="+dir+"\n") {
			t.Fatal("unexpected task")
		}
		for _, e := range env {
			if strings.HasPrefix(e, "EKD_TASK_MODE=") {
				calls = append(calls, strings.TrimPrefix(e, "EKD_TASK_MODE="))
			}
		}
		return nil, nil
	}
	return c, s, &calls
}
func option(name string, on bool) map[string]any {
	return map[string]any{"residentOption": name, "enabled": on}
}
func TestLocalResidentConsent(t *testing.T) {
	c, s, calls := mockResident(t)
	if _, err := s.enableAttach(t.Context(), nil); !errors.Is(err, ErrConsentRequired) {
		t.Fatal(err)
	}
	if _, err := s.enableAttach(t.Context(), option("recovery", true)); err == nil {
		t.Fatal("stale request enabled login")
	}
	if len(*calls) != 0 || windowsAutoAttachEnabled(c.DataDir) {
		t.Fatal("wrote before consent")
	}
	if _, err := s.enableAttach(t.Context(), map[string]any{"allowDailyInstance": true}); err != nil {
		t.Fatal(err)
	}
	b, _ := os.ReadFile(windowsAutoAttachMarker(c.DataDir))
	if bytes.Contains(b, []byte(c.PairingToken)) || !ResidentTaskAllowed(c, "recover") || ResidentTaskAllowed(c, "login") {
		t.Fatal("invalid registration")
	}
	for _, field := range []string{"exe", "home", "profile"} {
		other := c
		switch field {
		case "exe":
			other.Executable += ".old"
		case "home":
			other.KimiHome += "-other"
		case "profile":
			other.Profile = c.DataDir
		}
		if ResidentTaskAllowed(other, "recover") {
			t.Fatal(field)
		}
		if _, err := changeResidentOption(other, option("recovery", false)); err == nil {
			t.Fatal(field)
		}
	}
	for _, on := range []bool{false, false, true} {
		got, err := s.enableAttach(t.Context(), option("recovery", on))
		if err != nil {
			t.Fatal(err)
		}
		if got["windowsResident"].(map[string]any)["recovery"] != on || ResidentTaskAllowed(c, "recover") != on || ResidentTaskAllowed(c, "login") == on {
			t.Fatal(got)
		}
	}
	if _, err := s.disableAttach(); err != nil {
		t.Fatal(err)
	}
	if _, err := s.enableAttach(t.Context(), option("recovery", true)); err == nil {
		t.Fatal("late update revived task")
	}
	if windowsAutoAttachEnabled(c.DataDir) || ResidentTaskAllowed(c, "recover") {
		t.Fatal("disabled")
	}
	if _, err := os.Stat(windowsResidentScript(c.DataDir)); !os.IsNotExist(err) {
		t.Fatal(err)
	}
	if strings.Join(*calls, ",") != "recover,login,recover,remove" {
		t.Fatal(*calls)
	}
}
func TestLocalResidentPauseAndLegacy(t *testing.T) {
	c, _, calls := mockResident(t)
	path := windowsAutoAttachMarker(c.DataDir)
	if err := os.WriteFile(path, []byte("silent-v2\n"), 0600); err != nil {
		t.Fatal(err)
	}
	if _, err := installWindowsResident(c); err == nil || !autoAttachStatusPlatform(c.DataDir).NeedsMigration || len(*calls) != 0 || ResidentTaskAllowed(c, "recover") {
		t.Fatal("old registration")
	}
	if err := os.Remove(path); err != nil {
		t.Fatal(err)
	}
	if _, err := installWindowsResident(c); err != nil {
		t.Fatal(err)
	}
	if err := PauseResident(c); err != nil {
		t.Fatal(err)
	}
	if ResidentTaskAllowed(c, "recover") {
		t.Fatal("restarted after normal stop")
	}
	if err := os.WriteFile(pausePath(c.DataDir), []byte("old-logon"), 0600); err != nil {
		t.Fatal(err)
	}
	if !ResidentTaskAllowed(c, "recover") {
		t.Fatal("new login blocked")
	}
	if err := StartResidentOptions(c); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { applyMemoryProtection(false) })
	if _, err := os.Stat(pausePath(c.DataDir)); !os.IsNotExist(err) {
		t.Fatal("pause not cleared")
	}
	if err := os.WriteFile(windowsResidentScript(c.DataDir), []byte("modified"), 0600); err != nil {
		t.Fatal(err)
	}
	if _, err := changeResidentOption(c, option("recovery", false)); err == nil {
		t.Fatal("foreign script")
	}
}
func TestLocalResidentRollback(t *testing.T) {
	c, _, _ := mockResident(t)
	runner := runResidentTask
	fail := func(context.Context, string, ...string) ([]byte, error) { return nil, errors.New("test error") }
	runResidentTask = fail
	if _, err := installWindowsResident(c); err == nil || windowsAutoAttachEnabled(c.DataDir) {
		t.Fatal("failed install enabled task")
	}
	if _, err := os.Stat(windowsResidentScript(c.DataDir)); !os.IsNotExist(err) {
		t.Fatal("failed install left files")
	}
	runResidentTask = runner
	if _, err := installWindowsResident(c); err != nil {
		t.Fatal(err)
	}
	runResidentTask = fail
	if _, err := changeResidentOption(c, option("recovery", false)); err == nil || !registeredScriptMatches(c, "recover") || !ResidentTaskAllowed(c, "recover") {
		t.Fatal("did not roll back failed task change")
	}
	if err := removeWindowsResident(c.DataDir); err == nil || !windowsAutoAttachEnabled(c.DataDir) {
		t.Fatal("unregister failure masked")
	}
}
func TestLocalResidentMemory(t *testing.T) {
	c, s, calls := mockResident(t)
	old := inheritedMemoryLimit
	t.Cleanup(func() { inheritedMemoryLimit = old; debug.SetMemoryLimit(old) })
	for _, env := range []int64{512 << 20, 1 << 30, 1<<63 - 1} {
		inheritedMemoryLimit = env
		for _, on := range []bool{true, false, true} {
			if _, err := s.enableAttach(t.Context(), option("memory", on)); err != nil {
				t.Fatal(err)
			}
			want := env
			if on {
				want = min(env, 768<<20)
			}
			if debug.SetMemoryLimit(-1) != want || memoryProtection(c.DataDir) != on {
				t.Fatal("immediate", on)
			}
			debug.SetMemoryLimit(env)
			if err := StartResidentOptions(c); err != nil || debug.SetMemoryLimit(-1) != want {
				t.Fatal("restart", err)
			}
		}
	}
	if len(*calls) > 0 || windowsAutoAttachEnabled(c.DataDir) {
		t.Fatal("memory toggled login")
	}
}

// Only the in-memory New-* object constructors are real. Rename all scheduler
// reads/writes to fixture functions before allowing PowerShell to run.
func TestLocalResidentScript(t *testing.T) {
	c, _, _ := mockResident(t)
	fake := residentTaskScript
	for _, verb := range []string{"Unregister", "Register", "Get", "Set"} {
		name := verb + "-ScheduledTask"
		fake = strings.ReplaceAll(fake, name, verb+"-FixtureTask")
	}
	if strings.Contains(strings.ToLower(strings.ReplaceAll(fake, "New-ScheduledTask", "")), "-scheduledtask") {
		t.Fatal("live scheduler command")
	}
	runResidentTask = func(ctx context.Context, _ string, env ...string) ([]byte, error) {
		script := `$ErrorActionPreference='Stop'
$script:task=$null
function Get-FixtureTask($TaskName,$TaskPath,$ErrorAction) { return $script:task }
function Register-FixtureTask($TaskName,$TaskPath,$Action,$Trigger,$Principal,$Settings) {
  if ($script:task -or $TaskPath -ne '\' -or $TaskName -notmatch '^KimiCodePlus-[a-f0-9]{16}$') {throw 'bad registration'}
  $script:task=[pscustomobject]@{Actions=@($Action);Triggers=$Trigger;Principal=$Principal;Settings=$Settings}
}
function Unregister-FixtureTask($TaskName,$TaskPath,[switch]$Confirm) { $script:task=$null }
function Set-FixtureTask($TaskName,$TaskPath,$Trigger) {
  if ($script:breakOnce) { $script:breakOnce=$false; $Trigger=@() }
  $script:task=[pscustomobject]@{Actions=$script:task.Actions;Triggers=$Trigger;Principal=$script:task.Principal;Settings=$script:task.Settings}
}
function Invoke-FixtureChange {
` + fake + `
}
Invoke-FixtureChange
if ($script:task.Triggers.Count -ne 2) { throw 'missing recovery' }
$env:EKD_TASK_PREVIOUS='recover'
$env:EKD_TASK_MODE='login'
$script:breakOnce=$true
$failed=$false
try { Invoke-FixtureChange } catch { $failed=$true }
if (!$failed -or $script:task.Triggers.Count -ne 2) { throw 'readback rollback failed' }
Invoke-FixtureChange
if ($script:task.Triggers.Count -ne 1) { throw 'unexpected timer' }
$env:EKD_TASK_PREVIOUS='login'
$env:EKD_TASK_MODE='recover'
Invoke-FixtureChange
$env:EKD_TASK_MODE='remove'
$env:EKD_TASK_ARGS+=' changed'
$failed=$false
try { Invoke-FixtureChange } catch { $failed=$true }
if (!$failed -or !$script:task) { throw 'foreign task removed' }
$env:EKD_TASK_ARGS=$script:task.Actions[0].Arguments
Invoke-FixtureChange
if ($script:task) { throw 'task not removed' }
`
		return runWindowsPowerShell(ctx, script, env...)
	}
	if err := windowsResidentTask(c, "recover", ""); err != nil {
		t.Fatal(err)
	}
}
