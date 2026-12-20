import { el } from "./dom.js";

export function buildDiagCard(ctx, store, snap, rt) {
  const busy = Boolean(snap.busy);
    const intercepted = Number(rt.interceptedRequests || 0);
    const passthrough = Number(rt.passthroughRequests || 0);
    let statsText = "在浏览器扩展侧边栏发一条消息后，这里会实时显示已转发次数与最近服务的模型。";
    if (rt.lastError) {
      statsText = `最近异常：${rt.lastError}`;
    } else if (intercepted > 0 || passthrough > 0) {
      const parts = [`已转发 ${intercepted} 次`];
      if (rt.lastModel) parts.push(`最近模型 ${rt.lastModel}`);
      parts.push(`直通官方 ${passthrough} 次`);
      statsText = parts.join(" · ");
    }

    let testBanner = null;
    if (snap.testResult) {
      const tr = snap.testResult;
      const okText = tr.ok
        ? `自检通过（${tr.durationMs || 0} ms）：本机代理 ${tr.listenAddr} 正常、证书已受信任、TLS 握手成功、已注入 ${tr.injectedModelCount || 0} 个 kcp/ 模型。`
        : `自检未完全通过（${tr.durationMs || 0} ms）：代理=${tr.proxyRunning ? "正常" : "未运行"} · 证书信任=${tr.certTrusted ? "已信任" : "未信任"} · TLS=${tr.tlsHandshakeOk ? "成功" : "失败"} · 模型接口=${tr.modelsEndpointOk ? "正常" : "异常"}${tr.error ? `（${tr.error}）` : ""}`;
      testBanner = el("div", {
        className: "kcp-eb-banner",
        dataset: { tone: tr.ok ? "ok" : "warn" },
        text: okText,
      });
    }

    const diagCard = el(
      "div",
      { className: "kcp-eb-card" },
      el(
        "div",
        { className: "kcp-eb-row" },
        el("p", { className: "kcp-eb-muted", text: statsText }),
        el("button", {
          type: "button",
          className: "kcp-eb-btn",
          disabled: busy || !rt.running,
          text: snap.busy === "test" ? "正在自检…" : "一键端到端自检",
          onClick: () => void store.runSelfTest(),
        }),
      ),
      testBanner,
    );
  return diagCard;
}
