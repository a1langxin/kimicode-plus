import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";

const plugin = new URL("../../../../plugins/agent-config-src/src/", import.meta.url);
const settingsCSS = new URL("styles/settings.css", plugin);
const cssLoader = registerHooks({
  load(url, context, nextLoad) {
    if (url !== settingsCSS.href) return nextLoad(url, context);
    return { format: "module", shortCircuit: true, source: `export default ${JSON.stringify(readFileSync(settingsCSS, "utf8"))};` };
  },
});
const { normalizePoolResponse } = await import(new URL("services/agents.js", plugin).href).finally(() => cssLoader.deregister()) as {
  normalizePoolResponse(raw: unknown): {
    entries: Array<{ key: string; desc: string }>;
    defaultModel: string;
    timeoutText: string;
    stepsText: string;
    readbackMatched: boolean;
  };
};
const { resolveEffectiveDefaultModel } = await import(new URL("../../../../plugins/agent-config-src/src/model/models.js", import.meta.url).href) as {
  resolveEffectiveDefaultModel(entries: Array<{ key: string }>, preferred?: string): string;
};
assert.equal(typeof normalizePoolResponse, "function");
assert.equal(typeof resolveEffectiveDefaultModel, "function");

test("the active pool response preserves entry order, descriptions, timeout and step limits", () => {
  const snapshot = normalizePoolResponse({
    revision: 7,
    entries: [
      { key: "demo-local", desc: "演示实现与规划" },
      { key: "demo-fast", description: "快速执行" },
    ],
    defaultModel: "demo-local",
    timeoutMs: 7_200_000,
    maxStepsPerTurn: 256,
    defaultEffort: "high",
  });
  assert.deepEqual(snapshot.entries.map(({ key, desc }) => ({ key, desc })), [
    { key: "demo-local", desc: "演示实现与规划" },
    { key: "demo-fast", desc: "快速执行" },
  ]);
  assert.equal(snapshot.defaultModel, "demo-local");
  assert.equal(snapshot.timeoutText, "7200");
  assert.equal(snapshot.stepsText, "256");
  assert.equal(snapshot.readbackMatched, true);
});

test("an empty pool stays empty and a missing default resolves to the first entry", () => {
  const snapshot = normalizePoolResponse({ entries: [], defaultModel: "" });
  assert.deepEqual(snapshot.entries, []);
  assert.equal(snapshot.defaultModel, "");
  assert.equal(snapshot.timeoutText, "");
  assert.equal(snapshot.stepsText, "");
  const entries = normalizePoolResponse({ entries: [{ key: "a" }, { key: "b" }], defaultModel: "b" }).entries;
  assert.equal(resolveEffectiveDefaultModel(entries, "missing"), "a");
  assert.equal(resolveEffectiveDefaultModel(entries, "b"), "b");
});

test("an ignored pool write is visible through the readback result", () => {
  assert.equal(normalizePoolResponse({ entries: [{ key: "a" }], readbackMatched: false }).readbackMatched, false);
});
