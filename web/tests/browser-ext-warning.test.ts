import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  allNodes,
  click,
  findByClass,
  findButton,
  hasAncestor,
  makeState,
  mountPlugin,
  waitFor,
  type AnyNode,
} from "./helpers/browser-ext-harness.js";

test("any non-empty disable warning stays visible instead of reporting success and offers direct restore", async () => {
  const cases = [
    { warning: "sysproxy_restore_cancelled", detail: "取消" },
    { warning: "sysproxy_restore_failed", detail: "失败" },
    { warning: "   ", detail: "操作失败" },
    { warning: "unexpected_restore_warning", detail: "unexpected_restore_warning" },
  ];

  for (const { warning, detail } of cases) {
    const harness = await mountPlugin({ initialState: makeState(), warning, mode: "activate" });
    try {
      await waitFor(() => Boolean(findButton(harness.host, "关闭接入")), "enabled card should render close action");
      click(findButton(harness.host, "关闭接入"));
      await waitFor(() => Boolean(findButton(harness.host, "还原系统分流")), "warning should expose restore action");

      const banner = findByClass(harness.host, "kcp-eb-banner");
      assert.equal(banner?.dataset.tone, "warn");
      assert.match(banner.textContent, /系统分流还原未完成/);
      assert.ok(banner.textContent.includes(detail));
      assert.doesNotMatch(banner.textContent, /已关闭浏览器扩展桥接并按共存规则释放系统分流/);
      assert.equal(findByClass(harness.host, "kcp-eb-badge")?.textContent, "未开启 · 系统分流待还原");
      assert.ok(harness.calls.some((call) => call.action === "extbridge.takeover" && call.params.enabled === false));

      click(findButton(harness.host, "还原系统分流"));
      await waitFor(
        () => harness.calls.some((call) => call.action === "extbridge.sysproxy.restore") && !findButton(harness.host, "还原系统分流"),
        "direct restore should succeed and clear the recovery action",
      );
      assert.equal(findByClass(harness.host, "kcp-eb-badge")?.textContent, "未开启");
    } finally {
      harness.dispose();
    }
  }
});

test("a warning-free disable keeps the existing success message", async () => {
  const harness = await mountPlugin({ initialState: makeState(), warning: "", mode: "activate" });
  try {
    await waitFor(() => Boolean(findButton(harness.host, "关闭接入")), "enabled card should render close action");
    click(findButton(harness.host, "关闭接入"));
    await waitFor(
      () => findByClass(harness.host, "kcp-eb-banner")?.dataset.tone === "info",
      "warning-free disable should show the existing info banner",
    );
    const banner = findByClass(harness.host, "kcp-eb-banner");
    assert.equal(banner.textContent, "已关闭浏览器扩展桥接并按共存规则释放系统分流。");
    assert.equal(findButton(harness.host, "还原系统分流"), null);
  } finally {
    harness.dispose();
  }
});

test("settings panel keeps restore visible outside the collapsed advanced section when disabled PAC remains", async () => {
  const harness = await mountPlugin({
    initialState: makeState({ enabled: false, active: true }),
    mode: "settings",
  });
  try {
    await waitFor(
      () => findByClass(harness.host, "kcp-eb-badge")?.textContent === "未开启 · 系统分流待还原",
      "disabled state with own PAC should render pending restore status",
    );
    const restoreButtons = allNodes(harness.host).filter(
      (node) => node.tagName === "BUTTON" && node.textContent === "还原系统分流",
    );
    const visibleButton = restoreButtons.find((node) => !hasAncestor(node, "DETAILS"));
    assert.ok(visibleButton, "status card must show the restore action without expanding advanced settings");

    click(visibleButton);
    await waitFor(
      () => harness.calls.some((call) => call.action === "extbridge.sysproxy.restore") && !findButton(harness.host, "还原系统分流"),
      "status-card restore should clear the pending state",
    );
    assert.equal(findByClass(harness.host, "kcp-eb-badge")?.textContent, "未开启");
  } finally {
    harness.dispose();
  }
});

for (const mode of ["activate", "settings"] as const) {
  test(mode + " explicitly enables automatic routing only when switching from Work", async () => {
    const initialState = makeState({ active: false });
    initialState.autoSystemProxy = false;
    Object.assign(initialState.runtime.systemProxy, { siblingOwner: { appId: "kimiwork-plus" } });
    const harness = await mountPlugin({ initialState, mode });
    try {
      const button = () => findButton(harness.host, "切回 KimiCode+ 代理");
      await waitFor(() => Boolean(button()), "handover action");
      click(button());
      const action = () => harness.calls.find(call => call.action === "extbridge.takeover");
      await waitFor(() => !!action(), "takeover request");
      assert.equal(action()?.params.allowHandover, true);
      assert.equal(action()?.params.autoSystemProxy, true);
    } finally { harness.dispose(); }
  });
}

for (const mode of ["activate", "settings"] as const) {
  test(mode + " can restore just the local interface when another service uses Work", async () => {
    const initialState = makeState();
    Object.assign(initialState.runtime.systemProxy, { ownService: true, siblingOwner: { appId: "kimiwork-plus" } });
    const harness = await mountPlugin({ initialState, mode });
    try {
      const button = () => findButton(harness.host, "还原系统分流");
      await waitFor(() => Boolean(button()), "restore own service");
      click(button());
      await waitFor(() => harness.calls.some(c => c.action === "extbridge.sysproxy.restore"), "restore request");
      assert.ok(!harness.calls.some(c => c.action === "extbridge.takeover"));
    } finally { harness.dispose(); }
  });
}

test("settings panel switches between all Kimi Code models and selected models cleanly", async () => {
  const initialState: AnyNode = makeState();
  initialState.models = [
    { id: "managed:kimi-code", displayName: "Kimi Code", providerLabel: "Kimi Code" },
    { id: "openai/gpt-5", displayName: "GPT-5", providerLabel: "OpenAI" },
  ];
  const harness = await mountPlugin({ initialState, mode: "settings" });
  try {
    const findSelectedRadio = () => {
      const stack = [harness.host];
      while (stack.length) {
        const cur = stack.shift();
        if (!cur || typeof cur !== "object") continue;
        if (cur.tagName === "INPUT" && cur.attributes?.get?.("type") === "radio" && cur.value === "selected") return cur;
        for (const child of cur.childNodes || []) stack.push(child);
      }
      return null;
    };
    await waitFor(() => Boolean(findSelectedRadio()), "selected mode radio");
    const radio = findSelectedRadio()!;
    radio.checked = true;
    for (const fn of radio.listeners.get("change") || []) fn({ target: radio });
    await waitFor(
      () => harness.calls.some(c => c.action === "extbridge.save" && c.params.modelSyncMode === "selected"),
      "save selected mode",
    );
    const saveCall = harness.calls.find(c => c.action === "extbridge.save" && c.params.modelSyncMode === "selected");
    assert.deepEqual(saveCall?.params.selectedModelIds, ["managed:kimi-code", "openai/gpt-5"]);

    const findHideOfficialCheck = () => {
      const stack = [harness.host];
      while (stack.length) {
        const cur = stack.shift();
        if (!cur || typeof cur !== "object") continue;
        if (cur.tagName === "LABEL" && String(cur.textContent || "").includes("隐藏官方模型")) {
          return (cur.childNodes || []).find((n: AnyNode) => n?.tagName === "INPUT" && n?.attributes?.get?.("type") === "checkbox");
        }
        for (const child of cur.childNodes || []) stack.push(child);
      }
      return null;
    };
    const hideBox = findHideOfficialCheck();
    assert.ok(hideBox, "hideOfficialModels checkbox must be rendered");
    hideBox.checked = true;
    for (const fn of hideBox.listeners.get("change") || []) fn({ target: hideBox });
    await waitFor(
      () => harness.calls.some(c => c.action === "extbridge.save" && c.params.hideOfficialModels === true),
      "save hideOfficialModels",
    );
  } finally {
    harness.dispose();
  }
});

test("PluginSettings declares zero React hooks after conditional detail early returns", () => {
  const source = readFileSync("src/components/PluginSettings.tsx", "utf8");
  const start = source.indexOf("export function PluginSettings(");
  assert.ok(start >= 0, "PluginSettings component definition must exist");
  const body = source.slice(start);
  const firstEarlyReturn = body.indexOf('if (current && current.state === "UNINSTALLED")');
  assert.ok(firstEarlyReturn > 0, "detail early return guard must exist");
  const afterEarlyReturn = body.slice(firstEarlyReturn);
  const hookAfterReturn = afterEarlyReturn.match(/\b(?:useState|useEffect|useMemo|useRef|useCallback|useId|useResource|useAction)\s*(?:<[^>]*>)?\s*\(/g);
  assert.equal(
    hookAfterReturn,
    null,
    `PluginSettings must not call React hooks after early returns (found: ${JSON.stringify(hookAfterReturn)})`,
  );
});

test("PluginSettings caches extBridge state to prevent spotlight flash and handles tab reselect", async () => {
  const {
    isBrowserExtSpotlightDismissed,
    markBrowserExtSpotlightDismissed,
    pluginSettingsCache,
    resetPluginSettingsCache,
  } = await import("../src/lib/pluginCatalog.js");
  assert.equal(pluginSettingsCache.extBridge, null);
  pluginSettingsCache.extBridge = makeState() as any;
  assert.ok(pluginSettingsCache.extBridge?.enabled);
  resetPluginSettingsCache();
  assert.equal(pluginSettingsCache.extBridge, null);

  const source = readFileSync("src/components/PluginSettings.tsx", "utf8");
  assert.ok(
    source.includes("useState<ExtBridgeState | null>(pluginSettingsCache.extBridge)"),
    "PluginSettings must seed extBridgeState from pluginSettingsCache",
  );
  assert.ok(
    source.includes("const extBridgeStatusKnown = !browserExtRecord || !browserExtRecord.enabled || extBridgeState !== null;"),
    "PluginSettings must suppress browser-ext spotlight until bridge status is known",
  );
  assert.ok(
    source.includes('window.addEventListener("ekd:plugins-tab-reselect"'),
    "PluginSettings must return to list when the active KimiCode+ tab is clicked again",
  );
  assert.ok(
    source.includes("&& !spotlightDismissed"),
    "PluginSettings must hide browser-ext spotlight once dismissed even when uninstalled",
  );
  assert.ok(
    source.includes("不再提示"),
    "PluginSettings spotlight must offer a permanent dismiss action",
  );

  // Verify shared localStorage/sessionStorage dismissal helpers work cleanly.
  const ls = new Map<string, string>();
  const ss = new Map<string, string>();
  const fakeStorage = {
    localStorage: {
      getItem: (k: string) => ls.get(k) ?? null,
      setItem: (k: string, v: string) => { ls.set(k, v); },
    },
    sessionStorage: {
      getItem: (k: string) => ss.get(k) ?? null,
      setItem: (k: string, v: string) => { ss.set(k, v); },
    },
  };
  assert.equal(isBrowserExtSpotlightDismissed(fakeStorage), false);
  markBrowserExtSpotlightDismissed(fakeStorage);
  assert.equal(isBrowserExtSpotlightDismissed(fakeStorage), true);
  ss.clear();
  assert.equal(isBrowserExtSpotlightDismissed(fakeStorage), true, "dismissal must persist across sessions via localStorage");
});

test("settings panel renders real-time extension model catalog sync status across initial, pending, and synced states", async () => {
  const findSyncBanner = (root: AnyNode) =>
    allNodes(root).find((node) => node?.dataset?.ebSyncNotice === "true") || null;

  // 1. Freshly enabled (never fetched by extension yet)
  const initialFresh: AnyNode = makeState();
  initialFresh.runtime.modelsConfigRev = 2;
  initialFresh.runtime.modelsSyncedRev = 0;
  initialFresh.runtime.modelsSyncedAt = 0;
  const hFresh = await mountPlugin({ initialState: initialFresh, mode: "settings" });
  try {
    await waitFor(() => Boolean(findSyncBanner(hFresh.host)), "fresh sync banner should render");
    const banner = findSyncBanner(hFresh.host)!;
    assert.equal(banner.dataset.tone, "info");
    assert.match(banner.textContent, /正等待浏览器扩展同步模型列表/);
  } finally {
    hFresh.dispose();
  }

  // 2. Previously synced, config just changed -> pending ~5s auto-refresh
  const initialPending: AnyNode = makeState();
  initialPending.runtime.modelsConfigRev = 3;
  initialPending.runtime.modelsSyncedRev = 2;
  initialPending.runtime.modelsSyncedAt = 1797600000;
  const hPending = await mountPlugin({ initialState: initialPending, mode: "settings" });
  try {
    await waitFor(() => Boolean(findSyncBanner(hPending.host)), "pending sync banner should render");
    const banner = findSyncBanner(hPending.host)!;
    assert.equal(banner.dataset.tone, "info");
    assert.match(banner.textContent, /约 5 秒内生效/);
  } finally {
    hPending.dispose();
  }

  // 3. Synced at latest config rev -> ok green banner
  const initialSynced: AnyNode = makeState();
  initialSynced.runtime.modelsConfigRev = 3;
  initialSynced.runtime.modelsSyncedRev = 3;
  initialSynced.runtime.modelsSyncedAt = 1797600005;
  const hSynced = await mountPlugin({ initialState: initialSynced, mode: "settings" });
  try {
    await waitFor(() => Boolean(findSyncBanner(hSynced.host)), "synced banner should render");
    const banner = findSyncBanner(hSynced.host)!;
    assert.equal(banner.dataset.tone, "ok");
    assert.match(banner.textContent, /已同步最新模型列表/);

    // Changing the quick-action model updates catalog ordering/rev and should show the 5s auto-sync hint.
    const select = allNodes(hSynced.host).find((node) => node.tagName === "SELECT");
    assert.ok(select, "quick-action model select should exist");
    select.value = "openai/gpt-5";
    for (const fn of select.listeners.get("change") || []) fn({ target: select });
    await waitFor(
      () => hSynced.calls.some((call) => call.action === "extbridge.save" && call.params.targetModelId === "openai/gpt-5"),
      "changing quick-action model should save targetModelId",
    );
    await waitFor(
      () => /约 5 秒内自动同步/.test(findByClass(hSynced.host, "kcp-eb-banner")?.textContent || ""),
      "saving targetModelId while synced should surface the 5s auto-sync notice",
    );
  } finally {
    hSynced.dispose();
  }
});

test("PluginSettings preserves explicit empty selectedModelIds in selected mode and renders setup modal on UNINSTALLED detail", () => {
  const source = readFileSync("src/components/PluginSettings.tsx", "utf8");
  assert.match(
    source,
    /mode === "selected" && hasSavedSelection\s*\?\s*savedSelected/,
    "seedFromState must preserve explicit empty/filtered selectedModelIds when mode is selected",
  );
  const uninstalledStart = source.indexOf('if (current && current.state === "UNINSTALLED")');
  const installedStart = source.indexOf("if (current) {", uninstalledStart);
  assert.ok(uninstalledStart >= 0 && installedStart > uninstalledStart, "UNINSTALLED branch must exist before installed detail branch");
  const uninstalledBranch = source.slice(uninstalledStart, installedStart);
  assert.ok(
    uninstalledBranch.includes("{extBridgeSetupModal}"),
    "UNINSTALLED detail branch must render extBridgeSetupModal so cross-surface setup deep links stay visible",
  );
});
