async function checkPluginTabReselect(app) {
  const {installNativeRenderer} = await import('/native-renderer.mjs');
  const nativeFetch = window.fetch;
  const moduleSource = await (await nativeFetch('/renderer.js')).text();
  const cssSource = [...document.querySelectorAll('head style')].find(style => style.textContent.includes('.plugin-update-split')).textContent;
  const plugin = {
    id: 'test.settings', name: '通用测试插件', version: '1.0.0', updatedAt: '2026-01-01T00:00:00Z',
    state: 'ENABLED', enabled: true, compatible: true, hasSettings: true, source: 'LOCAL', capabilities: ['ui:settings'],
    entry: {renderer: 'renderer.js', settings: 'settings.js'},
  };
  const stats = window.pluginTabTest = {mounted: 0, disposed: 0};
  let localScans = 0;
  const core = (path, method) => {
    let result;
    if (path === '/plugins') result = {items: [plugin]};
    else if (path === '/plugins/updates') result = {state: 'ready', items: {}};
    else if (path === '/plugins/updates/local') { localScans++; result = {items: []}; }
    else if (path.endsWith('/activity')) result = {items: []};
    else if (path.endsWith('/token') && method === 'POST') result = {token: 'offline-test'};
    else if (path.endsWith('/assets/renderer.js')) result = {...plugin, source: 'export function activate() {}'};
    else if (path.endsWith('/assets/settings.js')) result = {...plugin, source: `export async function renderSettings(_ctx, container) {
      const state = window.pluginTabTest;
      const node = document.createElement('p');
      node.textContent = '已挂载插件设置';
      container.append(node);
      if (++state.mounted === 2) await new Promise(resolve => { state.finish = resolve; });
      return () => { node.remove(); state.disposed++; };
    }`};
    else throw Error('意外插件请求: ' + path);
    const bodyBase64 = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(result))));
    return {status: 200, bodyBase64};
  };
  window.fetch = (url, options) => {
    if (url !== location.origin + '/ekd/native/v1') return nativeFetch(url, options);
    const {id, action, payload} = JSON.parse(options.body);
    let result = {};
    if (action === 'core.fetch') result = core(payload.path.split('?')[0].replace(/^\/enhance\/v1/, ''), payload.method);
    else if (action === 'events.poll') result = {events: []};
    else if (action === 'features.get') result = {multiSession: false};
    return Promise.resolve(Response.json({protocol: 1, id, result}));
  };
  const dialog = document.createElement('div');
  dialog.className = 'settings-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.innerHTML = `<div class="settings-tab-list" role="tablist"><button role="tab" aria-selected="true">插件</button></div>
    <section class="settings-region"><div class="body"><section class="plugins-panel">
      <div class="pp-toolbar"><div role="tablist" class="ui-seg"><button role="tab" class="ui-seg__item is-on">官方插件</button></div></div>
      <p class="official-list">官方插件列表</p>
    </section></div></section>`;
  app.append(dialog);
  const tab = () => dialog.querySelector('[data-ekd-plugins-tab]');
  const section = () => dialog.querySelector('[data-ekd-official-section="plugins"]');
  const root = () => section()?.shadowRoot;
  const get = selector => root()?.querySelector(selector);
  const card = () => get(`[data-ekd-plugin-card="${plugin.id}"]`);
  const detail = () => get(`[data-ekd-plugin-detail="${plugin.id}"]`);
  const arrow = () => get('[aria-label="更多更新方式"]');
  const selector = '[data-ekd-plugin-skeleton]';
  const frames = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const originalAdd = window.addEventListener;
  const originalRemove = window.removeEventListener;
  const listeners = new Set();
  window.addEventListener = function (type, handler, ...rest) {
    if (type === 'ekd:plugins-tab-reselect') listeners.add(handler);
    return originalAdd.call(this, type, handler, ...rest);
  };
  window.removeEventListener = function (type, handler, ...rest) {
    if (type === 'ekd:plugins-tab-reselect') listeners.delete(handler);
    return originalRemove.call(this, type, handler, ...rest);
  };
  try {
    await installNativeRenderer({endpoint: location.origin, bridgeKey: 'offline-test', moduleSource, cssSource, surface: 'host'});
    await until(() => tab(), '注入插件标签');
    check(!section(), '首次选中前未挂载增强列表');
    tab().click();
    await until(() => card(), '打开增强插件列表');
    const mountedSection = section();
    card().click();
    await until(() => detail() && get('.plugin-settings-section > .ekdp-settings-mount:not([hidden])'), '打开普通插件详情并挂载设置');
    const officialList = dialog.querySelector('.official-list');
    let flashed = false;
    const observer = new MutationObserver(records => {
      flashed ||= getComputedStyle(officialList).display !== 'none' || records.some(record =>
        [...record.addedNodes].some(node => node.matches?.(selector) || node.querySelector?.(selector)));
    });
    observer.observe(root(), {childList: true, subtree: true});
    observer.observe(officialList.parentElement, {attributes: true, attributeFilter: ['class']});
    try {
      tab().click();
      await until(() => card() && stats.disposed === 1, '重复点击当前 KimiCode+ 标签返回列表并释放设置');
      await frames();
      equal(section() === mountedSection, true, '保留列表宿主');
      equal(root().activeElement === card(), true, '焦点恢复到原插件');
      check(!flashed && !get(selector) && getComputedStyle(officialList).display === 'none', '返回列表不闪回加载或官方列表');
    } finally {
      observer.disconnect();
    }

    arrow().click();
    const local = () => [...root().querySelectorAll('button')].find(button => button.textContent.trim() === '本地更新');
    await until(() => get(':popover-open') && local(), '保留本地更新菜单');
    local().click();
    await until(() => localScans === 1 && get('dialog[open]'), '本地更新入口仍调用本地扫描');
    [...get('dialog[open]').querySelectorAll('button')].find(button => button.textContent.trim() === '完成').click();
    await until(() => !get('dialog[open]'), '关闭本地更新对话框');

    card().click();
    await until(() => detail() && stats.finish, '再次进入详情，等待异步设置挂载');
    tab().click();
    await until(() => card() && !detail(), '异步挂载未完成时仍可返回');
    stats.finish();
    await until(() => stats.disposed === 2, '晚到的插件设置正确清理');
    tab().click();
    await frames();
    check(card() && !get(selector) && stats.mounted === 2, '列表状态下重复点击不重挂载');

    card().click();
    await until(() => detail() && get('.plugin-settings-section > .ekdp-settings-mount:not([hidden])'), '第三次打开详情');
    dialog.querySelector('.ui-seg__item:not([data-ekd-plugins-tab])').click();
    check(section().hidden && tab().getAttribute('aria-selected') === 'false', '切到官方标签立即隐藏增强详情');
    tab().click();
    await frames();
    check(detail() && !section().hidden && stats.disposed === 2, '重新切入增强标签保留已有详情');
    dialog.remove();
    await until(() => stats.disposed === 3 && listeners.size === 0, '关闭设置时清理挂载和重选监听');
    app.append(dialog);
    await until(() => tab(), '重开设置后重新注入标签');
    tab().click();
    await until(() => card(), '重开设置从列表开始');
    equal(listeners.size, 1, '只注册当前页面的重选监听');
  } finally {
    dialog.remove();
    try {
      await frames();
      await window.__ekdNativeUI?.remove();
    } finally {
      window.fetch = nativeFetch;
      window.addEventListener = originalAdd;
      window.removeEventListener = originalRemove;
      delete window.pluginTabTest;
    }
  }
}
