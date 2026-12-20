//go:build windows

package desktop

import (
	"context"
	"encoding/json"
	"strings"
)

type windowsShortcutPSBackend struct{}

func (windowsShortcutPSBackend) ListKimiShortcuts(kimiExecutable string) ([]WindowsShortcutInfo, error) {
	const script = `
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new($false)
$targetExe = $env:EKD_TARGET_EXE
$shell = New-Object -ComObject WScript.Shell
$roots = @(ConvertFrom-Json $env:EKD_SHORTCUT_ROOTS)
# Go 侧 env 根之外合并 Shell 的真实桌面位置（随“位置”页签重定向而变），
# 空值跳过并按规范化路径去重。
$shellRoots = @(
  @{ dir = [Environment]::GetFolderPath('Desktop'); location = 'desktop' },
  @{ dir = [Environment]::GetFolderPath('CommonDesktopDirectory'); location = 'common_desktop' }
)
$seenRoots = @{}
$roots = @(@($roots) + $shellRoots | Where-Object {
  if (-not $_.dir) { return $false }
  $key = $_.dir.TrimEnd('\\').ToLowerInvariant()
  if ($seenRoots.ContainsKey($key)) { return $false }
  $seenRoots[$key] = $true
  return $true
})
$found = @()
foreach ($r in $roots) {
  if (-not $r.dir -or -not (Test-Path -LiteralPath $r.dir)) { continue }
  Get-ChildItem -LiteralPath $r.dir -Filter '*.lnk' -Recurse -ErrorAction SilentlyContinue | ForEach-Object {
    try {
      $sc = $shell.CreateShortcut($_.FullName)
      $tp = [string]$sc.TargetPath
      $args = [string]$sc.Arguments
      $isKimi = ($targetExe -and $tp.Equals($targetExe, [System.StringComparison]::OrdinalIgnoreCase)) -or
                ([System.IO.Path]::GetFileName($tp).Equals('Kimi Code.exe', [System.StringComparison]::OrdinalIgnoreCase)) -or
                ($_.Name -match 'Kimi\s*Code' -and $args -match 'enhanced-kimi-launcher\.vbs')
      if ($isKimi) {
        $elevated = $false
        try {
          $bytes = [IO.File]::ReadAllBytes($_.FullName)
          if ($bytes.Length -ge 0x18) { $elevated = (($bytes[0x15] -band 0x20) -ne 0) }
        } catch {}
        $found += [pscustomobject]@{
          path = $_.FullName
          targetPath = $tp
          arguments = $args
          workingDirectory = [string]$sc.WorkingDirectory
          iconLocation = [string]$sc.IconLocation
          location = $r.location
          elevated = $elevated
        }
      }
    } catch {}
  }
}
ConvertTo-Json -InputObject $found -Depth 4 -Compress
`
	roots, err := json.Marshal(windowsShortcutSearchRoots())
	if err != nil {
		return nil, err
	}
	raw, err := runWindowsPowerShell(context.Background(), script,
		"EKD_TARGET_EXE="+kimiExecutable, "EKD_SHORTCUT_ROOTS="+string(roots))
	if err != nil {
		return nil, err
	}
	if len(raw) == 0 || string(raw) == "null" {
		return nil, nil
	}
	var list []WindowsShortcutInfo
	if err := json.Unmarshal(raw, &list); err != nil {
		var single WindowsShortcutInfo
		if sErr := json.Unmarshal(raw, &single); sErr == nil {
			return []WindowsShortcutInfo{single}, nil
		}
		return nil, err
	}
	return list, nil
}

func (windowsShortcutPSBackend) RetargetShortcut(lnkPath, targetPath, arguments, workingDir, iconLocation string) error {
	const script = `
$ErrorActionPreference = 'Stop'
$shell = New-Object -ComObject WScript.Shell
$sc = $shell.CreateShortcut($env:EKD_SC_PATH)
$sc.TargetPath = $env:EKD_SC_TARGET
$sc.Arguments = $env:EKD_SC_ARGS
# 无条件赋值：恢复路径必须把原始空值也写回（清掉接管期写入的 wscript
# workdir/icon），否则不是逐字恢复。
$sc.WorkingDirectory = $env:EKD_SC_WORKDIR
$sc.IconLocation = $env:EKD_SC_ICON
$sc.Save()
`
	_, err := runWindowsPowerShell(
		context.Background(),
		script,
		"EKD_SC_PATH="+lnkPath,
		"EKD_SC_TARGET="+targetPath,
		"EKD_SC_ARGS="+arguments,
		"EKD_SC_WORKDIR="+workingDir,
		"EKD_SC_ICON="+iconLocation,
	)
	return err
}

func (windowsShortcutPSBackend) ShortcutStillManaged(lnkPath, scriptPath string) (bool, error) {
	const script = `
$ErrorActionPreference = 'Stop'
$shell = New-Object -ComObject WScript.Shell
$sc = $shell.CreateShortcut($env:EKD_SC_PATH)
if ([IO.Path]::GetFileName($sc.TargetPath) -ine 'wscript.exe') { Write-Output 'false'; return }
# 只认指向本数据目录启动脚本的入口；其他目录的 launcher 不属于本目录接管。
if ([string]::IsNullOrWhiteSpace($env:EKD_SC_SCRIPT)) { Write-Output 'false'; return }
$expected = [IO.Path]::GetFullPath($env:EKD_SC_SCRIPT)
$managed = ([string]$sc.Arguments).Trim().EndsWith('"' + $expected + '"', [System.StringComparison]::OrdinalIgnoreCase)
Write-Output ($(if ($managed) { 'true' } else { 'false' }))
`
	raw, err := runWindowsPowerShell(context.Background(), script,
		"EKD_SC_PATH="+lnkPath, "EKD_SC_SCRIPT="+scriptPath)
	if err != nil {
		return false, err
	}
	return strings.TrimSpace(string(raw)) == "true", nil
}
