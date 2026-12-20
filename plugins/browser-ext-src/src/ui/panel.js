import { ensureStyles } from "./panel-style.js";
import { el } from "./dom.js";
import { deriveStatusSummary } from "./panel-model.js";
import { buildStatusCard } from "./panel-status.js";
import { buildModelsCard } from "./panel-models.js";
import { buildDiagCard } from "./panel-diag.js";
import { buildAdvancedCard } from "./panel-advanced.js";

export function mountExtBridgePanel(ctx, container, store) {
  ensureStyles(container);
  const state = { advancedOpen: false, portDraft: "" };
  let lastRenderedPort = null;

  const root = el("div", { className: "kcp-eb-root" });
  container.replaceChildren(root);

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text);
      ctx.log?.("info", `已复制 ${label}`);
    } catch {
      // Clipboard may be unavailable in headless tests
    }
  };

  const render = snap => {
    const data = snap.data;
    const summary = deriveStatusSummary(data);
    const rt = data?.runtime || {};
    const cert = rt.cert || {};
    const sp = rt.systemProxy || {};
    const sib = sp.siblingOwner || null;
    const models = Array.isArray(data?.models) ? data.models : [];
    const port = Number(rt.port || data?.port || 28767);
    if (lastRenderedPort !== port) {
      lastRenderedPort = port;
      state.portDraft = String(port);
    }
    if (sp.conflictPac) state.advancedOpen = true;

    const children = [buildStatusCard(ctx, store, snap, summary, data, rt, cert, sp, sib)];
    if (data) {
      children.push(buildModelsCard(ctx, store, snap, data, models));
      children.push(buildDiagCard(ctx, store, snap, rt));
      children.push(buildAdvancedCard(ctx, store, snap, data, rt, cert, sp, state, copyText));
    }
    root.replaceChildren(...children.filter(Boolean));
  };

  const unsubscribe = store.subscribe(render);
  return () => {
    unsubscribe();
    root.remove();
  };
}
