import { createNode, nextRowId, setButtonDisabled, TIMING } from "./shared.js";
import { resolveEffectiveDefaultModel } from "../model/models.js";
import { recoveryKeys, validatePoolEntries } from "../state/pool.js";
import { renderPoolRows } from "./pool-rows.js";

export function renderPoolCard({
  doc, kit, state, contentDisposers, render, isDisposed,
  canSavePool, savePool, refreshPoolDirty, restorePoolDraft, openProviders,
}) {
  // --- 1. Subagent Model Pool Card ---
  const poolIssue = validatePoolEntries(state.entries);
  const effectiveDefault = resolveEffectiveDefaultModel(state.entries, state.defaultModel);

  const poolBody = doc.createElement("div");
  const poolHead = createNode(doc, "div", "ekdp-ac-card-head ekdp-p-row ekdp-p-wrap ekdp-p-between");
  const poolTitleGroup = createNode(doc, "div", "ekdp-ac-card-title-group ekdp-p-wrap");
  const poolTitle = createNode(doc, "h4", "ekdp-ac-card-title", "子代理模型池");
  const poolTimingBadge = kit.createBadge({ label: TIMING.derive.label, tone: TIMING.derive.tone });
  poolTimingBadge.title = TIMING.derive.note;
  contentDisposers.push(() => poolTimingBadge.dispose?.());
  poolTitleGroup.append(poolTitle, poolTimingBadge);
  const poolDirtyBadge = kit.createBadge({ label: "未保存", tone: "warning" });
  poolDirtyBadge.style.display = state.poolDirty ? "" : "none";
  contentDisposers.push(() => poolDirtyBadge.dispose?.());
  poolTitleGroup.append(poolDirtyBadge);
  poolHead.append(poolTitleGroup);
  poolBody.append(poolHead);

  const poolPurpose = createNode(doc, "p", "ekdp-ac-purpose", "子代理按优先级顺位从模型池中选择模型；可设置默认模型、编辑用途说明，支持拖拽或上下箭头排序。清空后保存将改为跟随调用方模型。");
  poolBody.append(poolPurpose);
  const active = state.remote?.effortActive === true;
  const hint = text => poolBody.append(createNode(doc, "p", "ekdp-ac-purpose", text));
  if (state.remote?.legacyCore) hint("请先更新修改版核心，再迁移旧专用模型。");
  else if (active) hint("固定档位会设为原模型的默认强度。主对话手动选择优先，未指定强度的会话会使用模型默认值。移出模型池会保留该设置。");
  if (state.remote?.commonEffort) hint(`上方统一强度为 ${state.remote.commonEffort}，会覆盖各行。保存固定档位时会自动切回「模型默认」。`);
  const recovering = recoveryKeys(state);
  if (recovering.length) hint(`将从旧记录恢复原模型：${recovering.join("、")}。保存前会请你确认备份。`);
  else if (state.remote?.needsMigration) hint("检测到旧专用模型，已按原模型合并。请核对用途和强度，保存时将先备份配置。");
  if (state.remote?.effortNotice) hint(state.remote.effortNotice);
  else if (!active) hint("当前核心未启用逐模型思考强度，固定值暂不生效。");

  const poolToolbar = createNode(doc, "div", "ekdp-ac-toolbar ekdp-p-row ekdp-p-wrap ekdp-p-between");
  const poolLabel = createNode(doc, "span", "ekdp-ac-toolbar-label", state.entries.length > 0
    ? `池内模型（按优先级从高到低，共 ${state.entries.length} 项）`
    : "池内模型（按优先级从高到低）");
  const poolToolbarActions = createNode(doc, "div", "ekdp-ac-toolbar-actions ekdp-p-wrap");

  const addModelBtn = kit.createButton({
    label: "添加模型",
    variant: "secondary",
    size: "sm",
    disabled: Boolean(state.saving),
    onClick: () => {
      const id = nextRowId("pool");
      state.entries = [...state.entries, { id, key: "", desc: "" }];
      refreshPoolDirty();
      render();
    },
  });
  const clearPoolBtn = kit.createButton({
    label: "清空",
    variant: "ghost",
    size: "sm",
    disabled: Boolean(state.saving) || state.entries.length === 0,
    onClick: () => {
      state.entries = [];
      state.defaultModel = "";
      refreshPoolDirty();
      render();
    },
  });
  contentDisposers.push(() => addModelBtn.dispose?.(), () => clearPoolBtn.dispose?.());
  poolToolbarActions.append(addModelBtn, clearPoolBtn);
  poolToolbar.append(poolLabel, poolToolbarActions);
  poolBody.append(poolToolbar);

  const poolIssueEl = createNode(doc, "p", "ekdp-ac-issue");
  poolIssueEl.hidden = !poolIssue;
  poolIssueEl.textContent = poolIssue || "";

  const poolSaveBtn = kit.createButton({
    label: state.saving === "pool" ? "保存中…" : "保存模型池",
    variant: "primary",
    size: "sm",
    loading: state.saving === "pool",
    disabled: Boolean(state.saving) || !canSavePool() || Boolean(poolIssue),
    onClick: () => void savePool(),
  });
  contentDisposers.push(() => poolSaveBtn.dispose?.());

  const syncPoolLiveState = () => {
    const nextIssue = validatePoolEntries(state.entries);
    poolIssueEl.hidden = !nextIssue;
    poolIssueEl.textContent = nextIssue || "";
    poolDirtyBadge.style.display = state.poolDirty ? "" : "none";
    setButtonDisabled(poolSaveBtn, Boolean(state.saving) || !canSavePool() || Boolean(nextIssue));
    updateFooter();
  };

  if (state.entries.length === 0) {
    const emptyWrap = createNode(doc, "div", "ekdp-ac-empty-box");
    if (state.modelOptions.length === 0) {
      const providerAction = typeof openProviders === "function"
        ? { label: "打开模型供应商设置", variant: "secondary", size: "sm", onClick: openProviders }
        : undefined;
      const emptyEl = kit.createEmptyState({
        title: "尚未读取到可选模型",
        description: state.modelOptionsError
          ? `读取模型列表失败：${state.modelOptionsError}`
          : "请先在官方「模型供应商」中配置可用模型，再添加到子代理模型池。",
        action: providerAction,
      });
      contentDisposers.push(() => emptyEl.dispose?.());
      emptyWrap.append(emptyEl);
    } else {
      const desc = state.remote?.entries.length > 0 && state.poolDirty
        ? "已清空当前列表，点击下方「保存模型池」后生效，子代理将改为跟随调用方的模型。"
        : "例如为日常实现和代码审查各选一个模型。未配置时，子代理跟随调用方的模型。";
      const emptyEl = kit.createEmptyState({
        title: "模型池为空",
        description: desc,
      });
      contentDisposers.push(() => emptyEl.dispose?.());
      emptyWrap.append(emptyEl);
    }
    poolBody.append(emptyWrap);
  } else {
    renderPoolRows({
      doc, kit, state, contentDisposers, render, isDisposed,
      refreshPoolDirty, syncPoolLiveState, effectiveDefault, active, poolBody,
    });
  }

  poolBody.append(poolIssueEl);

  if (state.entries.length > 0) {
    const poolHint = createNode(doc, "p", "ekdp-ac-hint");
    poolHint.append("支持拖动行手柄、点击上下箭头或按 Alt+↑ / ↓ 调整顺位。单个模型的能力与上下文上限请在 ");
    if (typeof openProviders === "function") {
      const link = doc.createElement("button");
      link.type = "button";
      link.className = "ekdp-ac-inline-link";
      link.textContent = "模型供应商";
      link.addEventListener("click", openProviders);
      contentDisposers.push(() => link.removeEventListener("click", openProviders));
      poolHint.append(link);
    } else {
      poolHint.append("模型供应商");
    }
    poolHint.append(" 中配置。");
    poolBody.append(poolHint);
  }

  const poolFootLeft = createNode(doc, "div", "ekdp-ac-foot-left ekdp-p-wrap");
  const status = createNode(doc, "span", "ekdp-ac-status");
  status.setAttribute("role", "status");
  poolFootLeft.append(status);
  const poolFootRight = createNode(doc, "div", "ekdp-ac-foot-right ekdp-p-wrap");
  const resetPoolBtn = kit.createButton({
    label: "放弃修改", variant: "ghost", size: "sm",
    onClick: () => {
      restorePoolDraft();
      state.banner = null;
      state.poolNotice = null;
      render();
    },
  });
  contentDisposers.push(() => resetPoolBtn.dispose?.());
  poolFootRight.append(resetPoolBtn);
  function updateFooter() {
    const notice = state.poolNotice;
    status.className = `ekdp-ac-status is-${notice?.tone ?? "neutral"}`;
    status.textContent = notice?.text ?? (state.poolDirty ? "未保存" : "");
    setButtonDisabled(resetPoolBtn, Boolean(state.saving) || !state.poolDirty);
  }
  updateFooter();
  poolFootRight.append(poolSaveBtn);

  const poolFoot = createNode(doc, "div", "ekdp-ac-foot-bar ekdp-p-row ekdp-p-wrap ekdp-p-between");
  poolFoot.append(poolFootLeft, poolFootRight);

  const poolCard = kit.createCard({ body: poolBody, footer: poolFoot });
  poolCard.classList.add("ekdp-ac-card");
  contentDisposers.push(() => poolCard.dispose?.());
  return poolCard;
}
