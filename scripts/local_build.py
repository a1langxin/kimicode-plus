import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from contextlib import contextmanager
from time import sleep

SRC = Path(__file__).resolve().parents[1]
WEB = SRC / 'web'
WORK = SRC / 'work'
PLUGINS = SRC.parent / 'kimi++增强插件'
VERSION = (SRC / 'VERSION').read_text(encoding='utf-8').strip()
LOCAL_VERSION = re.compile(r'(?<![\w.+-])[0-9]+\.[0-9]+\.[0-9]+(?:\+local\.[0-9]+)?(?![\w.+-])')
BINARY = WORK / 'bin' / ('enhanced-kimi-windows-amd64.exe' if os.name == 'nt' else 'enhanced-kimi')


def local_plugins():
    manifests = set(PLUGINS.glob('*/plugin.json'))
    manifests.update(path.with_name('plugin.json') for path in PLUGINS.glob('*/renderer.js'))
    if not manifests:
        raise ValueError('未发现本地插件')
    seen = set()
    for path in sorted(manifests):
        plugin = json.loads(path.read_bytes())
        name = plugin.get('id')
        if not name or name in seen or plugin.get('apiVersion') != 2:
            raise ValueError(f'插件标识缺失、重复或版本错误：{path}')
        seen.add(name)
        entries = plugin.get('entry')
        if not isinstance(entries, dict) or not entries.get('renderer'):
            raise ValueError(f'缺少 renderer：{path}')
        for entry in entries.values():
            target = (path.parent / entry).resolve()
            if not target.is_relative_to(path.parent) or not target.is_file():
                raise ValueError(f'{path} 入口无效：{entry}')
        yield path.parent, plugin


def run(*cmd, cwd=SRC):
    print('+', *cmd, flush=True)
    subprocess.run(cmd, cwd=cwd, check=True)


@contextmanager
def run_directory():
    folder = tempfile.TemporaryDirectory(dir=WORK, prefix='run-')
    try:
        yield Path(folder.name)
    finally:
        for attempt in range(7):
            try:
                folder.cleanup()
                break
            except OSError as exc:
                if getattr(exc, 'winerror', None) != 32 or attempt == 6:
                    raise
                sleep(0.1 * 2 ** attempt)


@contextmanager
def isolated():
    if WORK.resolve() != WORK:
        raise ValueError(f'隔离目录不能重定向: {WORK}')
    WORK.mkdir(exist_ok=True)
    saved = os.environ.copy()
    with run_directory() as root:
        try:
            if not (saved.get('GOCACHE') and saved.get('GOMODCACHE')) and shutil.which('go'):
                caches = subprocess.check_output(
                    ['go', 'env', '-json', 'GOCACHE', 'GOMODCACHE'], cwd=SRC,
                    env={**saved, 'GOTOOLCHAIN': 'local', 'GOWORK': 'off'})
                os.environ.update(json.loads(caches))
            for key, name in {'HOME':'home', 'USERPROFILE':'home', 'KIMI_CODE_HOME':'kimi',
                              'APPDATA':'app', 'LOCALAPPDATA':'local', 'TMP':'tmp',
                              'TEMP':'tmp', 'TMPDIR':'tmp', 'GOTMPDIR':'tmp'}.items():
                (root / name).mkdir(exist_ok=True)
                os.environ[key] = str(root / name)
            os.environ.update(GOENV='off', GOWORK='off', GOTOOLCHAIN='local', GOTELEMETRY='off',
                              GOMAXPROCS='4', CGO_ENABLED='0', PYTHONUTF8='1',
                              PYTHONOPTIMIZE='0', PYTHONDONTWRITEBYTECODE='1',
                              npm_config_cache=str(WORK / 'npm'), npm_config_audit='false',
                              npm_config_fund='false', EKD_DISABLE_OS_KEYCHAIN='1',
                              EKD_DISABLE_AUTO_UPDATE_CHECK='1')
            yield root
        finally:
            os.environ.clear()
            os.environ.update(saved)


def digest(paths):
    h = hashlib.sha256()
    for file in sorted(paths):
        if file.is_file():
            h.update(file.relative_to(SRC).as_posix().encode())
            h.update(hashlib.sha256(file.read_bytes()).digest())
    return h.hexdigest()


def npm(*args):
    run('npm.cmd' if os.name == 'nt' else 'npm', *args, cwd=WEB)


def dependencies():
    modules = WEB / 'node_modules'
    stamp = modules / '.local-inputs'
    lock = WEB / 'package-lock.json'
    package = WEB / 'package.json'
    spec = json.loads(package.read_bytes())
    expected = json.loads(lock.read_bytes())['packages']
    if any(spec.get(k) != expected[''].get(k) for k in ('dependencies', 'devDependencies', 'optionalDependencies')):
        raise ValueError('web/package.json 与 package-lock.json 的依赖声明不一致')
    key = digest([lock]) + subprocess.check_output(['node', '--version'], text=True).strip()
    installed = modules / '.package-lock.json'
    if installed.exists() and (not stamp.exists() or stamp.read_text() == key):
        actual = json.loads(installed.read_bytes())['packages']
        if (all(p in actual for p, v in expected.items() if p and not v.get('optional'))
                and all(p in expected and all(v.get(k) == expected[p].get(k) for k in ('version', 'integrity'))
                        and (WEB / p / 'package.json').is_file() for p, v in actual.items())):
            if not stamp.exists():
                stamp.write_text(key)
            return key
    npm('ci')
    stamp.write_text(key)
    return key


def web_build():
    key = dependencies()
    inputs = [WEB / 'package.json', *WEB.glob('*.ts'), *WEB.glob('tsconfig*.json')]
    for folder in (WEB / 'src', WEB / 'public', SRC / 'adapters'):
        inputs.extend(folder.rglob('*'))
    inputs.extend([SRC / 'scripts/embed_webassets.sh', Path(__file__)])
    key += digest(inputs)
    stamp = WORK / 'web-inputs'
    def outputs():
        return digest([SRC / 'internal/desktop/assets/renderer.js', SRC / 'internal/desktop/assets/provider_enhance.js',
                       *(SRC / 'internal/webassets/dist').rglob('*'),
                       *(WEB / 'dist-host').rglob('*'), *(WEB / 'dist-sdk').rglob('*')])
    if stamp.is_file() and stamp.read_text() == key + outputs():
        print('复用前端产物（输入与输出摘要一致）')
        return
    for task in ('renderer', 'host', 'sdk'):
        npm('run', 'build:' + task)
    run('sh', 'scripts/embed_webassets.sh')
    stamp.write_text(key + outputs())


def check_binary():
    if BINARY.resolve() != BINARY or not BINARY.is_file():
        raise RuntimeError(f'请先在本地构建隔离程序：{BINARY}')
    actual = subprocess.check_output([BINARY, '--version'], cwd=WORK, text=True).strip()
    if actual != VERSION:
        raise RuntimeError(f'隔离程序版本 {actual} 与 VERSION {VERSION} 不匹配')
    print('已核对隔离程序', actual, hashlib.sha256(BINARY.read_bytes()).hexdigest())


def build_core():
    if not LOCAL_VERSION.fullmatch(VERSION):
        raise ValueError(f'本地版本格式无效：{VERSION}')
    if BINARY.resolve() != BINARY:
        raise ValueError(f'拒绝写入重定向路径: {BINARY}')
    BINARY.parent.mkdir(exist_ok=True)
    run('go', 'build', '-mod=readonly', '-trimpath', '-buildvcs=false',
        '-ldflags=-s -w -X enhancedkimi/internal/server.Version=' + VERSION,
        '-o', BINARY, './cmd/enhanced-kimi')
    check_binary()


def build():
    web_build()
    run('node', 'plugins/monitor-src/build/bundle.mjs', '--check')
    build_core()


if __name__ == '__main__':
    if sys.argv[1:]:
        raise SystemExit('本地构建不接受发布参数')
    with isolated():
        build()
        run(sys.executable, 'scripts/notices.py')
        shutil.copyfile(BINARY, SRC / 'dist/enhanced-kimi')
