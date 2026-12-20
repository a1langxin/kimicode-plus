import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import type { TestContext } from "node:test";
import { FakeDocument, type FakeElement } from "./helpers/fake-dom.js";

const pass = await import(new URL("../../../../plugins/pass/renderer.js", import.meta.url).href);
const cwd = "/workspace/project";

type Value = Record<string, unknown>;
class PassDocument extends FakeDocument {
  visibilityState = "visible";
  createTextNode(text: string) {
    const element = this.createElement("text-node");
    element.textContent = text;
    return element;
  }
}

const key = "pass.guardState:s1";
const safe = { id: "read", toolName: "Shell", command: "rg 'one|two' .", cwd };
function startStorage() {
  const records = new Map<string, unknown>();
  let conflicts = 0;
  const storage = {
    async get(name: string) { return structuredClone(records.get(name)); },
    async list(prefix: string) { return [...records.keys()].filter(name => name.startsWith(prefix)); },
    async set(name: string, value: unknown) { records.set(name, structuredClone(value)); },
    async delete(name: string) { records.delete(name); },
    async compareAndSet(name: string, expected: unknown, value: unknown) {
      let current = records.get(name);
      if (name === key && conflicts > 0) {
        conflicts -= 1;
        current = { ...current as Value, approvedCount: Number((current as Value).approvedCount) + 1 };
        records.set(name, current);
      }
      const swapped = JSON.stringify(expected) === JSON.stringify(current);
      if (swapped) records.set(name, structuredClone(value));
      return { swapped, current: structuredClone(records.get(name)), found: records.has(name) };
    },
  };
  return { storage, records, conflict(count: number) { conflicts = count; } };
}

async function mount(t: TestContext, storage: unknown, approvals: Value[], approvalError?: Error, plugin = pass, sessionCwd = cwd) {
  const doc = new PassDocument();
  const panel = doc.createElement("div");
  doc.body.append(panel);
  const submitted: Value[] = [];
  const commands = new Map<string, (value: unknown) => Promise<unknown>>();
  const instance = await plugin.activate({
    storage,
    activeSessionId: () => "s1",
    core: { async request(action: string, payload: Value) {
      if (action === "sessions.view") return { session: { id: "s1", cwd: sessionCwd, title: "Project" }, approvals };
      assert.equal(action, "sessions.approve");
      submitted.push(payload);
      if (approvalError) throw approvalError;
      return {};
    } },
    rightPanel: { mount(def: { render(element: FakeElement): () => void }) { return { dispose: def.render(panel) }; } },
    commands: { async register(id: string, command: { run(value: unknown): Promise<unknown> }) { commands.set(id, command.run); } },
  });
  t.after(() => instance.dispose());
  await setImmediate();
  return {
    doc, panel, submitted, instance,
    async issue() { panel.querySelector("[data-ekdp-pass-issue-btn]")!.click(); await setImmediate(); },
    async revoke() { return commands.get(pass.COMMAND_REVOKE)!({ sessionId: "s1" }); },
    async refresh() { panel.querySelector('[aria-label="刷新"]')!.click(); await setImmediate(); },
  };
}

const findButton = (node: FakeElement, label: string) => node.querySelectorAll("button").find(button => button.textContent === label);

export { cwd, findButton, key, mount, pass, safe, startStorage, type Value };
