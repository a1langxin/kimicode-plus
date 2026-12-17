import test from "node:test";
import assert from "node:assert/strict";
import { createPluginRuntime } from "../src/plugin-runtime/runtime.js";
import type {
  Cleanup,
  MainAreaDefinition,
  MainAreaHandle,
  MainAreaHost,
  PluginContext,
  RightPanelDefinition,
  RightPanelHandle,
  RightPanelHost,
} from "../src/plugin-runtime/context.js";
import { FakeDocument } from "./helpers/fake-dom.js";

type PanelKind = "mainArea" | "rightPanel";
type PanelDefinition = MainAreaDefinition | RightPanelDefinition;
type PanelHandle = MainAreaHandle | RightPanelHandle;
type PanelRender = (element: HTMLElement) => Cleanup | void | Promise<Cleanup | void>;

type PanelHostRecord = {
  pluginId: string;
  definition: PanelDefinition;
  disposed: boolean;
  renders: Array<Cleanup | void>;
};

type PanelFixture = {
  grant: "ui:main-area" | "ui:right-panel";
  hosts: { mainAreaHost?: MainAreaHost; rightPanelHost?: RightPanelHost };
  records: PanelHostRecord[];
  mount(ctx: PluginContext, render: PanelRender): PanelHandle;
  render(record: PanelHostRecord, element: HTMLElement): Cleanup | void;
  assertEmptyHandle(handle: PanelHandle): void;
};

const PANEL_KINDS: readonly PanelKind[] = ["mainArea", "rightPanel"];

function createPanelFixture(kind: PanelKind): PanelFixture {
  const records: PanelHostRecord[] = [];
  const register = (pluginId: string, definition: PanelDefinition): PanelHostRecord => {
    const record: PanelHostRecord = { pluginId, definition, disposed: false, renders: [] };
    records.push(record);
    return record;
  };
  const disposeRecord = (record: PanelHostRecord) => {
    if (record.disposed) return;
    record.disposed = true;
    for (const cleanup of record.renders) {
      if (typeof cleanup === "function") cleanup();
      else cleanup?.dispose();
    }
  };
  const hosts: PanelFixture["hosts"] = kind === "mainArea"
    ? {
      mainAreaHost: {
        mount(pluginId: string, definition: MainAreaDefinition) {
          const record = register(pluginId, definition);
          return { setWidth() {}, width: () => 360, dispose: () => disposeRecord(record) };
        },
      },
    }
    : {
      rightPanelHost: {
        mount(pluginId: string, definition: RightPanelDefinition) {
          const record = register(pluginId, definition);
          return { open() {}, close() {}, open_: false, dispose: () => disposeRecord(record) };
        },
      },
    };
  return {
    grant: kind === "mainArea" ? "ui:main-area" : "ui:right-panel",
    hosts,
    records,
    mount(ctx, render) {
      const definitionRender = render as unknown as (element: HTMLElement) => Cleanup | void;
      return kind === "mainArea"
        ? ctx.mainArea!.mount({ render: definitionRender })
        : ctx.rightPanel!.mount({ title: "Panel", render: definitionRender });
    },
    render(record, element) {
      const cleanup = record.definition.render(element);
      record.renders.push(cleanup);
      return cleanup;
    },
    assertEmptyHandle(handle) {
      if (kind === "mainArea") {
        const main = handle as MainAreaHandle;
        assert.equal(main.width(), 0, "empty main-area handle width must be 0");
        assert.doesNotThrow(() => main.setWidth(640));
        assert.equal(main.width(), 0, "empty main-area handle setWidth must be a no-op");
        assert.doesNotThrow(() => main.dispose());
      } else {
        const panel = handle as RightPanelHandle;
        assert.equal(panel.open_, false, "empty right-panel handle must be closed");
        assert.doesNotThrow(() => panel.open());
        assert.equal(panel.open_, false, "empty right-panel handle open must be a no-op");
        assert.doesNotThrow(() => panel.close());
        assert.equal(panel.open_, false);
        assert.doesNotThrow(() => panel.dispose());
      }
    },
  };
}

async function activatePanelPlugin(
  runtime: ReturnType<typeof createPluginRuntime>,
  fixture: PanelFixture,
  id: string,
  version = "1.0.0",
): Promise<PluginContext> {
  let context!: PluginContext;
  await runtime.activate(
    {
      activate(ctx) {
        context = ctx;
      },
    },
    { id, version, granted: [fixture.grant], token: `tok-${id}-${version}` },
  );
  return context;
}

for (const kind of PANEL_KINDS) {
  test(`${kind} async failure during activation rejects the plugin and releases its host handle`, async t => {
    const fixture = createPanelFixture(kind);
    const id = "test.panel.initial-failure";
    const failure = new Error("initial render failed");
    const faults: unknown[] = [];
    const runtime = createPluginRuntime({
      slots: {}, ...fixture.hosts,
      request: async () => ({ value: {} }),
      onError: (_id, error) => faults.push(error),
    });
    t.after(() => runtime.dispose());
    const activation = runtime.activate({
      activate(ctx) {
        fixture.mount(ctx, () => Promise.reject(failure));
        fixture.render(fixture.records[0]!, new FakeDocument().createElement("div") as unknown as HTMLElement);
      },
    }, { id, version: "1", granted: [fixture.grant], token: "panel-test" });
    await assert.rejects(activation, error => error === failure);
    assert.equal((failure as Error & { code?: string }).code, "PLUGIN_MOUNT_FAILED");
    assert.deepEqual(faults, [failure]);
    assert.ok(!runtime.get(id));
    assert.equal(fixture.records[0]!.disposed, true);
  });

  test(`${kind} host re-render cleans up the previous render before rendering the next`, async t => {
    const fixture = createPanelFixture(kind);
    const runtime = createPluginRuntime({ slots: {}, request: async () => ({ value: {} }), ...fixture.hosts });
    t.after(() => runtime.dispose());
    const id = "test.panel.rerender";
    const ctx = await activatePanelPlugin(runtime, fixture, id);
    const events: string[] = [];
    let renderSeq = 0;
    const handle = fixture.mount(ctx, () => {
      renderSeq += 1;
      const seq = renderSeq;
      events.push(`render:${seq}`);
      return () => events.push(`cleanup:${seq}`);
    });
    assert.equal(fixture.records.length, 1);
    const record = fixture.records[0]!;
    assert.equal(record.pluginId, id);
    const doc = new FakeDocument();
    fixture.render(record, doc.createElement("div") as unknown as HTMLElement);
    fixture.render(record, doc.createElement("div") as unknown as HTMLElement);
    assert.deepEqual(events, ["render:1", "cleanup:1", "render:2"]);
    assert.equal(record.disposed, false, "host re-render must not dispose the host handle");

    runtime.deactivate(id);
    assert.deepEqual(events, ["render:1", "cleanup:1", "render:2", "cleanup:2"]);
    assert.equal(record.disposed, true, "deactivate must dispose the host handle");
    handle.dispose();
    assert.deepEqual(events, ["render:1", "cleanup:1", "render:2", "cleanup:2"], "repeated host dispose must not rerun cleanup");
  });

  test(`${kind} late cleanup from a superseded async render runs once without affecting the current render`, async t => {
    const fixture = createPanelFixture(kind);
    const runtime = createPluginRuntime({ slots: {}, request: async () => ({ value: {} }), ...fixture.hosts });
    t.after(() => runtime.dispose());
    const id = "test.panel.late-cleanup";
    const ctx = await activatePanelPlugin(runtime, fixture, id);
    const events: string[] = [];
    let renderCount = 0;
    let resolveFirst!: (cleanup: Cleanup) => void;
    const firstRender = new Promise<Cleanup>(resolve => { resolveFirst = resolve; });
    const handle = fixture.mount(ctx, () => {
      renderCount += 1;
      if (renderCount === 1) {
        events.push("render:1");
        return firstRender;
      }
      events.push("render:2");
      return () => events.push("cleanup:2");
    });
    const record = fixture.records[0]!;
    const doc = new FakeDocument();
    fixture.render(record, doc.createElement("div") as unknown as HTMLElement);
    assert.deepEqual(events, ["render:1"]);

    fixture.render(record, doc.createElement("div") as unknown as HTMLElement);
    assert.deepEqual(events, ["render:1", "render:2"], "pending old cleanup must not run while its render is unsettled");
    assert.equal(record.disposed, false);

    const cleanup = () => { events.push("cleanup:1"); };
    resolveFirst(kind === "mainArea" ? cleanup : { dispose: cleanup });
    await firstRender;
    assert.deepEqual(events, ["render:1", "render:2", "cleanup:1"], "late cleanup must run immediately when the old render resolves");
    assert.equal(record.disposed, false, "late cleanup must not dispose the host handle of the new render");

    runtime.deactivate(id);
    assert.deepEqual(events, ["render:1", "render:2", "cleanup:1", "cleanup:2"]);
    assert.equal(record.disposed, true);
    handle.dispose();
    assert.deepEqual(events, ["render:1", "render:2", "cleanup:1", "cleanup:2"]);
  });

  test(`${kind} deactivate releases the active render and a stale context only gets the panel empty handle`, async t => {
    const fixture = createPanelFixture(kind);
    const runtime = createPluginRuntime({ slots: {}, request: async () => ({ value: {} }), ...fixture.hosts });
    t.after(() => runtime.dispose());
    const id = "test.panel.empty";
    const doc = new FakeDocument();
    const oldCtx = await activatePanelPlugin(runtime, fixture, id);
    let cleanups = 0;
    fixture.mount(oldCtx, () => () => { cleanups += 1; });
    const firstRecord = fixture.records[0]!;
    fixture.render(firstRecord, doc.createElement("div") as unknown as HTMLElement);

    runtime.deactivate(id);
    assert.equal(cleanups, 1, "deactivate must run the active render cleanup once");
    assert.equal(firstRecord.disposed, true, "deactivate must dispose the host handle");

    const staleHandle = fixture.mount(oldCtx, () => () => { throw new Error("stale context must not reach the host"); });
    assert.equal(fixture.records.length, 1, "stale context mount must not reach the host");
    fixture.assertEmptyHandle(staleHandle);
    assert.equal(fixture.records.length, 1);
    assert.equal(cleanups, 1);

    const newCtx = await activatePanelPlugin(runtime, fixture, id, "2.0.0");
    fixture.mount(newCtx, () => () => { cleanups += 10; });
    assert.equal(fixture.records.length, 2);
    const secondRecord = fixture.records[1]!;
    fixture.render(secondRecord, doc.createElement("div") as unknown as HTMLElement);
    const staleAfterReactivate = fixture.mount(oldCtx, () => () => { throw new Error("stale context must not reach the host"); });
    assert.equal(fixture.records.length, 2, "stale context mount after re-activation must not replace the new panel");
    fixture.assertEmptyHandle(staleAfterReactivate);
    assert.equal(secondRecord.disposed, false, "stale context must not dispose the new panel handle");
    assert.equal(cleanups, 1, "stale context must not clean up the new render");

    runtime.deactivate(id);
    assert.equal(cleanups, 11);
    assert.equal(secondRecord.disposed, true);
    assert.equal(firstRecord.disposed, true);
  });

  test(`${kind} late rejection from a disposed render is never reported against the new same-id activation`, async t => {
    const fixture = createPanelFixture(kind);
    const requests: string[] = [];
    const errors: Array<{ id: string; error: unknown }> = [];
    const faults: Array<{ id: string }> = [];
    const runtime = createPluginRuntime({
      slots: {},
      request: async path => {
        requests.push(path);
        return { value: {} };
      },
      ...fixture.hosts,
      onError(id, error) {
        errors.push({ id, error });
      },
      onFault(id) {
        faults.push({ id });
      },
    });
    t.after(() => runtime.dispose());
    const id = "test.panel.late-error";
    const doc = new FakeDocument();
    const oldCtx = await activatePanelPlugin(runtime, fixture, id);
    let rejectFirst!: (reason: unknown) => void;
    const pending = new Promise<Cleanup>((_resolve, reject) => { rejectFirst = reject; });
    fixture.mount(oldCtx, () => pending);
    const firstRecord = fixture.records[0]!;
    fixture.render(firstRecord, doc.createElement("div") as unknown as HTMLElement);
    runtime.deactivate(id);
    assert.equal(firstRecord.disposed, true);

    const newCtx = await activatePanelPlugin(runtime, fixture, id, "2.0.0");
    const active = runtime.get(id);
    assert.ok(active);
    let newCleanups = 0;
    fixture.mount(newCtx, () => () => { newCleanups += 1; });
    const secondRecord = fixture.records[1]!;
    fixture.render(secondRecord, doc.createElement("div") as unknown as HTMLElement);

    rejectFirst(new Error("late render boom"));
    await pending.catch(() => {});
    await Promise.resolve();
    assert.equal(errors.length, 0, "late rejection from the old render must not be reported");
    assert.equal(faults.length, 0, "late rejection from the old render must not record a fault");
    assert.equal(requests.filter(path => path.endsWith("report.error")).length, 0);
    assert.equal(runtime.get(id), active, "new same-id activation must stay active");
    assert.equal(secondRecord.disposed, false);
    assert.equal(newCleanups, 0);

    runtime.deactivate(id);
    assert.equal(newCleanups, 1);
    assert.equal(secondRecord.disposed, true);
    assert.equal(firstRecord.disposed, true);
  });
}
