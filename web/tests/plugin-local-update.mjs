async function checkLocalPluginUpdates(host, app) {
  const mount = document.createElement('div');
  mount.style.width = '360px';
  app.append(mount);
  const agent = 'kimicode-plus.agent-config';
  const model = 'kimipp.models';
  const external = 'test.external';
  const grants = ['models:write'];
  const items = [
    {id: agent, name: '子代理与权限', root: 'C:/套件/源码/plugins/agent-config', bundled: true, review: true},
    {id: model, name: '模型管理', root: 'C:/套件/kimi++增强插件/模型管理'},
    {id: external, name: '自研插件'},
  ].map(row => ({ ...row, version: '1.0.6', revision: 1, enabled: true, changed: !!row.root,
    preview: {version: '1.0.6', packageDigest: `digest-${row.id}`, capabilities: grants, privilegedCapabilities: grants} }));
  let online = 0, scans = 0, picks = 0, fail = true, safeMode = false, notify;
  const applied = [];
  const response = (body, status = 200) => ({status, bodyBase64: btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(body))))});
  const native = {
    subscribe(name, fn) { if (name === 'plugins') notify = fn; return () => {}; },
    async request(name, req) {
      if (name === 'features.get') return {multiSession: false};
      if (name === 'host.pickDirectory') return {path: ++picks === 1 ? 'C:/错误目录' : 'C:/外部插件'};
      if (name !== 'core.fetch') throw Error(name);
      const path = req.path.split('?')[0].replace('/enhance/v1/plugins', '');
      if (!path) return response({items: items.map(row => ({...row, source: row.bundled ? 'BUNDLED' : 'LOCAL', state: 'ENABLED', capabilities: grants})), safeMode});
      if (path === '/updates/check') online++;
      if (['/updates', '/updates/check'].includes(path)) return response({state: 'ready', items: {}});
      if (path === '/updates/local') {
        scans++;
        return response({items});
      }
      const body = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(req.bodyBase64), c => c.charCodeAt(0))));
      const row = items.find(item => item.id === body.id);
      if (path === '/updates/local-source') {
        if (body.root !== 'C:/外部插件') return response({error: {message: '插件 ID 不匹配'}}, 409);
        row.root = body.root;
        return response({}, 204);
      }
      if (path === '/updates/local-apply') {
        applied.push(body);
        if (fail) {
          fail = false;
          return response({error: {message: '插件包已变化'}}, 409);
        }
        row.changed = false;
        return response({...row, state: 'ENABLED'});
      }
      throw Error(`多余请求 ${path}`);
    },
  };
  const stylesheetText = [...document.querySelectorAll('head style')].find(style => style.textContent.includes('.plugin-update-split'))?.textContent;
  check(stylesheetText, '生产样式包含本地更新');
  const surface = host.mountSurface(mount, 'settings-plugins', {host: native, stylesheetText});
  const root = mount.shadowRoot;
  const get = selector => root.querySelector(selector);
  const button = (text, scope = root) => [...scope.querySelectorAll('button')].find(b => b.textContent.trim() === text);
  const arrow = () => get('[aria-label="更多更新方式"]');
  const dialog = () => get('dialog[open]');
  const row = id => get(`[data-local-plugin="${id}"]`);
  const ready = () => dialog() && !button('重新检查', dialog())?.disabled && !get('[aria-busy="true"]');
  try {
    await until(() => arrow() && button('检查更新'), '更新按钮');
    button('检查更新').click();
    await until(() => online === 1 && !arrow().disabled && get('[data-ekd-plugin-toast]'), '主按钮走在线检查');
    equal(scans, 0, '打开插件页不会自动读本地来源');
    arrow().click();
    await until(() => get(':popover-open') && root.activeElement === button('本地更新'), '菜单焦点');
    const menu = get(':popover-open').getBoundingClientRect();
    const anchor = arrow().getBoundingClientRect();
    check(menu.bottom < innerHeight && menu.left >= 0 && Math.abs(menu.right - anchor.right) < 2 && menu.top >= anchor.bottom, `菜单对齐：${JSON.stringify({menu, anchor})}`);
    button('本地更新').dispatchEvent(new KeyboardEvent('keydown', {key: 'Escape', bubbles: true, cancelable: true}));
    await until(() => !get(':popover-open') && root.activeElement === arrow(), 'Esc 收起并回到箭头');
    arrow().click();
    button('本地更新').click();
    await until(() => ready() && row(agent) && row(model), '本地更新列表');
    check(dialog().textContent.includes('同版本') && dialog().scrollWidth <= dialog().clientWidth, '同版本和窄版布局');
    button('更新', row(model)).click();
    await until(() => ready() && dialog().textContent.includes('插件包已变化'), '内容变更后提示并重新检查');
    button('更新', row(model)).click();
    await until(() => ready() && row(model)?.textContent.includes('内容一致'), '重试后同步状态');
    equal(picks, 0, '已记住来源更新无需选目录');
    equal(applied[1], {id: model, revision: 1, root: items[1].root, packageDigest: `digest-${model}`, confirmPrivileged: false}, '按当前安装修订和摘要更新');
    button('核对并更新', row(agent)).click();
    await until(() => dialog().textContent.includes('切换为本地版'), '内置版来源变更提示');
    const checks = () => [...dialog().querySelectorAll('input[type="checkbox"]')];
    check(!checks()[0].checked, '切换来源不继承内置授权');
    checks()[0].click();
    await until(() => checks().length === 2 && button('授予 1 项权限并更新')?.disabled, '高权限另行确认');
    checks()[1].click();
    await until(() => !button('授予 1 项权限并更新').disabled, '高权限确认生效');
    button('取消全选').click();
    await until(() => !checks()[0].checked && checks().length === 1, '取消全选收回授权');
    button('全选权限').click();
    await until(() => checks().length === 2 && !checks()[1].checked && button('授予 1 项权限并更新').disabled, '全选仍需高权限确认');
    checks()[1].click();
    await until(() => !button('授予 1 项权限并更新').disabled, '确认勾选的权限');
    button('授予 1 项权限并更新').click();
    await until(() => ready() && row(agent)?.textContent.includes('内容一致'), '内置插件更新完成');
    equal(applied[2].capabilities, grants, '准确传递勾选项');
    check(applied[2].confirmPrivileged, '确认高权限');
    button('选择来源', row(external)).click();
    await until(() => button('选择文件夹'), '首选来源');
    button('选择文件夹').click();
    await until(() => ready() && dialog().textContent.includes('插件 ID 不匹配'), '目录选错允许重试');
    button('选择文件夹').click();
    await until(() => ready() && row(external)?.textContent.includes('C:/外部插件'), '记住外部目录');
    button('完成', dialog()).click();
    await until(() => !dialog() && root.activeElement === arrow(), '对话框关闭焦点');
    safeMode = true;
    notify();
    await until(() => arrow().disabled, '安全模式禁用本地更新');
    equal(online, 1, '本地更新不请求在线目录');
  } finally {
    surface.unmount();
    mount.remove();
  }
}
