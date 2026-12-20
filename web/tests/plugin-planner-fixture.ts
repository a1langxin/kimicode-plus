import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import type { PlannerThread } from "../src/plugin-sdk/index.js";
import { FakeDocument, FakeElement } from "./helpers/fake-dom.js";

const source = readFileSync("../plugins/planner/renderer.js", "utf8");
const manifest = JSON.parse(readFileSync("../plugins/planner/plugin.json", "utf8"));
const artifact = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const planner = await import(artifact);

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

async function settled() {
  await new Promise<void>(resolve => setImmediate(resolve));
}

class PanelElement extends FakeElement {
  value = "";
  disabled = false;
  checked = false;
  readOnly = false;
  shadowRoot: PanelElement | null = null;
  scrollHeight = 200;
  scrollTop = 0;
  clientHeight = 200;
  bounds = { left: 10, top: 20, width: 320, height: 480 };

  attachShadow() {
    this.shadowRoot = new PanelElement("shadow");
    this.shadowRoot.ownerDocument = this.ownerDocument;
    this.shadowRoot.setConnected(this.isConnected);
    return this.shadowRoot;
  }
  override setConnected(value: boolean) {
    super.setConnected(value);
    this.shadowRoot?.setConnected(value);
  }
  getBoundingClientRect() { return this.bounds; }
  focus() {}
  fire(type: string) {
    this.dispatchEvent({ type, preventDefault() {}, stopPropagation() {} });
  }
}

class PanelDocument extends FakeDocument {
  frames = new Map<number, () => void>();
  created = 0;
  private frame = 0;
  defaultView = {
    addEventListener() {},
    removeEventListener() {},
    requestAnimationFrame: (fn: () => void) => {
      this.frames.set(++this.frame, fn);
      return this.frame;
    },
    cancelAnimationFrame: (frame: number) => { this.frames.delete(frame); },
  };
  paint() {
    const frames = [...this.frames.values()];
    this.frames.clear();
    for (const frame of frames) frame();
  }
  override createElement(tag: string) {
    this.created++;
    const element = new PanelElement(tag);
    element.ownerDocument = this;
    return element;
  }
  createTextNode(text: string) {
    const element = this.createElement("text");
    Object.assign(element, { nodeType: 3, nodeValue: text, textContent: text });
    return element;
  }
  createDocumentFragment() { return this.createElement("fragment"); }
}

function control(root: FakeElement, selector: string): PanelElement {
  const found = root.querySelector(selector);
  assert.ok(found, `missing ${selector}`);
  return found as PanelElement;
}

function button(root: FakeElement, label: string): PanelElement {
  const found = root.querySelectorAll("button").find(node => node.textContent === label);
  assert.ok(found, `missing ${label}`);
  return found as PanelElement;
}

function thread(change: Partial<PlannerThread> = {}): PlannerThread {
  return {
    id: "thread-1", title: "已有规划", revision: 1, status: "idle", messages: [],
    preset: "review", model: "model-1", options: { context: true, skills: false, tools: true, readOnly: true },
    ...change,
  };
}

function host(initial = thread()) {
  const values = new Map<string, unknown>();
  const disposers: Array<() => void> = [];
  const events = new Map<string, (value: unknown) => void>();
  const logs: string[] = [];
  let mountPanel!: (element: PanelElement) => () => void;
  const plannerApi = {
    async threads() { return [initial]; },
    async get(_id: string) { return initial; },
    async configure(_id: string, input: Pick<PlannerThread, "preset" | "model" | "options">) {
      return thread({ ...input, revision: 2 });
    },
    async send(_id: string, _message: string) { return thread({ status: "running", revision: 5 }); },
    async retry(_id: string, _revision: number) { return thread({ status: "running", revision: 2 }); },
    async stop(_id: string) { return thread({ status: "stopped", revision: 3 }); },
  };
  const ctx = {
    plugin: { id: manifest.id },
    storage: {
      async get(key: string) { return values.get(key); },
      async set(key: string, value: unknown) { values.set(key, value); },
      async delete(key: string) { values.delete(key); },
    },
    planner: plannerApi,
    models: { async list() { return [{ id: "model-1", name: "Model 1" }]; } },
    events: {
      on(topic: string, handler: (value: unknown) => void) {
        events.set(topic, handler);
        return { dispose() { events.delete(topic); } };
      },
    },
    onDispose(dispose: () => void) { disposers.push(dispose); },
    log(_level: string, message: string) { logs.push(message); },
    rightPanel: {
      mount(def: { render(element: PanelElement): () => void }) {
        mountPanel = def.render;
        return { open() {}, close() {} };
      },
    },
  };
  return {
    ctx, values, plannerApi, events, logs,
    mount(doc: PanelDocument, width = 320) {
      const element = doc.createElement("div");
      element.bounds.width = width;
      doc.body.append(element);
      const unmount = mountPanel(element);
      const root = (element.children[0] as PanelElement).shadowRoot!;
      return { element, root, unmount };
    },
    dispose() { for (const dispose of disposers.splice(0).reverse()) dispose(); },
  };
}

async function chooseThread(root: FakeElement) {
  control(root, 'button[aria-label="更多"]').click();
  await settled();
  button(root, "已有规划").click();
  await settled();
}

export { button, chooseThread, control, deferred, host, manifest, PanelDocument, type PanelElement, planner, settled, thread };
