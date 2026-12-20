import { useState } from "react";
import { api, type MonitorMigrationResult } from "../api";
import { ActionButton, ErrorNotice, InfoNote, Panel, SkeletonRows } from "./ui";
import { errorMessage, useAction, useResource } from "../lib/useResource";
import { fmtDateTime } from "../lib/format";

/**
 * The handover from the standalone kimi-code-monitor desktop patch. The patch
 * injects its own sidebar panel into Kimi Code's `desktop-dist`; enabling the
 * bundled plugin while it is still in place would mount two panels. The restore
 * is a core route because the plugin is blocked while the patch exists.
 */
export function MonitorMigrationPanel({ show, onMigrated }: { show: boolean; onMigrated?: () => void }) {
  const report = useResource("plugins/monitor/migration", () => api.plugins.monitorMigration(), { enabled: show });
  const action = useAction<MonitorMigrationResult>();
  const [result, setResult] = useState<MonitorMigrationResult | null>(null);

  if (!show) return null;
  const state = result?.report ?? report.data ?? null;
  const needsConfirmation = Boolean(state?.needsConfirmation);
  const migrated = Boolean(state?.migrated);

  async function confirm() {
    const done = await action.run(() => api.plugins.confirmMonitorMigration());
    if (done) {
      setResult(done);
      report.reload();
      onMigrated?.();
    }
  }

  if (report.loading && !state) {
    return (
      <Panel title="独立版 Monitor 迁移">
        <SkeletonRows rows={2} cols={1} />
      </Panel>
    );
  }
  if (report.error && !state) {
    return (
      <Panel title="独立版 Monitor 迁移">
        <ErrorNotice
          message={errorMessage(report.error)}
          recovery="增强插件在确认迁移前不能启用。稍后重试；仍然失败时确认核心服务正在运行。"
        />
      </Panel>
    );
  }
  if (!needsConfirmation && !migrated) {
    return null;
  }

  return (
    <Panel title={migrated ? "独立版 Monitor 迁移" : "先卸载独立版 Monitor 补丁"}>
      {migrated ? (
        <>
          <p className="panel-note">
            {result?.message || "独立版 Kimi Code Monitor 的桌面补丁已卸载"}
            {state?.migratedAt ? `（${fmtDateTime(state.migratedAt)}）` : ""}。原始的 <code>index.html</code> 已经恢复，
            <code>kcm/</code> 目录也已删除，现在可以启用这个增强插件。
          </p>
          <InfoNote tone="warn">
            <p>
              如果旧窗口里已经加载过独立版侧栏面板，请按 <kbd>Cmd+R</kbd>（Windows 为 <kbd>Ctrl+R</kbd>）重新载入 Kimi Code，
              再启用「Monitor」，避免侧栏同时出现两个面板。
            </p>
          </InfoNote>
        </>
      ) : (
        <>
          <p>
            检测到独立版 <code>kimi-code-monitor</code> 的桌面补丁仍在 Kimi Code 的 <code>desktop-dist</code> 中：
            <code>kcm/</code> 仍在，<code>index.html</code> 仍会加载它的 <code>kcm/loader.js</code>。这个增强插件和独立版都会向侧栏
            注入 Monitor 面板，两套同时存在会看到两个重叠的面板。确认后会还原原始 <code>index.html</code> 并删除 <code>kcm/</code>。
          </p>
          <dl className="rail-facts">
            <div>
              <dt>桌面目录</dt>
              <dd className="num">{state?.distDir || "未找到"}</dd>
            </div>
            <div>
              <dt>独立版载荷</dt>
              <dd className="num">{state?.payloadPresent ? state.payloadDir : "不在了"}</dd>
            </div>
            <div>
              <dt>原始页面备份</dt>
              <dd className="num">{state?.backupPresent ? state.backupPath : "没有 index.html.bak-kcm，将只清理补丁标记"}</dd>
            </div>
          </dl>
          <InfoNote tone="warn">
            <p>卸载只还原 Kimi Code 的桌面页面并删除补丁载荷，不会删除独立版自己的数据目录，也不会改动这个增强插件的设置。</p>
          </InfoNote>
          <div className="inline-actions">
            <ActionButton variant="primary" icon="check" onClick={() => void confirm()} busy={action.busy}>
              停用并卸载独立版 Monitor 补丁
            </ActionButton>
            <ActionButton variant="quiet" onClick={report.reload} busy={report.loading}>
              重新检测
            </ActionButton>
          </div>
          <p className="panel-note">不确认也可以：增强插件保持停用，独立版继续工作，两边不会同时显示。</p>
        </>
      )}
      {action.error ? (
        <ErrorNotice
          message={errorMessage(action.error)}
          recovery="独立版补丁没有被改动。排除原因后可以再次确认；这个操作可以安全重复。"
          onDismiss={action.clearError}
        />
      ) : null}
      {!migrated && result?.message ? <p className="panel-note">{result.message}</p> : null}
      {state?.detail ? <p className="panel-note">{state.detail}</p> : null}
    </Panel>
  );
}

