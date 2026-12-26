@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
set "KPLUS_EXE=%~dp0enhanced-kimi-windows-amd64.exe"
set "KPLUS_VERSION=0.2.32+local.1"
if /i "%~1"=="--original" (
  set "KPLUS_EXE=%~dp0..\..\enhanced-kimi-0.2.28-windows-amd64\enhanced-kimi-windows-amd64.exe"
  set "KPLUS_VERSION=0.2.28"
  shift
)
if not exist "%KPLUS_EXE%" goto missing
powershell.exe -NoLogo -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $v=(& $env:KPLUS_EXE --version); if ($LASTEXITCODE -ne 0 -or $v -ne $env:KPLUS_VERSION) {exit 3}; Write-Host $env:KPLUS_EXE $v; if (Get-Process -Name 'Kimi Code','enhanced-kimi*' -ErrorAction SilentlyContinue) {exit 2}; $marker=Join-Path $env:APPDATA 'EnhancedKimiDesktop\windows-auto-attach'; if (Test-Path -LiteralPath $marker) {if ($env:KPLUS_VERSION -eq '0.2.28') {exit 2}; try {$r=Get-Content -LiteralPath $marker -Raw -Encoding UTF8 | ConvertFrom-Json} catch {exit 2}; $dir=$env:KIMI_CODE_HOME; if (!$dir) {$dir=Join-Path $env:USERPROFILE '.kimi-code'}; if ($r.version -ne 3 -or $r.core -ne $env:KPLUS_EXE -or $r.home -ne $dir -or $r.profile -ne '' -or $r.mode -notin @('login','recover')) {exit 2}}; exit 0"
set "CHECK=%errorlevel%"
if /i "%~1"=="--check" exit /b %CHECK%
if "%CHECK%"=="2" goto busy
if not "%CHECK%"=="0" goto missing
if "%KPLUS_VERSION%"=="0.2.28" set "GOMEMLIMIT=768MiB"
set "EKD_DISABLE_AUTO_UPDATE_CHECK=1"
"%KPLUS_EXE%" launch --allow-daily-instance
if errorlevel 1 goto failed
exit /b 0
:busy
echo 已停止启动。当前窗口、增强进程或自动接入仍在运行。
echo 先保存工作。请按同目录的「使用说明.txt」切换，避免复用旧核心。
goto end
:missing
echo 未找到所选版本，或未能确认版本和运行状态。请检查文件位置与版本。
goto end
:failed
echo 启动未完成。请保留上方错误信息，按「使用说明.txt」检查启动路径。
:end
pause
exit /b 1
