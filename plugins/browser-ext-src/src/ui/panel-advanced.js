import { el } from "./dom.js";
import { hasOwnSystemProxyResidue } from "./panel-model.js";

export function buildAdvancedCard(ctx, store, snap, data, rt, cert, sp, state, copyText) {
  const busy = Boolean(snap.busy);
  const port = Number(rt.port || data?.port || 28767);
    const portInput = el("input", {
      type: "number",
      min: "1024",
      max: "65535",
      value: state.portDraft,
      className: "kcp-eb-input kcp-eb-input--port",
      disabled: busy,
      onInput: e => { state.portDraft = e.target.value; },
    });

    const savePortBtn = el("button", {
      type: "button",
      className: "kcp-eb-btn",
      disabled: busy,
      text: "保存端口",
      onClick: () => {
        const parsed = Number.parseInt(state.portDraft, 10);
        if (!Number.isInteger(parsed) || parsed < 1024 || parsed > 65535) return;
        void store.save({ port: parsed });
      },
    });

    const autoSysCheck = el("input", {
      type: "checkbox",
      checked: data.autoSystemProxy !== false,
      disabled: busy,
      onChange: e => void store.save({ autoSystemProxy: Boolean(e.target.checked) }),
    });

    const canRestore = hasOwnSystemProxyResidue(sp);
    const restoreBtn = canRestore
      ? el("button", {
          type: "button",
          className: "kcp-eb-btn",
          disabled: busy,
          text: snap.busy === "sysproxy" ? "正在还原…" : "还原系统分流",
          onClick: () => void store.restoreSysProxy(),
        })
      : null;

    const certMeta = cert.exists
      ? `KimiCode+ Local Extension CA（仅限 agent-gw.kimi.com） · 指纹 ${(cert.fingerprintSha256 || "").slice(0, 16)}…${cert.expiresAt ? ` · 有效期至 ${cert.expiresAt.slice(0, 10)}` : ""}`
      : "尚未生成本机专用证书（首次开启接入时自动生成）。";

    const pacUrl = `http://127.0.0.1:${port}/kcp-extbridge.pac`;
    const clashRule = `DOMAIN,agent-gw.kimi.com,KimiCodeExtBridge  # HTTP 代理 127.0.0.1:${port}`;

    const details = el(
      "details",
      {
        className: "kcp-eb-details",
        open: state.advancedOpen,
        onToggle: e => { state.advancedOpen = Boolean(e.target.open); },
      },
      el("summary", { text: "高级与手动分流（端口 / 证书 / PAC 与代理软件规则）" }),
      el(
        "div",
        { className: "kcp-eb-details-body" },
        el(
          "div",
          { className: "kcp-eb-row" },
          el("label", { className: "kcp-eb-check" }, autoSysCheck, "自动配置系统分流（PAC，推荐）"),
          restoreBtn,
        ),
        el(
          "div",
          { className: "kcp-eb-row" },
          el("div", { className: "kcp-eb-actions" }, el("span", { className: "kcp-eb-label", text: "本地监听端口：" }), portInput, savePortBtn),
        ),
        el("div", { className: "kcp-eb-divider" }),
        el(
          "div",
          { className: "kcp-eb-row" },
          el(
            "div",
            { className: "kcp-eb-field" },
            el(
              "div",
              { className: "kcp-eb-title-wrap" },
              el("span", { className: "kcp-eb-label", text: "本机受限 CA 证书" }),
              el("span", {
                className: "kcp-eb-badge",
                dataset: { tone: cert.trusted ? "ok" : (cert.exists ? "warn" : "neutral") },
                text: cert.trusted ? "已受信任" : (cert.exists ? "未信任" : "未生成"),
              }),
            ),
            el("p", { className: "kcp-eb-muted", text: certMeta }),
          ),
          el(
            "div",
            { className: "kcp-eb-actions" },
            !cert.trusted
              ? el("button", {
                  type: "button",
                  className: "kcp-eb-btn",
                  disabled: busy,
                  text: snap.busy === "cert" ? "正在安装…" : "安装证书",
                  onClick: () => void store.installCert(),
                })
              : null,
            cert.exists
              ? el("button", {
                  type: "button",
                  className: "kcp-eb-btn kcp-eb-btn--danger",
                  disabled: busy,
                  text: snap.busy === "cert" ? "正在卸载…" : "卸载证书",
                  onClick: () => void store.uninstallCert(),
                })
              : null,
          ),
        ),
        el("div", { className: "kcp-eb-divider" }),
        el(
          "div",
          { className: "kcp-eb-field" },
          el(
            "div",
            { className: "kcp-eb-row" },
            el("span", { className: "kcp-eb-label", text: "PAC 地址（SwitchyOmega / 系统手动配置）" }),
            el("button", {
              type: "button",
              className: "kcp-eb-btn",
              text: "复制 PAC",
              onClick: () => void copyText(pacUrl, "PAC 地址"),
            }),
          ),
          el("code", { className: "kcp-eb-code", text: pacUrl }),
        ),
        el(
          "div",
          { className: "kcp-eb-field" },
          el(
            "div",
            { className: "kcp-eb-row" },
            el("span", { className: "kcp-eb-label", text: "Clash / Mihomo 手动分流规则" }),
            el("button", {
              type: "button",
              className: "kcp-eb-btn",
              text: "复制规则",
              onClick: () => void copyText(clashRule, "手动分流规则"),
            }),
          ),
          el("code", { className: "kcp-eb-code", text: clashRule }),
        ),
      ),
    );
  return details;
}
