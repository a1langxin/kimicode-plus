import assert from "node:assert/strict";
import { setImmediate as tick } from "node:timers/promises";
import { test, type TestContext } from "node:test";
import { button, pool, profilesHarness, sample, text } from "./helpers/agent-profiles.js";

const original = "p/x";
const other = "p/y";
const alias = "p/x@kp1-fixed-max-dbdd38fa1b";
const entries = (...keys: string[]) => keys.map(key => ({ key, desc: key }));
const applyPool = { ...sample, applyDefaultModel: false, applyRules: false,
  agentPool: { entries: entries(other), timeoutSeconds: 1.501 } };

async function apply(host: ReturnType<typeof profilesHarness>) {
  await host.mount();
  button(host.root, "立即套用").click();
  await tick();
  button(host.root, "确认套用预设").click();
  await tick();
}

test("Profiles applies and undoes a pool change without sending model-effort writes", async t => {
  const modelEfforts = { [original]: "max", [other]: "low" };
  const live = { ...pool(), entries: entries(original), defaultModel: original, modelEfforts };
  const host = profilesHarness(t, [applyPool], live);
  await apply(host);
  assert.equal(host.state().remotePool.defaultModel, other);
  assert.deepEqual(host.state().remotePool.modelEfforts, modelEfforts);
  assert.equal(host.state().remotePool.timeoutMs, 1501);
  button(host.root, "撤销这次切换").click();
  button(host.root, "确认撤销这次切换").click();
  await tick();
  assert.equal(host.state().remotePool.defaultModel, original);
  assert.deepEqual(host.state().remotePool.entries, entries(original));
  assert.deepEqual(host.state().remotePool.modelEfforts, modelEfforts);
  assert.equal(host.state().remotePool.timeoutMs, 1001);
  const writes = host.calls.filter(([action]) => action === "agents.pool.set").map(([, input]) => input as object);
  assert.equal(writes.length, 2);
  for (const write of writes) {
    assert.ok(!("fixedEfforts" in write || "effortMode" in write || "migrateLegacy" in write));
  }
  assert.match(text(host.root), /已回退至/);
});

const mixed = { ...applyPool, applyDefaultModel: true, applyRules: true };
async function blocked(t: TestContext, profile: typeof mixed, live: ReturnType<typeof pool> & Record<string, unknown>, hint: RegExp) {
  const host = profilesHarness(t, [profile], live);
  await apply(host);
  assert.ok(!host.calls.some(([action]) => action === "config.save" || action.endsWith(".set")));
  assert.match(text(host.root), hint);
}

test("Profiles blocks a saved legacy model ID before writing any of the selected domains", async t => {
  await blocked(t, { ...mixed, agentPool: { ...mixed.agentPool, entries: entries(alias) } }, pool(), /子代理与权限.*原模型/);
});

test("Profiles points to migration when the live pool exposes logical keys for legacy models", async t => {
  await blocked(t, mixed, { ...pool(), entries: entries(original), defaultModel: original, legacyPoolIds: { [alias]: original } }, /子代理与权限.*迁移/);
});

test("Profiles blocks selection of a recoverable original model pending migration", async t => {
  await blocked(t, mixed, { ...pool(), recoverableModelIds: { [alias]: other } }, /子代理与权限.*迁移/);
});
