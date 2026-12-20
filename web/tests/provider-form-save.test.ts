import assert from "node:assert/strict";
import { test } from "node:test";
import { createBridge } from "../src/plugin-runtime/bridge.js";
import { loadFixture } from "./helpers/provider-form-fixture.js";

const providerURL = "http://127.0.0.1:54321/api/v1/providers";
const pendingKey = Symbol.for("ekd.providerPendingModels");

test("POST merges only the new provider's submitted rows and keeps drafts until a successful save", async t => {
  const fixture = loadFixture();
  t.after(() => fixture.enhance.remove());
  const untouched = { max_output_size: 4096 };
  const store = new Map<string, Map<string, Record<string, unknown>>>([
    ["team", new Map([["vendor/alpha", untouched]])],
    ["__new__", new Map<string, Record<string, unknown>>([["vendor/alpha", {
      capabilities: ["image_in", "tool_use"], thinking: "toggle", adaptive_thinking: true,
      support_efforts: ["low", "medium", "high"], default_effort: "medium", max_output_size: 64000,
    }], ["unselected", untouched]])],
  ]);
  Reflect.set(fixture.context, pendingKey, store);
  const posted = { id: "team", type: "openai", models: [{ model: "vendor/alpha", capabilities: ["audio_in"], max_context_size: 200000 }] };
  const send = () => fixture.context.fetch(new Request(providerURL, {
    method: "POST", headers: { "X-Test": "kept" }, body: JSON.stringify(posted),
  }));
  fixture.setFetchResponder(async () => new Response('{"code":1}', { status: 200 }));
  assert.equal((await send()).ok, true);
  assert.ok(store.get("__new__")?.has("vendor/alpha"));
  assert.deepEqual(fixture.dispatchedEvents, []);

  fixture.setFetchResponder(async () => new Response('{"code":0,"data":{"id":"team"}}', { status: 200 }));
  const response = await send();
  assert.deepEqual(await response.json(), { code: 0, data: { id: "team" } });
  assert.deepEqual(JSON.parse(String(fixture.fetchCalls.at(-1)?.init?.body)).models, [{
    model: "vendor/alpha", capabilities: ["image_in", "tool_use", "thinking", "audio_in"], max_context_size: 200000,
    support_efforts: ["low", "medium", "high"], adaptive_thinking: true, default_effort: "medium", max_output_size: 64000,
  }]);
  assert.deepEqual([...store.get("__new__")!.keys()], ["unselected"]);
  assert.equal(store.get("team")?.get("vendor/alpha"), untouched);
  assert.deepEqual(fixture.dispatchedEvents, ["ekd:official-config-changed"]);
  assert.equal(fixture.countWindowListeners(), 2);
  assert.equal(fixture.doc.getCreateCalls(), 0);
});

for (const body of ["invalid JSON", '{"data":{"id":"team"}}', '{"code":null}', '{"code":"0"}']) {
  test(`POST retains its draft when HTTP 200 lacks an explicit success code: ${body}`, async t => {
    const fixture = loadFixture();
    t.after(() => fixture.enhance.remove());
    const bucket = new Map([["alpha", { max_output_size: 1024 }]]);
    Reflect.set(fixture.context, pendingKey, new Map([["__new__", bucket]]));
    const send = () => fixture.context.fetch(providerURL, { method: "POST", body: '{"models":[{"model":"alpha"}]}' }) as Promise<Response>;
    fixture.setFetchResponder(async () => new Response(body));
    assert.equal(await (await send()).text(), body);
    assert.ok(bucket.has("alpha"));
    assert.deepEqual(fixture.dispatchedEvents, []);

    fixture.setFetchResponder(async () => new Response('{"code":0}'));
    assert.equal((await send()).ok, true);
    assert.equal(JSON.parse(String(fixture.fetchCalls.at(-1)?.init?.body)).models[0].max_output_size, 1024);
    assert.equal(bucket.size, 0);
    assert.deepEqual(fixture.dispatchedEvents, ["ekd:official-config-changed"]);
  });
}

test("PUT reads back new models, retains failed or replaced drafts and leaves new-provider drafts alone", async t => {
  const fixture = loadFixture();
  t.after(() => fixture.enhance.remove());
  const pending = { capabilities: ["tool_use"], thinking: "always", max_output_size: 32768 };
  const teamDrafts = new Map([["brand-new", pending]]);
  const store = new Map([["team", teamDrafts], ["__new__", new Map([["brand-new", { ...pending, max_output_size: 8192 }]])]]);
  Reflect.set(fixture.context, pendingKey, store);
  const send = () => fixture.context.fetch(`${providerURL}/team`, {
    method: "PUT", body: JSON.stringify({ type: "openai", models: [
      { model: "beta", max_context_size: 65536 }, { model: "brand-new", max_context_size: 131072 },
    ] }),
  });
  fixture.setSaveOfficialFormError(Object.assign(new Error("synthetic conflict"), { status: 409 }));
  assert.equal((await send()).status, 409);
  assert.equal(teamDrafts.get("brand-new"), pending);
  fixture.setSaveOfficialFormError(null);
  assert.equal((await send()).ok, true);
  assert.deepEqual(fixture.config.models["team/brand-new"], {
    maxContextSize: 131072, maxOutputSize: 32768, capabilities: ["tool_use", "thinking", "always_thinking"],
  });
  assert.equal(fixture.config.models["team/beta"]?.maxOutputSize, 1024);
  assert.equal(store.has("team"), false);
  assert.equal(store.get("__new__")?.get("brand-new")?.max_output_size, 8192);
  assert.equal((await send()).ok, true);
  assert.equal(fixture.config.models["team/brand-new"]?.maxOutputSize, 32768);
  assert.deepEqual(fixture.config.models["team/brand-new"]?.capabilities, ["tool_use", "thinking", "always_thinking"]);
  assert.equal(fixture.saveCalls.length, 2);
  assert.equal(fixture.doc.getAttributeWrites(), 0);
});

test("a delayed POST response cannot consume a newer draft for the same row", async t => {
  const fixture = loadFixture();
  t.after(() => fixture.enhance.remove());
  const next = { max_output_size: 2048 };
  const bucket = new Map([["alpha", { max_output_size: 1024 }]]);
  Reflect.set(fixture.context, pendingKey, new Map([["__new__", bucket]]));
  fixture.setFetchResponder(async () => {
    bucket.set("alpha", next);
    return new Response('{"code":0}');
  });
  await fixture.context.fetch(providerURL, { method: "POST", body: '{"models":[{"model":"alpha"}]}' });
  assert.equal(bucket.get("alpha"), next);
});

test("model discovery actions require models:read and keep the inline SDK signal", async () => {
  const calls: unknown[] = [];
  const signal = new AbortController().signal;
  const request = async (path: string, body?: unknown, options?: { signal?: AbortSignal }) => {
    calls.push({ path, body, signal: options?.signal });
    return { value: path };
  };
  const allowed = createBridge({ token: "synthetic", granted: ["models:read"], request });
  const denied = createBridge({ token: "synthetic", granted: ["models:write"], request });
  for (const action of ["providers.catalogStatus", "providers.catalogRefresh", "providers.resolveModelPreview", "providers.discoverModels"]) {
    await assert.rejects(denied.call(action), { code: "PLUGIN_CAPABILITY_DENIED" });
    const path = `/plugin-runtime/${action}`;
    const params = { providerId: "relay" };
    assert.equal(await allowed.call(action, params, { signal }), path);
    assert.deepEqual(calls.at(-1), { path, body: { token: "synthetic", params }, signal });
  }
  await assert.rejects(allowed.call("providers.saveOfficialForm"), { code: "PLUGIN_CAPABILITY_DENIED" });
  assert.equal(calls.length, 4);
});
