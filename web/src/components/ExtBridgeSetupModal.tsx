import type { ExtBridgeModel, ExtBridgeState, PluginRecord } from "../api";
import { cleanModelDisplayName } from "../lib/extBridgeUi";
import { ActionButton, ErrorNotice, InfoNote } from "./ui";
import { PluginModal } from "./PluginModal";

export const BROWSER_EXT_PLUGIN_ID = "kimicode-plus.browser-ext";

const EXT_BRIDGE_ERROR_MESSAGES: Record<string, string> = {
  sysproxy_read_failed: "读取系统分流设置失败，请检查网络服务后重试。",
  sysproxy_busy: "另一项系统分流操作正在进行，请在它完成后重试。",
  sysproxy_owner_changed: "系统分流已由另一款应用接管，请确认切回或稍后重试。",
  ext_bridge_rollback_failed: "设置保存失败且未能完整恢复，请核对监听端口和系统分流。",
  cert_install_cancelled: "你已取消系统证书安装授权。",
  cert_install_failed: "安装本机专用证书失败，请重试或检查系统权限。",
  cert_trust_unsupported_platform: "当前系统不支持自动安装根证书，请手动信任本机证书。",
  cert_not_trusted: "本机专用证书尚未受系统信任，请先完成证书安装。",
  sysproxy_apply_cancelled: "你已取消系统分流（PAC）配置授权。",
  sysproxy_apply_failed: "配置系统自动分流失败，请检查网络设置或在详情页改用手动分流规则。",
  sysproxy_conflict_pac: "检测到系统正在使用其他自动代理脚本（PAC），未覆盖原规则；请进入详情页查看手动分流规则。",
  sysproxy_no_network_service: "未找到活跃的系统网络接口，请确认已联网后重试。",
  sysproxy_unsupported_platform: "当前系统不支持自动写入系统 PAC，请进入详情页查看手动分流规则。",
  ext_bridge_port_in_use: "监听端口已被占用，请在详情页更换其他端口（如 28768）。",
  ext_bridge_unavailable: "浏览器扩展桥接引擎尚未就绪，请重启 KimiCode+ 核心后重试。",
  SAFE_MODE: "当前处于安全模式，已暂停浏览器扩展桥接操作。",
};

function rawErrorText(cause: unknown): string {
  if (typeof cause === "string") return cause;
  if (cause && typeof cause === "object") {
    const obj = cause as { message?: unknown; code?: unknown };
    if (typeof obj.message === "string" && obj.message.trim()) return obj.message;
    if (typeof obj.code === "string" && obj.code.trim()) return obj.code;
  }
  return cause ? String(cause) : "";
}

export function formatExtBridgeSetupError(cause: unknown): string {
  const raw = rawErrorText(cause);
  const trimmed = raw.trim();
  if (!trimmed) return "开启浏览器扩展桥接失败，请稍后重试。";
  if (EXT_BRIDGE_ERROR_MESSAGES[trimmed]) return EXT_BRIDGE_ERROR_MESSAGES[trimmed];
  for (const [code, text] of Object.entries(EXT_BRIDGE_ERROR_MESSAGES)) {
    if (trimmed.includes(code)) return text;
  }
  return trimmed;
}

export function isExtBridgePlugin(plugin: Pick<PluginRecord, "id" | "capabilities">): boolean {
  return plugin.id === BROWSER_EXT_PLUGIN_ID || (plugin.capabilities ?? []).includes("extbridge:manage");
}

export function isExtBridgeReady(state: ExtBridgeState | null): boolean {
  if (!state?.enabled || !state.runtime?.running || !state.runtime?.cert?.trusted) return false;
  if (state.runtime?.systemProxy?.siblingOwner) return false;
  if (state.autoSystemProxy === false) return true;
  return Boolean(state.runtime?.systemProxy?.active || state.runtime?.systemProxy?.conflictPac);
}

export interface ExtBridgeSetupState {
  pluginId: string;
  origin: "install" | "toggle" | "detail";
  loading: boolean;
  busy: boolean;
  error: string | null;
  syncMode: "all" | "selected";
  selectedIds: string[];
  hideOfficial: boolean;
  quickModelId: string;
  safeMode: boolean;
  state: ExtBridgeState | null;
  onClose: () => void;
  onConfirm: () => void;
  onDirty: () => void;
  onError: (message: string | null) => void;
  onSyncMode: (mode: "all" | "selected") => void;
  onSelectedIds: (ids: string[]) => void;
  onHideOfficial: (hide: boolean) => void;
  onQuickModelId: (id: string) => void;
}

export function ExtBridgeSetupModal(props: { setup: ExtBridgeSetupState }) {
  const {
    pluginId, origin, loading, busy, error, syncMode, selectedIds, hideOfficial, quickModelId, safeMode, state,
    onClose, onConfirm, onDirty, onError, onSyncMode, onSelectedIds, onHideOfficial, onQuickModelId,
  } = props.setup;
  const models: ExtBridgeModel[] = Array.isArray(state?.models) ? state.models : [];
  const availableSet = new Set(models.map(m => m.id));
  const selectedSet = new Set(selectedIds.filter(id => availableSet.has(id)));
  const sp = state?.runtime?.systemProxy;
  const siblingName = sp?.siblingOwner?.appName || "KimiWork +";
  const hasSibling = Boolean(sp?.siblingOwner);
  const chainedProxy = sp?.chainedProxy || "";
  const confirmLabel = busy
    ? "正在开启接入…"
    : (hasSibling ? "切回 KimiCode+ 并开启" : "确认并开启接入");
  const disabled = busy || loading || safeMode;

  return (
    <PluginModal
      title="配置并开启「浏览器扩展桥接」"
      subtitle="Chrome / Edge 官方 Kimi 扩展 · 零重复录 Key"
      icon="external"
      wide
      busy={busy}
      onClose={onClose}
      onConfirm={onConfirm}
      confirmDisabled={disabled}
      dataAttr={{ "data-ekd-extbridge-setup-modal": pluginId }}
    >
      {loading && !state ? (
        <p className="plugin-modal-desc">正在读取当前 Kimi Code 模型列表与代理状态…</p>
      ) : (
        <>
          <div className="plugin-eb-section">
            <span className="plugin-eb-section-label">1. 模型导入方式</span>
            <div className="plugin-eb-radio-list" role="radiogroup" aria-label="模型导入方式">
              <label className={`plugin-eb-radio-card${syncMode === "all" ? " is-selected" : ""}`}>
                <input
                  type="radio"
                  name="ekd-eb-sync-mode"
                  value="all"
                  checked={syncMode === "all"}
                  disabled={busy}
                  onChange={() => {
                    onDirty();
                    onSyncMode("all");
                    onError(null);
                  }}
                />
                <span className="plugin-eb-radio-copy">
                  <strong>同步全部 Kimi Code 模型（推荐）</strong>
                  <span>
                    直接复用 Kimi Code 当前已配置的全部模型（已发现 {models.length} 个），后续增删模型自动保持一致。
                  </span>
                </span>
              </label>
              <label className={`plugin-eb-radio-card${syncMode === "selected" ? " is-selected" : ""}`}>
                <input
                  type="radio"
                  name="ekd-eb-sync-mode"
                  value="selected"
                  checked={syncMode === "selected"}
                  disabled={busy}
                  onChange={() => {
                    onDirty();
                    onSyncMode("selected");
                    onError(null);
                    if (selectedIds.length === 0 && models.length > 0) {
                      onSelectedIds(models.map(m => m.id));
                    }
                  }}
                />
                <span className="plugin-eb-radio-copy">
                  <strong>仅导入选定模型</strong>
                  <span>只把下面勾选的模型加入浏览器扩展侧边栏下拉框，减少下拉列表长度。</span>
                </span>
              </label>
            </div>
            {syncMode === "selected" ? (
              <div className="plugin-eb-picker" data-ekd-extbridge-model-picker="true">
                <div className="plugin-eb-picker-bar">
                  <span>
                    {models.length > 0
                      ? `已勾选 ${selectedSet.size} / ${models.length} 个模型`
                      : "暂未读取到 Kimi Code 模型配置"}
                  </span>
                  {models.length > 0 ? (
                    <span className="plugin-eb-picker-tools">
                      <button
                        type="button"
                        className="plugin-card-link"
                        disabled={busy || selectedSet.size === models.length}
                        onClick={() => {
                          onDirty();
                          onSelectedIds(models.map(m => m.id));
                          onError(null);
                        }}
                      >
                        全选
                      </button>
                      <button
                        type="button"
                        className="plugin-card-link"
                        disabled={busy || selectedSet.size === 0}
                        onClick={() => {
                          onDirty();
                          onSelectedIds([]);
                        }}
                      >
                        清空
                      </button>
                    </span>
                  ) : null}
                </div>
                {models.length > 0 ? (
                  <div className="plugin-eb-picker-grid">
                    {models.map(model => {
                      const clean = cleanModelDisplayName(model);
                      const checked = selectedSet.has(model.id);
                      return (
                        <label
                          key={model.id}
                          className="plugin-eb-picker-item"
                          title={model.providerLabel ? `${clean} · ${model.providerLabel}` : clean}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={busy}
                            onChange={event => {
                              onDirty();
                              const next = new Set(selectedSet);
                              if (event.target.checked) next.add(model.id);
                              else next.delete(model.id);
                              onSelectedIds([...next]);
                              onError(null);
                            }}
                          />
                          <span className="plugin-eb-picker-name">{clean}</span>
                          {model.providerLabel ? (
                            <span className="plugin-eb-picker-prov">{model.providerLabel}</span>
                          ) : null}
                        </label>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ) : null}
            <label className={`plugin-eb-check-card${hideOfficial ? " is-selected" : ""}`}>
              <input
                type="checkbox"
                checked={hideOfficial}
                disabled={busy}
                onChange={event => {
                  onDirty();
                  onHideOfficial(event.target.checked);
                }}
              />
              <span className="plugin-eb-radio-copy">
                <strong>隐藏官方模型</strong>
                <span>仅显示 Kimi Code 导入的模型；不勾选时官方模型排在前面，导入模型排在后面。</span>
              </span>
            </label>
          </div>

          <div className="plugin-eb-section">
            <label className="plugin-eb-section-label" htmlFor="ekd-eb-quick-model">
              2. 网页划词解释 / 翻译模型
            </label>
            <select
              id="ekd-eb-quick-model"
              className="plugin-eb-select"
              value={quickModelId}
              disabled={busy}
              onChange={event => {
                onDirty();
                onQuickModelId(event.target.value);
              }}
            >
              <option value="">官方默认（不替换网页划词，侧边栏仍可自由选择 kcp/ 模型）</option>
              {models.map(model => {
                const clean = cleanModelDisplayName(model);
                const prov = model.providerLabel ? ` · ${model.providerLabel}` : "";
                const proto = model.protocol && model.protocol !== "openai" ? ` [${model.protocol}]` : "";
                const rec = model.id === state?.recommendedModelId ? " · 推荐" : "";
                return (
                  <option key={model.id} value={model.id}>
                    {`${clean}${prov}${proto}${rec}`}
                  </option>
                );
              })}
            </select>
            <p className="plugin-eb-hint">
              网页划词悬浮条没有单独的模型下拉框：选「官方默认」保持官方划词，或在这里固定指定一个 Kimi Code 模型。
            </p>
          </div>

          {hasSibling ? (
            <InfoNote tone="warn">
              <p>
                当前浏览器扩展分流正由 {siblingName} 负责；确认后会平滑切回 KimiCode+，原有系统代理设置会自动保留。
              </p>
            </InfoNote>
          ) : (
            <p className="plugin-modal-trust">
              确认后会自动信任仅限 agent-gw.kimi.com 的本机专用证书并配置系统分流
              {chainedProxy ? `（自动串联现有代理 ${chainedProxy}，不冲突）` : "（兼容无代理与 TUN 模式）"}
              ，关闭开关即自动还原。
            </p>
          )}
        </>
      )}
      {error ? <ErrorNotice message={error} onDismiss={() => onError(null)} /> : null}
      <div className="plugin-modal-actions">
        <ActionButton variant="quiet" onClick={onClose} disabled={busy}>
          {origin === "install" ? "稍后开启" : "取消"}
        </ActionButton>
        <ActionButton
          variant="primary"
          icon="check"
          onClick={onConfirm}
          busy={busy}
          disabled={disabled}
        >
          {confirmLabel}
        </ActionButton>
      </div>
    </PluginModal>
  );
}
