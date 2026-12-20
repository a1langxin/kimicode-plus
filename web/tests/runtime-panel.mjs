// Offline browser scenario for the host plugin runtime using real host-entry exports and a fake core.
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
function check(value, message) { if (!value) throw Error(message); }
function equal(actual, expected, message) {
  const a = JSON.stringify(actual), e = JSON.stringify(expected);
  if (a !== e) throw Error(`${message} / 期望 ${e}，实际 ${a}`);
}
function describeError(error) { return `${error?.code ?? ""} ${error?.message ?? error}`; }
async function until(predicate, message, timeout = 2500) {
  const deadline = performance.now() + timeout;
  while (!predicate()) {
    if (performance.now() > deadline) throw Error("等待超时：" + message);
    await sleep(10);
  }
}
async function expectReject(fn, pattern, message) {
  let caught = null;
  try { await fn(); } catch (error) { caught = error; }
  check(caught, message + "：应当被拒绝");
  check(pattern.test(describeError(caught)), `${message}：拒绝信息不符 ${describeError(caught)}`);
  return caught;
}
function expectThrow(fn, pattern, message) {
  let caught = null;
  try { fn(); } catch (error) { caught = error; }
  check(caught, message + "：应当抛出");
  check(pattern.test(describeError(caught)), `${message}：错误信息不符 ${describeError(caught)}`);
  return caught;
}

function createDemoView(ctx, { version, title, initialText, onTheme }) {
  const doc = document;
  const state = { count: 0, text: initialText, choice: "alpha", theme: ctx.ui.theme().scheme };
  const root = doc.createElement("div");
  root.className = "ekdp-p-root ekdp-p-col";
  root.dataset.ekdpDemo = version;
  root.dataset.ekdpScheme = state.theme;
  root.style.maxWidth = "680px";
  const status = doc.createElement("p");
  status.className = "ekdp-p-muted ekdp-p-mono";
  status.dataset.ekdpDemoStatus = "";
  const themeBadge = ctx.ui.kit.createBadge({ label: `主题：${state.theme}`, tone: "info" });
  const versionBadge = ctx.ui.kit.createBadge({ label: `版本 ${version}`, tone: "neutral" });
  const input = ctx.ui.kit.createInput({ value: state.text, ariaLabel: "示例输入", onInput: value => { state.text = value; renderStatus(); } });
  const select = ctx.ui.kit.createSelect({
    value: state.choice,
    options: [{ value: "alpha", label: "选项 Alpha" }, { value: "beta", label: "选项 Beta" }],
    ariaLabel: "示例选择",
    onChange: value => { state.choice = value; renderStatus(); },
  });
  const button = ctx.ui.kit.createButton({ label: "点击计数", variant: "primary", size: "sm", onClick: () => { state.count += 1; renderStatus(); } });
  function renderStatus() {
    status.textContent = `计数 ${state.count} · 输入 ${state.text} · 选择 ${state.choice} · 主题 ${state.theme}`;
    themeBadge.textContent = `主题：${state.theme}`;
  }
  const badges = doc.createElement("div");
  badges.className = "ekdp-p-row ekdp-p-wrap";
  badges.append(themeBadge, versionBadge);
  const row = doc.createElement("div");
  row.className = "ekdp-p-row ekdp-p-wrap";
  row.append(input, select, button);
  const body = doc.createElement("div");
  body.className = "ekdp-p-col";
  body.append(badges, row, status);
  const card = ctx.ui.kit.createCard({ title, description: "真实宿主 UIKit 控件 · 固定离线数据", body });
  root.append(card);
  renderStatus();
  const themeSub = ctx.ui.onThemeChange?.(next => {
    state.theme = next.scheme;
    root.dataset.ekdpScheme = next.scheme;
    onTheme?.();
    renderStatus();
  });
  return {
    root, state,
    addCount(delta) { state.count += delta; renderStatus(); },
    dispose() {
      themeSub?.dispose();
      for (const control of [themeBadge, versionBadge, input, select, button, card]) control.dispose?.();
      root.remove();
    },
  };
}

function createPlugin(version, { initialText = "离线输入", title = "运行时示例" } = {}) {
  const records = { config: null, ctx: null, view: null, themeHits: 0, slotCleanups: 0, settingsCleanups: 0, activateCleanups: 0, returnCleanups: 0, slotHandle: null };
  const module = {
    async activate(ctx) {
      records.ctx = ctx;
      records.config = await ctx.core.request("config.get");
      records.slotHandle = ctx.ui.mountSettingsSlot("general", element => {
        const view = createDemoView(ctx, { version, title, initialText, onTheme: () => { records.themeHits += 1; } });
        records.view = view;
        element.append(view.root);
        return () => { records.slotCleanups += 1; view.dispose(); };
      });
      if (ctx.commands) {
        await ctx.commands.register("demo.ping", {
          title: `Ping ${version}`,
          run(args) {
            const delta = Number(args?.delta ?? 1);
            records.view?.addCount(delta);
            return `pong:${version}:${delta}`;
          },
        });
      }
      ctx.onDispose(() => { records.activateCleanups += 1; });
      return () => { records.returnCleanups += 1; };
    },
    renderSettings(settingsCtx, element) {
      const view = createDemoView(settingsCtx, { version: `${version}-settings`, title: "插件设置页", initialText: "设置页输入" });
      element.append(view.root);
      return () => { records.settingsCleanups += 1; view.dispose(); };
    },
  };
  return { module, records };
}

export default async function run(_activate, host) {
  const app = document.getElementById("app");
  check(app, "缺少 #app 容器");
  check(typeof host?.createPluginRuntime === "function", "host 缺少 createPluginRuntime");
  check(typeof host.UI_KIT_STYLES === "string" && host.UI_KIT_STYLES.includes(".ekdp-kit-btn"), "host 缺少 UI_KIT_STYLES");
  check(host.LIGHT_THEME_TOKENS && host.DARK_THEME_TOKENS, "host 缺少主题 tokens");

  document.documentElement.dataset.colorScheme = "light";
  await checkPluginTabReselect(app);
  await checkBundledRestore(host, app);
  await checkLocalPluginUpdates(host, app);
  // Use the same defaultTheme path as plugin-host, including CSS variable precedence.
  const style = document.documentElement.style;
  style.setProperty("--panel", "#abcdef");
  equal(host.defaultTheme().tokens["--color-bg-secondary"], "#abcdef", "主题别名未回退到 --panel");
  style.setProperty("--color-bg-secondary", "#123456");
  equal(host.defaultTheme().tokens["--color-bg-secondary"], "#123456", "直接颜色应优先于别名");
  style.removeProperty("--color-bg-secondary");
  style.removeProperty("--panel");
  const calls = [];
  const errors = [];
  const slotRecords = [];
  const request = async (path, body) => {
    calls.push({ path, body: structuredClone(body) });
    const params = body?.params ?? {};
    if (path === "/plugin-runtime/config.get") return { value: { revision: "cfg-1", default_model: "demo/model" } };
    if (path === "/plugin-runtime/commands.register") return { value: { name: params.name, pluginId: "demo.runtime", pluginName: "Demo", title: params.title } };
    if (path === "/plugin-runtime/commands.unregister") return { value: { removed: true } };
    if (path === "/plugin-runtime/commands.invoke") return { value: { command: params.command, ownerId: "demo.runtime", owner: "Demo", args: params.args } };
    throw Error("意外的运行时请求 " + path);
  };
  const settingsSlotHost = {
    mount(pluginId, section, render) {
      const hostEl = document.createElement("div");
      hostEl.className = "ekdp-slot ekdp-slot-settings-slot";
      hostEl.dataset.ekdpPlugin = pluginId;
      hostEl.dataset.ekdpSettingsSlot = section;
      app.append(hostEl);
      const cleanup = render(hostEl);
      const record = { pluginId, section, hostEl, disposed: false };
      slotRecords.push(record);
      let released = false;
      return {
        dispose() {
          if (released) return;
          released = true;
          record.disposed = true;
          if (typeof cleanup === "function") cleanup();
          else cleanup?.dispose?.();
          hostEl.remove();
        },
      };
    },
  };
  const runtime = host.createPluginRuntime({
    slots: {},
    request,
    kitStylesText: host.UI_KIT_STYLES,
    settingsSlotHost,
    host: { version: "0.2.28", features: [] },
    onError(id, error) { errors.push(`${id}: ${error?.message ?? error}`); },
  });
  const id = "demo.runtime";
  const granted = ["ui:settings-slot", "ui:settings", "commands", "config:read"];
  try {
    const v1 = createPlugin("1.0.0");
    const active1 = await runtime.activate(v1.module, { id, version: "1.0.0", granted, token: "tok-v1" });
    check(runtime.get(id) === active1 && runtime.stats().plugins === 1, "v1 应激活为唯一活动插件");
    equal(v1.records.config?.default_model, "demo/model", "config.get 响应未送达");
    check(calls.some(c => c.path === "/plugin-runtime/config.get" && c.body.token === "tok-v1"), "config.get 未走运行时桥");
    check(calls.some(c => c.path === "/plugin-runtime/commands.register" && c.body.token === "tok-v1" && c.body.params.name === "demo.ping"), "命令注册请求缺失");
    check(runtime.listCommands().some(c => c.ownerId === id && c.command === "demo.ping"), "本地命令未登记");
    const slot1 = slotRecords.find(r => r.pluginId === id && !r.disposed);
    check(slot1?.hostEl.isConnected, "v1 设置槽未挂载");
    const root1 = slot1.hostEl.querySelector('[data-ekdp-demo="1.0.0"]');
    check(root1 && root1.isConnected, "v1 控件视图未渲染");
    const kitStyle = document.head.querySelector("style[data-ekd-kit-styles]");
    check(kitStyle && kitStyle.textContent.includes(".ekdp-kit-btn") && kitStyle.textContent.includes("--ekdp-bg: #ffffff"), "UIKit 样式或浅色主题未注入");
    const button1 = root1.querySelector("button.ekdp-kit-btn");
    check(button1?.textContent.trim() === "点击计数", "UIKit 按钮未渲染");
    button1.click();
    const status1 = () => root1.querySelector("[data-ekdp-demo-status]").textContent;
    check(status1().includes("计数 1"), "原生点击未更新控件");
    const input1 = root1.querySelector('input[aria-label="示例输入"]');
    check(input1?.value === "离线输入", "UIKit 输入框未渲染");
    input1.value = "离线输入-改";
    input1.dispatchEvent(new Event("input", { bubbles: true }));
    check(status1().includes("输入 离线输入-改"), "输入事件未更新控件");
    const select1 = root1.querySelector('select[aria-label="示例选择"]');
    check(select1?.value === "alpha", "UIKit 下拉框未渲染");
    select1.value = "beta";
    select1.dispatchEvent(new Event("change", { bubbles: true }));
    check(status1().includes("选择 beta"), "下拉变更未更新控件");
    const commandResult = await v1.records.ctx.commands.invoke("demo.ping", { delta: 3 });
    check(commandResult === "pong:1.0.0:3", "命令返回值不符 " + commandResult);
    check(status1().includes("计数 4"), "命令未更新控件");
    check(calls.some(c => c.path === "/plugin-runtime/commands.invoke" && c.body.params.command === "demo.ping"), "命令未走运行时桥");
    const detail = document.createElement("div");
    app.append(detail);
    const settingsRelease = await active1.mountSettings(v1.module, detail);
    check(detail.querySelector(".ekdp-settings-mount [data-ekdp-demo]"), "设置页未挂载");
    detail.querySelector("button.ekdp-kit-btn").click();
    check(detail.querySelector("[data-ekdp-demo-status]").textContent.includes("计数 1"), "设置页控件交互失败");
    settingsRelease.dispose();
    check(detail.children.length === 0 && v1.records.settingsCleanups === 1, "设置页释放未清理");
    detail.remove();
    document.documentElement.dataset.colorScheme = "dark";
    await until(() => root1.dataset.ekdpScheme === "dark" && status1().includes("主题 dark") && kitStyle.textContent.includes("--ekdp-bg: #121212"), "主题切换未同步到控件与样式");
    check(v1.records.themeHits >= 1, "主题回调未触发");
    check(/121212/i.test(getComputedStyle(root1).getPropertyValue("--ekdp-bg")), "暗色 CSS 变量未生效");
    document.documentElement.dataset.colorScheme = "light";
    await until(() => root1.dataset.ekdpScheme === "light" && status1().includes("主题 light") && kitStyle.textContent.includes("--ekdp-bg: #ffffff"), "切回浅色未同步");
    const hitsAfterDispose = v1.records.themeHits;
    runtime.deactivate(id);
    check(runtime.get(id) === null && runtime.stats().plugins === 0, "停用后插件仍活动");
    check(!slot1.hostEl.isConnected && !root1.isConnected && slot1.disposed, "停用后设置槽未移除");
    check(v1.records.slotCleanups === 1 && v1.records.activateCleanups === 1 && v1.records.returnCleanups === 1, "停用后清理未执行");
    check(!runtime.listCommands().some(c => c.ownerId === id), "停用后命令未移除");
    await expectReject(() => runtime.invokeLocal({ command: "demo.ping", ownerId: id, args: null }), /PLUGIN_COMMAND_UNAVAILABLE|没有可执行实现/, "停用后命令仍可调用");
    document.documentElement.dataset.colorScheme = "dark";
    await until(() => kitStyle.textContent.includes("--ekdp-bg: #121212"), "停用后样式主题观察失效");
    check(v1.records.themeHits === hitsAfterDispose, "停用后旧主题订阅仍触发");
    document.documentElement.dataset.colorScheme = "light";
    await until(() => kitStyle.textContent.includes("--ekdp-bg: #ffffff"), "切回浅色样式未恢复");

    const v2 = createPlugin("2.0.0", { initialText: "第二版输入" });
    const active2 = await runtime.activate(v2.module, { id, version: "2.0.0", granted, token: "tok-v2" });
    check(runtime.get(id) === active2 && runtime.stats().plugins === 1, "同 ID 新版本未替换活动实例");
    const slot2 = slotRecords.filter(r => r.pluginId === id && !r.disposed).at(-1);
    check(slot2?.hostEl.isConnected && document.querySelectorAll('[data-ekdp-settings-slot="general"]').length === 1, "v2 槽位数量或挂载异常");
    const root2 = slot2.hostEl.querySelector('[data-ekdp-demo="2.0.0"]');
    check(root2 && root2.isConnected, "v2 视图未渲染");
    active1.dispose();
    v1.records.slotHandle?.dispose();
    settingsRelease.dispose();
    check(runtime.get(id) === active2 && root2.isConnected && slot2.hostEl.isConnected, "旧句柄 dispose 影响了新实例");
    const callsBeforeRelease = calls.length;
    equal(await v1.records.ctx.commands.unregister("demo.ping"), false, "旧实例不应注销新版命令");
    equal(calls.length, callsBeforeRelease, "旧实例注销请求不应送往后端");
    equal(runtime.listCommands().map(c => c.title), ["Ping 2.0.0"], "新版命令应保留且只登记一次");
    root2.querySelector("button.ekdp-kit-btn").click();
    check(root2.querySelector("[data-ekdp-demo-status]").textContent.includes("计数 1"), "旧句柄影响后新控件不可交互");
    const v2Result = await v2.records.ctx.commands.invoke("demo.ping", { delta: 5 });
    check(v2Result === "pong:2.0.0:5", "v2 命令未生效 " + v2Result);
    check(root2.querySelector("[data-ekdp-demo-status]").textContent.includes("计数 6"), "v2 命令未更新控件");
    equal(await v2.records.ctx.commands.unregister("demo.ping"), true, "当前实例应能注销命令");
    const removed = calls.at(-1);
    check(removed.path === "/plugin-runtime/commands.unregister" && removed.body.token === "tok-v2"
      && removed.body.params.name === "demo.ping", "注销请求没有使用新版身份和命令名");
    equal(runtime.listCommands(), [], "注销后本地命令仍有残留");
    await expectReject(() => runtime.invokeLocal({ command: "demo.ping", ownerId: id }), /PLUGIN_COMMAND_UNAVAILABLE/, "注销后命令仍可调用");

    const denied = { commands: "unset", checked: false };
    const deniedModule = {
      async activate(ctx) {
        denied.commands = ctx.commands;
        expectThrow(() => ctx.ui.mountSettingsSlot("general", () => {}), /PLUGIN_CAPABILITY_DENIED|没有挂载 settings-slot 的能力/, "缺少授权挂载设置槽");
        await expectReject(() => ctx.core.request("config.get"), /PLUGIN_CAPABILITY_DENIED|没有执行 config.get 的能力/, "缺少授权请求核心");
        denied.checked = true;
      },
    };
    const deniedActive = await runtime.activate(deniedModule, { id: "demo.denied", version: "1.0.0", granted: [], token: "tok-denied" });
    check(denied.commands === undefined && denied.checked, "缺少授权时未拒绝设置槽或核心请求");
    check(!calls.some(c => c.body?.token === "tok-denied"), "被拒绝的请求不应到达宿主");
    const deniedDetail = document.createElement("div");
    app.append(deniedDetail);
    await expectReject(() => deniedActive.mountSettings({ renderSettings() {} }, deniedDetail), /PLUGIN_CAPABILITY_DENIED|没有提供设置页的能力/, "缺少授权挂载设置页");
    check(deniedDetail.children.length === 0, "被拒绝的设置页不应写入容器");
    deniedDetail.remove();
    runtime.deactivate("demo.denied");
    check(runtime.get("demo.denied") === null, "拒绝插件未停用");

    runtime.deactivate(id);
    check(runtime.get(id) === null && runtime.stats().plugins === 0 && slotRecords.every(r => r.disposed), "最终清理未完成");
    const finalPlugin = createPlugin("3.0.0", { initialText: "离线输入", title: "运行时示例" });
    await runtime.activate(finalPlugin.module, { id, version: "3.0.0", granted, token: "tok-final" });
    const finalSlot = slotRecords.find(r => r.pluginId === id && !r.disposed);
    const finalRoot = finalSlot?.hostEl.querySelector('[data-ekdp-demo="3.0.0"]');
    check(finalRoot?.isConnected, "最终视图未挂载");
    equal(finalRoot.querySelector("[data-ekdp-demo-status]").textContent, "计数 0 · 输入 离线输入 · 选择 alpha · 主题 light", "最终视图不是稳定默认状态");
    const finalStyle = document.head.querySelector("style[data-ekd-kit-styles]");
    check(finalStyle && finalStyle.textContent.includes(".ekdp-kit-btn") && finalStyle.textContent.includes("--ekdp-bg: #ffffff"), "最终 UIKit 样式未就绪");
    check(/ffffff/i.test(getComputedStyle(finalRoot).getPropertyValue("--ekdp-bg")), "最终主题变量未生效");
    const finalButton = finalRoot.querySelector("button.ekdp-kit-btn");
    check(finalButton && getComputedStyle(finalButton).cursor === "pointer" && getComputedStyle(finalButton).backgroundColor !== "rgba(0, 0, 0, 0)", "最终按钮样式未生效");
    check(!document.querySelector(".ekdp-kit-spinner"), "最终视图不应包含加载动画");
    check(errors.length === 0, "运行时记录了错误：" + errors.join(" | "));
    if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === "function") document.activeElement.blur();
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  } catch (error) {
    runtime.dispose();
    throw error;
  }
}
