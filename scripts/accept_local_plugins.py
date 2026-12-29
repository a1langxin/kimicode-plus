import json, shutil, sys, tempfile, subprocess
from pathlib import Path
from acceptance import Core, remove_tree_with_retry
from local_build import BINARY as exe, SRC, WORK, check_binary, local_plugins


UPDATE_ENTRIES = {
    'kimipp.mcp': {'renderer': 'renderer.js'},
    'kimipp.git': {'renderer': 'renderer.js', 'settings': 'settings.js'},
    'kimipp.image-preview': {'renderer': 'renderer.js'},
    'kimipp.models': {'renderer': 'renderer.js'},
    'kimipp.skills': {'renderer': 'renderer.js'},
    'kimipp.token-budget-reminder': {'renderer': 'renderer.js'},
    'kimipp.hooks': {'renderer': 'renderer.js'},
    'kimipp.session-title': {'renderer': 'renderer.js', 'settings': 'settings.js'},
    'kimipp.table-preview': {'renderer': 'renderer.js'},
}


def install_enabled(core, root, manifest):
    preview = core.request('/plugins/preview', {'root': str(root)})
    assert preview['id'] == manifest['id']
    grants = [cap for cap in preview['capabilities'] if cap not in preview.get('privilegedCapabilities', [])]
    local = core.request('/plugins/install', {'root': str(root), 'packageDigest': preview['packageDigest'],
                                              'capabilities': grants}, expected=201)
    assert local['id'] == preview['id'] and local['source'] == 'LOCAL'
    base = '/plugins/' + local['id']
    assert core.request(base + '/enable', {})['state'] == 'ENABLED'
    if manifest['id'] in UPDATE_ENTRIES:
        assert manifest['entry'] == UPDATE_ENTRIES[manifest['id']]
        extra_files = ['assets/core.mjs'] if manifest['id'] == 'kimipp.session-title' else []
        for entry in [*manifest['entry'].values(), *extra_files]:
            asset = core.request(base + '/assets/' + entry)
            assert asset['version'] == manifest['version']
            assert asset['source'].encode('utf-8') == (root / entry).read_bytes()
    return base


def check_local_update(core, root, manifest):
    renderer = root / manifest['entry']['renderer']
    renderer.write_bytes(b'export function activate() { return undefined; }\n')
    scan = core.request('/plugins/updates/local', {})
    assert not scan.get('warnings'), scan['warnings']
    items = {item['id']: item for item in scan['items']}
    agent = items['kimicode-plus.agent-config']
    assert agent['bundled'] and Path(agent['root']) == SRC / 'plugins/agent-config'
    assert not agent['changed'] and not agent.get('problem'), agent
    row = items[manifest['id']]
    assert row['enabled'] and row['changed'] and not row['review'] and Path(row['root']) == root, row
    assert row['version'] == row['preview']['version'] == manifest['version']
    request = {key: row[key] for key in ('id', 'revision', 'root')}
    updated = core.request('/plugins/updates/local-apply', dict(request, packageDigest=row['preview']['packageDigest']))
    assert updated['state'] == 'ENABLED' and updated['revision'] > row['revision']
    asset = core.request('/plugins/' + row['id'] + '/assets/' + renderer.name)
    assert asset['version'] == row['version'] and asset['source'].encode('utf-8') == renderer.read_bytes()
    print('PASS bundled discovery and same-version local update with enabled renderer')


sys.stdout.reconfigure(encoding='utf-8')
check_binary()
folder = Path(tempfile.mkdtemp(prefix='suite-', dir=WORK))
try:
    (folder / 'host-profile').mkdir()
    (folder / 'kimi-home').mkdir()
    config = folder / 'kimi-home/config.toml'
    config.write_text('# Offline acceptance fixture\n', encoding='utf8')
    original = config.read_bytes()
    core = Core(exe, folder)
    try:
        assert core.request('/health')['status'] == 'OK'
        updated = set()
        for root, manifest in local_plugins():
            name = root.name
            for entry in set(manifest['entry'].values()):
                subprocess.run(['node', '--check', root / entry], check=True)
            base = install_enabled(core, root, manifest)
            assert core.request(base + '/disable', {})['state'] == 'DISABLED'
            core.request(base + '/uninstall', {})
            core.request(base, expected=404)
            print('PASS', name, manifest['version'], 'syntax preview install enable disable uninstall')
            if manifest['id'] in UPDATE_ENTRIES:
                old = shutil.copytree(root, folder / (name + '-previous'))
                previous = dict(manifest, version='1.0.0')
                (old / 'plugin.json').write_text(json.dumps(previous, ensure_ascii=False), encoding='utf-8')
                (old / previous['entry']['renderer']).write_bytes(b'export function activate() {}\n')
                if 'settings' in previous['entry']:
                    (old / previous['entry']['settings']).write_bytes(b'export function renderSettings() {}\n')
                install_enabled(core, old, previous)
                if manifest['id'] == 'kimipp.models':
                    check_local_update(core, old, previous)
                install_enabled(core, root, manifest)
                assert core.request(base + '/disable', {})['state'] == 'DISABLED'
                for entry in manifest['entry'].values():
                    core.request(base + '/assets/' + entry, expected=409)
                core.request(base + '/uninstall', {})
                core.request(base, expected=404)
                updated.add(manifest['id'])
                print('PASS', name, 'update from enabled fixture, version and bytes verified:', *manifest['entry'])
        assert updated == set(UPDATE_ENTRIES), f'缺少安装更新验收：{set(UPDATE_ENTRIES) - updated}'
        assert config.read_bytes() == original
        print('PASS isolated config unchanged')
    finally:
        core.stop()
finally:
    remove_tree_with_retry(folder)
