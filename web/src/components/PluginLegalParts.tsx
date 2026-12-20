import { useEffect, useId, useState } from "react";
import { api, type PluginRecord, type PluginUpstream } from "../api";
import { ActionButton, ErrorNotice, InfoNote, SkeletonRows } from "./ui";
import { requestWindowsReopen } from "./WindowsAttachStatus";
import type { NativeHost } from "../native";
import { errorMessage, useAction, useResource } from "../lib/useResource";

export function WindowsPluginReopen({ host }: { host: NativeHost | null }) {
  const action = useAction<{ reopening: boolean }>();
  const [reopening, setReopening] = useState(false);
  useEffect(() => {
    if (!reopening) return;
    const timeout = window.setTimeout(() => setReopening(false), 25_000);
    return () => window.clearTimeout(timeout);
  }, [reopening]);
  async function reopen() {
    const result = await action.run(() => requestWindowsReopen(host));
    if (result?.reopening) setReopening(true);
  }
  return <InfoNote tone="warn">
    <p>需要从 KimiCode+ 入口重新打开 Kimi Code。会话运行中请先等它结束。</p>
    <ActionButton onClick={() => void reopen()} busy={action.busy} disabled={reopening}>
      {reopening ? "正在重新打开…" : "立即重新打开"}
    </ActionButton>
    {action.error ? <p role="alert">{errorMessage(action.error)}</p> : null}
  </InfoNote>;
}

export function PluginUpstreamInfo({ upstream }: { upstream: PluginUpstream & { upstream?: string } }) {
  const { upstreamRepo, upstreamUrl, upstreamCommit, upstreamLicense } = upstream;
  if (!upstreamRepo && !upstreamUrl && !upstreamCommit && !upstreamLicense) {
    return upstream.upstream ? <p className="panel-note">上游仓库及许可信息 · {upstream.upstream}</p> : null;
  }
  return (
    <div className="plugin-upstream">
      {upstreamRepo || upstreamUrl ? <p className="panel-note">基于上游开源仓库改编适配</p> : null}
      <dl className="rail-facts">
        {upstreamRepo || upstreamUrl ? (
          <div>
            <dt>上游仓库</dt>
            <dd>
              {upstreamUrl ? <a href={upstreamUrl} target="_blank" rel="noopener noreferrer">{upstreamRepo || upstreamUrl}</a> : upstreamRepo}
            </dd>
          </div>
        ) : null}
        {upstreamCommit ? <div><dt>基线 commit</dt><dd><code title={upstreamCommit}>{upstreamCommit.slice(0, 8)}</code></dd></div> : null}
        {upstreamLicense ? <div><dt>上游许可证</dt><dd>{upstreamLicense}</dd></div> : null}
      </dl>
    </div>
  );
}

export function PluginLegalFiles({ plugin }: { plugin: PluginRecord }) {
  const [open, setOpen] = useState<"license" | "notice" | null>(null);
  const regionId = useId();
  // The version and update timestamp are part of the cache identity: after a hot
  // update the same plugin id and install time describe different files, and an
  // expanded LICENSE must show the new text instead of the previous one.
  const revision = `${plugin.version}/${plugin.updatedAt ?? ""}`;
  const legal = useResource(`plugins/legal/${plugin.id}/${plugin.installedAt ?? ""}/${revision}`, () => api.pluginLegal(plugin.id), { enabled: open !== null });
  const notice = open === "notice";
  const text = notice ? legal.data?.noticeText : legal.data?.licenseText;
  const truncated = notice ? legal.data?.noticeTruncated : legal.data?.licenseTruncated;
  const filename = notice ? legal.data?.noticeFile || "NOTICE" : "LICENSE";
  return (
    <div className="plugin-legal">
      <div className="inline-actions">
        <ActionButton aria-expanded={open === "license"} aria-controls={regionId} onClick={() => setOpen(open === "license" ? null : "license")}>
          查看 LICENSE
        </ActionButton>
        {plugin.hasNotice ? (
          <ActionButton aria-expanded={notice} aria-controls={regionId} onClick={() => setOpen(notice ? null : "notice")}>
            查看 NOTICE
          </ActionButton>
        ) : null}
      </div>
      <div id={regionId} hidden={!open}>
        {open ? (
          legal.loading ? <SkeletonRows rows={2} cols={1} /> : legal.error ? (
            <>
              <ErrorNotice message={errorMessage(legal.error)} />
              <ActionButton icon="refresh" onClick={legal.reload}>重新读取</ActionButton>
            </>
          ) : text ? (
            <>
              {truncated ? <p className="panel-note">{filename} 超过 128 KiB，此处显示文件开头。</p> : null}
              <pre className="plugin-legal-text" tabIndex={0} aria-label={filename}>{text}</pre>
            </>
          ) : <p className="panel-note">{filename} 没有可显示的内容。</p>
        ) : null}
      </div>
    </div>
  );
}

/** The bundled KCT adapter, whose enable is gated by the standalone handover. */
