//go:build windows

package desktop

import (
	"context"
	"path/filepath"
	"syscall"
	"time"
)

// Variables from the machine or the caller are passed as data, never spliced
// into the command. Do not overwrite an unrelated or unrecognized task.
const residentTaskScript = `
$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
$name=$env:EKD_TASK_NAME
$mode=$env:EKD_TASK_MODE
$previous=$env:EKD_TASK_PREVIOUS
$identity=[Security.Principal.WindowsIdentity]::GetCurrent()
$user=$identity.Name
$owners=@($user,$identity.User.Value,$env:USERNAME)
$hostExe=$env:EKD_TASK_HOST
function Read-ResidentTask {
  try { $task=Get-ScheduledTask -TaskName $name -TaskPath '\' -ErrorAction Stop }
  catch { if ($_.FullyQualifiedErrorId -like 'CmdletizationQuery_NotFound*') { return }; throw }
  if (!$task) { return }
  if ($task.Actions.Count -ne 1 -or $task.Actions[0].Execute -ne $hostExe -or
      $task.Actions[0].WorkingDirectory -ne $env:EKD_TASK_DIR -or $task.Actions[0].Arguments -ne $env:EKD_TASK_ARGS -or
      $task.Principal.UserId -notin $owners -or $task.Principal.RunLevel -ne 'Limited' -or
      $task.Principal.LogonType -ne 'Interactive' -or $task.Settings.MultipleInstances -ne 'IgnoreNew') { throw 'Unexpected login task owner or action' }
  $logins=@($task.Triggers | Where-Object { $_.CimClass.CimClassName -eq 'MSFT_TaskLogonTrigger' -and $_.UserId -in $owners })
  $timers=@($task.Triggers | Where-Object { $_.Id -in @('KimiPlusLocal1m','KimiPlusRecovery1m') -and $_.CimClass.CimClassName -eq 'MSFT_TaskTimeTrigger' -and $_.Repetition.Interval -eq 'PT1M' -and !$_.Repetition.Duration })
  if ($logins.Count -ne 1 -or $timers.Count -gt 1 -or $task.Triggers.Count -ne (1+$timers.Count)) { throw 'Unexpected login triggers' }
  return $task
}
function Confirm-ResidentMode($task,$expected) {
  if (!$task -or !$task.Settings.Enabled -or $task.Settings.RestartCount -gt 0 -or
      @($task.Triggers | Where-Object { !$_.Enabled }).Count -or
      @($task.Triggers | Where-Object { $_.Id -eq 'KimiPlusRecovery1m' }).Count -or
      $task.Triggers.Count -ne (1+[int]($expected -eq 'recover'))) { throw 'Login task settings did not match' }
}
$old=Read-ResidentTask
if ($mode -eq 'remove') {
  if ($old) {
    Unregister-ScheduledTask -TaskName $name -TaskPath '\' -Confirm:$false
    if (Read-ResidentTask) { throw 'Login task was not removed' }
  }
  return
}
if ($mode -notin @('login','recover') -or !(Test-Path -LiteralPath $hostExe -PathType Leaf)) { throw 'Invalid mode or Windows Script Host unavailable' }
if ($previous -eq 'none') {
  if ($old) { throw 'Login task already exists' }
} else { Confirm-ResidentMode $old $previous }
$triggers=@(New-ScheduledTaskTrigger -AtLogOn -User $user)
if ($mode -eq 'recover') {
  $timer=New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 1)
  $timer.Id='KimiPlusLocal1m'
  $triggers+=$timer
}
$changed=$false
try {
  if ($old) {
    Set-ScheduledTask -TaskName $name -TaskPath '\' -Trigger $triggers | Out-Null
  } else {
    $action=New-ScheduledTaskAction -Execute $hostExe -Argument $env:EKD_TASK_ARGS -WorkingDirectory $env:EKD_TASK_DIR
    $principal=New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive -RunLevel Limited
    $settings=New-ScheduledTaskSettingsSet -ExecutionTimeLimit ([TimeSpan]::Zero) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew
    Register-ScheduledTask -TaskName $name -TaskPath '\' -Action $action -Trigger $triggers -Principal $principal -Settings $settings | Out-Null
  }
  $changed=$true
  Confirm-ResidentMode (Read-ResidentTask) $mode
} catch {
  if ($changed) {
    if ($old) { Set-ScheduledTask -TaskName $name -TaskPath '\' -Trigger $old.Triggers | Out-Null }
    else { Unregister-ScheduledTask -TaskName $name -TaskPath '\' -Confirm:$false }
  }
  throw
}
`

var runResidentTask = runWindowsPowerShell

func windowsResidentTask(c AttachConfig, mode, previous string) error {
	name, err := windowsResidentTaskName(c.DataDir)
	if err != nil {
		return err
	}
	return windowsResidentTaskNamed(name, c, mode, previous)
}

func windowsResidentTaskNamed(name string, c AttachConfig, mode, previous string) error {
	ctx, cancel := context.WithTimeout(context.Background(), 15*time.Second)
	defer cancel()
	host, err := windowsScriptHostPath()
	if err != nil {
		return err
	}
	dir, err := filepath.Abs(c.DataDir)
	if err != nil {
		return err
	}
	args := "//B //Nologo " + syscall.EscapeArg(windowsResidentScript(dir))
	if mode == "" {
		mode = "remove"
	}
	if previous == "" {
		previous = "none"
	}
	_, err = runResidentTask(ctx, residentTaskScript, "EKD_TASK_NAME="+name, "EKD_TASK_MODE="+mode, "EKD_TASK_PREVIOUS="+previous, "EKD_TASK_HOST="+host, "EKD_TASK_DIR="+dir, "EKD_TASK_ARGS="+args)
	return err
}
