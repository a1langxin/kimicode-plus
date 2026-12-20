import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import ts from "typescript";
import {
  coreRevisionOf,
  createFallbackFaultBreaker,
  createPluginBrowserHost,
  parsePluginRevision,
  pluginRevisionOf,
} from "../src/host/plugin-host.js";
import {
  findProviderFormAnchorFallback,
  hasActiveProviderFormPlugin,
  resolveHostSettingsSlotTarget,
  SETTINGS_SLOT_SECTIONS,
  shouldWatchActiveSession,
  syncProviderEnhanceBridge,
} from "../src/host/slot-engine.js";
import { actionAllowed } from "../src/plugin-runtime/bridge.js";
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
} from "../src/plugin-runtime/contracts.js";
import { createPluginRuntime, ensureFloatingLayer } from "../src/plugin-runtime/runtime.js";
import type { PluginContext } from "../src/plugin-runtime/context.js";
import { FakeDocument, FakeElement } from "./helpers/fake-dom.js";

const RENDERER_PATH = "../internal/desktop/assets/renderer.js";
const PROVIDER_ENHANCE_PATH = "../internal/desktop/assets/provider_enhance.js";

test("built renderer.js satisfies the single-function expression contract with zero top-level ESM", () => {
  const rendererSource = readFileSync(RENDERER_PATH, "utf8");
  const providerSource = readFileSync(PROVIDER_ENHANCE_PATH, "utf8");
  const parsed = ts.createSourceFile(RENDERER_PATH, rendererSource, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);

  let foundInstaller = false;
  for (const stmt of parsed.statements) {
    assert.equal(ts.isImportDeclaration(stmt), false, `unexpected top-level import: ${stmt.getText(parsed)}`);
    assert.equal(ts.isExportDeclaration(stmt), false, `unexpected top-level export declaration: ${stmt.getText(parsed)}`);
    assert.equal(ts.isExportAssignment(stmt), false, `unexpected top-level export assignment: ${stmt.getText(parsed)}`);
    const modifiers = ts.canHaveModifiers(stmt) ? ts.getModifiers(stmt) : undefined;
    const hasExportModifier = Boolean(modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword));
    assert.equal(hasExportModifier, false, `unexpected export modifier on statement: ${stmt.getText(parsed).slice(0, 80)}`);
    if (ts.isFunctionDeclaration(stmt) && stmt.name?.text === "installNativeRenderer") {
      const hasAsync = Boolean(modifiers?.some(m => m.kind === ts.SyntaxKind.AsyncKeyword));
      assert.equal(hasAsync, true, "installNativeRenderer must be declared async");
      foundInstaller = true;
    }
  }
  assert.equal(foundInstaller, true, "renderer.js must declare top-level async function installNativeRenderer");

  // Match internal/desktop/host_ui.go wrapping: provider_enhance.js + renderer.js inside one function(options).
  const directFactory = new Function(
    "options",
    `${providerSource}\n${rendererSource}\nreturn installNativeRenderer;`,
  );
  assert.equal(typeof directFactory({}), "function");

  const wrappedExpression = new Function(
    `return (function(options) {\n${providerSource}\n${rendererSource}\nreturn installNativeRenderer(options);\n});`,
  )();
  assert.equal(typeof wrappedExpression, "function");

  // Preserve the four global hooks and same-scope createProviderEnhance integration.
  for (const hook of [
    "window.__ekdNativeUI",
    "window.__ekdPluginBrowserNavigated",
    "window.__ekdPlugins",
    "__ekdNativeInstall",
    "createProviderEnhance(",
  ]) {
    assert.ok(rendererSource.includes(hook), `renderer.js must preserve ${hook}`);
  }
});

test("slot-engine and contracts resolve cache settings slot and provider-form anchors cleanly", () => {
  assert.equal(SETTINGS_SLOT_SECTIONS.has("cache"), true);

  const doc = new FakeDocument();
  const fallback = doc.createElement("div");
  fallback.setAttribute("data-ekd-settings-slot-fallback", "1");
  doc.body.append(fallback);

  const fallbackTarget = resolveSettingsSlotTarget(doc as unknown as Document, "cache", fallback as unknown as Element);
  assert.equal(fallbackTarget, null, "cache has a dedicated tab and no fallback probe");

  const cacheSection = doc.createElement("section");
  cacheSection.setAttribute("data-ekd-section", "cache");
  doc.body.append(cacheSection);

  const directTarget = resolveSettingsSlotTarget(doc as unknown as Document, "cache", fallback as unknown as Element);
  assert.equal(directTarget?.container, cacheSection as unknown as Element);
  assert.equal(directTarget?.fallback, false);

  const hostTarget = resolveHostSettingsSlotTarget(
    { contracts: null, settingsHost: null, settingsActiveTab: "cache", settingsBody: null },
    { resolveSettingsSlotTarget },
    "cache",
    null,
    doc as unknown as Document,
  );
  assert.equal(hostTarget?.container, cacheSection as unknown as Element);
  assert.equal(hostTarget?.fallback, false);

  // Provider form anchor resolution: ignores hidden .pf inside .ap, prefers visible edit .pf, falls back to visible .ap.
  const formDoc = new FakeDocument();
  const ap = formDoc.createElement("div");
  ap.className = "ap";
  const hiddenPf = formDoc.createElement("div");
  hiddenPf.className = "pf";
  hiddenPf.setAttribute("style", "display: none;");
  ap.append(hiddenPf);
  formDoc.body.append(ap);

  assert.equal(findProviderFormAnchor(formDoc as unknown as Document), ap as unknown as Element);
  assert.equal(findProviderFormAnchorFallback(formDoc as unknown as Document), ap as unknown as Element);

  const editPf = formDoc.createElement("div");
  editPf.className = "pf";
  const pmt = formDoc.createElement("div");
  pmt.className = "pmt";
  editPf.append(pmt);
  formDoc.body.append(editPf);

  assert.equal(findProviderFormAnchor(formDoc as unknown as Document), editPf as unknown as Element);
  assert.equal(findProviderFormAnchorFallback(formDoc as unknown as Document), editPf as unknown as Element);
});

test("plugin-host fault breaker, revision parsing, and browser host navigation listeners", () => {
  const breaker = createFallbackFaultBreaker();
  const passive = Object.assign(new Error("disabled"), { code: "PLUGIN_DISABLED" });
  assert.equal(breaker.record("p.demo", passive).ignored, true);
  assert.equal(breaker.record("p.demo", new Error("boom-1")).tripped, false);
  assert.equal(breaker.record("p.demo", new Error("boom-2")).tripped, false);
  assert.equal(breaker.record("p.demo", new Error("boom-3")).tripped, false);
  assert.equal(breaker.record("p.demo", new Error("boom-4")).tripped, false);
  const fifth = breaker.record("p.demo", new Error("boom-5"));
  assert.equal(fifth.tripped, true);
  assert.equal(fifth.count, 5);
  breaker.reset("p.demo");
  assert.equal(breaker.record("p.demo", new Error("boom-after-reset")).count, 1);

  const rev = pluginRevisionOf({ version: "1.2.3", updatedAt: "2026-12-03T00:00:00Z", capabilities: ["ui:provider-form", "models:write"] });
  assert.deepEqual(parsePluginRevision(rev), {
    version: "1.2.3",
    updatedAt: "2026-12-03T00:00:00Z",
    capabilities: "ui:provider-form,models:write",
  });
  assert.equal(coreRevisionOf({ revision: 7, version: "1.2.3" }), 7);
  assert.equal(coreRevisionOf({ version: "1.2.3", updatedAt: "t1", capabilities: [] }), "1.2.3|t1|");

  const navMap = new Map<string, Set<(url: string) => void>>();
  const host = createPluginBrowserHost({ request: async () => ({}) }, () => "tok", navMap);
  const seen: string[] = [];
  const unsub = host.onNavigate!("p.demo", "v1", url => seen.push(url));
  for (const listener of navMap.get("p.demo:v1") ?? []) listener("https://example.com");
  assert.deepEqual(seen, ["https://example.com"]);
  unsub();
  assert.equal(navMap.has("p.demo:v1"), false);
});

test("Stage 3A plugin-runtime action capabilities, provider-form/cache slots, and event scopes match Go capability.go", async () => {
  const stage3AActions: Array<[string, string]> = [
    ["agents.pool.get", "config:read"],
    ["agents.pool.set", "config:agent:write"],
    ["agents.rules.get", "config:read"],
    ["agents.rules.set", "config:agent:write"],
    ["accounts.saveCurrent", "accounts:manage"],
    ["accounts.beginAdd", "accounts:manage"],
    ["accounts.completeAdd", "accounts:manage"],
    ["accounts.rename", "accounts:manage"],
    ["accounts.delete", "accounts:manage"],
    ["automation.get", "metrics:read"],
    ["automation.set", "automation:manage"],
    ["keepalive.session.get", "metrics:read"],
    ["keepalive.session.set", "automation:manage"],
    ["providers.modelSuggestion", "models:read"],
    ["providers.updateModel", "models:write"],
    ["providers.updateModels", "models:write"],
  ];

  for (const [action, requiredCap] of stage3AActions) {
    assert.equal(actionAllowed(action, [requiredCap]), true, `${action} must be allowed with ${requiredCap}`);
    assert.equal(actionAllowed(action, []), false, `${action} must be denied without ${requiredCap}`);
    const wrongCap = requiredCap === "metrics:read" ? "automation:manage" : "metrics:read";
    assert.equal(actionAllowed(action, [wrongCap]), false, `${action} must be denied with ${wrongCap}`);
  }

  // Verify ui:provider-form slot mounting, cache settings-slot section, and keepalive/automation event scopes.
  const doc = new FakeDocument();
  const pf = doc.createElement("div");
  pf.className = "pf";
  const pmt = doc.createElement("div");
  pmt.className = "pmt";
  pf.append(pmt);
  doc.body.append(pf);

  const cacheHost = doc.createElement("div");
  doc.body.append(cacheHost);

  const mountedSections: string[] = [];
  const runtime = createPluginRuntime({
    slots: {},
    document: doc as unknown as Document,
    request: async () => ({ value: {} }),
    settingsSlotHost: {
      mount(_pluginId, section, render) {
        mountedSections.push(section);
        const slotEl = doc.createElement("div");
        cacheHost.append(slotEl);
        const cleanup = render(slotEl as unknown as HTMLElement);
        return {
          fallback: false,
          dispose() {
            if (typeof cleanup === "function") cleanup();
            slotEl.remove();
          },
        };
      },
    },
  });

  let capturedCtx: PluginContext | null = null;
  await runtime.activate(
    {
      activate(ctx) {
        capturedCtx = ctx;
      },
    },
    {
      id: "test.stage3a",
      version: "1.0.0",
      apiVersion: 2,
      granted: ["ui:provider-form", "ui:settings-slot", "automation:manage"],
      token: "tok-stage3a",
    },
  );
  assert.ok(capturedCtx);
  const ctx = capturedCtx as PluginContext;

  const badge = doc.createElement("div");
  badge.className = "provider-form-widget";
  const pfDisp = ctx.ui.mount("provider-form", container => {
    container.append(badge as unknown as Node);
    return () => { badge.remove(); };
  });
  assert.equal(badge.parentElement?.parentElement, pf);
  pfDisp.dispose();
  assert.equal(badge.parentElement, null);

  const cachePanel = doc.createElement("div");
  const cacheDisp = ctx.ui.mountSettingsSlot?.("cache", container => {
    container.append(cachePanel as unknown as Node);
    return () => { cachePanel.remove(); };
  });
  assert.ok(cacheDisp);
  assert.deepEqual(mountedSections, ["cache"]);
  cacheDisp.dispose();

  // `keepalive` event scope is granted by `automation:manage`, whereas `automation` requires `metrics:read`.
  const keepaliveSub = ctx.events.on("keepalive", () => {});
  keepaliveSub.dispose();
  assert.throws(
    () => ctx.events.on("automation", () => {}),
    (err: unknown) => (err as { code?: string })?.code === "PLUGIN_CAPABILITY_DENIED",
  );

  // Without ui:provider-form, mounting provider-form must fail closed.
  let unprivilegedCtx: PluginContext | null = null;
  await runtime.activate(
    {
      activate(c) {
        unprivilegedCtx = c;
      },
    },
    {
      id: "test.unpriv",
      version: "1.0.0",
      apiVersion: 2,
      granted: ["metrics:read"],
      token: "tok-unpriv",
    },
  );
  assert.throws(
    () => (unprivilegedCtx as unknown as PluginContext).ui.mount("provider-form", () => {}),
    (err: unknown) => (err as { code?: string })?.code === "PLUGIN_CAPABILITY_DENIED",
  );
  assert.throws(
    () => (unprivilegedCtx as unknown as PluginContext).events.on("keepalive", () => {}),
    (err: unknown) => (err as { code?: string })?.code === "PLUGIN_CAPABILITY_DENIED",
  );
  const autoSub = (unprivilegedCtx as unknown as PluginContext).events.on("automation", () => {});
  autoSub.dispose();

  runtime.dispose();
});

import { buildOfficialHostDOM, installRendererInHarness } from "./helpers/renderer-harness.js";

test("zero-plugin state leaves official settings, composer toolbar and account menu clean with zero background polling", async () => {
  const dom = buildOfficialHostDOM();
  const harness = installRendererInHarness({
    dom,
    pluginsProvider: () => [],
  });

  try {
    const installed = await harness.install();
    assert.equal(installed.status, "installed");
    const pluginsBridge = harness.windowObj.__ekdPlugins as { sync(): Promise<void> };
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 40));

    // Official account panel stays untouched.
    assert.equal(dom.panels.account!.querySelectorAll("[data-ekd-official-section]").length, 0);
    assert.equal(dom.panels.account!.children.length, 0);

    // Switch to official agent panel and trigger ensure via focus/visibility.
    dom.selectOfficialTab("agent");
    const ui = harness.windowObj.__ekdNativeUI as { openSettings(tab?: string): Promise<void> };
    await ui.openSettings("agent");
    await new Promise(resolve => setTimeout(resolve, 70));
    assert.equal(dom.panels.agent!.querySelectorAll("[data-ekd-official-section]").length, 0);
    assert.equal(dom.panels.agent!.children.length, 2, "only official Agent 默认值 and 子智能体 sections remain");

    // No built-in cache tab is injected when no cache settings-slot plugin is enabled.
    assert.equal(dom.settingsTabList.querySelector('[data-ekd-settings-tab="cache"]'), null);
    assert.ok(dom.settingsTabList.querySelector('[data-ekd-settings-tab="kimicode-plus"]'), "core KimiCode+ tab stays available");

    // Composer toolbar, user menu, and session info sidebar stay completely clean.
    assert.equal(dom.composerToolbar.children.length, 0);
    assert.equal(dom.userMenu.querySelectorAll("[data-ekd-account-menu]").length, 0);
    assert.equal(dom.sessionInfoAside.querySelectorAll("[data-ekd-keepalive-row], [data-ekd-keepalive-wrap]").length, 0);

    // Switching sessions does not trigger keepalive or automation polling.
    dom.switchActiveSession("sess-2");
    await new Promise(resolve => setTimeout(resolve, 40));

    // Retired built-in surfaces are never mounted.
    for (const retired of [
      "settings-account",
      "settings-agent-permissions",
      "settings-agent-subagent",
      "settings-cache",
      "account-switch-modal",
      "session-keepalive-menu",
    ]) {
      assert.equal(harness.mountedSurfaces.includes(retired), false, `must not mount retired surface ${retired}`);
    }

    // Zero forbidden background requests in zero-plugin state (including proactive session.watch).
    for (const forbidden of ["accounts.list", "keepalive.session.get", "automation.get", "session.watch"]) {
      assert.equal(harness.recordedActions.includes(forbidden), false, `must not request ${forbidden} with 0 plugins`);
    }

    // Provider form save bridge remains strictly disabled in zero-plugin state.
    assert.equal(harness.providerEnhanceLog.installCalls.length, 1);
    assert.equal(harness.providerEnhanceLog.installCalls[0]?.enabled, false);
    assert.equal(harness.providerEnhanceLog.setEnabledCalls.includes(true), false, "zero-plugin state must never call providerEnhance.setEnabled(true)");
    assert.equal(harness.providerEnhanceLog.currentEnabled, false);

    // Global ekd:account-switched event bus still refreshes official auth without calling accounts.list.
    (harness.windowObj.dispatchEvent as (e: unknown) => void)(new harness.FakeCustomEvent("ekd:account-switched", { detail: { refreshAuth: true } }));
    await new Promise(resolve => setTimeout(resolve, 80));
    assert.equal(dom.authRefreshCounts.resetAuth, 1);
    assert.equal(dom.authRefreshCounts.checkAuth, 1);
    assert.equal(dom.authRefreshCounts.probeMembership, 1);
    assert.equal(dom.authRefreshCounts.loadConfig, 1);
    assert.equal(harness.recordedActions.includes("accounts.list"), false);
  } finally {
    await harness.cleanup();
  }
});

test("plugins mount seamlessly into official slots and leave zero DOM residue after disable/uninstall", async () => {
  const dom = buildOfficialHostDOM();
  let pluginsEnabled = true;
  const cleanups: string[] = [];

  const pluginModules: Record<string, { activate(ctx: PluginContext): unknown }> = {
    "kimicode-plus.accounts": {
      activate(ctx) {
        const slot = ctx.ui.mountSettingsSlot?.("account", el => {
          const node = dom.doc.createElement("div");
          node.className = "test-accounts-widget";
          el.append(node as unknown as Node);
          return () => {
            cleanups.push("accounts:slot");
            node.remove();
          };
        });
        const flt = ctx.ui.mount("floating", el => {
          const modal = dom.doc.createElement("div");
          modal.className = "test-accounts-floating";
          el.append(modal as unknown as Node);
          return () => {
            cleanups.push("accounts:floating");
            modal.remove();
          };
        });
        return () => {
          slot?.dispose();
          flt.dispose();
        };
      },
    },
    "kimicode-plus.agent-config": {
      activate(ctx) {
        const perm = ctx.ui.mountSettingsSlot?.("agent-permissions", el => {
          const node = dom.doc.createElement("div");
          node.className = "test-agent-perm-widget";
          el.append(node as unknown as Node);
          return () => {
            cleanups.push("agent-config:perm");
            node.remove();
          };
        });
        const sub = ctx.ui.mountSettingsSlot?.("agent-subagent", el => {
          const node = dom.doc.createElement("div");
          node.className = "test-agent-sub-widget";
          el.append(node as unknown as Node);
          return () => {
            cleanups.push("agent-config:sub");
            node.remove();
          };
        });
        return () => {
          perm?.dispose();
          sub?.dispose();
        };
      },
    },
    "kimicode-plus.cache-guard": {
      activate(ctx) {
        const cacheSlot = ctx.ui.mountSettingsSlot?.("cache", el => {
          const node = dom.doc.createElement("div");
          node.className = "test-cache-dashboard";
          el.append(node as unknown as Node);
          return () => {
            cleanups.push("cache-guard:slot");
            node.remove();
          };
        });
        const toolbar = ctx.ui.mount("composer-toolbar", el => {
          const pill = dom.doc.createElement("button");
          pill.className = "test-cache-pill";
          el.append(pill as unknown as Node);
          return () => {
            cleanups.push("cache-guard:toolbar");
            pill.remove();
          };
        });
        return () => {
          cacheSlot?.dispose();
          toolbar.dispose();
        };
      },
    },
    "kimicode-plus.model-config": {
      activate(ctx) {
        const pf = ctx.ui.mount("provider-form", el => {
          const card = dom.doc.createElement("div");
          card.className = "test-model-config-card";
          el.append(card as unknown as Node);
          return () => {
            cleanups.push("model-config:provider-form");
            card.remove();
          };
        });
        return () => {
          pf.dispose();
        };
      },
    },
  };

  const harness = installRendererInHarness({
    dom,
    pluginsProvider: () =>
      pluginsEnabled
        ? [
            {
              id: "kimicode-plus.accounts",
              version: "1.0.0",
              updatedAt: "2026-12-03T00:00:00Z",
              enabled: true,
              apiVersion: 2,
              capabilities: ["ui:settings-slot", "ui:floating"],
              token: "tok-accounts",
              entry: { renderer: "renderer.js" },
            },
            {
              id: "kimicode-plus.agent-config",
              version: "1.0.0",
              updatedAt: "2026-12-03T00:00:00Z",
              enabled: true,
              apiVersion: 2,
              capabilities: ["ui:settings-slot"],
              token: "tok-agent",
              entry: { renderer: "renderer.js" },
            },
            {
              id: "kimicode-plus.cache-guard",
              version: "1.0.0",
              updatedAt: "2026-12-03T00:00:00Z",
              enabled: true,
              apiVersion: 2,
              capabilities: ["ui:settings-slot", "ui:composer-toolbar"],
              token: "tok-cache",
              entry: { renderer: "renderer.js" },
            },
            {
              id: "kimicode-plus.model-config",
              version: "1.0.0",
              updatedAt: "2026-12-03T00:00:00Z",
              enabled: true,
              apiVersion: 2,
              capabilities: ["ui:provider-form"],
              token: "tok-model",
              entry: { renderer: "renderer.js" },
            },
          ]
        : [],
    pluginModules,
  });

  try {
    await harness.install();
    const pluginsBridge = harness.windowObj.__ekdPlugins as { sync(): Promise<void> };
    const ui = harness.windowObj.__ekdNativeUI as { openSettings(tab?: string): Promise<void> };
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 60));

    // 1. accounts mounted in official account panel + floating layer; cache-guard mounted in composer-toolbar + dynamic cache tab.
    assert.ok(dom.panels.account!.querySelector(".test-accounts-widget"), "accounts plugin must mount in official account tab");
    assert.ok(dom.doc.querySelector(".test-accounts-floating"), "accounts floating overlay must mount");
    assert.ok(dom.composerToolbar.querySelector(".test-cache-pill"), "cache-guard pill must mount in composer toolbar");
    assert.ok(dom.settingsTabList.querySelector('[data-ekd-settings-tab="cache"]'), "cache tab must appear dynamically when cache-guard is enabled");

    // 2. Opening cache tab mounts cache-guard dashboard into light-DOM target without legacy settings-cache React surface.
    await ui.openSettings("cache");
    await new Promise(resolve => setTimeout(resolve, 60));
    assert.ok(dom.settingsBody.querySelector('[data-ekd-settings-slot-target="cache"] .test-cache-dashboard'), "cache-guard dashboard must mount in cache tab");
    assert.equal(harness.mountedSurfaces.includes("settings-cache"), false, "must not mount retired settings-cache React surface");

    // 3. Switching to agent tab mounts both agent-config slots cleanly after their official anchors.
    dom.selectOfficialTab("agent");
    await ui.openSettings("agent");
    await new Promise(resolve => setTimeout(resolve, 70));
    assert.ok(dom.panels.agent!.querySelector(".test-agent-perm-widget"), "agent-permissions slot must mount in official agent tab");
    assert.ok(dom.panels.agent!.querySelector(".test-agent-sub-widget"), "agent-subagent slot must mount in official agent tab");
    assert.equal(dom.agentDefaultsSec.nextElementSibling?.getAttribute("data-ekdp-settings-slot"), "agent-permissions");
    assert.equal(dom.subagentSec.nextElementSibling?.getAttribute("data-ekdp-settings-slot"), "agent-subagent");

    // 4. Switching to providers tab mounts model-config into provider-form.
    dom.selectOfficialTab("providers");
    await ui.openSettings("providers");
    await new Promise(resolve => setTimeout(resolve, 70));
    assert.ok(dom.providerForm.querySelector(".test-model-config-card"), "model-config must mount in provider-form");

    // 5. Re-open cache tab before disabling all plugins to prove active cache tab also tears down cleanly.
    await ui.openSettings("cache");
    await new Promise(resolve => setTimeout(resolve, 50));
    assert.ok(dom.settingsBody.querySelector(".test-cache-dashboard"));

    // Disable/uninstall all plugins and reconcile.
    pluginsEnabled = false;
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 70));

    // All plugin slot DOM, dynamic cache tab, and containment must be completely gone.
    assert.equal(dom.doc.querySelectorAll("[data-ekdp-plugin]").length, 0, "zero plugin DOM wrappers may remain after uninstall");
    assert.equal(dom.doc.querySelectorAll(".ekdp-slot").length, 0, "zero slot wrappers may remain after uninstall");
    assert.equal(dom.panels.account!.querySelector(".test-accounts-widget"), null);
    assert.equal(dom.panels.agent!.querySelector(".test-agent-perm-widget"), null);
    assert.equal(dom.panels.agent!.querySelector(".test-agent-sub-widget"), null);
    assert.equal(dom.composerToolbar.children.length, 0);
    assert.equal(dom.providerForm.querySelector(".test-model-config-card"), null);
    assert.equal(dom.doc.querySelector(".test-accounts-floating"), null);
    assert.equal(dom.settingsTabList.querySelector('[data-ekd-settings-tab="cache"]'), null, "dynamic cache tab must vanish after cache-guard uninstall");
    assert.equal(dom.settingsBody.querySelector(".ekd-settings-mount"), null, "active cache settings mount must vanish after uninstall");
    assert.equal(dom.settingsBody.hasAttribute("data-ekd-containment"), false, "settings containment must release cleanly");
    assert.ok(cleanups.includes("cache-guard:slot"));
    assert.ok(cleanups.includes("cache-guard:toolbar"));
    assert.ok(cleanups.includes("model-config:provider-form"));
    assert.ok(cleanups.includes("accounts:floating"));
  } finally {
    await harness.cleanup();
  }
});

test("providerEnhance bridge stays disabled in zero-plugin/safeMode states and tracks ui:provider-form plugin lifecycle", async () => {
  const dom = buildOfficialHostDOM();
  let safeMode = false;
  let activePlugins: Array<{
    id: string;
    version: string;
    updatedAt: string;
    enabled: boolean;
    state?: string;
    apiVersion: number;
    capabilities: string[];
    token: string;
    entry: { renderer: string };
  }> = [];

  const harness = installRendererInHarness({
    dom,
    pluginsProvider: () => activePlugins,
    safeModeProvider: () => safeMode,
    pluginModules: {
      "kimicode-plus.accounts": {
        activate() { return () => {}; },
      },
      "kimicode-plus.model-config": {
        activate(ctx) {
          const h = ctx.ui.mount("provider-form", el => {
            const node = dom.doc.createElement("div");
            node.className = "test-mc-bridge-card";
            el.append(node as unknown as Node);
            return () => node.remove();
          });
          return () => h.dispose();
        },
      },
    },
  });

  try {
    await harness.install();
    const pluginsBridge = harness.windowObj.__ekdPlugins as { sync(): Promise<void> };
    const ui = harness.windowObj.__ekdNativeUI as { openSettings(tab?: string): Promise<void> };
    await pluginsBridge.sync();
    dom.selectOfficialTab("providers");
    await ui.openSettings("providers");
    await new Promise(resolve => setTimeout(resolve, 50));

    // 1. Zero plugins: never enabled even after opening providers settings tab.
    assert.equal(harness.providerEnhanceLog.installCalls[0]?.enabled, false);
    assert.equal(harness.providerEnhanceLog.setEnabledCalls.includes(true), false);
    assert.equal(harness.providerEnhanceLog.currentEnabled, false);

    // 2. Enter safeMode and exit safeMode with zero plugins: still never enabled.
    safeMode = true;
    await pluginsBridge.sync();
    assert.equal(harness.providerEnhanceLog.currentEnabled, false);
    safeMode = false;
    await pluginsBridge.sync();
    await ui.openSettings("providers");
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.equal(harness.providerEnhanceLog.setEnabledCalls.includes(true), false, "exiting safeMode with 0 plugins must not enable providerEnhance");
    assert.equal(harness.providerEnhanceLog.currentEnabled, false);

    // 3. Enabling a plugin WITHOUT ui:provider-form keeps providerEnhance disabled.
    activePlugins = [
      {
        id: "kimicode-plus.accounts",
        version: "1.0.0",
        updatedAt: "2026-12-03T00:00:00Z",
        enabled: true,
        state: "ENABLED",
        apiVersion: 2,
        capabilities: ["ui:settings-slot", "ui:floating"],
        token: "tok-acc",
        entry: { renderer: "renderer.js" },
      },
    ];
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.equal(harness.providerEnhanceLog.setEnabledCalls.includes(true), false);
    assert.equal(harness.providerEnhanceLog.currentEnabled, false);

    // 4. Enabling kimicode-plus.model-config (ui:provider-form) automatically activates providerEnhance.
    activePlugins = [
      ...activePlugins,
      {
        id: "kimicode-plus.model-config",
        version: "1.0.0",
        updatedAt: "2026-12-03T00:00:00Z",
        enabled: true,
        state: "ENABLED",
        apiVersion: 2,
        capabilities: ["ui:provider-form", "ui:settings-slot", "models:read", "models:write"],
        token: "tok-mc",
        entry: { renderer: "renderer.js" },
      },
    ];
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 50));
    assert.equal(harness.providerEnhanceLog.currentEnabled, true, "enabling ui:provider-form plugin must activate providerEnhance");
    assert.ok(dom.providerForm.querySelector(".test-mc-bridge-card"));

    // 5. Entering safeMode immediately disables providerEnhance and clears decorations.
    const clearsBeforeSafe = harness.providerEnhanceLog.clearDecorationsCount;
    safeMode = true;
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.equal(harness.providerEnhanceLog.currentEnabled, false, "safeMode must disable providerEnhance");
    assert.ok(harness.providerEnhanceLog.clearDecorationsCount > clearsBeforeSafe);
    assert.equal(dom.providerForm.querySelector(".test-mc-bridge-card"), null);

    // 6. Exiting safeMode while model-config remains enabled re-enables providerEnhance.
    safeMode = false;
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 50));
    assert.equal(harness.providerEnhanceLog.currentEnabled, true);

    // 7. Disabling model-config (leaving only accounts) disables providerEnhance and releases decorations.
    const clearsBeforeDisable = harness.providerEnhanceLog.clearDecorationsCount;
    activePlugins = activePlugins.filter(item => item.id !== "kimicode-plus.model-config");
    await pluginsBridge.sync();
    await ui.openSettings("providers");
    await new Promise(resolve => setTimeout(resolve, 50));
    assert.equal(harness.providerEnhanceLog.currentEnabled, false, "disabling ui:provider-form plugin must disable providerEnhance");
    assert.ok(harness.providerEnhanceLog.clearDecorationsCount > clearsBeforeDisable);

    // 8. Pure helper checks: faulted/tripped/disabled contract/non-host surface stay disabled.
    const modelPlugin = {
      id: "kimicode-plus.model-config",
      version: "1.0.0",
      enabled: true,
      state: "ENABLED",
      capabilities: ["ui:provider-form"],
    };
    const trippedBreaker = createFallbackFaultBreaker();
    trippedBreaker.recordActivationFailure("kimicode-plus.model-config", new Error("boom"));
    assert.equal(hasActiveProviderFormPlugin({ safeMode: true, pluginList: [modelPlugin], faultBreaker: null }), false);
    assert.equal(hasActiveProviderFormPlugin({ safeMode: false, pluginList: [{ ...modelPlugin, state: "FAULTED" }], faultBreaker: null }), false);
    assert.equal(hasActiveProviderFormPlugin({ safeMode: false, pluginList: [modelPlugin], faultBreaker: trippedBreaker }), false);
    assert.equal(hasActiveProviderFormPlugin({ safeMode: false, pluginList: [modelPlugin], faultBreaker: null }), true);

    const calls: string[] = [];
    const stubHandle = {
      install() {},
      remove() {},
      setEnabled(v: boolean) { calls.push(`set:${v}`); },
      clearDecorations() { calls.push("clear"); },
    };
    assert.equal(
      syncProviderEnhanceBridge(
        {
          removed: false,
          safeMode: false,
          pluginList: [modelPlugin],
          faultBreaker: null,
          contracts: { byId: { "dom.settings_providers": { id: "dom.settings_providers", group: "dom", label: "p", status: "disabled" } }, probes: [], state: createDOMContractState(), sidebarMode: "standard" },
          providerEnhance: stubHandle,
        },
        "host",
      ),
      false,
    );
    assert.deepEqual(calls, ["set:false", "clear"]);
    assert.equal(
      syncProviderEnhanceBridge(
        {
          removed: false,
          safeMode: false,
          pluginList: [modelPlugin],
          faultBreaker: null,
          contracts: { byId: { "dom.settings_providers": { id: "dom.settings_providers", group: "dom", label: "p", status: "available" } }, probes: [], state: createDOMContractState(), sidebarMode: "standard" },
          providerEnhance: stubHandle,
        },
        "settings",
      ),
      false,
    );
  } finally {
    await harness.cleanup();
  }
});

test("Stage 3 Low #2: zero-plugin clean state skips proactive session.watch and establishes/releases watch with plugin lifecycle", async () => {
  // 1) Pure helper checks.
  assert.equal(
    shouldWatchActiveSession({
      removed: false,
      safeMode: false,
      features: { multiSession: false },
      plugins: null,
      pluginReleases: new Map(),
      pluginActivating: new Map(),
      sessionHandle: null,
    }),
    false,
  );
  assert.equal(
    shouldWatchActiveSession({
      removed: false,
      safeMode: false,
      features: { multiSession: true },
      plugins: null,
      pluginReleases: new Map(),
      pluginActivating: new Map(),
      sessionHandle: null,
    }),
    true,
  );
  assert.equal(
    shouldWatchActiveSession({
      removed: false,
      safeMode: true,
      features: { multiSession: false },
      plugins: {} as never,
      pluginReleases: new Map([["p1", () => {}]]),
      pluginActivating: new Map(),
      sessionHandle: null,
    }),
    false,
  );
  assert.equal(
    shouldWatchActiveSession({
      removed: true,
      safeMode: false,
      features: { multiSession: true },
      plugins: {} as never,
      pluginReleases: new Map([["p1", () => {}]]),
      pluginActivating: new Map(),
      sessionHandle: null,
    }),
    false,
  );

  // 2) Full renderer.js lifecycle: 0 plugins -> enable plugin -> switch session -> disable all plugins.
  const dom = buildOfficialHostDOM();
  let pluginsEnabled = false;
  const harness = installRendererInHarness({
    dom,
    pluginsProvider: () =>
      pluginsEnabled
        ? [
            {
              id: "kimicode-plus.watcher",
              version: "1.0.0",
              revision: 1,
              updatedAt: "2026-12-03T07:00:00Z",
              enabled: true,
              state: "ENABLED",
              apiVersion: 2,
              capabilities: [],
              token: "tok-watcher",
              entry: { renderer: "renderer.js" },
            },
          ]
        : [],
    pluginModules: {
      "kimicode-plus.watcher": {
        activate() {},
      },
    },
  });

  try {
    const installed = await harness.install();
    assert.equal(installed.status, "installed");
    const pluginsBridge = harness.windowObj.__ekdPlugins as { sync(): Promise<void> };
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 35));

    // Zero plugins on startup and session switch -> zero session.watch calls.
    dom.switchActiveSession("sess-2");
    await new Promise(resolve => setTimeout(resolve, 35));
    assert.equal(harness.recordedActions.includes("session.watch"), false, "zero-plugin startup & session switch must not call session.watch");

    // Enabling a plugin triggers reconcilePlugins and subscribes to current active session (sess-2).
    pluginsEnabled = true;
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 40));
    const watchCountAfterEnable = harness.recordedActions.filter(a => a === "session.watch").length;
    assert.equal(watchCountAfterEnable, 1, "enabling a plugin must establish session.watch for active session");

    // Switching sessions while plugin is enabled updates subscription.
    dom.switchActiveSession("sess-3");
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.equal(harness.recordedActions.filter(a => a === "session.unwatch").length, 1);
    assert.equal(harness.recordedActions.filter(a => a === "session.watch").length, 2);

    // Disabling all plugins releases the watched session and stops future session.watch calls.
    pluginsEnabled = false;
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.equal(harness.recordedActions.filter(a => a === "session.unwatch").length, 2, "disabling all plugins must unwatch active session");

    dom.switchActiveSession("sess-4");
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.equal(harness.recordedActions.filter(a => a === "session.watch").length, 2, "switching sessions after disabling all plugins must not call session.watch");
  } finally {
    await harness.cleanup();
  }
});

test("Stage 3 re-review Medium #5 e2e: renderer.js wires account-menu dynamic slot cleanly across zero-plugin, open/close, contract-disable, and plugin-disable", async () => {
  const dom = buildOfficialHostDOM();
  // Start with .user-menu closed to verify dynamic mounting when opened later.
  dom.userMenu.remove();

  let accountsEnabled = false;
  let menuMounts = 0;
  let menuCleanups = 0;
  const harness = installRendererInHarness({
    dom,
    pluginsProvider: () =>
      accountsEnabled
        ? [
            {
              id: "kimicode-plus.accounts",
              version: "1.0.0",
              revision: 1,
              updatedAt: "2026-12-03T08:00:00Z",
              enabled: true,
              state: "ENABLED",
              apiVersion: 2,
              capabilities: ["ui:settings", "ui:settings-slot", "ui:floating", "accounts:read", "accounts:manage", "commands"],
              token: "tok-acc-e2e",
              entry: { renderer: "renderer.js" },
            },
          ]
        : [],
    pluginModules: {
      "kimicode-plus.accounts": {
        activate(ctx) {
          ctx.ui.mount("account-menu", el => {
            menuMounts += 1;
            const group = el.ownerDocument.createElement("div");
            group.dataset.ekdpAccountMenu = "true";
            group.textContent = "切换账号";
            el.append(group);
            return () => {
              menuCleanups += 1;
              group.remove();
            };
          });
        },
      },
    },
  });

  try {
    const installed = await harness.install();
    assert.equal(installed.status, "installed");
    const pluginsBridge = harness.windowObj.__ekdPlugins as { sync(): Promise<void> };
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 35));

    // 1) Zero plugins installed: opening .user-menu injects nothing.
    dom.doc.body.append(dom.userMenu);
    harness.triggerMutation();
    await new Promise(resolve => setTimeout(resolve, 35));
    assert.equal(dom.userMenu.querySelectorAll(".ekdp-slot-account-menu").length, 0);
    assert.equal(dom.userMenu.querySelectorAll("[data-ekdp-account-menu]").length, 0);

    // 2) Close .user-menu, enable accounts plugin, then open .user-menu -> mounts dynamically.
    dom.userMenu.remove();
    harness.triggerMutation();
    accountsEnabled = true;
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 35));
    assert.equal(menuMounts, 0, "must not mount account-menu while .user-menu is closed");

    dom.doc.body.append(dom.userMenu);
    harness.triggerMutation();
    await new Promise(resolve => setTimeout(resolve, 35));
    assert.equal(menuMounts, 1, "opening .user-menu must trigger account-menu mount");
    assert.equal(dom.userMenu.querySelectorAll(".ekdp-slot-account-menu [data-ekdp-account-menu]").length, 1);

    // 3) Closing .user-menu unmounts and runs cleanup.
    dom.userMenu.remove();
    harness.triggerMutation();
    await new Promise(resolve => setTimeout(resolve, 35));
    assert.equal(menuCleanups, 1);
    assert.equal(dom.userMenu.querySelectorAll(".ekdp-slot-account-menu").length, 0);

    // 4) Re-open .user-menu then disable plugin -> zero residue.
    dom.doc.body.append(dom.userMenu);
    harness.triggerMutation();
    await new Promise(resolve => setTimeout(resolve, 35));
    assert.equal(menuMounts, 2);
    assert.equal(dom.userMenu.querySelectorAll(".ekdp-slot-account-menu").length, 1);

    accountsEnabled = false;
    await pluginsBridge.sync();
    await new Promise(resolve => setTimeout(resolve, 35));
    assert.equal(menuCleanups, 2);
    assert.equal(dom.userMenu.querySelectorAll(".ekdp-slot-account-menu").length, 0);
    assert.equal(dom.userMenu.querySelectorAll("[data-ekdp-account-menu]").length, 0);
  } finally {
    await harness.cleanup();
  }
});

test("topbar update pill keeps installed plugin updates, dismiss-by-batch and consent independent of core updates", async () => {
  const dom = buildOfficialHostDOM();
  const origCreate = dom.doc.createElement.bind(dom.doc);
  dom.doc.createElement = (tag: string) => {
    const el = origCreate(tag) as FakeElement & { getBoundingClientRect?: () => Record<string, number> };
    el.getBoundingClientRect = () => ({ left: 960, right: 1120, top: 8, bottom: 36, width: 160, height: 28 });
    Object.defineProperty(el, "childElementCount", { get: () => el.children.length, configurable: true });
    return el;
  };
  const chatHeader = dom.doc.createElement("header");
  chatHeader.className = "chat-header";
  const chTail = dom.doc.createElement("div");
  chTail.className = "ch-tail";
  chatHeader.append(chTail);
  dom.doc.body.append(chatHeader);

  let coreUpdateStatus: Record<string, unknown> = {
    state: "idle",
    currentVersion: "0.2.26",
    updateAvailable: false,
    canApply: false,
  };
  let installedPlugins = [
    {
      id: "kimicode-plus.cache-guard",
      name: "缓存保活",
      version: "1.0.4",
      updatedAt: "2026-12-03T08:00:00Z",
      enabled: true,
      state: "ENABLED",
      apiVersion: 2,
      capabilities: ["ui:entry", "ui:right-panel"],
      token: "tok-cg",
      entry: { renderer: "renderer.js" },
    },
    {
      id: "kimicode-plus.accounts",
      name: "多账号切换",
      version: "1.1.3",
      updatedAt: "2026-12-03T08:00:00Z",
      enabled: true,
      state: "ENABLED",
      apiVersion: 2,
      capabilities: ["ui:settings-slot"],
      token: "tok-acc",
      entry: { renderer: "renderer.js" },
    },
  ];
  let pluginUpdates: Record<string, Record<string, unknown>> = {
    "kimicode-plus.cache-guard": {
      id: "kimicode-plus.cache-guard",
      name: "缓存保活",
      currentVersion: "1.0.4",
      latestVersion: "1.0.5",
      updateAvailable: true,
      installed: true,
      canApply: true,
      requiresCoreUpdate: false,
      needsConsent: true,
      addedCapabilities: ["ui:right-panel"],
    },
    // Uninstalled plugin in catalog updates MUST NOT trigger topbar alerts
    "kimicode-plus.uninstalled-extra": {
      id: "kimicode-plus.uninstalled-extra",
      name: "未安装插件",
      currentVersion: "",
      latestVersion: "2.0.0",
      updateAvailable: false,
      installAvailable: true,
      installed: false,
      canApply: true,
    },
  };
  const updatedPluginIds: string[] = [];

  const harness = installRendererInHarness({
    dom,
    pluginsProvider: () => installedPlugins,
    updateStatusProvider: () => coreUpdateStatus,
    pluginUpdatesProvider: () => pluginUpdates,
    onPluginUpdate(id, request) {
      assert.deepEqual(request, {
        installedOnly: true,
        expectedVersion: pluginUpdates[id]?.latestVersion,
        confirmCapabilities: true,
        confirmPrivileged: id === "kimicode-plus.accounts",
      });
      updatedPluginIds.push(id);
      delete pluginUpdates[id];
      installedPlugins = installedPlugins.map(item =>
        item.id === id ? { ...item, version: "1.0.5" } : item,
      );
    },
  });

  const deepText = (node: FakeElement | null | undefined): string =>
    node ? [node.textContent, ...node.children.map(child => deepText(child))].filter(Boolean).join(" ") : "";

  try {
    const installed = await harness.install();
    assert.equal(installed.status, "installed");
    await new Promise(resolve => setTimeout(resolve, 50));

    // 1) Only 1 installed plugin has an update; uninstalled plugin is ignored.
    const pill = chTail.querySelector('[data-ekd-update-pill="true"]') as FakeElement | null;
    assert.ok(pill, "installed updatable plugin must show topbar update pill");
    assert.ok(deepText(pill).includes("1 个插件可更新"), `unexpected pill label: ${deepText(pill)}`);

    // Click pill to open popover and verify only installed plugin is listed.
    pill.click();
    const pop = dom.doc.body.querySelector('[data-ekd-update-popover="true"]') as FakeElement | null;
    assert.ok(pop, "clicking pill must open update popover");
    assert.ok(deepText(pop).includes("缓存保活"));
    assert.ok(deepText(pop).includes("v1.0.4 → v1.0.5"));
    assert.equal(deepText(pop).includes("未安装插件"), false, "uninstalled plugin must not appear in update popover");
    assert.match(deepText(pop), /新增权限：ui:right-panel/);
    assert.match(deepText(pop), /即同意授予以上新增权限/);

    // 2) Dismiss current batch -> pill hides, then a newer version re-surfaces it.
    const dismissBtn = Array.from(pop.querySelectorAll("button")).find(b => deepText(b).trim() === "忽略本次更新");
    assert.ok(dismissBtn, "popover must render 忽略本次更新 button");
    dismissBtn.click();
    assert.equal(chTail.querySelector('[data-ekd-update-pill="true"]'), null, "dismissed batch must hide pill");

    pluginUpdates["kimicode-plus.accounts"] = {
      id: "kimicode-plus.accounts",
      name: "多账号切换",
      currentVersion: "1.1.3",
      latestVersion: "1.1.4",
      updateAvailable: true,
      installed: true,
      canApply: true,
      requiresCoreUpdate: false,
      needsConsent: true,
      addedCapabilities: ["process:spawn"],
      addedPrivileged: ["process:spawn"],
    };
    harness.emitEvent("plugins", { type: "plugins.updates_checked" });
    await new Promise(resolve => setTimeout(resolve, 50));

    const pill2 = chTail.querySelector('[data-ekd-update-pill="true"]') as FakeElement | null;
    assert.ok(pill2, "new plugin update batch must re-surface pill after prior dismiss");
    assert.ok(deepText(pill2).includes("2 个插件可更新"), `expected 2 plugins updatable, got ${deepText(pill2)}`);

    coreUpdateStatus = {
      state: "available", currentVersion: "0.2.26", latestVersion: "0.2.27", updateAvailable: true, canApply: true,
    };
    harness.emitEvent("update", coreUpdateStatus);
    pill2.click();
    const pop2 = dom.doc.body.querySelector('[data-ekd-update-popover="true"]') as FakeElement | null;
    assert.ok(pop2);
    assert.doesNotMatch(deepText(pop2), /下载并更新|忽略此版本|发现新版本/);
    assert.match(deepText(pop2), /忽略本次更新/);
    assert.match(deepText(pop2), /新增高权限：process:spawn/);
    const batchBtn = Array.from(pop2.querySelectorAll("button")).find(b => deepText(b).trim() === "一键全部更新") as (FakeElement & { disabled: boolean }) | undefined;
    assert.ok(batchBtn?.disabled);
    batchBtn.click();
    assert.deepEqual(updatedPluginIds, []);
    const consent = pop2.querySelector("input") as (FakeElement & { checked: boolean }) | null;
    assert.ok(consent);
    consent.checked = true;
    consent.dispatchEvent({ type: "change", target: consent, preventDefault() {}, stopPropagation() {} });
    assert.equal(batchBtn.disabled, false);
    batchBtn.click();
    await new Promise(resolve => setTimeout(resolve, 60));
    assert.deepEqual(updatedPluginIds, ["kimicode-plus.cache-guard", "kimicode-plus.accounts"]);
    assert.equal(chTail.querySelector('[data-ekd-update-pill="true"]'), null, "a core update alone must never render a titlebar pill");
    assert.equal(dom.doc.body.querySelector('[data-ekd-update-popover="true"]'), null);

    pluginUpdates = {
      "kimicode-plus.cache-guard": {
        id: "kimicode-plus.cache-guard",
        name: "缓存保活",
        currentVersion: "1.0.5",
        latestVersion: "1.0.6",
        updateAvailable: true,
        installed: true,
        canApply: false,
        hostCompatible: true,
        minCoreVersion: "0.2.27",
        requiresCoreUpdate: true,
        cannotApplyReason: "Needs a higher version",
      },
    };
    harness.emitEvent("update", coreUpdateStatus);
    harness.emitEvent("plugins", { type: "plugins.updates_checked" });
    await new Promise(resolve => setTimeout(resolve, 50));

    const pill3 = chTail.querySelector('[data-ekd-update-pill="true"]') as FakeElement | null;
    assert.ok(pill3, "installed plugin with an unmet minimum core version still shows its update");
    assert.match(deepText(pill3), /有插件新版本/);
    pill3.click();
    const pop3 = dom.doc.body.querySelector('[data-ekd-update-popover="true"]') as FakeElement | null;
    assert.ok(pop3);
    assert.match(deepText(pop3), /发现 1 个已安装插件更新.*需先升核心/);
    assert.doesNotMatch(deepText(pop3), /一键全部更新|下载并更新|忽略此版本/);
  } finally {
    await harness.cleanup();
  }
});

test("update pill mounts after .ch-spacer inside Kimi Code 1.7.0 chat-header and falls back cleanly when chat-header unmounts", async () => {
  const dom = buildOfficialHostDOM();
  const origCreate = dom.doc.createElement.bind(dom.doc);
  dom.doc.createElement = (tag: string) => {
    const el = origCreate(tag) as FakeElement & { getBoundingClientRect?: () => Record<string, number> };
    el.getBoundingClientRect = () => ({ left: 820, right: 920, top: 12, bottom: 36, width: 100, height: 24 });
    Object.defineProperty(el, "childElementCount", { get: () => el.children.length, configurable: true });
    return el;
  };

  // Sidebar header with .ch > .ch-tail (Kimi Code 1.7.0 macOS)
  const side = dom.doc.createElement("aside");
  side.className = "side macos-desktop history-nav";
  const sideCh = dom.doc.createElement("div");
  sideCh.className = "ch";
  const sideTail = dom.doc.createElement("div");
  sideTail.className = "ch-tail";
  sideCh.append(sideTail);
  side.append(sideCh);

  // Main chat header without .ch-tail (Kimi Code 1.7.0)
  const chatHeader = dom.doc.createElement("header");
  chatHeader.className = "chat-header macos-desktop";
  const chId = dom.doc.createElement("div");
  chId.className = "ch-id";
  const chMore = dom.doc.createElement("button");
  chMore.className = "ch-act-more";
  const chSpacer = dom.doc.createElement("div");
  chSpacer.className = "ch-spacer";
  const chSessionInfo = dom.doc.createElement("button");
  chSessionInfo.className = "ch-session-info";
  const chToggles = dom.doc.createElement("div");
  chToggles.className = "ch-toggles";
  chatHeader.append(chId, chMore, chSpacer, chSessionInfo, chToggles);
  dom.doc.body.append(side, chatHeader);

  const harness = installRendererInHarness({
    dom,
    pluginsProvider: () => [],
    updateStatusProvider: () => ({
      state: "available",
      currentVersion: "0.2.30",
      latestVersion: "0.2.32",
      updateAvailable: true,
      canApply: true,
    }),
  });

  try {
    await harness.install();
    await new Promise(resolve => setTimeout(resolve, 40));

    const pillInHeader = chatHeader.querySelector('[data-ekd-update-pill="true"]');
    assert.ok(pillInHeader, "update pill must mount inside header.chat-header");
    assert.equal(sideTail.querySelector('[data-ekd-update-pill="true"]'), null, "sidebar .ch-tail must not capture the pill when chat-header is visible");
    assert.equal(chSpacer.nextElementSibling, pillInHeader, "pill must be inserted right after .ch-spacer");
    assert.equal(pillInHeader.nextElementSibling, chSessionInfo, "pill must appear before .ch-session-info");

    const titlebar = dom.doc.createElement("div");
    titlebar.className = "custom-titlebar";
    const safe = dom.doc.createElement("div");
    safe.className = "custom-titlebar-safe";
    titlebar.append(safe);
    chatHeader.remove();
    dom.doc.body.append(titlebar);
    harness.triggerMutation();
    await new Promise(resolve => setTimeout(resolve, 180));
    assert.equal(safe.querySelector('[data-ekd-update-pill="true"]'), pillInHeader);
    titlebar.remove();
    harness.triggerMutation();
    await new Promise(resolve => setTimeout(resolve, 180));
    assert.equal(sideTail.querySelector('[data-ekd-update-pill="true"]'), pillInHeader);
    dom.doc.body.append(chatHeader);
    harness.triggerMutation();
    await new Promise(resolve => setTimeout(resolve, 180));
    assert.equal(chSpacer.nextElementSibling, pillInHeader);
    assert.equal(dom.doc.body.querySelectorAll('[data-ekd-update-pill="true"]').length, 1);
  } finally {
    await harness.cleanup();
  }
});
