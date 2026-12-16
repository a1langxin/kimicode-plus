@echo off
setlocal DisableDelayedExpansion
chcp 65001 >nul
set "KPLUS_STOP_FILE=%~f0"
set "KPLUS_CHECK=%~1"
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -Command "$src=[IO.File]::ReadAllText($env:KPLUS_STOP_FILE); & ([scriptblock]::Create(($src -split '(?m)^:PowerShell\r?$',2)[1])); exit $LASTEXITCODE"
set "result=%errorlevel%"
if not defined KPLUS_CHECK pause
exit /b %result%

:PowerShell
$ErrorActionPreference = 'Stop'
$root = Split-Path -LiteralPath $env:KPLUS_STOP_FILE
$data = Join-Path $env:APPDATA 'EnhancedKimiDesktop'
$runtime = Join-Path $data 'runtime.json'
$registration = Join-Path $data 'windows-auto-attach'
$pauseFile = Join-Path $data 'windows-resident-paused'
$session = [Diagnostics.Process]::GetCurrentProcess().SessionId

function Get-LocalCore {
    Get-Process -Name 'enhanced-kimi-windows-amd64' -ErrorAction SilentlyContinue | Where-Object {
        if ($_.SessionId -ne $session) { return $false }
        if (!$_.Path) { throw '无法确认增强核心的文件位置，已停止操作。' }
        $dir = [IO.Directory]::GetParent($_.Path)
        $dir.Parent.FullName -eq $root -and $dir.Name -match '^发行(-local\.\d+)?$'
    }
}

function Assert-Ready {
    if (Get-Process -Name 'Kimi Code' -ErrorAction SilentlyContinue | Where-Object SessionId -eq $session) {
        throw 'Kimi Code 仍在运行。请先保存工作，从托盘完全退出，稍等几秒后再试。'
    }
    try { $record = [IO.File]::ReadAllText($runtime) | ConvertFrom-Json }
    catch { throw '暂时无法核实核心运行记录，请稍后再试。' }
    if ($core.HasExited -or $record.pid -ne $core.Id -or $record.version -notmatch '\+local\.\d+$' -or
        [IO.File]::GetLastWriteTimeUtc($runtime) -lt $core.StartTime.ToUniversalTime()) {
        throw '运行记录和修改版核心不一致，已停止操作。'
    }
}

# A separate helper can join the core console without disconnecting this window.
function Request-ConsoleExit($targetId) {
    & "$PSHOME\powershell.exe" -NoLogo -NoProfile -NonInteractive -OutputFormat Text -Command {
        param($targetId)
        $ProgressPreference = 'SilentlyContinue'
        $ErrorActionPreference = 'Stop'
        Add-Type -Name CoreConsole -Namespace KimiPlus -MemberDefinition @'
[DllImport("kernel32.dll")] static extern bool FreeConsole();
[DllImport("kernel32.dll")] static extern bool AttachConsole(uint id);
[DllImport("kernel32.dll")] static extern uint GetConsoleProcessList([Out] uint[] ids, uint size);
[DllImport("kernel32.dll")] static extern bool GenerateConsoleCtrlEvent(uint signal, uint group);
delegate bool Handler(uint signal);
static readonly Handler IgnoreBreak = signal => signal == 1;
[DllImport("kernel32.dll")] static extern bool SetConsoleCtrlHandler(Handler handler, bool add);
public static bool Request(uint target, uint self) {
    FreeConsole();
    if (!AttachConsole(target)) return false;
    try {
        if (!SetConsoleCtrlHandler(IgnoreBreak, true)) return false;
        // Group zero reaches the whole console. Refuse any shared console.
        uint[] ids = new uint[2];
        if (GetConsoleProcessList(ids, 2) != 2 || Array.IndexOf(ids, target) < 0 || Array.IndexOf(ids, self) < 0) return false;
        return GenerateConsoleCtrlEvent(1, 0);
    } finally { FreeConsole(); }
}
'@
        if ([KimiPlus.CoreConsole]::Request($targetId, $PID)) { exit 0 }
        exit 1
    } -Args $targetId
}

# Use the core's own per-logon pause format. Never edit login tasks or preferences.
function Test-RecoveryEnabled {
    if (!(Test-Path -LiteralPath $registration)) { return $false }
    $reg = [IO.File]::ReadAllText($registration) | ConvertFrom-Json
    if ($reg.version -ne 3 -or $reg.core -ne $exe -or $reg.mode -notin 'login','recover') {
        throw '自动接入登记与当前核心不匹配，请在原版本的「状态与诊断」中核对自动接入。'
    }
    return $reg.mode -eq 'recover'
}

function Get-LogonId {
    $text = & "$env:SystemRoot\System32\whoami.exe" /logonid
    if ($LASTEXITCODE -ne 0 -or ($text -join ' ') -notmatch '\bS-1-5-5-\d+-\d+\b') { throw '无法核对本次 Windows 登录。' }
    return $Matches[0]
}

try {
    if ($env:KPLUS_CHECK -and $env:KPLUS_CHECK -ne '--check') { throw '双击即可结束核心。仅检查状态请使用 --check。' }
    $list = @(Get-LocalCore)
    if (!$list.Count) {
        Write-Host '本目录的修改版核心未运行。'
        if (Get-Process -Name 'enhanced-kimi-windows-amd64' -ErrorAction SilentlyContinue | Where-Object SessionId -eq $session) {
            Write-Host '另有其他目录的同名程序正在运行，未对其操作。' -ForegroundColor Yellow
        }
        exit 0
    }
    if ($list.Count -ne 1) { throw '检测到多个修改版进程，请等启动或更新完成后再试。' }
    $core = $list[0]
    $null = $core.Handle  # Keep the process handle open across confirmation and exit.
    $exe = $core.Path
    Write-Host ('修改版核心 PID {0}  {1}' -f $core.Id, $exe)
    Assert-Ready
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$($core.Id)"
    $owner = Invoke-CimMethod -InputObject $proc -MethodName GetOwnerSid
    $dirPattern = '(?:^|\s)--data-dir(?:\s+|=)"?' + [regex]::Escape($data) + '"?(?:\s|$)'
    if ($owner.Sid -ne [Security.Principal.WindowsIdentity]::GetCurrent().User.Value -or
        $proc.ExecutablePath -ne $exe -or $proc.CommandLine -notmatch $dirPattern -or $proc.CommandLine -match '\s--host-profile\b') {
        throw '无法确认这是当前用户的日常增强核心，已停止操作。'
    }
    $recover = Test-RecoveryEnabled
    if ($env:KPLUS_CHECK) { Write-Host '检查通过，未结束核心。'; exit 0 }
    Write-Host '正在请求核心正常退出…'
    Request-ConsoleExit $core.Id
    $sent = $LASTEXITCODE -eq 0
    if (!$core.WaitForExit($(if ($sent) { 12000 } else { 500 }))) {
        Write-Host '核心无法正常退出。强制结束可能丢失未保存的后台工作。' -ForegroundColor Yellow
        Write-Host '确认已保存工作且要强制结束上方核心，请输入 Y 并回车。直接回车取消。'
        if ((Read-Host '是否继续') -ne 'Y') {
            Write-Host '已取消，未强制结束。'; exit 2
        }
        Assert-Ready
        $recover = Test-RecoveryEnabled
        if ($recover) {
            $logon = Get-LogonId
            if (Test-Path -LiteralPath $pauseFile) { throw '已有暂停记录，请核对自动恢复设置后再试。' }
            $temp = Join-Path $data ([IO.Path]::GetRandomFileName())
            try {
                [IO.File]::WriteAllText($temp, $logon, [Text.Encoding]::ASCII)
                [IO.File]::Move($temp, $pauseFile)
            } finally { [IO.File]::Delete($temp) }
        }
        try { Assert-Ready; $core.Kill() }
        catch {
            if ($recover -and !$core.HasExited -and [IO.File]::ReadAllText($pauseFile) -eq $logon) { [IO.File]::Delete($pauseFile) }
            throw
        }
        if (!$core.WaitForExit(8000)) { throw '等待核心结束超时，请稍后重新检查。' }
        Write-Host '已按确认强制结束该核心。'
    }
    if ($recover) {
        if (![IO.File]::Exists($pauseFile) -or [IO.File]::ReadAllText($pauseFile) -ne (Get-LogonId)) {
            throw '核心已退出，但自动恢复可能会重新拉起它。请在「状态与诊断」中关闭自动恢复再更新。'
        }
        Write-Host '自动恢复已暂停，手动启动或下次登录后恢复。'
    }
    if (Get-LocalCore) { throw '检测到新的核心进程，请先检查自动接入设置。' }
    Write-Host '修改版核心已退出。' -ForegroundColor Green
    if (Test-Path -LiteralPath $registration) {
        Write-Host '登录接入设置已保留。若要换到其他发行目录，请先在旧版「状态与诊断」关闭自动接入。'
    }
    exit 0
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Yellow
    exit 1
}
