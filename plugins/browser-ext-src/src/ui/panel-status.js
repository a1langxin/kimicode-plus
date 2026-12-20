import { el } from "./dom.js";
import { handlePrimary, hasOwnSystemProxyResidue } from "./panel-model.js";

export function buildStatusCard(ctx, store, snap, summary, data, rt, cert, sp, sib) {
  const busy = Boolean(snap.busy);
  const primaryBtn = el("button", {
    type: "button",
    className: `kcp-eb-btn ${summary.primaryStyle === "primary" ? "kcp-eb-btn--primary" : ""}`,
    disabled: busy || snap.loading,
    text: snap.busy === "takeover" ? "正在处理…" : summary.primaryLabel,
    onClick: () => handlePrimary(store, summary, data),
  });

  const showRecoverSysProxy = Boolean(
    data?.enabled && rt.running && cert.trusted && !sp.active && !sp.conflictPac && !sib && sp.supported !== false,
  );
  const showRestoreSysProxy = Boolean((!data?.enabled || sib || sp.conflictPac) && hasOwnSystemProxyResidue(sp));
  const recoverBtn = showRecoverSysProxy
    ? el("button", {
        type: "button",
        className: "kcp-eb-btn",
        disabled: busy,
        text: snap.busy === "sysproxy" ? "正在恢复…" : "恢复系统分流",
        onClick: () => void store.applySysProxy(),
      })
    : null;
  const restoreSysProxyBtn = showRestoreSysProxy
    ? el("button", {
        type: "button",
        className: "kcp-eb-btn",
        disabled: busy,
        text: snap.busy === "sysproxy" ? "正在还原…" : "还原系统分流",
        onClick: () => void store.restoreSysProxy(),
      })
    : null;

  const refreshBtn = el("button", {
    type: "button",
    className: "kcp-eb-btn",
    disabled: busy,
    text: "刷新",
    onClick: () => void store.refresh(),
  });

  const statusCard = el(
    "div",
    { className: "kcp-eb-card" },
    el(
      "div",
      { className: "kcp-eb-head" },
      el(
        "div",
        { className: "kcp-eb-title-wrap" },
        el("h4", { className: "kcp-eb-title", text: "浏览器扩展桥接（Chrome / Edge）" }),
        el("span", { className: "kcp-eb-badge", dataset: { tone: summary.tone }, text: summary.badge }),
      ),
      el("div", { className: "kcp-eb-actions" }, primaryBtn, recoverBtn, restoreSysProxyBtn, refreshBtn),
    ),
    el("p", { className: "kcp-eb-muted", text: summary.detail }),
    snap.banner
      ? el("div", { className: "kcp-eb-banner", dataset: { tone: snap.banner.tone }, text: snap.banner.text })
      : null,
  );
  return statusCard;
}
