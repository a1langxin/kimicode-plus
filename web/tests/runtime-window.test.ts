import test from "node:test";
import assert from "node:assert/strict";
import { createPluginRuntime, type RuntimeOptions } from "../src/plugin-runtime/runtime.js";
import type {
  EntryDefinition,
  EntryMountHost,
  PluginContext,
  RuntimeRequest,
  SidebarNavDefinition,
  SidebarNavHost,
} from "../src/plugin-runtime/context.js";

type WindowHost = NonNullable<RuntimeOptions["windowHost"]>;

function createWindowHost(label: string, log: string[]): WindowHost {
  return {
    popout: async () => {},
    close: async () => {},
    openHud: async pluginId => { log.push(`${label}:openHud:${pluginId}`); },
    closeHud: async pluginId => { log.push(`${label}:closeHud:${pluginId}`); },
    setAlwaysOnTop: async pinned => {
      log.push(`${label}:setAlwaysOnTop:${pinned}`);
      return pinned;
    },
    getAlwaysOnTop: async () => {
      log.push(`${label}:getAlwaysOnTop`);
      return true;
    },
    resizeHud: async (height, options) => {
      log.push(`${label}:resizeHud:${height}:${options?.width ?? ""}`);
      return { height: height - 1, width: options?.width };
    },
  };
}

function createRegistrationHost<T extends { id: string }>() {
  type Registration = { pluginId: string; definition: T; disposed: boolean };
  const records: Registration[] = [];
  const current = new Map<string, Registration>();
  const register = (pluginId: string, definition: T) => {
    const record: Registration = { pluginId, definition, disposed: false };
    records.push(record);
    const key = `${pluginId}:${definition.id}`;
    current.set(key, record);
    return {
      dispose() {
        record.disposed = true;
        if (current.get(key) === record) current.delete(key);
      },
    };
  };
  return { register, records, current };
}

test("opening settings and picking directories require distinct grants even when the host is unavailable", async t => {
  const calls: string[] = [];
  const options: RuntimeOptions = {
    slots: {},
    request: async () => { throw new Error("unexpected core request"); },
    openSettings: async tab => { calls.push(`settings:${tab}`); },
    pickDirectory: async input => {
      calls.push(`pick:${input?.title}`);
      return "  sample  ";
    },
  };
  const runtime = createPluginRuntime(options);
  t.after(() => runtime.dispose());
  async function activate(id: string, granted: string[]) {
    let ui!: PluginContext["ui"];
    await runtime.activate({ activate(ctx) { ui = ctx.ui; } }, { id, granted, version: "1", token: "fixture" });
    return ui;
  }
  const entry = await activate("test.entry", ["ui:entry"]);
  const sender = await activate("test.sender", ["sessions:send"]);
  const denied = { status: 403, code: "PLUGIN_CAPABILITY_DENIED" };
  await entry.openSettings!("plugins");
  await assert.rejects(entry.pickDirectory!(), denied);
  assert.equal(await sender.pickDirectory!({ title: "project" }), "sample");
  await assert.rejects(sender.openSettings!(), denied);
  assert.deepEqual(calls, ["settings:plugins", "pick:project"]);

  delete options.openSettings;
  delete options.pickDirectory;
  await assert.rejects(sender.openSettings!(), denied);
  await assert.rejects(entry.pickDirectory!(), denied);
  await assert.rejects(entry.openSettings!(), { status: 409, code: "PLUGIN_SETTINGS_UNAVAILABLE" });
  await assert.rejects(sender.pickDirectory!(), { status: 409, code: "PLUGIN_DIRECTORY_PICKER_UNAVAILABLE" });
});

test("HUD methods on ctx.ui and ctx.window expose the open/close pair together and other controls independently", async t => {
  const hostCalls: string[] = [];
  const requestPaths: string[] = [];
  const runtimeOptions: RuntimeOptions = {
    slots: {},
    request: async path => {
      requestPaths.push(path);
      return { value: { ok: true } };
    },
    windowHost: {
      popout: async () => {},
      close: async () => {},
      openHud: async pluginId => { hostCalls.push(`openHud:${pluginId}`); },
    },
  };
  const runtime = createPluginRuntime(runtimeOptions);
  t.after(() => runtime.dispose());

  let firstCtx!: PluginContext;
  await runtime.activate(
    { activate(ctx) { firstCtx = ctx; } },
    { id: "test.hud-partial-open", version: "1.0.0", granted: ["ui:hud"], token: "tok-hud-open" },
  );
  for (const surface of [firstCtx.ui, firstCtx.window!]) {
    assert.equal(typeof surface.openHud, "function");
    assert.equal(typeof surface.closeHud, "function", "closeHud is exposed with openHud even when the host omits it");
    assert.equal(surface.setAlwaysOnTop, undefined);
    assert.equal(surface.getAlwaysOnTop, undefined);
    assert.equal(surface.resizeHud, undefined);
  }
  assert.equal(typeof firstCtx.window!.popout, "function");
  assert.equal(typeof firstCtx.window!.close, "function");
  await firstCtx.ui.openHud!();
  await firstCtx.window!.closeHud!();
  assert.deepEqual(hostCalls, ["openHud:test.hud-partial-open"]);
  assert.deepEqual(requestPaths, ["/plugin-runtime/ui.hud", "/plugin-runtime/ui.hud"]);
  runtime.deactivate("test.hud-partial-open");

  runtimeOptions.windowHost = {
    popout: async () => {},
    close: async () => {},
    closeHud: async () => { hostCalls.push("closeHud"); },
    setAlwaysOnTop: async () => true,
  };
  let secondCtx!: PluginContext;
  await runtime.activate(
    { activate(ctx) { secondCtx = ctx; } },
    { id: "test.hud-partial-pin", version: "1.0.0", granted: ["ui:hud"], token: "tok-hud-pin" },
  );
  for (const surface of [secondCtx.ui, secondCtx.window!]) {
    assert.equal(surface.openHud, undefined, "closeHud without openHud must not expose the open/close pair");
    assert.equal(surface.closeHud, undefined);
    assert.equal(typeof surface.setAlwaysOnTop, "function");
    assert.equal(surface.getAlwaysOnTop, undefined);
    assert.equal(surface.resizeHud, undefined);
  }
  runtime.deactivate("test.hud-partial-pin");
});

test("a denied ui.hud authorization rejects every HUD method on ctx.ui and ctx.window without calling the host", async t => {
  const hostCalls: string[] = [];
  const requestPaths: string[] = [];
  const denial = new Error("hud denied by core");
  const runtime = createPluginRuntime({
    slots: {},
    request: async path => {
      requestPaths.push(path);
      throw denial;
    },
    windowHost: {
      popout: async () => { hostCalls.push("popout"); },
      close: async () => { hostCalls.push("close"); },
      openHud: async () => { hostCalls.push("openHud"); },
      closeHud: async () => { hostCalls.push("closeHud"); },
      setAlwaysOnTop: async () => { hostCalls.push("setAlwaysOnTop"); return true; },
      getAlwaysOnTop: async () => { hostCalls.push("getAlwaysOnTop"); return true; },
      resizeHud: async () => { hostCalls.push("resizeHud"); },
    },
  });
  t.after(() => runtime.dispose());
  let ctx!: PluginContext;
  await runtime.activate(
    { activate(context) { ctx = context; } },
    { id: "test.hud-denied", version: "1.0.0", granted: ["ui:hud"], token: "tok-hud-denied" },
  );
  const calls: Array<[string, () => Promise<unknown>]> = [
    ["ui.openHud", () => ctx.ui.openHud!()],
    ["ui.closeHud", () => ctx.ui.closeHud!()],
    ["ui.setAlwaysOnTop", () => ctx.ui.setAlwaysOnTop!(true)],
    ["ui.getAlwaysOnTop", () => ctx.ui.getAlwaysOnTop!()],
    ["ui.resizeHud", () => ctx.ui.resizeHud!(180, { width: 320 })],
    ["window.openHud", () => ctx.window!.openHud!()],
    ["window.closeHud", () => ctx.window!.closeHud!()],
    ["window.setAlwaysOnTop", () => ctx.window!.setAlwaysOnTop!(false)],
    ["window.getAlwaysOnTop", () => ctx.window!.getAlwaysOnTop!()],
    ["window.resizeHud", () => ctx.window!.resizeHud!(140)],
  ];
  for (const [name, call] of calls) {
    await assert.rejects(call, (error: unknown) => error === denial, `${name} must propagate the core rejection`);
  }
  assert.deepEqual(hostCalls, [], "no HUD host method may run when core authorization rejects");
  assert.deepEqual(requestPaths, calls.map(() => "/plugin-runtime/ui.hud"));
});

test("a windowHost swapped while ui.hud authorization is pending receives both ctx.ui and ctx.window HUD calls", async t => {
  const log: string[] = [];
  const pending: Array<{ path: string; resolve: (value: unknown) => void }> = [];
  const request: RuntimeRequest = path =>
    new Promise<unknown>(resolve => {
      pending.push({ path, resolve });
    });
  const runtimeOptions: RuntimeOptions = {
    slots: {},
    request,
    windowHost: createWindowHost("first", log),
  };
  const runtime = createPluginRuntime(runtimeOptions);
  t.after(() => runtime.dispose());
  let ctx!: PluginContext;
  await runtime.activate(
    { activate(context) { ctx = context; } },
    { id: "test.hud-swap", version: "1.0.0", granted: ["ui:hud"], token: "tok-hud-swap" },
  );

  const uiCall = ctx.ui.openHud!();
  assert.equal(pending.length, 1);
  assert.equal(pending[0]!.path, "/plugin-runtime/ui.hud");
  runtimeOptions.windowHost = createWindowHost("second", log);
  pending[0]!.resolve({ value: { ok: true } });
  await uiCall;
  assert.deepEqual(log, ["second:openHud:test.hud-swap"]);

  const windowCall = ctx.window!.resizeHud!(180, { width: 320 });
  assert.equal(pending.length, 2);
  assert.equal(pending[1]!.path, "/plugin-runtime/ui.hud");
  runtimeOptions.windowHost = createWindowHost("third", log);
  pending[1]!.resolve({ value: { ok: true } });
  assert.deepEqual(await windowCall, { height: 179, width: 320 });
  assert.deepEqual(log, ["second:openHud:test.hud-swap", "third:resizeHud:180:320"]);

  const closeCall = ctx.window!.closeHud!();
  assert.equal(pending.length, 3);
  pending[2]!.resolve({ value: { ok: true } });
  await closeCall;
  assert.deepEqual(log, ["second:openHud:test.hud-swap", "third:resizeHud:180:320", "third:closeHud:test.hud-swap"]);
});

test("duplicate entry and sidebarNav ids keep the latest registration after old handle release and stale context cannot register", async t => {
  const entry = createRegistrationHost<EntryDefinition>();
  const nav = createRegistrationHost<SidebarNavDefinition>();
  const entryHost: EntryMountHost = { register: entry.register };
  const sidebarNavHost: SidebarNavHost = { register: nav.register };
  const runtime = createPluginRuntime({
    slots: {},
    request: async () => ({ value: {} }),
    entryHost,
    sidebarNavHost,
  });
  t.after(() => runtime.dispose());
  const opened: string[] = [];
  let pluginCtx!: PluginContext;
  const id = "test.lazy-register";
  runtime.registerLazy({
    id,
    version: "1.0.0",
    granted: ["ui:entry", "ui:sidebar-nav"],
    token: "tok-lazy-register",
    activationEvents: ["onEntry"],
    contributes: {
      entries: [
        { id: "menu-item", title: "菜单占位", slot: "entry" },
        { id: "nav-item", title: "侧栏占位", slot: "sidebar-nav" },
      ],
    },
    load: async () => ({
      module: {
        activate(ctx: PluginContext) {
          pluginCtx = ctx;
          const firstMenu = ctx.entry!.add({ id: "menu-item", title: "旧菜单", open() { opened.push("old-menu"); } });
          ctx.entry!.add({ id: "menu-item", title: "新菜单", open() { opened.push("new-menu"); } });
          firstMenu.dispose();
          const firstNav = ctx.sidebarNav!.add({ id: "nav-item", title: "旧侧栏", open() { opened.push("old-nav"); } });
          ctx.sidebarNav!.add({ id: "nav-item", title: "新侧栏", open() { opened.push("new-nav"); } });
          firstNav.dispose();
        },
      },
    }),
  });

  const menuKey = `${id}:menu-item`;
  const navKey = `${id}:nav-item`;
  assert.equal(entry.current.get(menuKey)?.definition.title, "菜单占位");
  assert.equal(nav.current.get(navKey)?.definition.title, "侧栏占位");
  const placeholderMenu = entry.current.get(menuKey)!.definition;
  const placeholderNav = nav.current.get(navKey)!.definition;

  await placeholderMenu.open();
  assert.deepEqual(opened, ["new-menu"], "lazy placeholder must dispatch to the latest menu definition");
  assert.equal(entry.records.length, 3, "placeholder, old and new menu registrations");
  assert.equal(entry.current.get(menuKey), entry.records[2]);
  assert.equal(entry.records[2]!.disposed, false, "releasing the old menu handle must not dispose the new registration");

  await placeholderNav.open();
  assert.deepEqual(opened, ["new-menu", "new-nav"], "lazy placeholder must dispatch to the latest sidebar nav definition");
  assert.equal(nav.records.length, 3, "placeholder, old and new sidebar nav registrations");
  assert.equal(nav.current.get(navKey), nav.records[2]);
  assert.equal(nav.records[2]!.disposed, false, "releasing the old sidebar nav handle must not dispose the new registration");
  assert.deepEqual(entry.records.map(record => record.disposed), [true, true, false]);
  assert.deepEqual(nav.records.map(record => record.disposed), [true, true, false]);

  runtime.deactivate(id);
  assert.equal(entry.current.size, 0);
  assert.equal(nav.current.size, 0);
  assert.equal(entry.records[2]!.disposed, true);
  assert.equal(nav.records[2]!.disposed, true);

  const staleMenu = pluginCtx.entry!.add({ id: "stale-menu", title: "过期菜单", open() { opened.push("stale-menu"); } });
  const staleNav = pluginCtx.sidebarNav!.add({ id: "stale-nav", title: "过期侧栏", open() { opened.push("stale-nav"); } });
  assert.doesNotThrow(() => staleMenu.dispose());
  assert.doesNotThrow(() => staleNav.dispose());
  assert.equal(entry.records.length, 3, "stale context must not register a menu entry");
  assert.equal(nav.records.length, 3, "stale context must not register a sidebar nav entry");
  assert.equal(entry.current.size, 0);
  assert.equal(nav.current.size, 0);
});
