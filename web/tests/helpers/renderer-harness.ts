import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import {
  createDOMContractState,
  evaluateDOMContracts,
  findChatHeaderTail,
  findComposerToolbarAnchor,
  findOfficialSettingsPanel,
  findOfficialSettingsSection,
  findOfficialSettingsTab,
  findProviderFormAnchor,
  findSessionInfoKeepAliveAnchor,
  findSettingsDialogParts,
  findSidebarToggleButton,
  hasActiveSettingsSubpage,
  resolveSettingsSlotTarget,
} from "../../src/plugin-runtime/contracts.js";
import { createPluginRuntime, ensureFloatingLayer } from "../../src/plugin-runtime/runtime.js";
import type { PluginContext } from "../../src/plugin-runtime/context.js";
import { FakeDocument, FakeElement } from "./fake-dom.js";

const RENDERER_PATH = "../internal/desktop/assets/renderer.js";

import { buildOfficialHostDOM, type MockOfficialDOM } from "./renderer-dom.js";
export { buildOfficialHostDOM, type MockOfficialDOM } from "./renderer-dom.js";

export function installRendererInHarness(opts: {
  dom: MockOfficialDOM;
  pluginsProvider: () => Array<{
    id: string;
    version: string;
    updatedAt: string;
    enabled: boolean;
    state?: string;
    apiVersion: number;
    capabilities: string[];
    token: string;
    entry: { renderer: string };
  }>;
  safeModeProvider?: () => boolean;
  pluginModules?: Record<string, { activate(ctx: PluginContext): unknown }>;
  updateStatusProvider?: () => Record<string, unknown>;
  pluginUpdatesProvider?: () => Record<string, Record<string, unknown>>;
  onPluginUpdate?: (id: string, request: import("../../src/api.js").PluginUpdateRequest) => void | Promise<void>;
}) {
  const rendererSource = readFileSync(RENDERER_PATH, "utf8");
  const tmpDir = mkdtempSync(join(tmpdir(), "ekd-zero-plugin-"));
  const testKey = `__ekdZeroTest_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const recordedActions: string[] = [];
  const mountedSurfaces: string[] = [];
  const eventSubscribers = new Map<string, Set<(event: unknown) => void>>();
  const localStorageMap = new Map<string, string>();
  const providerEnhanceLog = {
    installCalls: [] as Array<Record<string, unknown> | undefined>,
    setEnabledCalls: [] as boolean[],
    clearDecorationsCount: 0,
    removeCount: 0,
    currentEnabled: false,
  };
  const windowListeners = new Map<string, Set<(event: unknown) => void>>();
  let blobSeq = 0;

  (globalThis as Record<string, unknown>)[testKey] = {
    createDOMContractState,
    evaluateDOMContracts,
    findChatHeaderTail,
    findComposerToolbarAnchor,
    findOfficialSettingsPanel,
    findOfficialSettingsSection,
    findOfficialSettingsTab,
    findProviderFormAnchor,
    findSessionInfoKeepAliveAnchor,
    findSettingsDialogParts,
    findSidebarToggleButton,
    hasActiveSettingsSubpage,
    resolveSettingsSlotTarget,
    createPluginRuntime,
    ensureFloatingLayer,
    loadPluginModule: async (source: string) => {
      const match = /pluginId\s*=\s*"([^"]+)"/.exec(source);
      const id = match?.[1] ?? "";
      return opts.pluginModules?.[id] ?? { activate() {} };
    },
    mountSurface(_el: HTMLElement, surface: string) {
      mountedSurfaces.push(surface);
      return { updateContext() {}, unmount() {} };
    },
    subscribeChannel(stream: string, listener: (event: unknown) => void) {
      let set = eventSubscribers.get(stream);
      if (!set) {
        set = new Set();
        eventSubscribers.set(stream, set);
      }
      set.add(listener);
      return () => { set?.delete(listener); };
    },
  };

  const moduleSource = [
    `const h = globalThis.${testKey};`,
    "export function createEventChannel() { return { subscribe: (s, l) => h.subscribeChannel(s, l), close() {} }; }",
    "export function createNativeHost(_t, _h, channel) { return { subscribe: (s, l) => channel.subscribe(s, l), close() {} }; }",
    "export function createEntryMountManager() { return { sync() {}, remove() {}, dispose() {} }; }",
    "export function mountMainAreaSurface() { return { setWidth() {}, width: 0, dispose() {} }; }",
    "export function pluginEntryPath(p) { return p; }",
    "export const createDOMContractState = (...a) => h.createDOMContractState(...a);",
    "export const evaluateDOMContracts = (...a) => h.evaluateDOMContracts(...a);",
    "export const findChatHeaderTail = (...a) => h.findChatHeaderTail(...a);",
    "export const findComposerToolbarAnchor = (...a) => h.findComposerToolbarAnchor(...a);",
    "export const findOfficialSettingsPanel = (...a) => h.findOfficialSettingsPanel(...a);",
    "export const findOfficialSettingsSection = (...a) => h.findOfficialSettingsSection(...a);",
    "export const findOfficialSettingsTab = (...a) => h.findOfficialSettingsTab(...a);",
    "export const findProviderFormAnchor = (...a) => h.findProviderFormAnchor(...a);",
    "export const findSessionInfoKeepAliveAnchor = (...a) => h.findSessionInfoKeepAliveAnchor(...a);",
    "export const findSettingsDialogParts = (...a) => h.findSettingsDialogParts(...a);",
    "export const findSidebarToggleButton = (...a) => h.findSidebarToggleButton(...a);",
    "export const hasActiveSettingsSubpage = (...a) => h.hasActiveSettingsSubpage(...a);",
    "export const resolveSettingsSlotTarget = (...a) => h.resolveSettingsSlotTarget(...a);",
    "export const createPluginRuntime = (...a) => h.createPluginRuntime(...a);",
    "export const ensureFloatingLayer = (...a) => h.ensureFloatingLayer(...a);",
    "export const loadPluginModule = (...a) => h.loadPluginModule(...a);",
    "export const mountSurface = (...a) => h.mountSurface(...a);",
  ].join("\n");

  const fakeURL = {
    createObjectURL(blob: { __text: string }) {
      const file = join(tmpDir, `mod-${++blobSeq}.mjs`);
      writeFileSync(file, blob.__text, "utf8");
      return pathToFileURL(file).href;
    },
    revokeObjectURL() {},
  };
  class FakeBlob {
    __text: string;
    constructor(parts: unknown[]) {
      this.__text = parts.map(String).join("");
    }
  }
  const activeObservers = new Set<{ cb: (records: unknown[]) => void; active: boolean }>();
  class FakeMutationObserver {
    private entry: { cb: (records: unknown[]) => void; active: boolean };
    constructor(cb: (records: unknown[]) => void) {
      this.entry = { cb, active: false };
    }
    observe() {
      this.entry.active = true;
      activeObservers.add(this.entry);
    }
    disconnect() {
      this.entry.active = false;
      activeObservers.delete(this.entry);
    }
  }
  class FakeCustomEvent {
    type: string;
    detail: unknown;
    constructor(type: string, init?: { detail?: unknown }) {
      this.type = type;
      this.detail = init?.detail;
    }
  }

  const windowObj: Record<string, unknown> = {
    addEventListener(type: string, fn: (event: unknown) => void) {
      let set = windowListeners.get(type);
      if (!set) {
        set = new Set();
        windowListeners.set(type, set);
      }
      set.add(fn);
    },
    removeEventListener(type: string, fn: (event: unknown) => void) {
      windowListeners.get(type)?.delete(fn);
    },
    dispatchEvent(event: { type: string }) {
      for (const fn of [...(windowListeners.get(event.type) ?? [])]) fn(event);
      return true;
    },
    requestAnimationFrame: (cb: () => void) => setTimeout(cb, 0),
    cancelAnimationFrame: (id: ReturnType<typeof setTimeout>) => clearTimeout(id),
    location: { href: "app://renderer/index.html" },
    innerWidth: 1280,
    innerHeight: 800,
    localStorage: {
      getItem: (k: string) => localStorageMap.get(k) ?? null,
      setItem: (k: string, v: string) => { localStorageMap.set(k, String(v)); },
      removeItem: (k: string) => { localStorageMap.delete(k); },
    },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    fetch: async (_url: string, init: { body: string }) => {
      const req = JSON.parse(init.body) as { id: string; action: string; payload?: { method?: string; path?: string; bodyBase64?: string } };
      recordedActions.push(req.action);
      let result: unknown = {};
      if (req.action === "features.get") {
        result = { multiSession: false };
      } else if (req.action === "update.status") {
        result = opts.updateStatusProvider?.() ?? { state: "idle", currentVersion: "0.2.26", updateAvailable: false, canApply: false };
      } else if (req.action === "session.watch" || req.action === "session.unwatch") {
        result = { watching: req.action === "session.watch" };
      } else if (req.action === "core.fetch") {
        const reqPath = req.payload?.path ?? "";
        const reqMethod = (req.payload?.method ?? "GET").toUpperCase();
        let payload: unknown = {};
        if (reqPath.endsWith("/plugins")) {
          payload = { items: opts.pluginsProvider(), safeMode: Boolean(opts.safeModeProvider?.()) };
        } else if (reqPath.endsWith("/plugins/updates")) {
          payload = { items: opts.pluginUpdatesProvider?.() ?? {} };
        } else if (reqMethod === "POST" && /\/plugins\/([^/]+)\/update$/.test(reqPath)) {
          const idMatch = /\/plugins\/([^/]+)\/update$/.exec(reqPath);
          const pluginId = idMatch?.[1] ? decodeURIComponent(idMatch[1]) : "";
          const request = JSON.parse(Buffer.from(req.payload?.bodyBase64 ?? "", "base64").toString());
          await opts.onPluginUpdate?.(pluginId, request);
          payload = { ok: true, id: pluginId };
        } else {
          const idMatch = /\/plugins\/([^/]+)\/asset/.exec(reqPath);
          const pluginId = idMatch?.[1] ? decodeURIComponent(idMatch[1]) : "";
          const entry = opts.pluginsProvider().find(item => item.id === pluginId);
          payload = {
            source: `export const pluginId = "${pluginId}";`,
            version: entry?.version ?? "1.0.0",
            updatedAt: entry?.updatedAt ?? "2026-12-03T00:00:00Z",
            capabilities: entry?.capabilities ?? [],
          };
        }
        result = { status: 200, bodyBase64: Buffer.from(JSON.stringify(payload)).toString("base64") };
      }
      return { ok: true, status: 200, json: async () => ({ protocol: 1, id: req.id, result }) };
    },
  };

  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = windowObj;

  const install = new Function(
    "window", "document", "Element", "MutationObserver", "URL", "Blob", "CustomEvent", "getComputedStyle", "createProviderEnhance",
    `${rendererSource}\nreturn installNativeRenderer;`,
  )(
    windowObj,
    opts.dom.doc,
    FakeElement,
    FakeMutationObserver,
    fakeURL,
    FakeBlob,
    FakeCustomEvent,
    () => ({ getPropertyValue: () => "32px" }),
    () => ({
      install(installOpts?: Record<string, unknown>) {
        providerEnhanceLog.installCalls.push(installOpts);
        providerEnhanceLog.currentEnabled = installOpts?.enabled === true;
      },
      remove() {
        providerEnhanceLog.removeCount += 1;
        providerEnhanceLog.currentEnabled = false;
      },
      setEnabled(next: boolean) {
        providerEnhanceLog.setEnabledCalls.push(Boolean(next));
        providerEnhanceLog.currentEnabled = Boolean(next);
      },
      clearDecorations() {
        providerEnhanceLog.clearDecorationsCount += 1;
      },
      scan() {},
    }),
  ) as (options: Record<string, unknown>) => Promise<{ status: string }>;

  return {
    windowObj,
    recordedActions,
    mountedSurfaces,
    providerEnhanceLog,
    FakeCustomEvent,
    localStorageMap,
    emitEvent(stream: string, event: unknown) {
      for (const fn of [...(eventSubscribers.get(stream) ?? [])]) fn(event);
    },
    triggerMutation() {
      const record = { type: "childList", target: opts.dom.doc.body, addedNodes: [], removedNodes: [] };
      for (const observer of [...activeObservers]) {
        if (observer.active) observer.cb([record]);
      }
    },
    async install() {
      return install({
        endpoint: "http://bridge",
        bridgeKey: "bridge-key",
        surface: "host",
        coreURL: "http://127.0.0.1:1001",
        moduleSource,
        cssSource: "",
      });
    },
    async cleanup() {
      const ui = windowObj.__ekdNativeUI as { remove?: () => Promise<void> } | undefined;
      if (ui?.remove) await ui.remove();
      (globalThis as { window?: unknown }).window = prevWindow;
      delete (globalThis as Record<string, unknown>)[testKey];
      rmSync(tmpDir, { recursive: true, force: true });
    },
  };
}
