import assert from "node:assert/strict";
import { test } from "node:test";
import { loadFixture } from "./helpers/provider-form-fixture.js";
import { modelConfig, flushMicrotasks, TableTestElement, createHarness, buildOfficialProviderForm, createMockCtx } from "./helpers/plugin-model-config-table.js";

test("upstream discovery filters models, imports a selection once and reads its capabilities back after save", async t => {
  const pendingKey = Symbol.for("ekd.providerPendingModels");
  delete (globalThis as Record<PropertyKey, unknown>)[pendingKey];
  const harness = createHarness();
  const { form, table, rowHandles, slotContainer, addRow } = buildOfficialProviderForm(harness.doc, {
    providerName: "relay",
    rows: [{ id: "alpha", context: "131072", name: "Alpha" }],
  });
  const addBtn = harness.doc.createElement("button");
  addBtn.textContent = "添加模型";
  addBtn.addEventListener("click", () => {
    addRow({ id: "", context: "", name: "" });
  });
  table.append(addBtn);

  const mock = createMockCtx({
    slotContainer,
    requests: async (action) => {
      if (action === "providers.catalogStatus") return { modelCount: 320, stale: true };
      if (action === "models.list") {
        return { items: [{ id: "relay/alpha", provider: "relay", model: "alpha", max_context_size: 131072, capabilities: ["image_in"] }] };
      }
      if (action === "providers.discoverModels") {
        return {
          providerId: "relay",
          baseUrl: "https://relay.example.com/v1",
          total: 3,
          models: [
            {
              id: "alpha",
              displayName: "Alpha",
              existing: true,
              matchLevel: "L2_official_exact",
              sourceLabel: "官方精确",
              suggestion: { image_in: false, tool_use: true, max_context_size: 200000 },
            },
            {
              id: "claude-sonnet-4-5",
              displayName: "Claude Sonnet 4.5",
              existing: false,
              matchLevel: "L3_name_match",
              sourceLabel: "按名称匹配",
              suggestion: { image_in: true, tool_use: true, thinking: "toggle", support_efforts: ["low", "medium", "high"], max_context_size: 200000, max_output_size: 64000 },
            },
            { id: "unselected", displayName: "Unselected", existing: false, suggestion: { max_context_size: 8192 } },
          ],
          catalogStatus: { modelCount: 320, checkedAt: new Date().toISOString() },
        };
      }
      return {};
    },
  });

  const dispose = await modelConfig.activate(mock.ctx);
  await flushMicrotasks();

  const discoverBtn = form.querySelector('[data-ekdp-mc-action="discover"]') as TableTestElement;
  assert.equal(discoverBtn.hidden, false);
  assert.match(form.querySelector(".ekdp-mc-catalog-age")?.textContent ?? "", /缓存已过期/);
  discoverBtn.click();
  await flushMicrotasks();

  const drawer = form.querySelector('[data-ekdp-mc-discover-drawer="1"]') as TableTestElement;
  assert.equal(drawer.hidden, false, "discovery drawer must open");
  assert.deepEqual(mock.rpcCalls.find(call => call.action === "providers.discoverModels")?.payload,
    { providerId: "relay", type: "", baseUrl: "", apiKey: "" });
  const search = drawer.querySelector('[data-ekdp-mc-discover-search="1"]') as TableTestElement;
  search.value = "missing model";
  search.dispatchEvent({ type: "input" });
  assert.equal(drawer.querySelectorAll("[data-ekdp-mc-discover-id]").length, 0);
  search.value = "sonnet";
  search.dispatchEvent({ type: "input" });
  const overwriteCheck = drawer.querySelector('[data-ekdp-mc-discover-overwrite="1"]') as TableTestElement;
  assert.equal(overwriteCheck.checked, false, "overwrite manual config checkbox must default to unchecked");

  const newModelCb = drawer.querySelector('[data-ekdp-mc-discover-id="claude-sonnet-4-5"]') as TableTestElement;
  assert.ok(newModelCb, "new upstream model must appear in checklist");
  newModelCb.checked = true;
  newModelCb.dispatchEvent({ type: "change" });

  const importBtn = drawer.querySelector('[data-ekdp-mc-action="discover-import-selected"]') as TableTestElement;
  assert.equal(importBtn.disabled, false);
  importBtn.click();
  importBtn.click();
  await new Promise(resolve => setTimeout(resolve, 40));
  await flushMicrotasks();

  const rowsAfter = table.querySelectorAll(".pmt-grid").filter(el => !el.classList.contains("pmt-head"));
  assert.equal(rowsAfter.length, 2, "importing 1 model must add 1 official table row");
  const addedInputs = rowsAfter[1]!.querySelectorAll("input").filter(el => (el as TableTestElement).type !== "checkbox");
  assert.equal((addedInputs[0] as TableTestElement).value, "claude-sonnet-4-5");
  assert.equal((addedInputs[1] as TableTestElement).value, "200000");
  assert.equal((addedInputs[2] as TableTestElement).value, "Claude Sonnet 4.5");

  const pendingStore = (globalThis as Record<PropertyKey, unknown>)[pendingKey] as Map<string, Map<string, Record<string, unknown>>>;
  assert.ok(pendingStore?.get("relay")?.get("claude-sonnet-4-5"), "imported model capabilities must be staged for official Save");
  assert.equal(rowHandles[0]!.idInput.value, "alpha");

  assert.equal(mock.rpcCalls.some(call => call.action.startsWith("providers.update")), false);
  const host = loadFixture(undefined, "relay");
  t.after(() => host.enhance.remove());
  (host.context as Record<PropertyKey, unknown>)[pendingKey] = pendingStore;
  assert.equal(host.saveCalls.length, 0);
  const saved = await host.context.fetch("http://127.0.0.1:54321/api/v1/providers/relay", {
    method: "PUT",
    body: JSON.stringify({ models: [
      { model: "alpha", max_context_size: 131072 },
      { model: (addedInputs[0] as TableTestElement).value, max_context_size: Number((addedInputs[1] as TableTestElement).value), display_name: (addedInputs[2] as TableTestElement).value },
    ] }),
  });
  assert.equal(saved.ok, true);
  const imported = host.config.models["relay/claude-sonnet-4-5"];
  assert.deepEqual(imported?.capabilities, ["image_in", "tool_use", "thinking"]);
  assert.equal(imported?.maxOutputSize, 64000);
  assert.deepEqual(imported?.supportEfforts, ["low", "medium", "high"]);
  assert.equal(host.config.models["relay/unselected"], undefined);
  assert.equal(pendingStore.size, 0);
  assert.ok(host.dispatchedEvents.includes("ekd:official-config-changed"));
  dispose();
  delete (globalThis as Record<PropertyKey, unknown>)[pendingKey];
});

test("manual model ID typing shows inline recommendation bar with 3 explicit confirmation actions without mutating Model ID by default", async () => {
  const pendingKey = Symbol.for("ekd.providerPendingModels");
  delete (globalThis as Record<PropertyKey, unknown>)[pendingKey];
  const harness = createHarness();
  const apForm = buildOfficialProviderForm(harness.doc, {
    providerName: "new-relay",
    rows: [{ id: "", context: "", name: "" }],
    wrapInAddPage: true,
  });

  const mock = createMockCtx({
    slotContainer: apForm.slotContainer,
    requests: async (action, payload) => {
      if (action === "providers.catalogStatus") return { modelCount: 320 };
      if (action === "models.list") return { items: [] };
      if (action === "providers.resolveModelPreview") {
        return {
          modelId: payload?.modelId,
          candidates: [
            {
              canonicalId: "claude-sonnet-4-5",
              displayName: "Claude Sonnet 4.5",
              matchLevel: "L3_name_match",
              sourceLabel: "按名称匹配",
              suggestion: {
                image_in: true,
                tool_use: true,
                thinking: "toggle",
                support_efforts: ["low", "medium", "high"],
                max_context_size: 200000,
                max_output_size: 64000,
              },
            },
          ],
        };
      }
      return {};
    },
  });

  const dispose = await modelConfig.activate(mock.ctx);
  await flushMicrotasks();

  const row = apForm.rowHandles[0]!;
  row.idInput.value = "my-relay/claude-sonnet-4-5-20250929";
  row.idInput.dispatchEvent({ type: "input" });
  row.idInput.dispatchEvent({ type: "blur" });
  await flushMicrotasks();

  const bar = row.row.querySelector('[data-ekdp-mc-inline-suggest="1"]') as TableTestElement | null;
  assert.ok(bar, "inline recommendation bar must appear below typed row");
  const replaceCheck = bar.querySelector('[data-ekdp-mc-replace-id="1"]') as TableTestElement | null;
  assert.ok(replaceCheck, "optional replace canonical ID checkbox must appear when IDs differ");
  assert.equal(replaceCheck.checked, false, "replace canonical ID checkbox must default to unchecked");

  (bar.querySelector('[data-ekdp-mc-action="inline-apply-name"]') as TableTestElement).click();
  await flushMicrotasks();
  assert.equal(row.idInput.value, "my-relay/claude-sonnet-4-5-20250929", "must NOT overwrite API Model ID unless explicitly checked");
  assert.equal(row.displayInput.value, "Claude Sonnet 4.5", "must update Display Name column");
  assert.equal(row.ctxInput.value, "200000", "must fill context window");
  assert.equal(row.row.querySelector('[data-ekdp-mc-inline-suggest="1"]'), null, "bar must hide after apply");
  const pendingStore = (globalThis as Record<PropertyKey, unknown>)[pendingKey] as Map<string, Map<string, Record<string, unknown>>>;
  assert.ok(pendingStore?.get("__new__")?.get("my-relay/claude-sonnet-4-5-20250929"), "must stage pending capabilities under __new__");

  row.displayInput.value = "My Custom Label";
  row.idInput.value = "custom-sonnet-v2";
  row.idInput.dispatchEvent({ type: "input" });
  row.idInput.dispatchEvent({ type: "blur" });
  await flushMicrotasks();
  const bar2 = row.row.querySelector('[data-ekdp-mc-inline-suggest="1"]') as TableTestElement | null;
  assert.ok(bar2);
  (bar2.querySelector('[data-ekdp-mc-action="inline-apply-caps"]') as TableTestElement).click();
  await flushMicrotasks();
  assert.equal(row.idInput.value, "custom-sonnet-v2");
  assert.equal(row.displayInput.value, "My Custom Label", "'仅填能力' must preserve existing Display Name");

  row.idInput.value = "ignored-sonnet";
  row.idInput.dispatchEvent({ type: "input" });
  row.idInput.dispatchEvent({ type: "blur" });
  await flushMicrotasks();
  const bar3 = row.row.querySelector('[data-ekdp-mc-inline-suggest="1"]') as TableTestElement | null;
  assert.ok(bar3);
  (bar3.querySelector('[data-ekdp-mc-action="inline-dismiss"]') as TableTestElement).click();
  await flushMicrotasks();
  assert.equal(row.row.querySelector('[data-ekdp-mc-inline-suggest="1"]'), null);
  row.idInput.dispatchEvent({ type: "blur" });
  await flushMicrotasks();
  assert.equal(row.row.querySelector('[data-ekdp-mc-inline-suggest="1"]'), null, "dismissed ID must stay dismissed until edited");

  dispose();
  assert.equal(pendingStore.size, 0, "closing the form discards the unsubmitted draft");
  assert.equal(mock.rpcCalls.some(call => call.action.startsWith("providers.update")), false);
  assert.equal(harness.doc.body.querySelectorAll("[data-ekdp-mc-mount]").length, 0, "dispose must leave zero DOM residue");
  delete (globalThis as Record<PropertyKey, unknown>)[pendingKey];
});

for (const failedSource of ["", "models.dev", "openrouter"]) {
  test(`catalog refresh reports the snapshot and identifies a failed source: ${failedSource || "all succeeded"}`, async t => {
    const harness = createHarness();
    const { form, slotContainer, rowHandles } = buildOfficialProviderForm(harness.doc, {
      providerName: "relay",
      rows: [{ id: "alpha", context: "131072" }],
    });
    const request = createMockCtx({
      slotContainer,
      requests: async action => {
        if (action === "models.list") return { items: [{ id: "relay/alpha", provider: "relay", model: "alpha" }] };
        if (action === "providers.catalogStatus") return { stale: true, modelCount: 80 };
        if (action === "providers.catalogRefresh") return {
          modelCount: 120,
          checkedAt: new Date().toISOString(),
          stale: Boolean(failedSource),
          sources: ["models.dev", "openrouter"].map(id => ({
            id, state: "ready", modelCount: 60,
            lastError: id === failedSource ? "REFRESH_FAILED_OLD_SNAPSHOT_RETAINED" : "",
          })),
        };
        throw new Error(`Unexpected action: ${action}`);
      },
    });
    t.after(await modelConfig.activate(request.ctx));
    await flushMicrotasks();
    const refresh = form.querySelector('[data-ekdp-mc-action="refresh-catalog"]') as TableTestElement;
    assert.equal(refresh.hidden, false);
    refresh.click();
    refresh.click();
    await flushMicrotasks();
    assert.equal(request.rpcCalls.filter(call => call.action === "providers.catalogRefresh").length, 1);
    assert.match(form.querySelector(".ekdp-mc-catalog-age")?.textContent ?? "", /120 项/);
    const feedback = form.querySelector(".ekdp-mc-tb-status")?.textContent ?? "";
    if (failedSource) {
      assert.ok(feedback.includes(failedSource === "openrouter" ? "OpenRouter" : failedSource), feedback);
      assert.match(feedback, /失败.*保留.*缓存/);
      assert.match(feedback, /其他来源已更新/);
    } else {
      assert.match(feedback, /已更新.*120/);
    }
    assert.equal(rowHandles[0]?.ctxInput.value, "131072");
  });
}
