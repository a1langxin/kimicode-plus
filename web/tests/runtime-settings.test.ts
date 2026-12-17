import test from "node:test";
import assert from "node:assert/strict";
import { createPluginRuntime } from "../src/plugin-runtime/runtime.js";
import type { PluginSettingsSchema, RuntimeRequest, SettingsModule } from "../src/plugin-runtime/context.js";
import { FakeDocument } from "./helpers/fake-dom.js";

const schema: PluginSettingsSchema = {
  title: "混合设置",
  fields: [{ key: "endpoint", type: "string", title: "服务地址", default: "https://default.example" }],
};

test("mixed schema and custom settings render schema first, then custom, and release both together", async t => {
  const doc = new FakeDocument();
  const host = doc.createElement("div");
  doc.body.append(host);
  const events: string[] = [];
  let releaseStorage!: (value: unknown) => void;
  const storageGate = new Promise<unknown>(resolve => { releaseStorage = resolve; });
  let customCalls = 0;
  let customCleanups = 0;
  const request: RuntimeRequest = async (path, body) => {
    const params = (body as { params?: Record<string, unknown> })?.params ?? {};
    if (path === "/plugin-runtime/storage.get") {
      events.push(`storage.get:${String(params.key)}`);
      return params.key === "endpoint" ? storageGate : { value: { found: false } };
    }
    return { value: {} };
  };
  const runtime = createPluginRuntime({ slots: {}, request, document: doc as unknown as Document });
  t.after(() => runtime.dispose());
  const active = await runtime.activate(
    { activate: () => {} },
    { id: "test.settings-mixed", version: "1.0.0", granted: ["storage", "ui:settings"], token: "tok-mixed", contributes: { settingsSchema: schema } },
  );
  const customModule: SettingsModule = {
    renderSettings: (_context, element) => {
      customCalls += 1;
      events.push("custom.render");
      assert.equal(element.className, "ekdp-settings-custom");
      assert.ok(
        element.parentElement?.querySelector(".ekdp-schema-header")?.querySelector("[data-ekdp-schema-form]"),
        "schema form must exist before custom settings renders",
      );
      const panel = doc.createElement("section");
      panel.className = "custom-panel";
      panel.textContent = "自定义面板";
      element.append(panel as unknown as HTMLElement);
      return () => {
        customCleanups += 1;
        events.push("custom.cleanup");
      };
    },
  };

  const mountPromise = active.mountSettings(customModule, host as unknown as HTMLElement);
  assert.equal(customCalls, 0, "custom render must wait until the schema finishes rendering");
  const mountRoot = host.querySelector(".ekdp-settings-mount");
  assert.ok(mountRoot);
  assert.ok(mountRoot.querySelector(".ekdp-schema-header"), "schema host is appended first");
  assert.equal(mountRoot.querySelector(".ekdp-settings-custom"), null, "custom host is appended only after schema completes");

  releaseStorage({ value: { found: false } });
  const handle = await mountPromise;
  assert.equal(customCalls, 1);
  assert.deepEqual(events, ["storage.get:endpoint", "custom.render"]);
  assert.equal(mountRoot.children.length, 2);
  assert.equal(mountRoot.children[0]!.className, "ekdp-schema-header");
  assert.equal(mountRoot.children[1]!.className, "ekdp-settings-custom");
  const schemaInput = mountRoot.querySelector(".ekdp-schema-header")!.querySelector("input") as unknown as HTMLInputElement | null;
  assert.equal(schemaInput?.value, "https://default.example");
  assert.equal(mountRoot.querySelector(".ekdp-settings-custom")!.querySelector(".custom-panel")?.textContent, "自定义面板");

  handle.dispose();
  assert.equal(host.children.length, 0);
  assert.equal(customCleanups, 1);
  handle.dispose();
  assert.equal(customCleanups, 1, "repeated release must not run custom cleanup twice");
  assert.deepEqual(events, ["storage.get:endpoint", "custom.render", "custom.cleanup"]);
});

test("storage-only grants allow the schema alone and reject custom settings before validation or cancellation", async t => {
  const doc = new FakeDocument();
  let storageGets = 0;
  let customCalls = 0;
  const runtime = createPluginRuntime({
    slots: {},
    document: doc as unknown as Document,
    request: async path => {
      if (path === "/plugin-runtime/storage.get") storageGets += 1;
      return { value: { found: false } };
    },
  });
  t.after(() => runtime.dispose());
  const storageOnly = await runtime.activate(
    { activate: () => {} },
    { id: "test.settings-storage-only", version: "1.0.0", granted: ["storage"], token: "tok-storage", contributes: { settingsSchema: schema } },
  );
  const full = await runtime.activate(
    { activate: () => {} },
    { id: "test.settings-full", version: "1.0.0", granted: ["storage", "ui:settings"], token: "tok-full", contributes: { settingsSchema: schema } },
  );

  const schemaHost = doc.createElement("div");
  const schemaHandle = await storageOnly.mountSettings(null, schemaHost as unknown as HTMLElement);
  assert.ok(schemaHost.querySelector(".ekdp-settings-mount")?.querySelector("[data-ekdp-schema-form]"), "storage-only plugin can still render its schema");
  schemaHandle.dispose();
  assert.equal(schemaHost.children.length, 0);
  storageGets = 0;

  const customModule: SettingsModule = {
    renderSettings: () => {
      customCalls += 1;
    },
  };
  const aborted = new AbortController();
  aborted.abort();
  const host = doc.createElement("div");
  await assert.rejects(
    () => storageOnly.mountSettings(customModule, host as unknown as HTMLElement),
    (error: unknown) => (error as { code?: string; message?: string }).code === "PLUGIN_CAPABILITY_DENIED"
      && /没有提供设置页的能力/.test((error as { message?: string }).message ?? ""),
  );
  assert.equal(host.children.length, 0);
  assert.equal(customCalls, 0);
  assert.equal(storageGets, 0, "authorization denial must happen before schema storage reads");

  await assert.rejects(
    () => storageOnly.mountSettings(customModule, host as unknown as HTMLElement, { signal: aborted.signal }),
    (error: unknown) => (error as { code?: string }).code === "PLUGIN_CAPABILITY_DENIED",
    "authorization is checked before cancellation",
  );
  assert.equal(host.children.length, 0);
  assert.equal(storageGets, 0);

  const invalid = {} as SettingsModule;
  await assert.rejects(
    storageOnly.mountSettings(invalid, host as unknown as HTMLElement, { signal: aborted.signal }),
    { status: 403, code: "PLUGIN_CAPABILITY_DENIED" },
  );
  await assert.rejects(
    () => full.mountSettings(invalid, host as unknown as HTMLElement, { signal: aborted.signal }),
    (error: unknown) => (error as { code?: string; message?: string }).code === undefined
      && /没有导出 renderSettings/.test((error as { message?: string }).message ?? ""),
    "module validation is checked before cancellation",
  );
  assert.equal(host.children.length, 0);
  assert.equal(storageGets, 0, "invalid module must fail before schema rendering starts");

  await assert.rejects(
    () => full.mountSettings(customModule, host as unknown as HTMLElement, { signal: aborted.signal }),
    (error: unknown) => (error as { code?: string }).code === "SETTINGS_MOUNT_CANCELLED",
  );
  assert.equal(host.children.length, 0);
  assert.equal(customCalls, 0);
  assert.equal(storageGets, 0, "pre-aborted mount must not read schema storage");
});

test("aborting a pending mixed mount keeps its late completion away from a reopened mount in the same container", async t => {
  const doc = new FakeDocument();
  const shared = doc.createElement("div");
  doc.body.append(shared);
  const errors: unknown[] = [];
  const runtime = createPluginRuntime({
    slots: {},
    document: doc as unknown as Document,
    request: async path => (path === "/plugin-runtime/storage.get" ? { value: { found: false } } : { value: {} }),
    onError: (_id, error) => errors.push(error),
  });
  t.after(() => runtime.dispose());
  const id = "test.settings-race";
  const oldActive = await runtime.activate(
    { activate: () => {} },
    { id, version: "1.0.0", granted: ["storage", "ui:settings"], token: "tok-race-1", contributes: { settingsSchema: schema } },
  );

  let releaseOldCustom!: (cleanup: () => void) => void;
  const oldCustomGate = new Promise<() => void>(resolve => { releaseOldCustom = resolve; });
  let markOldCustomStarted!: () => void;
  const oldCustomStarted = new Promise<void>(resolve => { markOldCustomStarted = resolve; });
  let oldEarlyDisposed = false;
  let oldCleanupCalls = 0;
  const oldController = new AbortController();
  const oldMount = oldActive.mountSettings(
    {
      renderSettings: async (context, element) => {
        const early = doc.createElement("section");
        early.className = "old-custom-early";
        element.append(early as unknown as HTMLElement);
        context.onDispose(() => { oldEarlyDisposed = true; });
        markOldCustomStarted();
        const cleanup = await oldCustomGate;
        const late = doc.createElement("div");
        late.className = "old-custom-late";
        element.append(late as unknown as HTMLElement);
        return cleanup;
      },
    },
    shared as unknown as HTMLElement,
    { signal: oldController.signal },
  );
  await oldCustomStarted;
  assert.ok(shared.querySelector(".ekdp-settings-mount")?.querySelector(".ekdp-schema-header")?.querySelector("[data-ekdp-schema-form]"));
  assert.ok(shared.querySelector(".old-custom-early"));

  oldController.abort();
  assert.equal(oldEarlyDisposed, true, "aborting the pending custom render must dispose its settings scope immediately");
  assert.equal(shared.children.length, 0, "aborting must remove the mixed mount root synchronously");

  runtime.deactivate(id);
  const newActive = await runtime.activate(
    { activate: () => {} },
    { id, version: "2.0.0", granted: ["storage", "ui:settings"], token: "tok-race-2", contributes: { settingsSchema: schema } },
  );
  let newCleanupCalls = 0;
  const newHandle = await newActive.mountSettings(
    {
      renderSettings: (_context, element) => {
        const panel = doc.createElement("section");
        panel.className = "new-custom";
        panel.textContent = "新版自定义";
        element.append(panel as unknown as HTMLElement);
        return () => { newCleanupCalls += 1; };
      },
    },
    shared as unknown as HTMLElement,
  );
  assert.equal(shared.children.length, 1);
  assert.ok(shared.querySelector(".ekdp-settings-mount")?.querySelector(".ekdp-settings-custom")?.querySelector(".new-custom"));

  releaseOldCustom(() => { oldCleanupCalls += 1; });
  const oldHandle = await oldMount;
  oldHandle.dispose();
  assert.equal(oldCleanupCalls, 1, "late cleanup from the aborted mount must run exactly once");
  assert.equal(errors.length, 0);
  assert.equal(shared.children.length, 1, "late completion must not clear the reopened mount");
  assert.equal(shared.querySelectorAll(".ekdp-schema-header").length, 1);
  assert.ok(shared.querySelector(".ekdp-settings-custom")?.querySelector(".new-custom"));
  assert.equal(shared.querySelector(".old-custom-early"), null);
  assert.equal(shared.querySelector(".old-custom-late"), null);
  assert.equal(newCleanupCalls, 0);

  newHandle.dispose();
  assert.equal(newCleanupCalls, 1);
  assert.equal(shared.children.length, 0);
  newHandle.dispose();
  assert.equal(newCleanupCalls, 1, "repeated release of the reopened mount must not rerun cleanup");
});

test("a failing custom settings render closes the mixed mount and reports PLUGIN_SETTINGS_FAILED once", async t => {
  const doc = new FakeDocument();
  const host = doc.createElement("div");
  doc.body.append(host);
  let storageGets = 0;
  const errors: Array<{ id: string; error: unknown }> = [];
  const runtime = createPluginRuntime({
    slots: {},
    document: doc as unknown as Document,
    request: async path => {
      if (path === "/plugin-runtime/storage.get") storageGets += 1;
      return { value: { found: false } };
    },
    onError: (id, error) => { errors.push({ id, error }); },
  });
  t.after(() => runtime.dispose());
  const active = await runtime.activate(
    { activate: () => {} },
    { id: "test.settings-failure", version: "1.0.0", granted: ["storage", "ui:settings"], token: "tok-failure", contributes: { settingsSchema: schema } },
  );
  const failure = new Error("custom settings boom");
  await assert.rejects(
    () => active.mountSettings({ renderSettings: () => { throw failure; } }, host as unknown as HTMLElement),
    (error: unknown) => error === failure,
  );
  assert.equal(storageGets, 1, "schema must have rendered before the custom failure");
  assert.equal(host.children.length, 0, "failed mount must clear its mount root");
  assert.equal(errors.length, 1);
  assert.equal(errors[0]!.id, "test.settings-failure");
  assert.equal((errors[0]!.error as { code?: string }).code, "PLUGIN_SETTINGS_FAILED");
});
