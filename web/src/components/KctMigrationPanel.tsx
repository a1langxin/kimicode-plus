import { useEffect, useRef, useState } from "react";
import { api, type KctMigrationReport, type KctMigrationResult } from "../api";
import { ActionButton, ErrorNotice, InfoNote, Panel, SkeletonRows } from "./ui";
import { errorMessage, useAction, useResource } from "../lib/useResource";
import { fmtDateTime } from "../lib/format";

function resolveKctMigrationView(input: {
  report: KctMigrationReport | null;
  confirmResult: KctMigrationResult | null;
  confirmReportSnapshot: KctMigrationReport | null;
  pluginEnabled: boolean;
  loading: boolean;
  hasError: boolean;
}): {
  state: KctMigrationReport | null;
  mode: "hidden" | "loading" | "error" | "confirm" | "migrated";
  reappeared: boolean;
  showConfirmMessage: boolean;
} {
  const hasFreshReport =
    input.report !== null &&
    (!input.confirmResult || input.report !== input.confirmReportSnapshot);
  const state = hasFreshReport
    ? input.report
    : (input.confirmResult?.report ?? input.report ?? null);

  if (!state) {
    if (input.pluginEnabled) {
      return { state: null, mode: "hidden", reappeared: false, showConfirmMessage: false };
    }
    if (input.loading) {
      return { state: null, mode: "loading", reappeared: false, showConfirmMessage: false };
    }
    if (input.hasError) {
      return { state: null, mode: "error", reappeared: false, showConfirmMessage: false };
    }
    return { state: null, mode: "hidden", reappeared: false, showConfirmMessage: false };
  }

  if (state.needsConfirmation) {
    return {
      state,
      mode: "confirm",
      reappeared: Boolean(state.migrated),
      showConfirmMessage: false,
    };
  }
  if (input.pluginEnabled) {
    return { state, mode: "hidden", reappeared: false, showConfirmMessage: false };
  }
  if (state.migrated) {
    return {
      state,
      mode: "migrated",
      reappeared: false,
      showConfirmMessage: Boolean(input.confirmResult?.message),
    };
  }
  return { state, mode: "hidden", reappeared: false, showConfirmMessage: false };
}

function bindKctMigrationReload(
  win: Pick<Window, "addEventListener" | "removeEventListener">,
  doc: Pick<Document, "addEventListener" | "removeEventListener" | "visibilityState">,
  reload: () => void,
): () => void {
  const onFocus = () => {
    reload();
  };
  const onVisibilityChange = () => {
    if (doc.visibilityState === "visible") reload();
  };
  win.addEventListener("focus", onFocus);
  doc.addEventListener("visibilitychange", onVisibilityChange);
  return () => {
    win.removeEventListener("focus", onFocus);
    doc.removeEventListener("visibilitychange", onVisibilityChange);
  };
}

/**
 * The handover from the standalone KCT extension. It is a core route rather than
 * a plugin route so it stays available both while the adapter is blocked and if
 * the standalone launchd loader reappears after an earlier migration.
 */
export function KctMigrationPanel({ pluginEnabled = false, onMigrated }: { pluginEnabled?: boolean; onMigrated?: () => void }) {
  const report = useResource("plugins/kct/migration", () => api.plugins.kctMigration());
  const action = useAction<KctMigrationResult>();
  const [confirmState, setConfirmState] = useState<{
    result: KctMigrationResult;
    reportSnapshot: KctMigrationReport | null;
  } | null>(null);
  const prevPluginEnabled = useRef(pluginEnabled);

  useEffect(() => bindKctMigrationReload(window, document, report.reload), [report.reload]);

  useEffect(() => {
    if (prevPluginEnabled.current === pluginEnabled) return;
    prevPluginEnabled.current = pluginEnabled;
    report.reload();
  }, [pluginEnabled, report.reload]);

  const view = resolveKctMigrationView({
    report: report.data,
    confirmResult: confirmState?.result ?? null,
    confirmReportSnapshot: confirmState?.reportSnapshot ?? null,
    pluginEnabled,
    loading: report.loading,
    hasError: Boolean(report.error),
  });
  const state = view.state;

  async function confirm() {
    const snapshotBeforeConfirm = report.data;
    const done = await action.run(() => api.plugins.confirmKctMigration());
    if (done) {
      setConfirmState({ result: done, reportSnapshot: snapshotBeforeConfirm });
      report.reload();
      onMigrated?.();
    }
  }

  if (view.mode === "loading") {
    return (
      <Panel title="独立版迁移">
        <SkeletonRows rows={2} cols={1} />
      </Panel>
    );
  }
  if (view.mode === "error") {
    return (
      <Panel title="独立版迁移">
        <ErrorNotice
          message={errorMessage(report.error)}
          recovery="增强插件在完成迁移前不能启用。稍后重试；仍然失败时确认核心服务正在运行。"
        />
      </Panel>
    );
  }
  if (view.mode === "hidden") {
    return null;
  }

  return (
    <Panel title={view.mode === "confirm" ? (view.reappeared ? "重新检测到独立版 KCT" : "先停用独立版 KCT") : "独立版迁移"}>
      {view.mode === "confirm" ? (
        <>
          <p>
            {view.reappeared
              ? `检测到独立版 KCT 后台加载器重新出现${state?.migratedAt ? `（上次迁移于 ${fmtDateTime(state.migratedAt)}）` : ""}。它和这个增强插件都会改写思考内容，请再次确认停用以避免同一段内容被重复翻译注入。`
              : "检测到独立版 KCT 仍在后台运行。它和这个增强插件都会改写思考内容，两套同时工作会让同一段内容被注入两次。确认迁移后，核心会停用它的后台加载器，并把目标语言和翻译服务带过来。"}
          </p>
          <dl className="rail-facts">
            <div>
              <dt>后台加载器</dt>
              <dd className="num">{state?.plistPresent ? "已安装，下次登录会启动" : "未安装启动项"}</dd>
            </div>
            <div>
              <dt>数据目录</dt>
              <dd className="num">{state?.dataDirPresent ? state.dataDir : "不存在"}</dd>
            </div>
            <div>
              <dt>将迁移的设置</dt>
              <dd>
                {Object.keys(state?.settings ?? {}).length === 0
                  ? "没有可迁移的公共设置"
                  : Object.entries(state?.settings ?? {})
                      .map(([key, value]) => `${key === "targetLanguage" ? "目标语言" : "翻译服务"} ${value}`)
                      .join("、")}
              </dd>
            </div>
          </dl>
          <InfoNote tone="warn">
            <p>迁移只停用 com.user.kimi-cot-translate.runtime 这一个启动项，不会删除独立版的文件和数据。密钥不会迁移：独立版的密钥在它自己的界面里，本增强插件需要重新保存。</p>
          </InfoNote>
          <div className="inline-actions">
            <ActionButton variant="primary" icon="check" onClick={() => void confirm()} busy={action.busy}>
              {view.reappeared ? "确认停用独立版加载器" : "确认迁移并停用独立版"}
            </ActionButton>
            <ActionButton variant="quiet" onClick={report.reload} busy={report.loading}>
              重新检测
            </ActionButton>
          </div>
          <p className="panel-note">
            {pluginEnabled
              ? "当前增强插件已启用。若不立即停用独立版加载器，两套扩展可能同时注入同一段思考内容。"
              : "不确认也可以：增强插件保持停用，独立版继续工作，两边不会同时注入。"}
          </p>
        </>
      ) : (
        <>
          <p className="panel-note">
            独立版的后台加载器已停用{state?.migratedAt ? `（${fmtDateTime(state.migratedAt)}）` : ""}。继续使用这里的增强插件即可，思考内容只会被注入一次。
          </p>
          {state?.dataDirPresent ? (
            <p className="panel-note">
              独立版的历史数据仍保留在 <code>{state.dataDir}</code>，增强插件不会读取它。确认不再需要后可以自行删除。
            </p>
          ) : null}
          <div className="inline-actions">
            <ActionButton variant="quiet" onClick={report.reload} busy={report.loading}>
              重新检测
            </ActionButton>
          </div>
        </>
      )}
      {action.error ? (
        <ErrorNotice
          message={errorMessage(action.error)}
          recovery="独立版没有被改动。排除原因后可以再次确认；这个操作可以安全重复。"
          onDismiss={action.clearError}
        />
      ) : null}
      {view.showConfirmMessage && confirmState?.result.message ? <p className="panel-note">{confirmState.result.message}</p> : null}
      {state?.detail ? <p className="panel-note">{state.detail}</p> : null}
    </Panel>
  );
}
