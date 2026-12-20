import assert from "node:assert/strict";
import { test } from "node:test";

const { loadCatalogSuggestions } = await import(new URL("../../../../plugins/model-config-src/src/services/suggestions.js", import.meta.url).href);
const ids = Array.from({ length: 501 }, (_, index) => `family/model-${index}`);
const connection = { baseUrl: "https://relay.example.com/v1", type: "openai" };
const match = { suggestion: { tool_use: true }, sourceLabel: "按名称匹配" };

test("catalog preview requests all 501 unique models within the core's 500-item limit", async () => {
  const { signal } = new AbortController();
  const batches: string[][] = [];
  const core = { async request(action: string, payload: { models: string[] }, options: { signal: AbortSignal }) {
    assert.equal(action, "providers.resolveModelPreview");
    assert.equal(options.signal, signal);
    batches.push(payload.models);
    return { matches: Object.fromEntries(payload.models.slice(0, 500).map(id => [id, match])) };
  } };
  const result = await loadCatalogSuggestions(core, "", [...ids.slice(0, 500), ids[0], ids[500]], signal, connection);
  assert.deepEqual(batches, [ids.slice(0, 500), [ids[500]]]);
  assert.deepEqual(Object.keys(result), ids);
  assert.equal(result[ids[500]]._sourceLabel, match.sourceLabel);
});

test("canceling during a catalog preview prevents later batches and surfaces the original cancellation", async () => {
  const controller = new AbortController();
  const reason = new DOMException("test cancellation", "AbortError");
  const batches: string[][] = [];
  const core = { async request(_action: string, payload: { models: string[] }) {
    batches.push(payload.models);
    controller.abort(reason);
    return { matches: {} };
  } };
  await assert.rejects(loadCatalogSuggestions(core, "", ids, controller.signal, connection), error => error === reason);
  assert.deepEqual(batches, [ids.slice(0, 500)]);
  await assert.rejects(loadCatalogSuggestions(core, "", ids, controller.signal, connection), error => error === reason);
  assert.equal(batches.length, 1);
});

test("a preview batch failure rejects instead of returning an incomplete success", async () => {
  const failure = new Error("catalog service unavailable");
  let requests = 0;
  const core = { async request() {
    if (++requests === 2) throw failure;
    return { matches: { [ids[0]]: match } };
  } };
  await assert.rejects(loadCatalogSuggestions(core, "", ids, new AbortController().signal, connection), error => error === failure);
  assert.equal(requests, 2);
});

test("old cores retain legacy suggestions when the new preview action is unavailable", async () => {
  const legacy = { "relay/family/model-0": { image_in: true } };
  const models = ["relay/family/model-0", "relay/family/model-1"];
  for (const code of ["PLUGIN_ACTION_UNKNOWN", "PLUGIN_CAPABILITY_DENIED"]) {
    const calls: string[] = [];
    const core = { async request(action: string, payload: { models: string[] }) {
      calls.push(action);
      if (action === "providers.modelSuggestion") {
        assert.deepEqual(payload.models, models);
        return { suggestions: legacy };
      }
      assert.deepEqual(payload.models, ["family/model-1"]);
      throw Object.assign(new Error("preview unavailable"), { code });
    } };
    const { signal } = new AbortController();
    assert.deepEqual({ ...await loadCatalogSuggestions(core, "relay", models, signal) }, legacy);
    assert.deepEqual({ ...await loadCatalogSuggestions(core, "relay", models, signal, connection) }, legacy);
    assert.deepEqual(calls, ["providers.modelSuggestion", "providers.modelSuggestion", "providers.resolveModelPreview"]);
  }
});
