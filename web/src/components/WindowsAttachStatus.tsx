import { useCallback, useEffect, useRef } from "react";
import { coreRequest } from "../api";
import { errorMessage, useAction, useResource } from "../lib/useResource";
import type { NativeHost } from "../native";
import { ActionButton, Panel } from "./ui";

const portRecoveryCopy = {
  waiting: "正在等待端口释放或会话空闲，保留当前窗口。",
  busy: "有会话正在运行或等待操作，保留当前窗口，后台会继续检查。",
  unknown: "暂时无法确认重开条件，保留当前窗口，后台会继续检查。",
  reopening: "正在自动重新打开 Kimi Code，将尝试使用其他端口。",
  avoided: "已用动态端口避开冲突。",
  released: "原冲突端口已释放。",
  failed: "自动重开失败。",
  previous: "本次核心运行曾遇到冲突，与当前客户端无关。",
};

type WindowsPortRecovery = { state: keyof typeof portRecoveryCopy; port: number; process?: string; reason?: string };

export type WindowsAttachReport = {
  platform?: string;
  host: { running?: boolean; canReopen?: boolean; attachState?: string; debugPort?: number; debugInstance?: boolean };
  last?: { error?: string };
  windowsPortRecovery?: WindowsPortRecovery;
};

const attachCopy: Record<string, string> = {
  compatibility: "兼容接入中，独立插件界面暂不可用。",
  failed: "运行中接入失败。",
  unattached: "Kimi Code 已打开，增强尚未接入。",
  reopening: "正在重新打开 Kimi Code…",
};

export async function requestWindowsReopen(host?: NativeHost | null) {
  if (host) return host.request<{ reopening: boolean }>("attach.reopen");
  return (await coreRequest<{ value: { reopening: boolean } }>("/desktop/actions/attach.reopen", { method: "POST", body: {} })).value;
}

export function WindowsAttachStatusPanel({ status, host, refresh }: {
  status: WindowsAttachReport;
  host?: NativeHost;
  refresh: () => Promise<void>;
}) {
  const action = useAction<{ reopening: boolean }>();
  const { host: client, windowsPortRecovery: recovery } = status;
  const state = client.attachState ?? "unattached";
  const reopening = state === "reopening" || recovery?.state === "reopening";
  const waiting = recovery?.state === "waiting" || recovery?.state === "busy" || recovery?.state === "unknown";
  const refreshDelay = reopening ? 1800 : waiting ? 10000 : 0;
  const activeRefresh = useRef<Promise<void> | null>(null);
  const refreshStatus = useCallback(() => activeRefresh.current ??= refresh().finally(() => {
    activeRefresh.current = null;
  }), [refresh]);
  useEffect(() => {
    if (!refreshDelay) return;
    let timer: number | undefined;
    function schedule() {
      timer = window.setTimeout(async () => {
        await refreshStatus();
        if (timer !== undefined) schedule();
      }, refreshDelay);
    }
    schedule();
    return () => { window.clearTimeout(timer); timer = undefined; };
  }, [refreshDelay, refreshStatus]);
  const detail = recovery?.state === "failed" && recovery.reason ? recovery.reason : state === "failed" ? status.last?.error : undefined;
  const copy = state === "attached"
    ? `${client.debugPort && !client.debugInstance ? "动态端口启动接入" : "运行中接入"}，独立插件界面可用。`
    : client.running || state === "reopening"
      ? attachCopy[state] ?? "当前接入状态未知。"
      : recovery ? "当前未检测到 Kimi Code。" : "请打开 Kimi Code。";
  return <div data-ekd-windows-attach-state={state}>
    <div role="status">
      {state === "reopening" && recovery?.state === "reopening" ? null : <p>{waiting && state === "failed" ? "正在等待接入。" : copy}</p>}
      {recovery ? <p><small>智能端口避让：{portRecoveryCopy[recovery.state]}</small></p> : null}
    </div>
    {recovery ? <p><small>上次冲突：端口 {recovery.port} · {recovery.process || "未识别占用程序"}</small></p> : null}
    <div className="inline-actions">
      {client.canReopen && state !== "attached" ? <ActionButton
        busy={action.busy || reopening}
        onClick={() => void action.run(async () => {
          const value = await requestWindowsReopen(host);
          await activeRefresh.current;
          await refreshStatus();
          return value;
        })}
      >立即重新打开</ActionButton> : null}
      <ActionButton variant="quiet" onClick={() => void refreshStatus()}>刷新接入状态</ActionButton>
    </div>
    {action.error ? <p role="alert">{errorMessage(action.error)}</p> : null}
    {detail ? <details><summary>诊断详情</summary><p>{detail}</p></details> : null}
  </div>;
}

export function StandaloneWindowsAttachStatus() {
  const status = useResource("settings/windows-attach", async () => {
    const response = await coreRequest<{ value: WindowsAttachReport }>("/desktop/actions/attach.status", { method: "POST", body: {} });
    return response.value;
  });
  // The panel owns the reopen polling; a second timer here would double every
  // request while the state is `reopening`.
  if (status.data?.platform !== "windows") return null;
  return <Panel title="Kimi Code 接入">
    <WindowsAttachStatusPanel status={status.data} refresh={status.reload} />
    {status.error ? <p role="alert">{errorMessage(status.error)}</p> : null}
  </Panel>;
}
