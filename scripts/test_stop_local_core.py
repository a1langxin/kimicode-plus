import base64
import json
import os
import shutil
import subprocess
import tempfile
import time
import unittest
from pathlib import Path


PRODUCT = Path(__file__).resolve().parents[1]
SCRIPT = PRODUCT / '结束核心运行.cmd'
EXE = 'enhanced-kimi-windows-amd64.exe'
FIXTURE = r'''
using System;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;

public static class Fixture {
    delegate bool ControlHandler(uint signal);
    [DllImport("kernel32.dll")] static extern bool SetConsoleCtrlHandler(ControlHandler handler, bool add);
    static readonly ManualResetEvent Stop = new ManualResetEvent(false);
    static readonly ControlHandler Handler = signal => signal == 1 && Stop.Set();

    public static int Main(string[] args) {
        if (args.Length == 1 && args[0] == "--version") {
            Console.WriteLine(Environment.GetEnvironmentVariable("STOP_TEST_VERSION"));
            return 0;
        }
        SetConsoleCtrlHandler(Handler, true);
        File.WriteAllText(Environment.GetEnvironmentVariable("STOP_TEST_READY"), "ready");
        Stop.WaitOne();
        return 0;
    }
}
'''


def encoded(script):
    return base64.b64encode(script.encode('utf-16-le')).decode('ascii')


@unittest.skipUnless(os.name == 'nt', 'requires Windows consoles and WMI')
class StopLocalCore(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        work = PRODUCT / 'work'
        work.mkdir(exist_ok=True)
        folder = tempfile.TemporaryDirectory(prefix='stop-core-', dir=work)
        cls.addClassCleanup(folder.cleanup)
        cls.root = Path(folder.name)
        cls.shell = Path(os.environ['SystemRoot']) / 'System32/WindowsPowerShell/v1.0/powershell.exe'
        cls.fixture = cls.root / 'fixture.exe'
        env = os.environ | {'STOP_TEST_FIXTURE': str(cls.fixture)}
        build = "$ErrorActionPreference='Stop'; Add-Type -TypeDefinition @'\n" + FIXTURE + (
            "\n'@ -OutputAssembly $env:STOP_TEST_FIXTURE -OutputType ConsoleApplication"
        )
        subprocess.run([cls.shell, '-NoProfile', '-EncodedCommand', encoded(build)], env=env,
                       check=True, timeout=25, capture_output=True)

    def setUp(self):
        folder = tempfile.TemporaryDirectory(prefix='suite + ! ', dir=self.root)
        self.addCleanup(folder.cleanup)
        self.case = Path(folder.name)
        self.script = self.case / SCRIPT.name
        shutil.copyfile(SCRIPT, self.script)
        self.release = self.case / '发行'
        self.release.mkdir()
        self.exe = self.release / EXE
        shutil.copyfile(self.fixture, self.exe)
        self.data = self.case / 'isolated appdata' / 'EnhancedKimiDesktop'
        self.data.mkdir(parents=True)
        self.runtime = self.data / 'runtime.json'
        self.env = os.environ | {'APPDATA': str(self.data.parent), 'STOP_TEST_VERSION': '0.2.31'}
        self.owned = []

    def start(self, exe=None, args=None, flags=subprocess.CREATE_NEW_CONSOLE):
        ready = self.case / f'ready-{len(self.owned)}'
        env = self.env | {'STOP_TEST_READY': str(ready)}
        startup = subprocess.STARTUPINFO(dwFlags=subprocess.STARTF_USESHOWWINDOW, wShowWindow=subprocess.SW_HIDE)
        process = subprocess.Popen([exe or self.exe, *(args if args is not None else ['--data-dir', str(self.data)])],
                                   cwd=self.case, env=env, creationflags=flags, startupinfo=startup)
        self.owned.append(process.pid)

        def cleanup():
            if process.poll() is None:
                process.kill()
            process.wait(5)

        self.addCleanup(cleanup)
        deadline = time.monotonic() + 8
        while not ready.exists():
            self.assertIsNone(process.poll(), 'isolated process exited while starting')
            self.assertLess(time.monotonic(), deadline, 'isolated process failed to start')
            time.sleep(.03)
        return process

    def record(self, pid, version=None):
        version = self.env['STOP_TEST_VERSION'] if version is None else version
        self.runtime.write_text(json.dumps({'pid': pid, 'version': version}), encoding='utf-8')

    def stop(self, check=False, answer=''):
        env = self.env | {
            'KPLUS_STOP_FILE': str(self.script), 'KPLUS_CHECK': '--check' if check else '',
            'STOP_TEST_PIDS': ','.join(map(str, self.owned)),
        }
        command = r'''
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$ProgressPreference = 'SilentlyContinue'
function Get-Process($Name, $ErrorAction) {
    Microsoft.PowerShell.Management\Get-Process -Name $Name -ErrorAction $ErrorAction |
        Where-Object { $_.Id -in ($env:STOP_TEST_PIDS -split ',') }
}
$src = [IO.File]::ReadAllText($env:KPLUS_STOP_FILE)
& ([scriptblock]::Create(($src -split '(?m)^:PowerShell\r?$',2)[1]))
exit $LASTEXITCODE
'''
        return subprocess.run([self.shell, '-NoProfile', '-OutputFormat', 'Text', '-EncodedCommand', encoded(command)],
                              env=env, input=answer, text=True, encoding='utf-8', errors='replace',
                              capture_output=True, timeout=25)

    def assert_code(self, result, expected):
        self.assertEqual(result.returncode, expected, result.stdout + result.stderr)

    def test_accepts_current_version(self):
        core = self.start()
        self.record(core.pid)
        result = self.stop(check=True)
        self.assert_code(result, 0)
        self.assertIn('检查通过', result.stdout)
        self.assertIsNone(core.poll())

    def test_accepts_legacy_version(self):
        self.env['STOP_TEST_VERSION'] = '0.2.28+local.8'
        core = self.start()
        self.record(core.pid)
        self.assert_code(self.stop(check=True), 0)
        self.assertIsNone(core.poll())

    def test_graceful_exit_leaves_other_core_running(self):
        other_exe = self.case / '发行-local.7' / EXE
        other_exe.parent.mkdir()
        shutil.copyfile(self.fixture, other_exe)
        other = self.start(exe=other_exe)
        core = self.start()
        self.record(core.pid)
        result = self.stop()
        self.assert_code(result, 0)
        self.assertIn('修改版核心已退出', result.stdout)
        self.assertEqual(core.wait(5), 0)
        self.assertIsNone(other.poll())

    def test_rejects_invalid_runtime(self):
        core = self.start()
        cases = {
            'missing': None,
            'invalid JSON': b'{',
            'wrong PID': json.dumps({'pid': core.pid + 1, 'version': '0.2.31'}).encode(),
            'text PID': json.dumps({'pid': str(core.pid), 'version': '0.2.31'}).encode(),
            'wrong version': json.dumps({'pid': core.pid, 'version': '0.2.31+local.1'}).encode(),
            'stale file': json.dumps({'pid': core.pid, 'version': '0.2.31'}).encode(),
        }
        for case, payload in cases.items():
            with self.subTest(case=case):
                if payload is not None:
                    self.runtime.write_bytes(payload)
                if case == 'stale file':
                    os.utime(self.runtime, (1_700_000_000, 1_700_000_000))
                self.assert_code(self.stop(), 1)
                self.assertIsNone(core.poll())

    def test_rejects_non_daily_arguments(self):
        cases = {
            'other data dir': ['--data-dir', str(self.case)],
            'duplicate data dir': ['--data-dir', str(self.data), '--data-dir', str(self.case)],
            'profile': ['--data-dir', str(self.data), '-host-profile=isolated'],
            'quoted flag in a value': ['--kimi-home', f'prefix --data-dir {self.data}'],
        }
        for case, args in cases.items():
            with self.subTest(case=case):
                core = self.start(args=args)
                try:
                    self.record(core.pid)
                    self.assert_code(self.stop(), 1)
                    self.assertIsNone(core.poll())
                finally:
                    core.kill()
                    core.wait(5)

    def test_refuses_when_host_is_running(self):
        host_exe = self.case / 'Kimi Code.exe'
        shutil.copyfile(self.fixture, host_exe)
        host = self.start(exe=host_exe)
        core = self.start()
        self.record(core.pid)
        self.assert_code(self.stop(), 1)
        self.assertIsNone(core.poll())
        self.assertIsNone(host.poll())

    def test_no_console_requires_confirmation(self):
        core = self.start(flags=subprocess.DETACHED_PROCESS | subprocess.CREATE_NEW_PROCESS_GROUP)
        self.record(core.pid)
        registration = self.data / 'windows-auto-attach'
        contents = json.dumps({'version': 3, 'core': str(self.exe), 'mode': 'recover'})
        registration.write_text(contents, encoding='utf-8')
        pause = self.data / 'windows-resident-paused'
        self.assert_code(self.stop(answer='\n'), 2)
        self.assertIsNone(core.poll())
        self.assertFalse(pause.exists())
        result = self.stop(answer='Y\n')
        self.assert_code(result, 0)
        self.assertIn('已按确认强制结束该核心', result.stdout)
        core.wait(5)
        self.assertRegex(pause.read_text(encoding='ascii'), r'^S-1-5-5-\d+-\d+$')
        self.assertEqual(registration.read_text(encoding='utf-8'), contents)

    def test_cmd_ascii_and_double_click_entry(self):
        self.script.read_bytes().decode('ascii')
        other_exe = self.case / 'other' / EXE
        other_exe.parent.mkdir()
        shutil.copyfile(self.fixture, other_exe)
        other = self.start(exe=other_exe)
        outputs = []
        for args in ([], ['--check']):
            with self.subTest(args=args):
                result = subprocess.run([self.script, *args], cwd=self.case, env=self.env, input='\n',
                                        text=True, encoding='utf-8', capture_output=True, timeout=12)
                self.assert_code(result, 0)
                self.assertIn('本目录的修改版核心未运行', result.stdout)
                self.assertIsNone(other.poll())
                outputs.append(result.stdout)
        self.assertTrue(outputs[0].startswith(outputs[1]))
        self.assertGreater(len(outputs[0]), len(outputs[1]))


if __name__ == '__main__':
    unittest.main()
