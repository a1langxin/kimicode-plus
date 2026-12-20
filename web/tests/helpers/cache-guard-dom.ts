import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { FakeDocument, FakeElement, type FakeEvent } from "./fake-dom.js";

class Element extends FakeElement {
  declare ownerDocument: Document;
  value = "";
  title = "";
  disabled = false;
  readOnly = false;
  scrollTop = 0;

  override append(...nodes: Array<FakeElement | string>) {
    super.append(...nodes.map(node => {
      if (typeof node !== "string") return node;
      const text = this.ownerDocument.createElement("#text");
      text.textContent = node;
      return text;
    }));
  }

  getRootNode() { return this.ownerDocument; }
  getBoundingClientRect() { return { width: 120, height: 24, bottom: 720, top: 696, left: 480, right: 600 }; }
  focus() {
    if (this.ownerDocument.activeElement === this) return;
    this.ownerDocument.activeElement?.blur();
    this.ownerDocument.activeElement = this;
    this.dispatchEvent(event("focus"));
  }
  blur() {
    if (this.ownerDocument.activeElement !== this) return;
    this.ownerDocument.activeElement = null;
    this.dispatchEvent(event("blur"));
  }
  override click() {
    if (this.isConnected && !this.disabled) super.click();
  }
}

class Document extends FakeDocument {
  activeElement: Element | null = null;
  visibilityState = "visible";
  defaultView = new EventTarget();

  override createElement(tag: string) {
    const el = new Element(tag);
    el.ownerDocument = this;
    return el;
  }
  override createElementNS(_namespace: string, tag: string) { return this.createElement(tag); }
}

function event(type: string, more = {}): FakeEvent {
  return { type, preventDefault() {}, stopPropagation() {}, ...more };
}

function text(node: FakeElement | null): string {
  return node ? [node.textContent, ...node.children.map(text)].filter(Boolean).join(" ") : "";
}

function one(root: FakeElement, selector: string) {
  const found = root.querySelector(selector) as Element | null;
  assert.ok(found, `missing ${selector}`);
  return found;
}

function button(root: FakeElement, label: string) {
  const found = root.querySelectorAll("button").find(node => text(node).trim() === label || node.getAttribute("aria-label") === label) as Element | undefined;
  assert.ok(found, `missing button ${label}`);
  return found;
}

async function until(ready: () => unknown, description = "expected state", ms = 2400) {
  const finish = Date.now() + ms;
  while (Date.now() < finish) {
    if (ready()) return;
    await sleep(10);
  }
  assert.fail(`Timed out waiting for ${description}`);
}

export { Document, Element, event, text, one, button, until };
