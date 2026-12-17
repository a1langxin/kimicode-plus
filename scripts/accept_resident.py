"""Use only our isolated EXE. Each explicit invocation simulates a scheduler tick."""
import sys, subprocess, time, signal, tempfile, json
from pathlib import Path
from acceptance import core_environment, core_command, remove_tree_with_retry
from local_build import BINARY as exe, WORK as work, VERSION, check_binary

sys.stdout.reconfigure(encoding='utf8')
if sys.platform != 'win32':
    sys.exit('常驻恢复验收需要 Windows 控制台')
check_binary()
root = Path(tempfile.mkdtemp(prefix='恢复 + ', dir=work)).resolve()
children=[]
try:
    env = core_environment(root)
    env.pop('GOMEMLIMIT',None)
    home=root/'kimi-home'
    config=home/'config.toml'
    config.write_bytes(b'# isolated\n')
    profile=root/'host-profile'
    profile.mkdir()
    marker=root/'windows-auto-attach'
    paused=root/'windows-resident-paused'
    runtime=root/'runtime.json'
    def register(mode='recover'):
        marker.write_text(json.dumps(dict(version=3,core=str(exe),home=str(home),profile=str(profile),mode=mode)),encoding='utf8')
    def launch(mode='recover'):
        cmd=core_command(exe,root)+['--safe-mode','--resident']
        if mode: cmd+=['--resident-task',mode]
        child=subprocess.Popen(cmd,cwd=root,env=env,creationflags=subprocess.CREATE_NEW_PROCESS_GROUP,stdout=subprocess.DEVNULL)
        children.append(child)
        return child
    def check_exit(child):
        assert child.wait(6)==0
    def ready(child):
        deadline=time.monotonic()+18
        while time.monotonic()<deadline:
            assert child.poll() is None, 'early exit'
            if runtime.is_file():
                info=json.loads(runtime.read_bytes())
                if info['pid']==child.pid:
                    assert info['version'] == VERSION, info['version']
                    return
            time.sleep(.03)
        raise AssertionError('no readiness')
    check_exit(launch())
    assert not runtime.exists()
    register()
    first=launch(); ready(first)
    for p in [launch() for i in range(3)]: check_exit(p)
    ready(first)
    print('PASS 无接入记录不启动，核心运行时三个并发触发全部退出，原 PID 不变')
    first.kill();first.wait(6)
    second=launch();ready(second)
    assert second.pid!=first.pid
    print('PASS 模拟异常退出后，下次检查启动新核心并写入新的运行记录')
    try:
        second.send_signal(signal.CTRL_BREAK_EVENT)
    except OSError as error:
        raise RuntimeError('发送正常停止信号失败，请在 Windows 控制台运行验收') from error
    check_exit(second)
    assert paused.is_file() and not runtime.exists()
    check_exit(launch());assert not runtime.exists()
    print('PASS 正常停止后，同一登录会话的后续触发不会重新拉起核心')
    manual=launch(None);ready(manual)
    assert not paused.exists()
    manual.kill();manual.wait(6)
    register('login')
    check_exit(launch());assert json.loads(runtime.read_bytes())['pid']==manual.pid
    login=launch('login');ready(login)
    marker.unlink()
    login.kill();login.wait(6)
    check_exit(launch('login'));check_exit(launch())
    assert json.loads(runtime.read_bytes())['pid']==login.pid and config.read_bytes()==b'# isolated\n'
    print('PASS 手动启动清除暂停，关闭恢复只允许登录，关闭主开关后两类旧触发都失效，隔离配置未改')
finally:
    for child in children:
        if child.poll() is None:
            child.kill();child.wait(6)
    remove_tree_with_retry(root)
