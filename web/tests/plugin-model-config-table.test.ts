import assert from "node:assert/strict";
import { test } from "node:test";
import { modelConfig, flushMicrotasks, TableTestElement, MockShadowRoot, createHarness, buildOfficialProviderForm, createMockCtx } from "./helpers/plugin-model-config-table.js";

test("decorates official .pf .pmt table with tail column and toolbar, opens inline drawer, saves via providers.updateModel and syncs official context input via native value setter", async () => {
  const harness = createHarness();
  const { form, table, head, rowHandles, slotContainer } = buildOfficialProviderForm(harness.doc, {
    providerName: "team",
    rows: [
      { id: "alpha", context: "131072", name: "Alpha" },
      { id: "beta", context: "65536", name: "Beta" },
    ],
  });

  const mock = createMockCtx({
    slotContainer,
    requests: async (action, payload) => {
      if (action === "models.list") {
        return {
          items: [
            { id: "team/alpha", provider: "team", model: "alpha", name: "Alpha", max_context_size: 131072, capabilities: ["tool_use"] },
            { id: "team/beta", provider: "team", model: "beta", name: "Beta", max_context_size: 65536 },
          ],
        };
      }
      if (action === "providers.updateModel") {
        return {
          provider: payload?.providerId,
          key: payload?.model,
          model: {
            provider: payload?.providerId,
            model: "alpha",
            max_context_size: (payload?.edit as Record<string, unknown>)?.max_context_size ?? 131072,
            max_output_size: (payload?.edit as Record<string, unknown>)?.max_output_size,
            capabilities: (payload?.edit as Record<string, unknown>)?.capabilities ?? ["tool_use"],
          },
        };
      }
      return {};
    },
  });

  const dispose = await modelConfig.activate(mock.ctx);
  await flushMicrotasks();

  assert.deepEqual(mock.settingsSlotCalls, [], "must never call mountSettingsSlot('general')");
  assert.equal(table.getAttribute("data-ekdp-mc-table"), "1");
  assert.equal(head.querySelector("[data-ekdp-mc-head]")?.textContent, "能力与限制");

  const toolbar = form.querySelector(".ekdp-mc-table-toolbar") as TableTestElement | null;
  assert.ok(toolbar, "toolbar must be inserted above .pmt");
  assert.equal(toolbar.hidden, false);
  assert.equal(form.children.indexOf(toolbar) + 1, form.children.indexOf(table));
  assert.ok(toolbar.querySelector('[data-ekdp-mc-action="backfill"]'));
  assert.ok(toolbar.querySelector('[data-ekdp-mc-action="batch-toggle"]'));

  const alphaRow = rowHandles[0]!;
  const alphaTrigger = alphaRow.row.querySelector('[data-ekdp-mc-trigger="1"]') as TableTestElement | null;
  assert.ok(alphaTrigger, "row tail trigger button must be mounted");
  assert.equal(alphaTrigger.querySelector(".ekdp-mc-row-btn-label")?.textContent, "能力与限制");

  alphaTrigger.click();
  await flushMicrotasks();

  const drawer = alphaRow.row.querySelector("#ekdp-mc-drawer") as TableTestElement | null;
  assert.ok(drawer, "drawer must expand inline inside the clicked model row");

  const imagePill = drawer.querySelector('[data-capability="image_in"]') as TableTestElement | null;
  assert.ok(imagePill);
  imagePill.click();

  const ctxField = drawer.querySelector('[data-ekdp-mc-field="context"]') as TableTestElement | null;
  const outField = drawer.querySelector('[data-ekdp-mc-field="output"]') as TableTestElement | null;
  assert.ok(ctxField && outField);
  ctxField.value = "256K";
  ctxField.dispatchEvent(new Event("input", { bubbles: true }));
  outField.value = "32K";
  outField.dispatchEvent(new Event("input", { bubbles: true }));

  const saveBtn = drawer.querySelector('[data-ekdp-mc-action="save"]') as TableTestElement | null;
  assert.ok(saveBtn);
  assert.equal(saveBtn.disabled, false);
  saveBtn.click();
  await flushMicrotasks();

  const updateCall = mock.rpcCalls.find(c => c.action === "providers.updateModel");
  assert.ok(updateCall, "save button must call providers.updateModel");
  assert.deepEqual(updateCall.payload, {
    providerId: "team",
    model: "team/alpha",
    edit: {
      capabilities: ["image_in", "tool_use"],
      max_context_size: 262144,
      max_output_size: 32768,
    },
  });

  assert.equal(alphaRow.ctxInput.value, "262144");
  assert.deepEqual(
    alphaRow.ctxInput.nativeSetLog,
    ["262144"],
    "must sync official context input through HTMLInputElement.prototype value setter",
  );
  assert.deepEqual(
    alphaRow.ctxInput.dispatched,
    [
      { type: "input", bubbles: true },
      { type: "change", bubbles: true },
    ],
    "must dispatch bubbling input and change events on official context input",
  );
  assert.ok(
    harness.windowEvents.some(e => e.type === "ekd:config-saved"),
    "must dispatch ekd:config-saved after saving",
  );

  dispose();
});

test("handles slash model IDs on core 0.2.16 using ${providerId}/${rowModelId} with readback notice and recovers cleanly on 0.2.17", async () => {
  const h0216 = createHarness();
  const { rowHandles: rows16, slotContainer: slot16 } = buildOfficialProviderForm(h0216.doc, {
    providerName: "openrouter",
    rows: [{ id: "openai/gpt-4o", context: "128000", name: "GPT-4o" }],
  });

  const mock16 = createMockCtx({
    slotContainer: slot16,
    requests: async (action, payload) => {
      if (action === "models.list") {
        // Core 0.2.16 kap.go modelPart() strips "openai/" prefix in models.list.
        return {
          items: [
            { id: "openrouter/gpt-4o", provider: "openrouter", model: "gpt-4o", max_context_size: 128000, capabilities: ["image_in"] },
          ],
        };
      }
      if (action === "providers.updateModel") {
        return { provider: "openrouter", key: payload?.model, model: { provider: "openrouter", model: "openai/gpt-4o", max_context_size: 262144, max_output_size: 16384 } };
      }
      return {};
    },
  });

  const dispose16 = await modelConfig.activate(mock16.ctx);
  await flushMicrotasks();

  const trigger16 = rows16[0]!.row.querySelector('[data-ekdp-mc-trigger="1"]') as TableTestElement | null;
  assert.ok(trigger16);
  trigger16.click();
  await flushMicrotasks();

  const drawer16 = rows16[0]!.row.querySelector("#ekdp-mc-drawer") as TableTestElement | null;
  assert.ok(drawer16);
  const slashNotice16 = drawer16.querySelector('[data-ekdp-mc-slash-notice="1"]');
  assert.ok(slashNotice16, "0.2.16 must show readback limitation notice for slash model IDs");
  assert.match(slashNotice16.textContent, /当前核心版本无法回显已存值/);

  const ctx16 = drawer16.querySelector('[data-ekdp-mc-field="context"]') as TableTestElement;
  const out16 = drawer16.querySelector('[data-ekdp-mc-field="output"]') as TableTestElement;
  ctx16.value = "256K";
  ctx16.dispatchEvent(new Event("input", { bubbles: true }));
  out16.value = "16K";
  out16.dispatchEvent(new Event("input", { bubbles: true }));
  (drawer16.querySelector('[data-ekdp-mc-action="save"]') as TableTestElement).click();
  await flushMicrotasks();

  const update16 = mock16.rpcCalls.find(c => c.action === "providers.updateModel");
  assert.ok(update16);
  assert.equal(update16.payload?.model, "openrouter/openai/gpt-4o", "must construct write key from ${providerId}/${rowModelId}");
  assert.equal(rows16[0]!.ctxInput.value, "262144");
  assert.deepEqual(rows16[0]!.ctxInput.nativeSetLog, ["262144"]);
  dispose16();

  // Core 0.2.17 with models.slashKey feature and exact slash key readback.
  const h0217 = createHarness();
  const { rowHandles: rows17, slotContainer: slot17 } = buildOfficialProviderForm(h0217.doc, {
    providerName: "openrouter",
    rows: [{ id: "openai/gpt-4o", context: "262144", name: "GPT-4o" }],
  });
  const mock17 = createMockCtx({
    slotContainer: slot17,
    host: { version: "0.2.17", features: ["models.slashKey"] },
    requests: async (action) => {
      if (action === "models.list") {
        return {
          items: [
            { id: "openrouter/openai/gpt-4o", provider: "openrouter", model: "openai/gpt-4o", max_context_size: 262144, max_output_size: 16384, capabilities: ["image_in", "thinking"] },
          ],
        };
      }
      return {};
    },
  });

  const dispose17 = await modelConfig.activate(mock17.ctx);
  await flushMicrotasks();
  (rows17[0]!.row.querySelector('[data-ekdp-mc-trigger="1"]') as TableTestElement).click();
  await flushMicrotasks();

  const drawer17 = rows17[0]!.row.querySelector("#ekdp-mc-drawer") as TableTestElement | null;
  assert.ok(drawer17);
  assert.equal(drawer17.querySelector('[data-ekdp-mc-slash-notice="1"]'), null, "0.2.17 exact readback must not show 0.2.16 warning");
  assert.equal(drawer17.querySelector('[data-capability="image_in"]')?.getAttribute("aria-pressed"), "true");
  assert.equal(drawer17.querySelector('[data-mode="toggle"]')?.getAttribute("aria-pressed"), "true");
  dispose17();
});

test("keeps new provider forms (.ap), ambiguous provider matches, and managed:* builtin providers read-only", async () => {
  // 1. New provider form (.ap)
  const hAp = createHarness();
  const apForm = buildOfficialProviderForm(hAp.doc, {
    providerName: "team",
    rows: [{ id: "alpha", context: "128000" }],
    wrapInAddPage: true,
  });
  const mockAp = createMockCtx({
    slotContainer: apForm.slotContainer,
    requests: async () => ({
      items: [{ id: "team/alpha", provider: "team", model: "alpha", max_context_size: 128000 }],
    }),
  });
  const disposeAp = await modelConfig.activate(mockAp.ctx);
  await flushMicrotasks();

  assert.equal((apForm.form.querySelector(".ekdp-mc-table-toolbar") as TableTestElement).hidden, true);
  assert.equal(apForm.rowHandles[0]!.row.querySelector('[data-ekdp-mc-trigger="1"]'), null, "must not mount writable trigger in .ap new form");
  assert.equal(
    apForm.rowHandles[0]!.row.querySelector('[data-ekdp-mc-readonly="1"]')?.getAttribute("data-ekdp-mc-readonly-status"),
    "new-form",
  );
  disposeAp();

  // 2. Ambiguous provider match (two providers share the same model ID, name input does not match either)
  const hAmb = createHarness();
  const ambForm = buildOfficialProviderForm(hAmb.doc, {
    providerName: "renamed-alias",
    rows: [{ id: "gpt-4o", context: "128000" }],
  });
  const mockAmb = createMockCtx({
    slotContainer: ambForm.slotContainer,
    requests: async () => ({
      items: [
        { id: "p1/gpt-4o", provider: "p1", model: "gpt-4o", max_context_size: 128000 },
        { id: "p2/gpt-4o", provider: "p2", model: "gpt-4o", max_context_size: 128000 },
      ],
    }),
  });
  const disposeAmb = await modelConfig.activate(mockAmb.ctx);
  await flushMicrotasks();

  assert.equal((ambForm.form.querySelector(".ekdp-mc-table-toolbar") as TableTestElement).hidden, true);
  assert.equal(ambForm.rowHandles[0]!.row.querySelector('[data-ekdp-mc-trigger="1"]'), null, "must not mount writable trigger when providerId is ambiguous");
  assert.equal(
    ambForm.rowHandles[0]!.row.querySelector('[data-ekdp-mc-readonly="1"]')?.getAttribute("data-ekdp-mc-readonly-status"),
    "ambiguous",
  );
  disposeAmb();

  // 3. Managed builtin subscription provider
  const hManaged = createHarness();
  const managedForm = buildOfficialProviderForm(hManaged.doc, {
    providerName: "managed:kimi-code",
    rows: [{ id: "k2.5", context: "262144" }],
  });
  const mockManaged = createMockCtx({
    slotContainer: managedForm.slotContainer,
    requests: async () => ({
      items: [{ id: "managed:kimi-code/k2.5", provider: "managed:kimi-code", model: "k2.5", max_context_size: 262144, capabilities: ["image_in"] }],
    }),
  });
  const disposeManaged = await modelConfig.activate(mockManaged.ctx);
  await flushMicrotasks();

  assert.equal((managedForm.form.querySelector(".ekdp-mc-table-toolbar") as TableTestElement).hidden, true);
  const managedTrigger = managedForm.rowHandles[0]!.row.querySelector('[data-ekdp-mc-trigger="1"]') as TableTestElement;
  assert.equal(managedTrigger.querySelector(".ekdp-mc-row-btn-label")?.textContent, "只读");
  managedTrigger.click();
  await flushMicrotasks();

  const managedDrawer = managedForm.rowHandles[0]!.row.querySelector("#ekdp-mc-drawer") as TableTestElement;
  assert.ok(managedDrawer);
  assert.equal(managedDrawer.querySelector('[data-ekdp-mc-action="save"]'), null, "managed drawer must have no Save button");
  assert.equal((managedDrawer.querySelector('[data-capability="image_in"]') as TableTestElement).disabled, true);
  disposeManaged();
});

test("supports catalog backfill, batch edit, MutationObserver row updates, and zero-residual teardown on disable", async () => {
  const harness = createHarness();
  const { form, table, head, rowHandles, slotContainer, addRow } = buildOfficialProviderForm(harness.doc, {
    providerName: "team",
    rows: [
      { id: "alpha", context: "131072", name: "Alpha" },
      { id: "beta", context: "65536", name: "Beta" },
    ],
  });
  const initialHeadChildren = head.children.length;
  const initialRowChildren = rowHandles[0]!.row.children.length;

  const mock = createMockCtx({
    slotContainer,
    requests: async (action, payload) => {
      if (action === "models.list") {
        return {
          items: [
            { id: "team/alpha", provider: "team", model: "alpha", max_context_size: 131072 },
            { id: "team/beta", provider: "team", model: "beta", max_context_size: 65536 },
            { id: "team/gamma", provider: "team", model: "gamma", max_context_size: 32768 },
          ],
        };
      }
      if (action === "providers.modelSuggestion") {
        return {
          suggestions: {
            alpha: { image_in: true, tool_use: true, thinking: true, max_context_size: 262144, max_output_size: 32768 },
          },
        };
      }
      if (action === "providers.updateModels") {
        return { provider: payload?.providerId, models: [] };
      }
      return {};
    },
  });

  const dispose = await modelConfig.activate(mock.ctx);
  await flushMicrotasks();

  // Dynamic row addition tracked via MutationObserver.
  const gamma = addRow({ id: "gamma", context: "32768", name: "Gamma" });
  harness.triggerMutations([{ type: "childList", target: table, addedNodes: [gamma.row], removedNodes: [] }]);
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.ok(gamma.row.querySelector('[data-ekdp-mc-trigger="1"]'), "newly added row must be decorated via MutationObserver");

  // Catalog backfill updates context via native setter.
  const backfillBtn = form.querySelector('[data-ekdp-mc-action="backfill"]') as TableTestElement;
  backfillBtn.click();
  await flushMicrotasks();
  const backfillCall = mock.rpcCalls.find(c => c.action === "providers.updateModels");
  assert.ok(backfillCall, "catalog backfill must call providers.updateModels");
  assert.equal(rowHandles[0]!.ctxInput.value, "262144");
  assert.deepEqual(rowHandles[0]!.ctxInput.nativeSetLog, ["262144"]);

  // Batch edit selects saved rows and submits template via providers.updateModels.
  const batchToggle = form.querySelector('[data-ekdp-mc-action="batch-toggle"]') as TableTestElement;
  batchToggle.click();
  assert.equal(table.getAttribute("data-ekdp-mc-selecting"), "1");
  const selectAll = form.querySelector('[data-ekdp-mc-action="select-all"]') as TableTestElement;
  selectAll.click();
  const batchEditBtn = form.querySelector('[data-ekdp-mc-action="batch-edit"]') as TableTestElement;
  assert.equal(batchEditBtn.disabled, false);
  batchEditBtn.click();
  await flushMicrotasks();
  const batchDrawer = form.querySelector('#ekdp-mc-drawer[data-ekdp-mc-batch="1"]') as TableTestElement | null;
  assert.ok(batchDrawer, "batch template drawer must open below toolbar");
  (batchDrawer.querySelector('[data-capability="video_in"]') as TableTestElement).click();
  (batchDrawer.querySelector('[data-ekdp-mc-action="save"]') as TableTestElement).click();
  await flushMicrotasks();
  const batchCalls = mock.rpcCalls.filter(c => c.action === "providers.updateModels");
  assert.equal(batchCalls.length, 2, "batch edit save must call providers.updateModels");
  const batchModels = (batchCalls[1]!.payload?.models as Array<{ model: string; edit: Record<string, unknown> }>) ?? [];
  assert.deepEqual(batchModels.map(m => m.model), ["team/alpha", "team/beta", "team/gamma"]);
  assert.deepEqual(batchModels[0]!.edit.capabilities, ["video_in"]);

  // Open a drawer, then dispose/disable and verify zero residual DOM, attributes, styles, or observers.
  (rowHandles[0]!.row.querySelector('[data-ekdp-mc-trigger="1"]') as TableTestElement).click();
  await flushMicrotasks();
  assert.ok(table.querySelector("#ekdp-mc-drawer"));
  assert.equal(harness.doc.head.querySelectorAll('[data-ekdp-mc-styles="table"]').length, 1);
  assert.equal(harness.observerStats().active, 1);

  dispose();

  assert.equal(table.getAttribute("data-ekdp-mc-table"), null);
  assert.equal(table.getAttribute("data-ekdp-mc-selecting"), null);
  assert.equal(table.getAttribute("data-ekdp-mc-cols"), null);
  assert.equal(rowHandles[0]!.row.getAttribute("data-ekdp-mc-row"), null);
  assert.equal(harness.doc.body.querySelectorAll("[data-ekdp-mc-mount]").length, 0, "all injected nodes must be removed");
  assert.equal(harness.doc.head.querySelectorAll("[data-ekdp-mc-styles]").length, 0, "injected table stylesheet must be removed");
  assert.equal(head.children.length, initialHeadChildren, "table header must return to exact original structure");
  assert.equal(rowHandles[0]!.row.children.length, initialRowChildren, "table row must return to exact original structure");
  assert.equal(harness.observerStats().active, 0, "MutationObserver must be disconnected");
  assert.equal(harness.doc.docListenerCount("input"), 0, "document input listener must be removed");
  assert.equal(harness.windowListenerCount(), 0, "window listeners must be removed");
});

test("renders compact fallback card after 1.5s when .pmt is absent and never jumps to general settings", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const harness = createHarness();
  const slotContainer = harness.doc.createElement("div");
  slotContainer.className = "ekdp-slot ekdp-slot-provider-form";
  harness.doc.body.append(slotContainer);

  const mock = createMockCtx({
    slotContainer,
    requests: async () => ({ items: [] }),
  });

  const dispose = await modelConfig.activate(mock.ctx);
  assert.deepEqual(mock.settingsSlotCalls, [], "must not mount into general settings slot");
  assert.equal(slotContainer.querySelector('[data-ekdp-mc-fallback="1"]'), null, "must wait ~1.5s before showing fallback card");

  t.mock.timers.tick(1499);
  assert.equal(slotContainer.querySelector('[data-ekdp-mc-fallback="1"]'), null);

  t.mock.timers.tick(1);
  const fallbackCard = slotContainer.querySelector('[data-ekdp-mc-fallback="1"]') as TableTestElement | null;
  assert.ok(fallbackCard, "must render compact fallback card after 1500ms without .pmt");

  const openBtn = fallbackCard.querySelector('[data-ekdp-mc-fallback-open="1"]') as TableTestElement | null;
  assert.ok(openBtn);
  openBtn.click();
  await flushMicrotasks();

  assert.deepEqual(mock.openSettingsCalls, ["plugins-ekd"], "fallback card must open plugin settings overview, never 'general'");

  dispose();
  assert.equal(slotContainer.querySelector('[data-ekdp-mc-fallback="1"]'), null);
  assert.equal(harness.doc.head.querySelectorAll("[data-ekdp-mc-styles]").length, 0);
});

test("injects renderSettings styles into ShadowRoot via getRootNode() and wires '前往提供商设置' button to openSettings('providers')", async () => {
  const harness = createHarness();
  const host = harness.doc.createElement("div");
  harness.doc.body.append(host);
  const shadowRoot = new MockShadowRoot(host);
  const mountEl = harness.doc.createElement("div");
  mountEl.className = "ekdp-settings-mount";
  shadowRoot.append(mountEl);

  const mock = createMockCtx({
    slotContainer: mountEl,
    scheme: "dark",
    requests: async (action) => {
      if (action === "models.list") {
        return {
          items: [
            { id: "team/alpha", provider: "team", model: "alpha", name: "Alpha", max_context_size: 131072, capabilities: ["image_in"] },
          ],
        };
      }
      return {};
    },
  });

  const dispose = modelConfig.renderSettings(mock.ctx, mountEl);
  await flushMicrotasks();

  assert.equal(
    shadowRoot.querySelectorAll('[data-ekdp-mc-styles="panel"]').length,
    1,
    "renderSettings must inject styles into its ShadowRoot via getRootNode()",
  );
  assert.equal(
    harness.doc.head.querySelectorAll('[data-ekdp-mc-styles="panel"]').length,
    0,
    "ShadowRoot renderSettings must not inject styles into document.head",
  );

  const rootSection = mountEl.querySelector(".ekdp-mc-root") as TableTestElement | null;
  assert.ok(rootSection);
  assert.equal(rootSection.dataset.ekdpScheme, "dark");

  const providersBtn = mountEl.querySelector('[data-ekdp-mc-open-providers="1"]') as TableTestElement | null;
  assert.ok(providersBtn, "renderSettings must show top '前往提供商设置' button");
  providersBtn.click();
  await flushMicrotasks();
  assert.deepEqual(mock.openSettingsCalls, ["providers"]);

  dispose();
  assert.equal(shadowRoot.querySelectorAll('[data-ekdp-mc-styles="panel"]').length, 0, "ShadowRoot style must be removed on dispose");
});
