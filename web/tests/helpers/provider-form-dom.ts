export interface MiniNode {
  tagName: string;
  nodeType: number;
  textContent: string;
  className: string;
  classList: { contains(token: string): boolean };
  disabled: boolean;
  checked: boolean;
  hidden: boolean;
  type: string;
  style: Record<string, string>;
  value: string;
  dataset: Record<string, string>;
  attributes: Map<string, string>;
  children: MiniNode[];
  parentElement: MiniNode | null;
  isConnected: boolean;
  matches(selector: string): boolean;
  closest(selector: string): MiniNode | null;
  setAttribute(name: string, value: string): void;
  getAttribute(name: string): string | null;
  removeAttribute(name: string): void;
  before(...nodes: Array<MiniNode | string>): void;
  append(...nodes: Array<MiniNode | string>): void;
  remove(): void;
  querySelectorAll(selector: string): MiniNode[];
  querySelector(selector: string): MiniNode | null;
}

export function createMiniDocument() {
  let createCalls = 0;
  let attributeWrites = 0;
  let trackingWrites = false;

  function matchesSingle(node: MiniNode, selector: string): boolean {
    if (node.nodeType !== 1) return false;
    const trimmed = selector.trim();
    if (!trimmed) return false;
    let rest = trimmed;
    const tagMatch = rest.match(/^[a-zA-Z0-9_-]+/);
    if (tagMatch) {
      if (node.tagName !== tagMatch[0].toUpperCase()) return false;
      rest = rest.slice(tagMatch[0].length);
    }
    while (rest.length > 0) {
      if (rest.startsWith(".")) {
        const clsMatch = rest.slice(1).match(/^[a-zA-Z0-9_-]+/);
        if (!clsMatch) return false;
        if (!node.className.split(/\s+/).includes(clsMatch[0])) return false;
        rest = rest.slice(1 + clsMatch[0].length);
      } else if (rest.startsWith("#")) {
        const idMatch = rest.slice(1).match(/^[a-zA-Z0-9_-]+/);
        if (!idMatch) return false;
        if (node.getAttribute("id") !== idMatch[0]) return false;
        rest = rest.slice(1 + idMatch[0].length);
      } else if (rest.startsWith("[")) {
        const end = rest.indexOf("]");
        if (end === -1) return false;
        const inner = rest.slice(1, end);
        const eq = inner.indexOf("=");
        if (eq === -1) {
          if (!node.attributes.has(inner)) return false;
        } else {
          const attr = inner.slice(0, eq).trim();
          const rawVal = inner.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
          if (node.getAttribute(attr) !== rawVal) return false;
        }
        rest = rest.slice(end + 1);
      } else {
        return false;
      }
    }
    return true;
  }

  function hasAncestorMatching(node: MiniNode, parts: string[]): boolean {
    if (parts.length === 0) return true;
    const target = parts[parts.length - 1]!;
    let cur = node.parentElement;
    while (cur) {
      if (matchesSingle(cur, target)) return hasAncestorMatching(cur, parts.slice(0, -1));
      cur = cur.parentElement;
    }
    return false;
  }

  function matches(node: MiniNode, selectorGroup: string): boolean {
    for (const selector of selectorGroup.split(",")) {
      const parts = selector.trim().split(/\s+/).filter(Boolean);
      if (parts.length === 0) continue;
      if (matchesSingle(node, parts[parts.length - 1]!) && hasAncestorMatching(node, parts.slice(0, -1))) {
        return true;
      }
    }
    return false;
  }

  function connectTree(node: MiniNode, connected: boolean) {
    node.isConnected = connected;
    node.children.forEach(child => connectTree(child, connected));
  }

  function makeNode(tagName: string, textContent = ""): MiniNode {
    if (trackingWrites) createCalls += 1;
    const node: MiniNode = {
      tagName: tagName.toUpperCase(),
      nodeType: tagName === "#text" ? 3 : 1,
      textContent,
      className: "",
      classList: {
        contains(token: string) {
          return node.className.split(/\s+/).includes(token);
        },
      },
      disabled: false,
      checked: false,
      hidden: false,
      type: "",
      style: {},
      value: "",
      dataset: {},
      attributes: new Map<string, string>(),
      children: [],
      parentElement: null,
      isConnected: false,
      matches(selector: string) {
        return matches(this, selector);
      },
      closest(selector: string) {
        for (let current: MiniNode | null = this; current; current = current.parentElement) {
          if (matches(current, selector)) return current;
        }
        return null;
      },
      setAttribute(name: string, value: string) {
        if (trackingWrites) attributeWrites += 1;
        this.attributes.set(name, String(value));
        if (name === "value") this.value = value;
        if (name === "type") this.type = value;
      },
      getAttribute(name: string) {
        return this.attributes.get(name) ?? null;
      },
      removeAttribute(name: string) {
        if (trackingWrites) attributeWrites += 1;
        this.attributes.delete(name);
      },
      before(...nodes: Array<MiniNode | string>) {
        const parent = this.parentElement;
        if (!parent) return;
        const idx = parent.children.indexOf(this);
        if (idx === -1) return;
        const inserted: MiniNode[] = [];
        for (const child of nodes) {
          const item = typeof child === "string" ? makeNode("#text", child) : child;
          item.parentElement = parent;
          connectTree(item, parent.isConnected);
          inserted.push(item);
        }
        parent.children.splice(idx, 0, ...inserted);
      },
      append(...nodes: Array<MiniNode | string>) {
        for (const child of nodes) {
          const item = typeof child === "string" ? makeNode("#text", child) : child;
          item.parentElement = this;
          connectTree(item, this.isConnected);
          this.children.push(item);
        }
      },
      remove() {
        connectTree(this, false);
        if (!this.parentElement) return;
        this.parentElement.children = this.parentElement.children.filter(item => item !== this);
        this.parentElement = null;
      },
      querySelectorAll(selector: string) {
        const out: MiniNode[] = [];
        const visit = (current: MiniNode) => {
          for (const child of current.children) {
            if (matches(child, selector)) out.push(child);
            visit(child);
          }
        };
        visit(this);
        return out;
      },
      querySelector(selector: string) {
        return this.querySelectorAll(selector)[0] ?? null;
      },
    };
    return node;
  }

  const head = makeNode("head");
  const body = makeNode("body");
  head.isConnected = true;
  body.isConnected = true;

  return {
    head,
    body,
    createElement: (tag: string) => makeNode(tag),
    createElementNS: (_ns: string, tag: string) => makeNode(tag),
    createTextNode: (text: string) => makeNode("#text", text),
    querySelector: (selector: string) => body.querySelector(selector) ?? head.querySelector(selector),
    querySelectorAll: (selector: string) => [...head.querySelectorAll(selector), ...body.querySelectorAll(selector)],
    startWriteTracking() {
      createCalls = 0;
      attributeWrites = 0;
      trackingWrites = true;
    },
    stopWriteTracking() {
      trackingWrites = false;
    },
    getCreateCalls: () => createCalls,
    getAttributeWrites: () => attributeWrites,
  };
}

