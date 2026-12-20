import { acquireStyles, buildBanner, createNode, disposeAllIn, nextPanelId,
  observeTheme, renderSectionHeader, READBACK_MISMATCH_MESSAGE } from "./shared.js";
import { renderPoolCard } from "./pool-card.js";
import { renderPoolLimits } from "./pool-limits.js";
import { errorMessage, isConflictError, normalizePoolResponse, readModels } from "../services/agents.js";
import { normalizeModelOptions, resolveEffectiveDefaultModel } from "../model/models.js";
import { parseTimeout, formatTimeout } from "../model/timeout.js";
import { parseIntInRange, recoveryKeys, validatePoolEntries } from "../state/pool.js";
import { notifyChange, subscribeToChanges, createRefresh, conflictBanner } from "../state/sync.js";

const draftKeys = ["pool", "timeout", "steps"];

function backupFileName(value) {
  return typeof value === "string" && value.length <= 255 && value.endsWith(".bak") && !/[^a-z0-9_.-]/i.test(value) ? value : "";
}

function saveNotice(successText, response) {
  const migrationBackup = backupFileName(response?.migrationBackup);
  const migration = response?.migrationBackup
    ? ` 已备份${migrationBackup ? `至 ${migrationBackup}` : ""}，保留 ${response.legacyRetained ?? 0} 个旧副本。`
    : "";
  const warning = response?.configWriteWarning;
  const issue = warning === "backup-unverified" ? "原文件备份未能核对"
    : warning === "backup-cleanup" ? "原文件备份清理失败" : "";
  const backup = backupFileName(response?.configWriteBackup);
  const details = issue ? ` 配置已生效，${issue}。${backup ? ` 已保留备份：${backup}。` : ""}` : "";
  return { tone: issue ? "warning" : "success", text: successText + migration + details };
}

function comparisonValue(source, key) {
  if (key !== "pool") return source[`${key}Text`];
  return {
    entries: source.entries.map(({ key, desc, effort }) => ({ key, desc, effort })),
    defaultModel: source.defaultModel,
  };
}

export function mountSubagentSection(ctx, hostEl, options = {}) {
  const doc = hostEl.ownerDocument || document;
  const kit = ctx.ui.kit;
  const panelId = nextPanelId(options.settings);
  const releaseStyles = acquireStyles(hostEl);
  const mountDisposers = [];
  let disposed = false;

  const root = createNode(doc, options.settings ? "section" : "div", "ekdp-ac-root ekdp-p-root");
  root.dataset.ekdpAcSection = options.settings ? "settings-subagent" : "agent-subagent";
  const stopTheme = observeTheme(ctx, root);
  mountDisposers.push(stopTheme);

  const state = {
    loading: true,
    loaded: false,
    loadError: null,
    remote: null,
    baseRevision: {},
    refreshing: false,
    entries: [],
    defaultModel: "",
    poolDirty: false,
    timeoutSaved: "",
    timeoutText: "",
    timeoutDirty: false,
    stepsSaved: "",
    stepsText: "",
    stepsDirty: false,
    modelOptions: [],
    modelKeys: new Set(),
    selectOptions: [{ value: "", label: "选择模型" }],
    modelOptionsError: null,
    saving: null,
    banner: null,
    poolNotice: null,
    timeoutNotice: null,
    stepsNotice: null,
    draggingId: null,
    dropTarget: null,
    pendingFocusEntryId: null,
  };

  const contentDisposers = [];
  const reads = createRefresh();
  const busyChanged = () => options.onBusyChange?.(Boolean(state.saving || state.refreshing));
  const hasDraft = () => draftKeys.some(key => state[`${key}Dirty`]);

  function updateDraft(key, dirty) {
    if (dirty && !state[`${key}Dirty`]) state.baseRevision[key] = state.remote?.revision;
    if (!dirty) delete state.baseRevision[key];
    state[`${key}Dirty`] = dirty;
    state[`${key}Notice`] = null;
  }

  const openProviders = () => {
    if (typeof ctx.ui?.openSettings !== "function") return;
    void ctx.ui.openSettings("providers").catch((err) => {
      if (disposed) return;
      state.modelOptionsError = errorMessage(err);
      render();
    });
  };

  async function fetchModels(signal) {
    try {
      const payload = await readModels(ctx, { signal });
      return { items: Array.isArray(payload) ? payload : payload?.items ?? [], error: null };
    } catch (err) {
      return { error: errorMessage(err) };
    }
  }

  function refreshPoolDirty() {
    const entries = list => list.map(({ key, desc, effort }) => [key.trim(), desc.trim(), effort || ""]);
    const current = state.remote ?? { entries: [], defaultModel: "" };
    const base = state.poolBase ?? current;
    const dirty = JSON.stringify(entries(state.entries)) !== JSON.stringify(entries(base.entries)) ||
      resolveEffectiveDefaultModel(state.entries, state.defaultModel) !== resolveEffectiveDefaultModel(base.entries, base.defaultModel);
    if (!state.poolDirty && dirty) state.poolBase = current;
    if (!dirty) state.poolBase = null;
    updateDraft("pool", dirty);
  }

  function restorePoolDraft() {
    if (!state.remote) return;
    state.entries = state.remote.entries.map((entry) => ({ ...entry }));
    state.defaultModel = state.remote.defaultModel;
    state.poolBase = null;
    delete state.baseRevision.pool;
    state.poolDirty = false;
  }

  function applyPoolSnapshot(raw, { discard = false, savedKey, sentRevision }) {
    const snap = normalizePoolResponse(raw);
    state.remote = snap;
    state.loaded = true;
    state.loadError = null;
    for (const key of draftKeys) {
      if (!discard && key !== savedKey && state[`${key}Dirty`]) {
        // Advance only sibling drafts based on this write. A refresh or an
        // overwrite of another window's version must not rebase older edits.
        if (savedKey && snap.revision && state.baseRevision[key] === sentRevision) {
          state.baseRevision[key] = snap.revision;
        }
        continue;
      }
      if (key === "pool") {
        restorePoolDraft();
      } else {
        const text = snap[`${key}Text`];
        state[`${key}Saved`] = text;
        state[`${key}Text`] = text;
        delete state.baseRevision[key];
        state[`${key}Dirty`] = false;
      }
    }
    return snap;
  }

  async function refreshAll({ silent = false, discard = false } = {}) {
    if (disposed) return;
    if (state.saving) { state.refreshPending = true; return; }
    const { signal, isCurrent } = reads.start();
    const modelState = () => JSON.stringify([state.selectOptions, state.remote?.effortOptions, state.remote?.modelEfforts,
      state.remote?.modelDefaults, state.remote?.commonEffort, state.remote?.effortNotice, state.remote?.needsMigration,
      state.remote?.recoverableModelIds, state.modelOptionsError]);
    const previous = modelState();
    state.refreshing = true;
    busyChanged();
    if (!silent && state.loaded && !hasDraft()) render();
    try {
      const [raw, models] = await Promise.all([
        ctx.core.request("agents.pool.get", undefined, { signal }),
        fetchModels(signal),
      ]);
      if (disposed || !isCurrent()) return;
      applyPoolSnapshot(raw, { discard });
      const hidden = new Set(state.remote.legacyModelIds);
      const options = models.error ? state.modelOptions.filter(item => !hidden.has(item.key)) : normalizeModelOptions(
        models.items.filter(Boolean).map(item => {
          const id = item.id || item.model;
          if (Object.hasOwn(state.remote.recoverableModelIds, id)) {
            const key = state.remote.recoverableModelIds[id];
            const label = item.displayName || item.display_name || item.name;
            const generated = !label || label === id || label === `子代理 · ${key} · ${state.remote.modelDefaults[key]}`;
            return { model: key, capabilities: item.capabilities, displayName: generated ? key : label };
          }
          if (hidden.has(id)) return null;
          return item.id && item.model ? { ...item, model: item.id, provider: "" } : item;
        }),
      ).filter(item => !hidden.has(item.key));
      state.modelOptions = options;
      state.modelKeys = new Set(options.map(model => model.key));
      state.selectOptions = [{ value: "", label: "选择模型" }, ...options.map(model => ({ value: model.key, label: model.label }))];
      state.modelOptionsError = models.error;
      if (discard) state.banner = null;
    } catch (err) {
      if (disposed || !isCurrent()) return;
      state.loadError = errorMessage(err);
    } finally {
      if (!disposed && isCurrent()) {
        state.loading = false;
        state.refreshing = false;
        busyChanged();
        if (!silent || !hasDraft() || state.loadError || previous !== modelState()) {
          const focused = doc.activeElement;
          const label = focused && root.contains?.(focused) && focused.getAttribute?.("aria-label");
          const range = label && focused.selectionStart != null ? [focused.selectionStart, focused.selectionEnd] : null;
          render();
          if (label) {
            const target = [...root.querySelectorAll("[aria-label]")].find(node => node.getAttribute("aria-label") === label);
            target?.focus?.({ preventScroll: true });
            if (range) target?.setSelectionRange?.(...range);
          }
        }
      }
    }
  }

  function handleSaveError(sectionKey, err, retry) {
    if (isConflictError(err)) {
      state.banner = conflictBanner({
        refresh: () => refreshAll({ discard: true }),
        latest: async () => {
          try {
            const raw = await ctx.core.request("agents.pool.get");
            if (disposed) return null;
            const snapshot = normalizePoolResponse(raw);
            return { revision: snapshot.revision, value: comparisonValue(snapshot, sectionKey) };
          } catch (cause) {
            if (!disposed) {
              state.banner = { tone: "error", title: "对比失败", message: errorMessage(cause) };
              render();
            }
            return null;
          }
        },
        draft: () => comparisonValue(state, sectionKey),
        retry,
      });
    } else {
      state.banner = {
        tone: "error",
        title: "保存失败",
        message: sectionKey === "pool" && err?.code === "PLUGIN_CAPABILITY_DENIED"
          ? `${errorMessage(err)}。请前往「设置 → 插件 → KimiCode+ → 子代理与权限」，点击「补齐权限」恢复内置版，再返回保存。`
          : errorMessage(err),
      };
    }
    state[`${sectionKey}Notice`] = null;
  }

  function needsMigration() {
    return state.remote?.needsMigration || recoveryKeys(state).length > 0;
  }

  function canSavePool() {
    const remote = state.remote;
    if (remote?.legacyCore) return false;
    return state.poolDirty || needsMigration() || Boolean(remote?.effortActive && remote.commonEffort && state.entries.some(row => row.effort));
  }

  function poolChange(revision) {
    const entries = state.entries.map(({ key, desc }) => ({ key: key.trim(), desc: desc.trim() }));
    const defaultModel = resolveEffectiveDefaultModel(entries, state.defaultModel);
    const payload = { revision, clearPool: !entries.length, entries };
    if (entries.length) payload.defaultModel = defaultModel;
    const remote = state.remote;
    const fixed = state.entries.filter(row => row.effort);
    const changed = state.entries.some(row => (row.effort || "") !== (remote.modelEfforts[row.key] || ""));
    const migrate = needsMigration();
    if (migrate || changed || (remote.effortActive && remote.commonEffort && fixed.length)) {
      payload.effortMode = "model";
      payload.fixedEfforts = Object.fromEntries(fixed.map(row => [row.key.trim(), row.effort]));
      if (migrate) payload.migrateLegacy = true;
    }
    return {
      payload,
      successText: entries.length ? `已按当前顺位保存 ${entries.length} 个模型（默认：${defaultModel}），下次派生生效。`
        : "模型池已清空并读回核对，下次派生后子代理将跟随调用方模型。",
    };
  }

  function savePool(forceRevision, confirmed = false) {
    if (disposed || state.saving || !canSavePool() || validatePoolEntries(state.entries)) return;
    if (needsMigration() && !confirmed) {
      const revision = forceRevision ?? state.baseRevision.pool ?? state.remote.revision;
      const keys = recoveryKeys(state);
      const recovery = keys.length ? `将旧记录恢复为 ${keys.join("、")}，保留模型能力和自定义名称。其他配置仍引用旧编号时会停止迁移。` : "";
      state.banner = {
        tone: "warning", title: "迁移到原模型？",
        message: `先在配置文件旁备份，再把模型池切回原模型。${recovery}只清理未改动且配置中无人引用的旧副本，其余保留。请先完成依赖旧 ID 的任务。`,
        actions: [
          { label: "备份并迁移", run: () => savePool(revision, true) },
          { label: "取消迁移", run: () => { state.banner = null; render(); } },
        ],
      };
      render();
      root.querySelector?.(".ekdp-ac-banner")?.scrollIntoView?.({ block: "nearest" });
      return;
    }
    return saveDraft("pool", forceRevision, poolChange, savePool);
  }

  function saveLimit(field, forceRevision) {
    const { key, requestKey, min, max, unit, effect } = field;
    if (disposed || state.saving) return;
    const parsed = key === "timeout" ? parseTimeout(state.timeoutText) : null;
    const value = parsed ? parsed.value : parseIntInRange(state[`${key}Text`], min, max);
    if (!state[`${key}Dirty`] || parsed?.error || (!parsed && value === null)) return;

    function limitChange(revision) {
      const payload = key === "timeout" && value === null
        ? { revision, clearTimeout: true }
        : { revision, [requestKey]: value };
      const label = key === "timeout" ? formatTimeout(value) : `${value} ${unit}`;
      return { payload, successText: `已保存为 ${label}并读回核对，${effect}。` };
    }
    return saveDraft(key, forceRevision, limitChange, revision => saveLimit(field, revision));
  }

  async function saveDraft(key, forceRevision, makeChange, retry) {
    reads.invalidate();
    state.refreshing = false;
    state.saving = key;
    busyChanged();
    state.banner = null;
    state[`${key}Notice`] = null;
    render();
    try {
      const sentRevision = forceRevision ?? state.baseRevision[key] ?? state.remote?.revision;
      const { payload, successText } = makeChange(sentRevision);
      const response = await ctx.core.request("agents.pool.set", payload);
      if (disposed) return;
      if (response?.migrationBackup && recoveryKeys(state).length) state.refreshPending = true;
      const snapshot = applyPoolSnapshot(response, { savedKey: key, sentRevision });
      notifyChange("pool", panelId);
      if (!snapshot.readbackMatched) {
        state.banner = {
          tone: "warning",
          title: "读回校验不一致",
          message: READBACK_MISMATCH_MESSAGE,
          actionLabel: "重新读取",
          onAction: () => void refreshAll(),
        };
      } else {
        state[`${key}Notice`] = saveNotice(successText, response);
      }
    } catch (err) {
      if (!disposed) handleSaveError(key, err, retry);
    } finally {
      if (!disposed) {
        state.saving = null;
        busyChanged();
        render();
        if (state.refreshPending) {
          state.refreshPending = false;
          void refreshAll({ silent: true });
        }
      }
    }
  }

  function render() {
    if (disposed) return;
    disposeAllIn(contentDisposers);
    root.replaceChildren();

    root.append(renderSectionHeader(doc, kit, options, state, refreshAll, contentDisposers));

    if (state.loading && !state.loaded) {
      const loader = kit.createLoadingState({ label: "正在读取子代理配置…" });
      contentDisposers.push(() => loader.dispose?.());
      root.append(loader);
      return;
    }

    if (state.loadError) {
      root.append(buildBanner(doc, kit, contentDisposers, {
        tone: "error",
        title: state.loaded ? "刷新失败" : "无法读取子代理配置",
        message: state.loadError,
        actionLabel: state.loaded ? "重试" : "重试读取",
        onAction: () => void refreshAll(),
      }));
      if (!state.loaded) return;
    }

    if (state.banner) {
      root.append(buildBanner(doc, kit, contentDisposers, state.banner));
    }

    root.append(renderPoolCard({
      doc, kit, state, contentDisposers, render, isDisposed: () => disposed,
      canSavePool, savePool, refreshPoolDirty, restorePoolDraft,
      openProviders: typeof ctx.ui?.openSettings === "function" ? openProviders : undefined,
    }));
    root.append(renderPoolLimits({
      doc, kit, state, contentDisposers, render, updateDraft, saveLimit,
    }));
  }

  mountDisposers.push(subscribeToChanges("pool", panelId, () => void refreshAll({ silent: true })));

  hostEl.append(root);
  render();
  void refreshAll();

  const cleanup = () => {
    if (disposed) return;
    disposed = true;
    reads.invalidate();
    disposeAllIn(contentDisposers);
    disposeAllIn(mountDisposers);
    root.remove();
    releaseStyles();
  };

  return { dispose: cleanup, refresh: refreshAll };
}
