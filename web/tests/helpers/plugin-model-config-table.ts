import { FakeDocument, FakeElement, type FakeEvent } from "./fake-dom.js";

const modelConfigUrl = new URL("../../../../../plugins/model-config/renderer.js", import.meta.url).href;

interface ModelConfigModule {
  PLUGIN_ID: string;
  OPEN_COMMAND_ID: string;
  activate(ctx: unknown): Promise<() => void>;
  renderSettings(ctx: unknown, element: unknown): () => void;
  setNativeInputValue(input: unknown, nextValue: string | number): boolean;
  resolveTableProviderId(form: unknown, items: unknown[], rowIds: string[], opts?: Record<string, unknown>): {
    providerId: string;
    status: string;
    readonly: boolean;
    managed: boolean;
    reason: string;
  };
}

export const modelConfig = await import(modelConfigUrl) as ModelConfigModule;

export const flushMicrotasks = async (rounds = 24) => {
  for (let i = 0; i < rounds; i += 1) {
    await Promise.resolve();
  }
};

export class TableTestElement extends FakeElement {
  type = "";
  disabled = false;
  checked = false;
  placeholder = "";
  title = "";
  private _value = "";
  private _rootNode: unknown = null;
  readonly dispatched: Array<{ type: string; bubbles: boolean }> = [];
  readonly nativeSetLog: string[] = [];

  constructor(tagName = "div", className = "") {
    super(tagName, className);
  }

  get value(): string {
    return this._value;
  }

  set value(next: string) {
    this._value = String(next ?? "");
  }

  setValueViaNativeProto(next: string): void {
    const str = String(next ?? "");
    this._value = str;
    this.nativeSetLog.push(str);
  }

  setRootNode(root: unknown): void {
    this._rootNode = root;
    for (const child of this.children) {
      if (child instanceof TableTestElement) child.setRootNode(root);
    }
  }

  getRootNode(): unknown {
    if (this._rootNode) return this._rootNode;
    let cur: FakeElement | null = this;
    while (cur.parentElement) cur = cur.parentElement;
    if (cur instanceof TableTestElement && cur._rootNode) return cur._rootNode;
    return this.ownerDocument;
  }

  override append(...nodes: FakeElement[]): void {
    super.append(...nodes);
    if (this._rootNode) {
      for (const node of nodes) {
        if (node instanceof TableTestElement) node.setRootNode(this._rootNode);
      }
    }
  }

  before(...nodes: FakeElement[]): void {
    const parent = this.parentElement;
    if (!parent) return;
    for (const node of nodes) {
      parent.insertBefore(node, this);
    }
  }

  override dispatchEvent(event: unknown): boolean {
    const ev = event as { type: string; bubbles?: boolean; target?: unknown };
    this.dispatched.push({ type: ev.type, bubbles: Boolean(ev.bubbles) });
    const wrapped = {
      type: ev.type,
      bubbles: Boolean(ev.bubbles),
      target: this,
      preventDefault: () => {},
      stopPropagation: () => {},
    };
    super.dispatchEvent(wrapped);
    if (ev.bubbles && this.parentElement) {
      this.parentElement.dispatchEvent(wrapped);
    }
    return true;
  }

  focus(): void {
    // no-op for synthetic focus
  }
}

export class MockShadowRoot extends TableTestElement {
  override readonly nodeType = 11 as unknown as 1;
  readonly host: TableTestElement;

  constructor(host: TableTestElement) {
    super("#shadow-root");
    this.host = host;
    this.ownerDocument = host.ownerDocument;
    this.isConnected = true;
    this.setRootNode(this);
  }
}

class TableTestDocument extends FakeDocument {
  readonly nodeType = 9;
  defaultView: Record<string, unknown>;
  private docListeners = new Map<string, Array<(e: FakeEvent) => void>>();

  constructor(win: Record<string, unknown>) {
    super();
    this.defaultView = win;
    this.head = new TableTestElement("head");
    this.body = new TableTestElement("body");
    this.head.ownerDocument = this;
    this.body.ownerDocument = this;
    this.head.isConnected = true;
    this.body.isConnected = true;
  }

  override createElement(tag: string): TableTestElement {
    const el = new TableTestElement(tag);
    el.ownerDocument = this;
    return el;
  }

  createElementNS(_ns: string, tag: string): TableTestElement {
    return this.createElement(tag);
  }

  createTextNode(text: string): TableTestElement {
    const node = this.createElement("span");
    node.textContent = text;
    return node;
  }

  override addEventListener(type: string, fn: (e: FakeEvent) => void): void {
    const list = this.docListeners.get(type) ?? [];
    list.push(fn);
    this.docListeners.set(type, list);
  }

  override removeEventListener(type: string, fn: (e: FakeEvent) => void): void {
    const list = this.docListeners.get(type);
    if (!list) return;
    const idx = list.indexOf(fn);
    if (idx >= 0) list.splice(idx, 1);
  }

  dispatchDocEvent(type: string, event: FakeEvent): void {
    for (const fn of [...(this.docListeners.get(type) ?? [])]) {
      fn(event);
    }
  }

  docListenerCount(type: string): number {
    return this.docListeners.get(type)?.length ?? 0;
  }
}

export function createHarness() {
  const windowEvents: Array<{ type: string; detail?: unknown }> = [];
  const winListeners = new Map<string, Set<(e: unknown) => void>>();
  let observerActive = 0;
  let observerDisconnects = 0;
  const observerCallbacks = new Set<(records: unknown[]) => void>();

  class MockMutationObserver {
    #cb: (records: unknown[]) => void;
    #active = false;
    constructor(cb: (records: unknown[]) => void) {
      this.#cb = cb;
    }
    observe() {
      if (!this.#active) {
        this.#active = true;
        observerActive += 1;
        observerCallbacks.add(this.#cb);
      }
    }
    disconnect() {
      if (this.#active) {
        this.#active = false;
        observerActive -= 1;
        observerDisconnects += 1;
        observerCallbacks.delete(this.#cb);
      }
    }
  }

  const nativeSetterCalls: Array<{ target: TableTestElement; value: string }> = [];
  class MockHTMLInputElement {}
  Object.defineProperty(MockHTMLInputElement.prototype, "value", {
    configurable: true,
    get() {
      return (this as TableTestElement).value;
    },
    set(next: string) {
      nativeSetterCalls.push({ target: this as TableTestElement, value: String(next) });
      (this as TableTestElement).setValueViaNativeProto(next);
    },
  });

  const win: Record<string, unknown> = {
    Event,
    CustomEvent,
    MutationObserver: MockMutationObserver,
    HTMLInputElement: MockHTMLInputElement,
    addEventListener(type: string, fn: (e: unknown) => void) {
      const set = winListeners.get(type) ?? new Set();
      set.add(fn);
      winListeners.set(type, set);
    },
    removeEventListener(type: string, fn: (e: unknown) => void) {
      winListeners.get(type)?.delete(fn);
    },
    dispatchEvent(ev: Event & { detail?: unknown }) {
      windowEvents.push({ type: ev.type, detail: ev.detail });
      for (const fn of [...(winListeners.get(ev.type) ?? [])]) {
        fn(ev);
      }
      return true;
    },
  };

  const doc = new TableTestDocument(win);
  const triggerMutations = (records: unknown[] = []) => {
    for (const cb of [...observerCallbacks]) cb(records);
  };

  return {
    doc,
    win,
    windowEvents,
    nativeSetterCalls,
    triggerMutations,
    observerStats: () => ({ active: observerActive, disconnects: observerDisconnects }),
    windowListenerCount: () => {
      let total = 0;
      for (const set of winListeners.values()) total += set.size;
      return total;
    },
  };
}

export function buildOfficialProviderForm(
  doc: TableTestDocument,
  {
    providerName = "team",
    rows = [
      { id: "alpha", context: "131072", name: "Alpha" },
      { id: "beta", context: "65536", name: "Beta" },
    ],
    wrapInAddPage = false,
  }: {
    providerName?: string;
    rows?: Array<{ id: string; context: string; name?: string }>;
    wrapInAddPage?: boolean;
  } = {},
) {
  const dialog = doc.createElement("section");
  dialog.className = "settings-dialog";
  dialog.setAttribute("role", "dialog");

  const form = doc.createElement("div");
  form.className = "pf";

  const backBtn = doc.createElement("button");
  backBtn.className = "pf-back";
  backBtn.textContent = "返回";

  const field = doc.createElement("div");
  field.className = "pf-field";
  const nameInput = doc.createElement("input");
  nameInput.className = "ui-input";
  nameInput.value = providerName;
  field.append(nameInput);

  const table = doc.createElement("div");
  table.className = "pmt";
  const head = doc.createElement("div");
  head.className = "pmt-grid pmt-head";
  const h1 = doc.createElement("span");
  h1.textContent = "模型 ID";
  const h2 = doc.createElement("span");
  h2.textContent = "上下文";
  const h3 = doc.createElement("span");
  h3.textContent = "显示名称";
  const h4 = doc.createElement("span");
  head.append(h1, h2, h3, h4);
  table.append(head);

  const addRow = (item: { id: string; context: string; name?: string }) => {
    const row = doc.createElement("div");
    row.className = "pmt-grid";
    const idInput = doc.createElement("input");
    idInput.className = "ui-input";
    idInput.value = item.id;
    const ctxInput = doc.createElement("input");
    ctxInput.className = "ui-input";
    ctxInput.value = item.context;
    const displayInput = doc.createElement("input");
    displayInput.className = "ui-input";
    displayInput.value = item.name ?? "";
    const removeBtn = doc.createElement("button");
    removeBtn.setAttribute("aria-label", "移除模型");
    row.append(idInput, ctxInput, displayInput, removeBtn);
    table.append(row);
    return { row, idInput, ctxInput, displayInput, removeBtn };
  };

  const rowHandles = rows.map(addRow);
  const slotContainer = doc.createElement("div");
  slotContainer.className = "ekdp-slot ekdp-slot-provider-form";

  form.append(backBtn, field, table, slotContainer);
  if (wrapInAddPage) {
    const addPage = doc.createElement("div");
    addPage.className = "ap";
    addPage.append(form);
    dialog.append(addPage);
  } else {
    dialog.append(form);
  }
  doc.body.append(dialog);

  return { dialog, form, nameInput, table, head, rowHandles, slotContainer, addRow };
}

export function createMockCtx({
  slotContainer,
  requests,
  host,
  scheme = "light",
}: {
  slotContainer: TableTestElement;
  requests: (action: string, payload?: Record<string, unknown>) => Promise<unknown>;
  host?: { version: string; features: string[] };
  scheme?: "light" | "dark";
}) {
  const rpcCalls: Array<{ action: string; payload?: Record<string, unknown> }> = [];
  const openSettingsCalls: string[] = [];
  const settingsSlotCalls: string[] = [];
  const registeredCommands: string[] = [];
  let currentScheme = scheme;
  const themeListeners = new Set<(t: { scheme: string }) => void>();
  const mountCleanups: Array<() => void> = [];

  const ctx = {
    plugin: { id: modelConfig.PLUGIN_ID, version: "1.0.2", dataVersion: 2 },
    host,
    log: () => {},
    core: {
      request: async (action: string, payload?: Record<string, unknown>) => {
        rpcCalls.push({ action, payload });
        return requests(action, payload);
      },
    },
    ui: {
      theme: () => ({ scheme: currentScheme }),
      onThemeChange: (fn: (t: { scheme: string }) => void) => {
        themeListeners.add(fn);
        return { dispose: () => themeListeners.delete(fn) };
      },
      openSettings: async (tab?: string) => {
        openSettingsCalls.push(String(tab ?? ""));
      },
      mountSettingsSlot: (section: string) => {
        settingsSlotCalls.push(section);
        return { dispose: () => {} };
      },
      mount: (slot: string, render: (el: TableTestElement) => (() => void) | void) => {
        if (slot === "provider-form") {
          const cleanup = render(slotContainer);
          if (typeof cleanup === "function") mountCleanups.push(cleanup);
          return {
            dispose: () => {
              if (typeof cleanup === "function") cleanup();
            },
          };
        }
        return { dispose: () => {} };
      },
    },
    commands: {
      register: async (id: string) => {
        registeredCommands.push(id);
      },
      unregister: async () => {},
    },
    onDispose: () => {},
  };

  return {
    ctx,
    rpcCalls,
    openSettingsCalls,
    settingsSlotCalls,
    registeredCommands,
    setTheme: (next: "light" | "dark") => {
      currentScheme = next;
      for (const fn of themeListeners) fn({ scheme: next });
    },
  };
}

