import { cleanModelDisplayName } from "../services/extbridge.js";

export function hasOwnSystemProxyResidue(sp) {
  if (sp?.ownService) return true;
  if (!sp || sp.siblingOwner || sp.conflictPac) return false;
  const configuredUrl = String(sp.configuredUrl || "");
  return Boolean(sp.active || /^http:\/\/(?:127\.0\.0\.1|localhost):\d+\/kcp-extbridge\.pac$/i.test(configuredUrl));
}


export function handlePrimary(store, summary, data) {
  const handover = Boolean(data?.runtime?.systemProxy?.siblingOwner);
  return store.takeover(summary.primaryAction === "takeover-off" ? { enabled: false } : {
    enabled: true,
    allowHandover: handover,
    autoSystemProxy: handover || data?.autoSystemProxy !== false,
    injectModels: data?.injectModels !== false,
  });
}

export function deriveModelSyncNotice(data) {
  if (!data || !data.enabled) return null;
  const rt = data.runtime || {};
  const cert = rt.cert || {};
  const sp = rt.systemProxy || {};
  if (!rt.running || !cert.trusted || sp.siblingOwner) return null;
  if (data.autoSystemProxy !== false && !sp.active && !sp.conflictPac) return null;

  const cfgRev = Number(rt.modelsConfigRev || 0);
  const syncRev = Number(rt.modelsSyncedRev || 0);
  const syncAt = Number(rt.modelsSyncedAt || 0);

  if (syncAt > 0 && (cfgRev === 0 || syncRev >= cfgRev)) {
    return {
      tone: "ok",
      text: "浏览器扩展已同步最新模型列表（后续修改将在约 5 秒内自动刷新，无需刷新网页或重载扩展）。",
    };
  }
  if (syncAt > 0 && syncRev < cfgRev) {
    return {
      tone: "info",
      text: "配置已保存，正等待浏览器扩展自动刷新（约 5 秒内生效，无需刷新网页或重载扩展）。",
    };
  }
  return {
    tone: "info",
    text: "已开启接入，正等待浏览器扩展同步模型列表（若开启前刚打开过扩展，官方本地缓存到期后会自动刷新，之后每次改动约 5 秒内生效；无需手动重载扩展）。",
  };
}

export function deriveStatusSummary(data) {
  if (!data) {
    return {
      badge: "加载中…",
      tone: "neutral",
      primaryLabel: "一键开启接入",
      primaryStyle: "primary",
      primaryAction: "takeover-on",
      detail: "正在读取浏览器扩展桥接状态…",
    };
  }
  const rt = data.runtime || {};
  const cert = rt.cert || {};
  const sp = rt.systemProxy || {};
  const sib = sp.siblingOwner || null;
  const sibName = sib?.appName || "KimiWork +";
  const enabled = Boolean(data.enabled);
  const autoSys = data.autoSystemProxy !== false;
  const port = Number(rt.port || data.port || 28767);

  if (sib) {
    return {
      badge: sp.ownService ? "多个网络接口分别接入" : `当前由 ${sibName} 代理`,
      tone: "warn",
      primaryLabel: "切回 KimiCode+ 代理",
      primaryStyle: "primary",
      primaryAction: "takeover-on",
      detail: sp.ownService ? "还原仅清理 KimiCode+ 负责的接口。切回会接替另一款应用的分流。" : `当前浏览器扩展分流正由 ${sibName} 负责，点击「切回 KimiCode+ 代理」会启用自动分流并接替它，原有代理设置将保留。`,
    };
  }
  if (!enabled) {
    if (hasOwnSystemProxyResidue(sp)) {
      return {
        badge: "未开启 · 系统分流待还原",
        tone: "warn",
        primaryLabel: "一键开启接入",
        primaryStyle: "primary",
        primaryAction: "takeover-on",
        detail: "浏览器扩展桥接已关闭，但 KimiCode+ 的系统分流配置仍在系统中。点击「还原系统分流」即可恢复原有代理设置。",
      };
    }
    const chainHint = sp.chainedProxy
      ? `（已检测到现有代理 ${sp.chainedProxy}，开启后会自动串联，不冲突）`
      : "（兼容无代理与 TUN 模式，关闭即自动还原）";
    return {
      badge: "未开启",
      tone: "neutral",
      primaryLabel: "一键开启接入",
      primaryStyle: "primary",
      primaryAction: "takeover-on",
      detail: `把 Kimi Code 已配置的全部模型接入 Chrome / Edge 的 Kimi 官方浏览器扩展${chainHint}。`,
    };
  }
  if (!rt.running) {
    return {
      badge: "未监听（检查端口）",
      tone: "bad",
      primaryLabel: "重新启动接入",
      primaryStyle: "primary",
      primaryAction: "takeover-on",
      detail: `本地端口 127.0.0.1:${port} 启动失败或被占用，请在下方「高级与手动分流」调整端口。`,
    };
  }
  if (!cert.trusted) {
    return {
      badge: "待安装证书",
      tone: "warn",
      primaryLabel: "安装证书并生效",
      primaryStyle: "primary",
      primaryAction: "takeover-on",
      detail: "尚未信任仅限 agent-gw.kimi.com 的本机专用证书；点击按钮确认一次系统提示即可生效。",
    };
  }
  if (sp.conflictPac) {
    return {
      badge: `运行中 · 手动分流 :${port}`,
      tone: "warn",
      primaryLabel: "关闭接入",
      primaryStyle: "outline",
      primaryAction: "takeover-off",
      detail: `检测到系统正在使用其他 PAC（${sp.conflictPacUrl || "已配置"}），未覆盖原规则；请展开下方「高级与手动分流」复制手动分流规则。`,
    };
  }
  if (sp.active) {
    const detail = sp.chainedProxy
      ? `系统自动分流已生效（仅分流 agent-gw.kimi.com，其余网站已自动串联现有代理 ${sp.chainedProxy}）。`
      : "系统自动分流已生效（仅分流 agent-gw.kimi.com，其余网站直连或继续走 TUN）。";
    return {
      badge: "已一键接入",
      tone: "ok",
      primaryLabel: "关闭接入",
      primaryStyle: "outline",
      primaryAction: "takeover-off",
      detail,
    };
  }
  if (autoSys) {
    return {
      badge: "待启用系统分流",
      tone: "warn",
      primaryLabel: "开启系统分流",
      primaryStyle: "primary",
      primaryAction: "takeover-on",
      detail: "本机代理与证书已就绪，但系统自动分流当前未生效（可能被代理软件重设）；点击开启或恢复系统分流。",
    };
  }
  return {
    badge: `运行中 · 手动分流 :${port}`,
    tone: "ok",
    primaryLabel: "关闭接入",
    primaryStyle: "outline",
    primaryAction: "takeover-off",
    detail: `手动分流模式已就绪（127.0.0.1:${port}），可在下方复制 PAC 或代理软件分流规则。`,
  };
}
