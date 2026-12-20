import assert from "node:assert/strict";
import { test } from "node:test";
import { buildOfficialHostDOM, installRendererInHarness } from "./helpers/renderer-harness.js";
import type { FakeElement } from "./helpers/fake-dom.js";

test("one-time topbar feature notice appears on v0.2.30+, ignores core updates, and dismisses permanently", async () => {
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

  const deepText = (node: FakeElement | null | undefined): string =>
    node ? [node.textContent, ...node.children.map(child => deepText(child))].filter(Boolean).join(" ") : "";

  const harness = installRendererInHarness({
    dom,
    pluginsProvider: () => [],
    updateStatusProvider: () => ({
      state: "idle",
      currentVersion: "0.2.30",
      updateAvailable: false,
      canApply: false,
    }),
  });

  try {
    await harness.install();
    await new Promise(resolve => setTimeout(resolve, 40));

    const pill = chTail.querySelector('[data-ekd-update-pill="true"]') as FakeElement | null;
    assert.ok(pill, "v0.2.30+ must show one-time topbar feature notice when no updates are pending");
    assert.equal(pill.dataset.state, "feature");
    assert.ok(deepText(pill).includes("新功能：浏览器扩展"));

    harness.emitEvent("update", {
      state: "available",
      currentVersion: "0.2.30",
      latestVersion: "0.2.31",
      updateAvailable: true,
      canApply: true,
    });
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.equal(pill.dataset.state, "feature", "a core update must not replace the one-time feature notice");

    pill.click();
    const pop = dom.doc.body.querySelector('[data-ekd-update-popover="true"]') as FakeElement | null;
    assert.ok(pop, "clicking feature notice pill must open compact popover");
    assert.ok(deepText(pop).includes("新功能：浏览器扩展桥接"));
    const ackBtn = Array.from(pop.querySelectorAll("button")).find(b => deepText(b).trim() === "知道了");
    assert.ok(ackBtn, "popover must offer 知道了 dismiss button");
    ackBtn.click();

    assert.equal(chTail.querySelector('[data-ekd-update-pill="true"]'), null, "dismissed one-time feature notice must disappear");
    assert.equal(dom.doc.body.querySelector('[data-ekd-update-popover="true"]'), null);

    // Subsequent status events must NEVER re-show the dismissed one-time feature notice.
    harness.emitEvent("update", {
      state: "idle",
      currentVersion: "0.2.30",
      updateAvailable: false,
      canApply: false,
    });
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.equal(chTail.querySelector('[data-ekd-update-pill="true"]'), null, "dismissed notice must stay hidden permanently");
  } finally {
    await harness.cleanup();
  }
});

test("dismissing browser-ext spotlight after writing shared storage immediately hides the top-right feature pill", async () => {
  const dom = buildOfficialHostDOM();
  const chatHeader = dom.doc.createElement("header");
  chatHeader.className = "chat-header";
  const chTail = dom.doc.createElement("div");
  chTail.className = "ch-tail";
  chatHeader.append(chTail);
  dom.doc.body.append(chatHeader);

  const harness = installRendererInHarness({
    dom,
    pluginsProvider: () => [],
    updateStatusProvider: () => ({
      state: "idle",
      currentVersion: "0.2.30",
      updateAvailable: false,
      canApply: false,
    }),
  });

  try {
    await harness.install();
    await new Promise(resolve => setTimeout(resolve, 40));

    const pill = chTail.querySelector('[data-ekd-update-pill="true"]') as FakeElement | null;
    assert.ok(pill, "top-right feature pill should be visible initially");
    assert.equal(pill.dataset.state, "feature");

    // Match markBrowserExtSpotlightDismissed(): write storage BEFORE dispatching ekd:feature-notice-seen.
    const winObj = harness.windowObj as {
      localStorage?: { setItem(k: string, v: string): void };
      sessionStorage?: { setItem(k: string, v: string): void };
      dispatchEvent(e: unknown): void;
    };
    winObj.localStorage?.setItem("ekd.featureNoticeDismissed", JSON.stringify(["v0.2.30-browser-ext"]));
    winObj.sessionStorage?.setItem("ekd.featureNoticeDismissed", "v0.2.30-browser-ext");
    winObj.dispatchEvent(new harness.FakeCustomEvent("ekd:feature-notice-seen"));

    assert.equal(
      chTail.querySelector('[data-ekd-update-pill="true"]'),
      null,
      "top-right feature pill must disappear immediately when dismissed from PluginSettings spotlight",
    );
  } finally {
    await harness.cleanup();
  }
});
