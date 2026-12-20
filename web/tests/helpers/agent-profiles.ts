import assert from "node:assert/strict";
import { setImmediate as tick } from "node:timers/promises";
import type { TestContext } from "node:test";
import { FakeDocument, FakeElement } from "./fake-dom.js";

const file = (path: string) => new URL(`../../../../../plugins/${path}`, import.meta.url).href;
const profiles = await import(file("profiles/renderer.js"));
const stores = await import(file("profiles-src/src/services/storage.js"));

export class Element extends FakeElement {
  disabled = false;
  draggable = false;
  value = "";
  open = false;
  scrollTop = 0;
  override append(...nodes: (FakeElement | string)[]) {
    super.append(...nodes.map(node => typeof node === "string" ? (this.ownerDocument as Document).createTextNode(node) : node));
  }
  getRootNode() { return this.ownerDocument; }
  focus() { (this.ownerDocument as Document).activeElement = this; }
}

export class Document extends FakeDocument {
  activeElement: Element | null = null;
  override createElement(tag: string) {
    const element = new Element(tag);
    element.ownerDocument = this;
    return element;
  }
  createTextNode(text: string) {
    const node = this.createElement("#text");
    node.textContent = text;
    return node;
  }
}

export const text = (element: FakeElement): string => element.textContent + element.children.map(text).join("");
export function button(root: FakeElement, label: string) {
  const match = root.querySelectorAll("button").find(element => text(element) === label);
  assert.ok(match, `missing ${label}\n${text(root)}`);
  return match as Element;
}
export function field(root: FakeElement, label: string) {
  const match = root.querySelectorAll("[aria-label]").find(element => element.getAttribute("aria-label") === label);
  assert.ok(match, `missing ${label}\n${text(root)}`);
  return match as Element;
}
export function input(element: Element, value: string) {
  element.value = value;
  element.dispatchEvent({ type: "input", preventDefault() {}, stopPropagation() {} });
}

export function kit(doc: Document) {
  type Options = { label?: string; ariaLabel?: string; value?: string; disabled?: boolean; title?: string; description?: string;
    body?: FakeElement; footer?: FakeElement; checked?: boolean; onInput?(value: string): void;
    onChange?(value: string | boolean): void; onClick?(): void };
  function create(tag: string, options: Options = {}) {
    const node = doc.createElement(tag);
    node.textContent = options.label ?? options.title ?? "";
    node.value = options.value ?? "";
    node.disabled = Boolean(options.disabled);
    if (options.ariaLabel) node.setAttribute("aria-label", options.ariaLabel);
    if (options.body) node.append(options.body);
    if (options.footer) node.append(options.footer);
    if (options.onInput) node.addEventListener("input", () => options.onInput?.(node.value));
    if (options.onChange) node.addEventListener("change", () => options.onChange?.(node.value));
    node.addEventListener("click", () => {
      if (node.disabled) return;
      options.onClick?.();
      if (typeof options.checked === "boolean") options.onChange?.(!options.checked);
    });
    return node;
  }
  return {
    createButton: (options: Options) => create("button", options),
    createBadge: (options: Options) => create("span", options),
    createCard: (options: Options) => create("div", options),
    createEmptyState: (options: Options) => create("p", options),
    createInput: (options: Options) => create("input", options),
    createLoadingState: (options: Options) => create("p", options),
    createSelect: (options: Options) => create("select", options),
    createSwitch: (options: Options) => create("button", options),
  };
}

export function memory(initial: [string, unknown][] = []) {
  const values = new Map(initial);
  const operations: [string, string][] = [];
  let rejectKey: string | null = null;
  return {
    values, operations,
    reject(key: string) { rejectKey = key; },
    async get(key: string) { operations.push(["get", key]); return structuredClone(values.get(key)); },
    async set(key: string, value: unknown) {
      operations.push(["set", key]);
      if (key === rejectKey) throw new Error("fixture write failed");
      values.set(key, structuredClone(value));
    },
    async delete(key: string) { operations.push(["delete", key]); values.delete(key); },
    async compareAndSet(key: string, previous: unknown, next: unknown) {
      operations.push(["cas", key]);
      if (key === rejectKey) throw new Error("fixture index failed");
      const swapped = JSON.stringify(values.get(key)) === JSON.stringify(previous);
      if (swapped) values.set(key, structuredClone(next));
      return { swapped };
    },
  };
}

export const sample = { id: "team", name: "Team", directory: "/repo", applyDefaultModel: true,
  defaultModel: "openrouter/anthropic/claude-sonnet", applyAgentPool: true, applyRules: true,
  agentPool: { entries: [], timeoutSeconds: 1.501 }, rules: [{ decision: "deny", scope: "user", pattern: "write(tmp/*)" }] };
export const permission = (revision = "rules-1") => ({ revision, rules: [{ decision: "ask", scope: "user", pattern: "read" }], dangerousCommandGuard: false });
export const pool = (revision = "pool-1") => ({ revision, entries: [] as { key: string; desc: string }[], defaultModel: "", timeoutMs: 1001, maxStepsPerTurn: 10 });

export function profilesHarness(t: TestContext, initial: unknown[] = [sample], initialPool: ReturnType<typeof pool> & Record<string, unknown> = pool()) {
  const doc = new Document();
  const root = doc.createElement("div");
  doc.body.append(root);
  const storage = memory([[stores.LEGACY_KEY, initial]]);
  const commands = new Map<string, { run(): Promise<unknown> }>();
  const calls: [string, unknown][] = [];
  let model = "old/default";
  let remotePool = initialPool;
  let poolWrites = 0;
  let remoteRules = permission();
  const ctx = {
    storage,
    ui: { kit: kit(doc) },
    core: { async request(action: string, body?: unknown) {
      calls.push([action, body]);
      if (action === "sessions.list") return [{ id: "session-1", cwd: "/repo" }];
      if (action === "models.list") return [{ provider: "openrouter", id: "anthropic/claude-sonnet" }];
      if (action === "config.get") return { default_model: model };
      if (action === "config.save") {
        const input = body as { expectedDefaultModel: string; patch: { default_model: string } };
        assert.equal(input.expectedDefaultModel, model);
        model = input.patch.default_model;
        return { default_model: model };
      }
      if (action === "agents.pool.get") return remotePool;
      if (action === "agents.pool.set") {
        const input = body as Partial<ReturnType<typeof pool>> & { clearTimeout?: boolean; clearMaxSteps?: boolean };
        if (input.revision !== remotePool.revision) throw Object.assign(new Error("revision conflict"), { status: 409 });
        remotePool = { ...remotePool, revision: `pool-write-${++poolWrites}`,
          entries: input.entries ?? remotePool.entries, defaultModel: input.defaultModel ?? "",
          timeoutMs: input.clearTimeout ? 0 : input.timeoutMs ?? remotePool.timeoutMs,
          maxStepsPerTurn: input.clearMaxSteps ? 0 : input.maxStepsPerTurn ?? remotePool.maxStepsPerTurn };
        return remotePool;
      }
      if (action === "agents.rules.get") return remoteRules;
      if (action === "agents.rules.set") {
        const input = body as typeof remoteRules;
        if (input.revision !== remoteRules.revision) throw Object.assign(new Error("revision conflict"), { status: 409 });
        remoteRules = { ...input, revision: "rules-applied" };
        return remoteRules;
      }
      throw new Error(action);
    } },
    rightPanel: { mount(options: { render(element: Element): () => void }) {
      const release = options.render(root);
      return { open() {}, dispose: release };
    } },
    commands: {
      async register(id: string, command: { run(): Promise<unknown> }) { commands.set(id, command); },
      async unregister(id: string) { commands.delete(id); },
    },
  };
  return { doc, root, calls, commands, storage,
    async mount() { const activation = await profiles.activate(ctx); t.after(activation.dispose); await tick(); },
    changePool() { remotePool = pool("pool-external"); },
    state: () => ({ model, remotePool, remoteRules }),
  };
}

