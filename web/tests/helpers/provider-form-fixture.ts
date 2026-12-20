import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { createMiniDocument, type MiniNode } from "./provider-form-dom.js";
import { applyTestModelEdit, simulateBackendSaveOfficialForm, type Model, type SaveOfficialFormCall } from "./provider-form-backend.js";

type Action = { action: string; payload?: Record<string, unknown> };

interface FixtureEnv {
  location?: Record<string, unknown> | null;
  sessionStorage?: { getItem(key: string): string | null } | (() => never);
  officialOrigin?: string | (() => string | null);
  excludeOrigins?: string[];
  installExcludeOrigins?: string[];
  provideResponse?: boolean;
  readOfficialConfig?: (() => unknown) | null;
  installReadOfficialConfig?: (() => unknown) | null;
  officialConfig?: Record<string, unknown> | null;
  installEnabled?: boolean | null;
  mountForm?: boolean;
}

export function loadFixture(
  request?: (action: string, payload?: Record<string, unknown>) => Promise<unknown>,
  providerId = "team",
  env: FixtureEnv = {},
) {
  const doc = createMiniDocument();
  const dispatchedEvents: string[] = [];
  const windowListeners = new Map<string, Set<EventListenerOrEventListenerObject>>();
  const windowTarget = new EventTarget();
  const origAdd = windowTarget.addEventListener.bind(windowTarget);
  const origRemove = windowTarget.removeEventListener.bind(windowTarget);
  const origDispatch = windowTarget.dispatchEvent.bind(windowTarget);
  windowTarget.addEventListener = (type, listener, options) => {
    if (listener) {
      const set = windowListeners.get(type) ?? new Set();
      set.add(listener);
      windowListeners.set(type, set);
    }
    origAdd(type, listener, options);
  };
  windowTarget.removeEventListener = (type, listener, options) => {
    if (listener) windowListeners.get(type)?.delete(listener);
    origRemove(type, listener, options);
  };
  windowTarget.dispatchEvent = (event: Event) => {
    dispatchedEvents.push(event.type);
    return origDispatch(event);
  };

  let observerCreated = 0;
  let observerActive = 0;
  let observerObserveCalls = 0;
  let observerDisconnectCalls = 0;
  const activeObserverCallbacks = new Set<(records: unknown[]) => void>();
  class TrackedMutationObserver {
    #cb: (records: unknown[]) => void;
    #observing = false;
    constructor(cb: (records: unknown[]) => void) {
      observerCreated += 1;
      this.#cb = cb;
    }
    observe() {
      observerObserveCalls += 1;
      if (!this.#observing) {
        this.#observing = true;
        observerActive += 1;
        activeObserverCallbacks.add(this.#cb);
      }
    }
    disconnect() {
      observerDisconnectCalls += 1;
      if (this.#observing) {
        this.#observing = false;
        observerActive -= 1;
        activeObserverCallbacks.delete(this.#cb);
      }
    }
  }
  const triggerMutations = (records: unknown[] = []) => {
    for (const cb of [...activeObserverCallbacks]) cb(records);
  };

  const calls: Action[] = [];
  const fetchCalls: Array<{ url: string; init?: Record<string, unknown> }> = [];
  const saveCalls: SaveOfficialFormCall[] = [];
  const config = {
    providers: { [providerId]: { type: "openai", base_url: "https://example.com/v1" } } as Record<string, Record<string, unknown>>,
    models: {
      [`${providerId}/family/alpha`]: {
        maxContextSize: 262144,
        capabilities: ["audio_in", "image_in", "tool_use", "thinking"],
        supportEfforts: ["no", "high", "high"],
        adaptiveThinking: true,
      },
      [`${providerId}/beta`]: { max_context_size: 65536, max_output_size: 1024 },
    } as Record<string, Model>,
  };
  let officialConfig: Record<string, unknown> | null = env.officialConfig === undefined
    ? structuredClone(config)
    : env.officialConfig;
  let fetchResponder: ((url: string, init?: Record<string, unknown>) => Promise<{ ok: boolean; status: number; clone?: () => unknown; json?: () => Promise<unknown> }>) | null = null;
  const baseFetch = async (input: unknown, init?: Record<string, unknown>) => {
    const url = typeof input === "string"
      ? input
      : input instanceof URL
        ? input.href
        : String((input as { url?: string } | null)?.url ?? "");
    fetchCalls.push({ url, init: init ? { ...init } : undefined });
    if (fetchResponder) return fetchResponder(url, init);
    return { ok: true, status: 200, json: async () => ({ status: "ok" }) };
  };
  const location = env.location === undefined
    ? { href: "http://127.0.0.1:54321/settings/providers", origin: "http://127.0.0.1:54321", search: "" }
    : env.location;

  class FakeCustomEvent extends Event {
    detail: unknown;
    constructor(type: string, init?: { detail?: unknown }) {
      super(type);
      this.detail = init?.detail;
    }
  }

  const sandbox: Record<string, unknown> = {
    document: doc,
    window: windowTarget,
    URL,
    URLSearchParams,
    Request,
    DOMException,
    AbortController,
    AbortSignal,
    fetch: baseFetch,
    Event,
    CustomEvent: FakeCustomEvent,
    setTimeout,
    clearTimeout,
    MutationObserver: TrackedMutationObserver,
  };
  if (location !== null) sandbox.location = location;
  if (env.provideResponse) sandbox.Response = Response;
  if (typeof env.sessionStorage === "function") {
    const thrower = env.sessionStorage;
    Object.defineProperty(sandbox, "sessionStorage", {
      configurable: true,
      get() {
        return thrower();
      },
    });
  } else if (env.sessionStorage !== undefined) {
    sandbox.sessionStorage = env.sessionStorage;
  }

  const context = vm.createContext(sandbox);
  vm.runInContext(readFileSync("../internal/desktop/assets/provider_enhance.js", "utf8"), context);

  let failSaveOfficialFormError: Error | null = null;
  let saveOfficialFormOverride: ((payload: Record<string, unknown>, reqOptions?: { signal?: AbortSignal | null }) => Promise<unknown> | unknown) | null = null;
  let backendLock: Promise<void> = Promise.resolve();

  const resolveExpectedBoundOrigin = (): string => {
    const parseOrigin = (raw: unknown): string => {
      if (typeof raw !== "string" || !raw.trim()) return "";
      try {
        const parsed = new URL(raw.trim());
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
        return parsed.origin;
      } catch {
        return "";
      }
    };
    if (env.officialOrigin !== undefined) {
      const raw = typeof env.officialOrigin === "function" ? env.officialOrigin() : env.officialOrigin;
      return parseOrigin(raw);
    }
    const loc = location as { search?: string; href?: string; origin?: string } | null;
    if (loc?.search) {
      const q = new URLSearchParams(loc.search).get("kimi_origin");
      if (q) return parseOrigin(q);
    }
    if (typeof env.sessionStorage === "object" && env.sessionStorage !== null) {
      const stored = env.sessionStorage.getItem("kimi-desktop-server-origin");
      if (stored) return parseOrigin(stored);
    }
    if (loc?.origin && loc.origin !== "null") return parseOrigin(loc.origin);
    if (loc?.href) return parseOrigin(loc.href);
    return "";
  };

  const withBackendLock = async <T>(fn: () => Promise<T> | T, signal?: AbortSignal | null): Promise<T> => {
    const abortErr = () => signal?.reason ?? new DOMException("The operation was aborted.", "AbortError");
    if (signal?.aborted) throw abortErr();
    const prev = backendLock;
    let release!: () => void;
    backendLock = new Promise<void>(resolve => { release = resolve; });
    let abortedWhileQueued = false;
    let onAbort: (() => void) | undefined;
    try {
      if (signal) {
        await new Promise<void>((resolve, reject) => {
          onAbort = () => {
            abortedWhileQueued = true;
            reject(abortErr());
          };
          signal.addEventListener("abort", onAbort, { once: true });
          prev.then(() => {
            if (onAbort) signal.removeEventListener("abort", onAbort);
            resolve();
          });
        });
      } else {
        await prev;
      }
      if (signal?.aborted) throw abortErr();
      return await fn();
    } finally {
      if (onAbort) signal?.removeEventListener("abort", onAbort);
      if (abortedWhileQueued) prev.finally(() => release());
      else release();
    }
  };

  const enhanceOptions: Record<string, unknown> = {
    request: async (action: string, payload?: Record<string, unknown>, reqOptions?: { signal?: AbortSignal | null }) => {
      const signal = reqOptions?.signal ?? null;
      if (signal?.aborted) {
        throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
      }
      calls.push(JSON.parse(JSON.stringify({ action, payload })) as Action);
      if (action === "providers.saveOfficialForm" && payload) {
        assert.equal(typeof payload.expectedOrigin, "string", "providers.saveOfficialForm must always include expectedOrigin");
        assert.ok(payload.expectedOrigin, "expectedOrigin must be non-empty");
        const boundOrigin = resolveExpectedBoundOrigin();
        if (boundOrigin) {
          assert.equal(payload.expectedOrigin, boundOrigin, "expectedOrigin must match the bound official origin");
        }
        return withBackendLock(async () => {
          if (signal?.aborted) throw signal.reason ?? new DOMException("The operation was aborted.", "AbortError");
          if (failSaveOfficialFormError) throw failSaveOfficialFormError;
          if (saveOfficialFormOverride) return await saveOfficialFormOverride(payload, reqOptions);
          const recorded: SaveOfficialFormCall = {
            providerId: String(payload.providerId),
            expectedOrigin: String(payload.expectedOrigin),
            payload: structuredClone(payload.payload) as SaveOfficialFormCall["payload"],
            opening: structuredClone(payload.opening ?? {}) as SaveOfficialFormCall["opening"],
            preserveCatalogImport: Boolean(payload.preserveCatalogImport),
          };
          const { merged, result } = simulateBackendSaveOfficialForm(
            config,
            recorded.providerId,
            recorded.payload,
            recorded.opening,
          );
          recorded.mergedPayload = merged;
          saveCalls.push(recorded);
          return result;
        }, signal);
      }
      if (action === "providers.updateModel" && payload) {
        return withBackendLock(() => (request ? request(action, payload) : {}), signal);
      }
      return request ? request(action, payload) : {};
    },
  };
  if (env.officialOrigin !== undefined) enhanceOptions.officialOrigin = env.officialOrigin;
  if (env.excludeOrigins !== undefined) enhanceOptions.excludeOrigins = env.excludeOrigins;
  if (env.readOfficialConfig !== null) {
    enhanceOptions.readOfficialConfig = env.readOfficialConfig ?? (() => officialConfig);
  }

  const enhance = context.createProviderEnhance(enhanceOptions) as {
    install(opts?: Record<string, unknown>): void;
    remove(): void;
    clearDecorations(): void;
    scan(): void;
    setEnabled(next: boolean): void;
  };

  function node(tag: string, className = "") {
    const element = doc.createElement(tag);
    element.className = className;
    return element;
  }

  const official = node("section", "ui-dialog");
  official.setAttribute("role", "dialog");
  const form = node("div", "pf");
  const field = node("div", "pf-field");
  const nameInput = node("input", "ui-input");
  nameInput.value = providerId;
  field.append(nameInput);
  const table = node("div", "pmt");
  const heading = node("div", "pmt-grid pmt-head");
  heading.append("模型 ID", "上下文", "移除");
  table.append(heading);
  function addRow(modelID: string) {
    const row = node("div", "pmt-grid");
    const id = node("input");
    id.value = modelID;
    const ctxInput = node("input");
    ctxInput.value = "128000";
    row.append(id, ctxInput, node("button"));
    table.append(row);
    return { row, idInput: id, ctxInput };
  }
  const alpha = addRow("family/alpha");
  const beta = addRow("beta");
  const backBtn = node("button", "pf-back");
  backBtn.textContent = "返回";
  const saveBtn = node("button", "ui-btn ui-btn-primary");
  saveBtn.textContent = "保存";
  form.append(backBtn, field, table, saveBtn);
  official.append(form);
  if (env.mountForm !== false) {
    doc.body.append(official);
  }

  doc.startWriteTracking();

  const installOpts: Record<string, unknown> = {};
  if (env.installReadOfficialConfig !== undefined) installOpts.readOfficialConfig = env.installReadOfficialConfig;
  if (env.installExcludeOrigins !== undefined) installOpts.excludeOrigins = env.installExcludeOrigins;
  if (env.installEnabled === null) {
    // Omit enabled option to test default enabled=false behavior.
  } else {
    installOpts.enabled = env.installEnabled ?? true;
  }
  enhance.install(Object.keys(installOpts).length > 0 ? installOpts : undefined);

  const countWindowListeners = () => {
    let total = 0;
    for (const set of windowListeners.values()) total += set.size;
    return total;
  };

  return {
    doc,
    window: windowTarget,
    context,
    baseFetch,
    fetchCalls,
    saveCalls,
    dispatchedEvents,
    setFetchResponder: (fn: typeof fetchResponder) => { fetchResponder = fn; },
    setSaveOfficialFormError: (err: Error | null) => { failSaveOfficialFormError = err; },
    setSaveOfficialFormOverride: (fn: typeof saveOfficialFormOverride) => { saveOfficialFormOverride = fn; },
    setOfficialConfig: (next: Record<string, unknown> | null) => { officialConfig = next; },
    request: enhanceOptions.request as (action: string, payload?: Record<string, unknown>) => Promise<unknown>,
    official,
    form,
    table,
    alpha,
    beta,
    backBtn,
    saveBtn,
    nameInput,
    config,
    calls,
    enhance,
    addRow,
    triggerMutations,
    observerStats: () => ({
      created: observerCreated,
      active: observerActive,
      observeCalls: observerObserveCalls,
      disconnectCalls: observerDisconnectCalls,
    }),
    countWindowListeners,
  };
}

export const settle = () => new Promise(resolve => setTimeout(resolve, 10));

