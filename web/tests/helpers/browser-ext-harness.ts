import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

export const rendererSource = readFileSync("../plugins/browser-ext/renderer.js", "utf8");
export const rendererUrl = `data:text/javascript;base64,${Buffer.from(rendererSource).toString("base64")}`;
export const runtime = globalThis as unknown as Record<string, any>;

export type AnyNode = any;

export function makeNode(tag: string, id = ""): AnyNode {
  const node: AnyNode = {
    nodeType: 1,
    tagName: tag.toUpperCase(),
    id,
    className: "",
    dataset: {},
    style: {},
    attributes: new Map<string, string>(),
    listeners: new Map<string, Array<(event?: any) => void>>(),
    childNodes: [] as AnyNode[],
    parentNode: null as AnyNode | null,
    disabled: false,
    open: false,
    hidden: false,
    _text: "",
    appendChild(child: AnyNode) {
      if (child === null || child === undefined || child === false) return child;
      const next = typeof child === "string" ? { nodeType: 3, textContent: child } : child;
      if (next.nodeType === 1) next.parentNode = node;
      node.childNodes.push(next);
      return next;
    },
    append(...children: AnyNode[]) {
      for (const child of children) node.appendChild(child);
    },
    replaceChildren(...children: AnyNode[]) {
      for (const child of node.childNodes) {
        if (child.nodeType === 1) child.parentNode = null;
      }
      node.childNodes = [];
      node.append(...children);
    },
    remove() {
      const parent = node.parentNode;
      if (!parent) return;
      parent.childNodes = parent.childNodes.filter((child: AnyNode) => child !== node);
      node.parentNode = null;
    },
    setAttribute(key: string, value: unknown) {
      node.attributes.set(key, String(value));
      if (key === "id") node.id = String(value);
      if (key.startsWith("data-")) node.dataset[key.slice(5)] = String(value);
    },
    getAttribute(key: string) {
      return node.attributes.get(key) ?? null;
    },
    addEventListener(type: string, fn: (event?: any) => void) {
      const list = node.listeners.get(type) || [];
      list.push(fn);
      node.listeners.set(type, list);
    },
    querySelector(selector: string) {
      return allNodes(node).find((child: AnyNode) => child !== node && matchesSelector(child, selector)) || null;
    },
  };
  Object.defineProperty(node, "textContent", {
    get() {
      return node.childNodes.length
        ? node.childNodes.map((child: AnyNode) => child.textContent || "").join("")
        : node._text;
    },
    set(value: unknown) {
      node.childNodes = [];
      node._text = String(value ?? "");
    },
  });
  return node;
}

export function matchesSelector(node: AnyNode, selector: string): boolean {
  if (node?.nodeType !== 1) return false;
  if (selector.startsWith("#")) return node.id === selector.slice(1);
  if (selector.startsWith(".")) {
    return String(node.className || "").split(/\s+/).includes(selector.slice(1));
  }
  return node.tagName === selector.toUpperCase();
}

export function allNodes(root: AnyNode): AnyNode[] {
  const out: AnyNode[] = [];
  const walk = (node: AnyNode) => {
    if (!node) return;
    out.push(node);
    for (const child of node.childNodes || []) walk(child);
  };
  walk(root);
  return out;
}

export function findByClass(root: AnyNode, className: string): AnyNode | null {
  return allNodes(root).find((node) => node !== root && matchesSelector(node, `.${className}`)) || null;
}

export function findButton(root: AnyNode, text: string): AnyNode | null {
  return allNodes(root).find((node) => node.tagName === "BUTTON" && node.textContent === text) || null;
}

export function click(node: AnyNode) {
  assert.ok(node, "click target exists");
  for (const fn of node.listeners.get("click") || []) {
    fn({ target: node, preventDefault() {}, stopPropagation() {} });
  }
}

export function hasAncestor(node: AnyNode, tagName: string): boolean {
  for (let cur = node?.parentNode; cur; cur = cur.parentNode) {
    if (cur.tagName === tagName) return true;
  }
  return false;
}

export async function waitFor(predicate: () => boolean, message: string) {
  for (let i = 0; i < 40; i += 1) {
    if (predicate()) return;
    await new Promise<void>((resolve) => setTimeout(resolve, 0));
  }
  assert.ok(predicate(), message);
}

export function makeState({ enabled = true, active = true } = {}) {
  return {
    enabled,
    autoSystemProxy: true,
    injectModels: true,
    models: [{ id: "kimi-for-coding", displayName: "Kimi for Coding" }],
    runtime: {
      running: enabled,
      port: 28767,
      cert: { exists: true, trusted: true },
      systemProxy: {
        supported: true,
        active,
        configuredUrl: active ? "http://127.0.0.1:28767/kcp-extbridge.pac" : "",
      },
    },
  };
}

export async function mountPlugin({
  initialState,
  warning = "",
  mode,
}: {
  initialState: ReturnType<typeof makeState>;
  warning?: string;
  mode: "activate" | "settings";
}) {
  const previousDocument = runtime.document;
  const document: AnyNode = {
    head: makeNode("head"),
    body: makeNode("body"),
    documentElement: makeNode("html"),
    createElement: (tag: string) => makeNode(tag),
    createTextNode: (text: string) => ({ nodeType: 3, textContent: String(text) }),
    querySelector: (selector: string) => {
      for (const root of [document.head, document.body]) {
        const found = root.querySelector(selector);
        if (found) return found;
      }
      return null;
    },
    querySelectorAll: () => [],
    getElementById: (id: string) => document.querySelector(`#${id}`),
    addEventListener() {},
  };
  document.body.parentNode = document.documentElement;
  runtime.document = document;

  let state: AnyNode = structuredClone(initialState);
  const calls: Array<{ action: string; params: AnyNode }> = [];
  const core = {
    async request(action: string, params: AnyNode = {}) {
      calls.push({ action, params });
      if (action === "extbridge.status") {
        return { ok: true, state: structuredClone(state) };
      }
      if (action === "extbridge.takeover") {
        const enabled = params.enabled !== false;
        state.enabled = enabled;
        state.runtime.running = enabled;
        if (!enabled && warning.length === 0) {
          state.runtime.systemProxy = { supported: true, active: false, configuredUrl: "" };
        }
        return {
          ok: true,
          takeover: {
            ok: true,
            warning,
            systemProxy: structuredClone(state.runtime.systemProxy),
          },
          state: structuredClone(state),
        };
      }
      if (action === "extbridge.sysproxy.restore") {
        state.runtime.systemProxy = { supported: true, active: false, configuredUrl: "" };
        return {
          ok: true,
          systemProxy: structuredClone(state.runtime.systemProxy),
          state: structuredClone(state),
        };
      }
      if (action === "extbridge.save") {
        if (typeof params.modelSyncMode === "string") state.modelSyncMode = params.modelSyncMode;
        if (Array.isArray(params.selectedModelIds)) state.selectedModelIds = [...params.selectedModelIds];
        if (typeof params.injectModels === "boolean") state.injectModels = params.injectModels;
        if (typeof params.hideOfficialModels === "boolean") state.hideOfficialModels = params.hideOfficialModels;
        if (typeof params.targetModelId === "string") state.targetModelId = params.targetModelId;
        if (typeof params.overrideQuickActions === "boolean") state.overrideQuickActions = params.overrideQuickActions;
        return { ok: true, state: structuredClone(state) };
      }
      return { ok: true, state: structuredClone(state) };
    },
  };

  let host: AnyNode = makeNode("div");
  document.body.appendChild(host);
  const ctx: AnyNode = {
    core,
    events: { on: () => () => {} },
    commands: { register: async () => {}, unregister: async () => {} },
    onDispose() {},
    ui: {
      mountSettingsSlot(_slot: string, callback: (element: AnyNode) => AnyNode) {
        const element = makeNode("div");
        document.body.appendChild(element);
        host = element;
        const unmount = callback(element);
        return {
          dispose() {
            if (typeof unmount === "function") unmount();
            element.remove();
          },
        };
      },
    },
  };

  const mod = await import(rendererUrl);
  let cleanup: AnyNode;
  if (mode === "activate") {
    cleanup = await mod.activate(ctx);
  } else {
    cleanup = mod.renderSettings(ctx, host);
  }

  return {
    host,
    calls,
    dispose() {
      try {
        cleanup?.();
      } finally {
        runtime.document = previousDocument;
      }
    },
  };
}
