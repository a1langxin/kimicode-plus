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
$msg = @'
{
    "pathUnverified": "\u65e0\u6cd5\u786e\u8ba4\u589e\u5f3a\u6838\u5fc3\u7684\u6587\u4ef6\u4f4d\u7f6e\uff0c\u5df2\u505c\u6b62\u64cd\u4f5c\u3002",
    "hostRunning": "Kimi Code \u4ecd\u5728\u8fd0\u884c\u3002\u8bf7\u5148\u4fdd\u5b58\u5de5\u4f5c\uff0c\u4ece\u6258\u76d8\u5b8c\u5168\u9000\u51fa\uff0c\u7a0d\u7b49\u51e0\u79d2\u540e\u518d\u8bd5\u3002",
    "runtimeMismatch": "\u8fd0\u884c\u8bb0\u5f55\u548c\u4fee\u6539\u7248\u6838\u5fc3\u4e0d\u4e00\u81f4\uff0c\u5df2\u505c\u6b62\u64cd\u4f5c\u3002",
    "ownerMismatch": "\u65e0\u6cd5\u786e\u8ba4\u8fd9\u662f\u5f53\u524d\u7528\u6237\u7684\u65e5\u5e38\u589e\u5f3a\u6838\u5fc3\uff0c\u5df2\u505c\u6b62\u64cd\u4f5c\u3002",
    "versionUnavailable": "\u65e0\u6cd5\u8bfb\u53d6\u5f53\u524d\u53d1\u884c\u6838\u5fc3\u7684\u7248\u672c\uff0c\u5df2\u505c\u6b62\u64cd\u4f5c\u3002",
    "runtimeUnavailable": "\u6682\u65f6\u65e0\u6cd5\u6838\u5b9e\u6838\u5fc3\u8fd0\u884c\u8bb0\u5f55\uff0c\u8bf7\u7a0d\u540e\u518d\u8bd5\u3002",
    "registrationMismatch": "\u81ea\u52a8\u63a5\u5165\u767b\u8bb0\u4e0e\u5f53\u524d\u6838\u5fc3\u4e0d\u5339\u914d\uff0c\u8bf7\u5728\u539f\u7248\u672c\u7684\u300c\u72b6\u6001\u4e0e\u8bca\u65ad\u300d\u4e2d\u6838\u5bf9\u81ea\u52a8\u63a5\u5165\u3002",
    "logonUnavailable": "\u65e0\u6cd5\u6838\u5bf9\u672c\u6b21 Windows \u767b\u5f55\u3002",
    "invalidOption": "\u53cc\u51fb\u5373\u53ef\u7ed3\u675f\u6838\u5fc3\u3002\u4ec5\u68c0\u67e5\u72b6\u6001\u8bf7\u4f7f\u7528 --check\u3002",
    "noCore": "\u672c\u76ee\u5f55\u7684\u4fee\u6539\u7248\u6838\u5fc3\u672a\u8fd0\u884c\u3002",
    "otherCore": "\u53e6\u6709\u5176\u4ed6\u76ee\u5f55\u7684\u540c\u540d\u7a0b\u5e8f\u6b63\u5728\u8fd0\u884c\uff0c\u672a\u5bf9\u5176\u64cd\u4f5c\u3002",
    "multipleCores": "\u68c0\u6d4b\u5230\u591a\u4e2a\u4fee\u6539\u7248\u8fdb\u7a0b\uff0c\u8bf7\u7b49\u542f\u52a8\u6216\u66f4\u65b0\u5b8c\u6210\u540e\u518d\u8bd5\u3002",
    "identity": "\u4fee\u6539\u7248\u6838\u5fc3 PID {0}  {1}",
    "checked": "\u68c0\u67e5\u901a\u8fc7\uff0c\u672a\u7ed3\u675f\u6838\u5fc3\u3002",
    "requesting": "\u6b63\u5728\u8bf7\u6c42\u6838\u5fc3\u6b63\u5e38\u9000\u51fa\u2026",
    "notResponding": "\u6838\u5fc3\u65e0\u6cd5\u6b63\u5e38\u9000\u51fa\u3002\u5f3a\u5236\u7ed3\u675f\u53ef\u80fd\u4e22\u5931\u672a\u4fdd\u5b58\u7684\u540e\u53f0\u5de5\u4f5c\u3002",
    "confirmForce": "\u786e\u8ba4\u5df2\u4fdd\u5b58\u5de5\u4f5c\u4e14\u8981\u5f3a\u5236\u7ed3\u675f\u4e0a\u65b9\u6838\u5fc3\uff0c\u8bf7\u8f93\u5165 Y \u5e76\u56de\u8f66\u3002\u76f4\u63a5\u56de\u8f66\u53d6\u6d88\u3002",
    "confirmPrompt": "\u662f\u5426\u7ee7\u7eed",
    "cancelled": "\u5df2\u53d6\u6d88\uff0c\u672a\u5f3a\u5236\u7ed3\u675f\u3002",
    "alreadyPaused": "\u5df2\u6709\u6682\u505c\u8bb0\u5f55\uff0c\u8bf7\u6838\u5bf9\u81ea\u52a8\u6062\u590d\u8bbe\u7f6e\u540e\u518d\u8bd5\u3002",
    "timeout": "\u7b49\u5f85\u6838\u5fc3\u7ed3\u675f\u8d85\u65f6\uff0c\u8bf7\u7a0d\u540e\u91cd\u65b0\u68c0\u67e5\u3002",
    "forced": "\u5df2\u6309\u786e\u8ba4\u5f3a\u5236\u7ed3\u675f\u8be5\u6838\u5fc3\u3002",
    "recoveryUnverified": "\u6838\u5fc3\u5df2\u9000\u51fa\uff0c\u4f46\u81ea\u52a8\u6062\u590d\u53ef\u80fd\u4f1a\u91cd\u65b0\u62c9\u8d77\u5b83\u3002\u8bf7\u5728\u300c\u72b6\u6001\u4e0e\u8bca\u65ad\u300d\u4e2d\u5173\u95ed\u81ea\u52a8\u6062\u590d\u518d\u66f4\u65b0\u3002",
    "paused": "\u81ea\u52a8\u6062\u590d\u5df2\u6682\u505c\uff0c\u624b\u52a8\u542f\u52a8\u6216\u4e0b\u6b21\u767b\u5f55\u540e\u6062\u590d\u3002",
    "restarted": "\u68c0\u6d4b\u5230\u65b0\u7684\u6838\u5fc3\u8fdb\u7a0b\uff0c\u8bf7\u5148\u68c0\u67e5\u81ea\u52a8\u63a5\u5165\u8bbe\u7f6e\u3002",
    "stopped": "\u4fee\u6539\u7248\u6838\u5fc3\u5df2\u9000\u51fa\u3002",
    "settingsKept": "\u767b\u5f55\u63a5\u5165\u8bbe\u7f6e\u5df2\u4fdd\u7559\u3002\u82e5\u8981\u6362\u5230\u5176\u4ed6\u53d1\u884c\u76ee\u5f55\uff0c\u8bf7\u5148\u5728\u65e7\u7248\u300c\u72b6\u6001\u4e0e\u8bca\u65ad\u300d\u5173\u95ed\u81ea\u52a8\u63a5\u5165\u3002"
}
'@ | ConvertFrom-Json
$root = Split-Path -LiteralPath $env:KPLUS_STOP_FILE
$release = Join-Path $root ('{0}{1}' -f [char]0x53D1, [char]0x884C)
$exe = Join-Path $release 'enhanced-kimi-windows-amd64.exe'
$coreName = [IO.Path]::GetFileNameWithoutExtension($exe)
$data = Join-Path $env:APPDATA 'EnhancedKimiDesktop'
$runtime = Join-Path $data 'runtime.json'
$registration = Join-Path $data 'windows-auto-attach'
$pauseFile = Join-Path $data 'windows-resident-paused'
$session = [Diagnostics.Process]::GetCurrentProcess().SessionId

function Get-LocalCore {
    Get-Process -Name $coreName -ErrorAction SilentlyContinue | Where-Object {
        if ($_.SessionId -ne $session) { return $false }
        if (!$_.Path) { throw $msg.pathUnverified }
        [string]::Equals($_.Path, $exe, [StringComparison]::OrdinalIgnoreCase)
    }
}

function Test-CoreArguments([string]$commandLine) {
    if (!$commandLine) { return $false }
    if (!('KimiPlus.CoreArguments' -as [type])) {
        Add-Type -Name CoreArguments -Namespace KimiPlus -MemberDefinition @'
[DllImport("shell32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
static extern IntPtr CommandLineToArgvW(string commandLine, out int count);
[DllImport("kernel32.dll")] static extern IntPtr LocalFree(IntPtr ptr);
public static string[] Parse(string commandLine) {
    int count;
    IntPtr args = CommandLineToArgvW(commandLine, out count);
    if (args == IntPtr.Zero) throw new System.ComponentModel.Win32Exception();
    try {
        string[] result = new string[count];
        for (int i = 0; i < count; i++)
            result[i] = Marshal.PtrToStringUni(Marshal.ReadIntPtr(args, i * IntPtr.Size));
        return result;
    } finally { LocalFree(args); }
}
'@
    }
    $argv = [KimiPlus.CoreArguments]::Parse($commandLine)
    $dataDir = $null
    for ($i = 1; $i -lt $argv.Length; $i++) {
        $arg = [regex]::Match($argv[$i], '\A--?(?<name>[a-z-]+)(?:=(?<value>.*))?\z')
        if (!$arg.Success) { return $false }
        $name = $arg.Groups['name'].Value
        if ($name -cin 'allow-daily-instance','resident','safe-mode') { continue }
        if ($name -cnotin 'data-dir','kimi-home','port','resident-task','workspace') { return $false }
        if (!$arg.Groups['value'].Success) {
            if (++$i -ge $argv.Length) { return $false }
            $value = $argv[$i]
        } else { $value = $arg.Groups['value'].Value }
        if ($name -ceq 'data-dir') {
            if ($null -ne $dataDir) { return $false }
            $dataDir = $value
        }
    }
    return [string]::Equals($dataDir, $data, [StringComparison]::OrdinalIgnoreCase)
}

function Assert-Ready {
    if (Get-Process -Name 'Kimi Code' -ErrorAction SilentlyContinue | Where-Object SessionId -eq $session) {
        throw $msg.hostRunning
    }
    if ($core.HasExited) { throw $msg.runtimeMismatch }
    $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$($core.Id)"
    $owner = Invoke-CimMethod -InputObject $proc -MethodName GetOwnerSid
    if ($owner.ReturnValue -ne 0 -or $owner.Sid -ne [Security.Principal.WindowsIdentity]::GetCurrent().User.Value -or
        ![string]::Equals($proc.ExecutablePath, $exe, [StringComparison]::OrdinalIgnoreCase) -or
        !(Test-CoreArguments $proc.CommandLine)) {
        throw $msg.ownerMismatch
    }
    if ((([IO.File]::GetAttributes($release) -bor [IO.File]::GetAttributes($exe)) -band [IO.FileAttributes]::ReparsePoint) -ne 0) {
        throw $msg.pathUnverified
    }
    $version = & $exe --version
    if ($LASTEXITCODE -ne 0 -or $version -isnot [string] -or $version -cnotmatch '\A\d+\.\d+\.\d+(?:\+local\.\d+)?\z') {
        throw $msg.versionUnavailable
    }
    try {
        $reader = [IO.File]::OpenText($runtime)
        try {
            $record = $reader.ReadToEnd() | ConvertFrom-Json
            $written = [IO.File]::GetLastWriteTimeUtc($runtime)
        } finally { $reader.Dispose() }
    } catch { throw $msg.runtimeUnavailable }
    if ($core.HasExited -or $record -isnot [pscustomobject] -or $record.pid -isnot [int] -or
        $record.pid -ne $core.Id -or $record.version -isnot [string] -or $record.version -cne $version -or
        $written -lt $core.StartTime.ToUniversalTime() -or $written -gt [DateTime]::UtcNow) {
        throw $msg.runtimeMismatch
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
    if ($reg.version -ne 3 -or ![string]::Equals($reg.core, $exe, [StringComparison]::OrdinalIgnoreCase) -or
        $reg.mode -notin 'login','recover') {
        throw $msg.registrationMismatch
    }
    return $reg.mode -eq 'recover'
}

function Get-LogonId {
    $text = & "$env:SystemRoot\System32\whoami.exe" /logonid
    if ($LASTEXITCODE -ne 0 -or ($text -join ' ') -notmatch '\bS-1-5-5-\d+-\d+\b') { throw $msg.logonUnavailable }
    return $Matches[0]
}

try {
    if ($env:KPLUS_CHECK -and $env:KPLUS_CHECK -ne '--check') { throw $msg.invalidOption }
    $list = @(Get-LocalCore)
    if (!$list.Count) {
        Write-Host $msg.noCore
        if (Get-Process -Name $coreName -ErrorAction SilentlyContinue | Where-Object SessionId -eq $session) {
            Write-Host $msg.otherCore -ForegroundColor Yellow
        }
        exit 0
    }
    if ($list.Count -ne 1) { throw $msg.multipleCores }
    $core = $list[0]
    $null = $core.Handle  # Keep the process handle open across confirmation and exit.
    Write-Host ($msg.identity -f $core.Id, $exe)
    Assert-Ready
    $recover = Test-RecoveryEnabled
    if ($env:KPLUS_CHECK) { Write-Host $msg.checked; exit 0 }
    Write-Host $msg.requesting
    Request-ConsoleExit $core.Id
    $sent = $LASTEXITCODE -eq 0
    if (!$core.WaitForExit($(if ($sent) { 12000 } else { 500 }))) {
        Write-Host $msg.notResponding -ForegroundColor Yellow
        Write-Host $msg.confirmForce
        if ((Read-Host $msg.confirmPrompt) -ne 'Y') {
            Write-Host $msg.cancelled; exit 2
        }
        Assert-Ready
        $recover = Test-RecoveryEnabled
        if ($recover) {
            $logon = Get-LogonId
            if (Test-Path -LiteralPath $pauseFile) { throw $msg.alreadyPaused }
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
        if (!$core.WaitForExit(8000)) { throw $msg.timeout }
        Write-Host $msg.forced
    }
    if ($recover) {
        if (![IO.File]::Exists($pauseFile) -or [IO.File]::ReadAllText($pauseFile) -ne (Get-LogonId)) {
            throw $msg.recoveryUnverified
        }
        Write-Host $msg.paused
    }
    if (Get-LocalCore) { throw $msg.restarted }
    Write-Host $msg.stopped -ForegroundColor Green
    if (Test-Path -LiteralPath $registration) {
        Write-Host $msg.settingsKept
    }
    exit 0
} catch {
    Write-Host $_.Exception.Message -ForegroundColor Yellow
    exit 1
}
