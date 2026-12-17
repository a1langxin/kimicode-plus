async function checkBundledRestore(host, app) {
  const id = 'kimicode-plus.agent-config';
  const mount = document.createElement('div');
  app.append(mount);
  const original = {
    id, name: '子代理与权限', source: 'BUNDLED', official: true, defaultInstalled: true,
    version: '1.0.5', state: 'ENABLED', enabled: true, compatible: true,
    capabilities: ['models:read'], declaredCapabilities: ['models:read', 'models:write'],
  };
  const catalog = {pluginId: id, latestVersion: '1.0.3', installed: false, installAvailable: true, canApply: true};
  const planner = {...catalog, pluginId: 'kimicode-plus.planner'};
  let item = original, failRestore = true, offline = false, safeMode = false;
  let preserveData = false;
  const writes = [];
  let notify;
  const response = (data, status = 200) => ({status, bodyBase64: btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(data))))});
  const native = {
    subscribe(name, fn) { if (name === 'plugins') notify = fn; return () => {}; },
    async request(name, req) {
      if (name === 'features.get') return {multiSession: false};
      if (name !== 'core.fetch') throw Error(name);
      const path = req.path.split('?')[0].replace('/enhance/v1/plugins', '');
      if (!path) return response({items: [item], safeMode, total: 1});
      if (path === '/updates') return response({state: offline ? 'error' : 'ready', items: offline ? {} : {[id]: catalog, [planner.pluginId]: planner}});
      if (path.endsWith('/activity')) return response({items: []});
      if (path === `/${id}`) return response(item);
      if (req.method !== 'POST') return response({});
      writes.push(path);
      if (path === `/${id}/uninstall`) {
        preserveData = !JSON.parse(atob(req.bodyBase64)).deleteData;
        item = {id, name: original.name, state: 'UNINSTALLED', source: 'BUNDLED', restorable: true, version: '1.0.3'};
        return response({id, uninstalled: true});
      }
      if (path === `/${id}/restore`) {
        if (failRestore) return response({error: {message: '内置包暂不可用'}}, 500);
        item = {...original, enabled: false, state: 'DISABLED', capabilities: original.declaredCapabilities};
        return response(item);
      }
      if (path === `/${id}/enable`) return response(item = {...item, state: 'ENABLED', enabled: true});
      throw Error(`不应调用 ${path}`);
    },
  };
  const surface = host.mountSurface(mount, 'settings-plugins', {host: native, stylesheetText: document.querySelector('head style').textContent});
  const root = mount.shadowRoot;
  const get = selector => root.querySelector(selector);
  const card = () => get(`[data-ekd-plugin-card="${id}"]`);
  const button = (text, scope = root) => [...scope.querySelectorAll('button')].find(b => b.textContent.trim() === text);
  try {
    await until(() => card(), '内置插件列表');
    const onlineCard = () => get('[data-ekd-plugin-card="kimicode-plus.planner"]');
    await until(() => onlineCard() && button('安装', onlineCard()), '仅在线提供的扩展仍有安装入口');
    button('已安装').click();
    card().click();
    await until(() => button('卸载'), '进入插件详情');
    button('卸载').click();
    await until(() => button('确认卸载'), '卸载确认');
    button('确认卸载').click();
    await until(() => !get('[data-ekd-plugin-detail]') && writes.length, '卸载后回到列表');
    await until(() => card() && button('恢复内置版', card()), '从已安装筛选卸载后直接看到恢复内置版');
    check(!button('安装', card()) && !card().textContent.includes('1.0.3'), '不能以在线旧版替代内置恢复');
    button('恢复内置版', card()).click();
    await until(() => root.textContent.includes('内置包暂不可用'), '恢复失败要能看见并重试');
    offline = safeMode = true;
    notify();
    await until(() => card() && button('恢复内置版', card())?.disabled, '安全模式禁用恢复');
    safeMode = failRestore = false;
    notify();
    await until(() => card() && button('恢复内置版', card())?.disabled === false, '离线仍可恢复');
    button('恢复内置版', card()).click();
    await until(() => button('启用增强插件') && root.textContent.includes('1.0.5'), '恢复后显示真实版本和启用入口');
    button('启用增强插件').click();
    await until(() => button('停用增强插件'), '内置插件可启用');
    equal(writes, ['uninstall', 'restore', 'restore', 'enable'].map(op => `/${id}/${op}`), '恢复期间不请求在线安装');
    check(!button('补齐权限'), '完整授权不需要修复');
    item = original;
    notify();
    await until(() => button('补齐权限') && !button('补齐权限').disabled, '升级后缺少模型写入权限');
    button('补齐权限').click();
    await until(() => button('取消'), '补授权应先说明影响');
    button('取消').click();
    await until(() => button('补齐权限'), '取消授权');
    equal(writes.length, 4, '取消不能动原插件');
    button('补齐权限').click();
    await until(() => button('确认授权并恢复内置版'), '明确授权');
    button('确认授权并恢复内置版').click();
    await until(() => writes.length >= 7 && !button('补齐权限') && button('停用增强插件'), '修复后保留启用状态');
    equal(writes.slice(4), ['uninstall', 'restore', 'enable'].map(op => `/${id}/${op}`), '补授权使用内置版');
    check(preserveData, '修复不能清除原数据');
    item = {...original, version: '1.1.0'};
    notify();
    await until(() => get('.plugins-detail-title')?.textContent.includes('1.1.0'), '收到较新的在线版本');
    check(!button('补齐权限'), '不应将较新版本替换成旧内置版');
    item = original;
    failRestore = true;
    notify();
    await until(() => button('补齐权限') && !button('补齐权限').disabled, '再次进入补授权');
    button('补齐权限').click();
    await until(() => button('确认授权并恢复内置版'), '再次确认');
    button('确认授权并恢复内置版').click();
    await until(() => card() && button('恢复内置版', card())?.disabled === false && root.textContent.includes('内置包暂不可用'), '修复中断后保留重试入口');
    check(preserveData, '修复失败仍保留原数据');
  } finally {
    surface.unmount();
    mount.remove();
  }
}
