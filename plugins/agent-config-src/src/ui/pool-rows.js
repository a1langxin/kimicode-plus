import { createNode, createSvgIcon } from "./shared.js";
import { resolveEffectiveDefaultModel } from "../model/models.js";
import { reorderList } from "../state/pool.js";

export function renderPoolRows({
  doc, kit, state, contentDisposers, render, isDisposed,
  refreshPoolDirty, syncPoolLiveState, effectiveDefault, active, poolBody,
}) {
  function movePoolEntry(id, delta) {
    const index = state.entries.findIndex((item) => item.id === id);
    const target = index + delta;
    if (index === -1 || target < 0 || target >= state.entries.length) return;
    const next = state.entries.slice();
    const [moved] = next.splice(index, 1);
    if (!moved) return;
    next.splice(target, 0, moved);
    state.entries = next;
    refreshPoolDirty();
    state.pendingFocusEntryId = id;
    render();
  }

  const poolList = createNode(doc, "div", "ekdp-ac-pool-list ekdp-p-col");
  poolList.setAttribute("role", "list");
  poolList.setAttribute("aria-label", "子代理模型优先级列表");

  const clearDropClasses = () => {
    for (const node of poolList.querySelectorAll(".ekdp-ac-pool-card")) {
      node.classList.remove("is-dragging", "is-drop-before", "is-drop-after");
    }
  };

  const createIconButton = ({ danger = false, disabled, label, title, icon, onClick }) => {
    const button = doc.createElement("button");
    button.type = "button";
    button.className = `ekdp-ac-icon-btn${danger ? " is-danger" : ""}`;
    button.disabled = disabled;
    button.setAttribute("aria-label", label);
    button.title = title;
    button.append(createSvgIcon(doc, icon));
    button.addEventListener("click", onClick);
    contentDisposers.push(() => button.removeEventListener("click", onClick));
    return button;
  };

  state.entries.forEach((entry, index) => {
    const trimmedKey = entry.key.trim();
    const isDefault = Boolean(trimmedKey) && trimmedKey === effectiveDefault;
    const card = doc.createElement("div");
    card.className = `ekdp-ac-pool-card${isDefault ? " is-default" : ""}`;
    card.setAttribute("role", "listitem");
    card.setAttribute("tabindex", "0");
    card.dataset.entryId = entry.id;

    const onDragStart = (event) => {
      if (state.saving) {
        event.preventDefault();
        return;
      }
      state.draggingId = entry.id;
      card.classList.add("is-dragging");
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", entry.id);
      }
    };
    const onDragOver = (event) => {
      if (!state.draggingId || state.draggingId === entry.id) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
      const rect = card.getBoundingClientRect();
      const position = event.clientY < rect.top + rect.height / 2 ? "before" : "after";
      state.dropTarget = { id: entry.id, position };
      card.classList.toggle("is-drop-before", position === "before");
      card.classList.toggle("is-drop-after", position === "after");
    };
    const onDragLeave = (event) => {
      if (!card.contains(event.relatedTarget)) {
        card.classList.remove("is-drop-before", "is-drop-after");
        if (state.dropTarget?.id === entry.id) state.dropTarget = null;
      }
    };
    const onDrop = (event) => {
      if (!state.draggingId) return;
      event.preventDefault();
      const sourceId = state.draggingId;
      const position = state.dropTarget?.id === entry.id ? state.dropTarget.position : "before";
      state.draggingId = null;
      state.dropTarget = null;
      clearDropClasses();
      if (sourceId && sourceId !== entry.id) {
        state.entries = reorderList(state.entries, sourceId, entry.id, position);
        refreshPoolDirty();
        render();
      }
    };
    const onDragEnd = () => {
      state.draggingId = null;
      state.dropTarget = null;
      clearDropClasses();
    };
    const onKeyDown = (event) => {
      if (event.altKey && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
        event.preventDefault();
        movePoolEntry(entry.id, event.key === "ArrowUp" ? -1 : 1);
      }
    };

    card.addEventListener("dragover", onDragOver);
    card.addEventListener("dragleave", onDragLeave);
    card.addEventListener("drop", onDrop);
    card.addEventListener("keydown", onKeyDown);
    contentDisposers.push(() => {
      card.removeEventListener("dragover", onDragOver);
      card.removeEventListener("dragleave", onDragLeave);
      card.removeEventListener("drop", onDrop);
      card.removeEventListener("keydown", onKeyDown);
    });

    const handle = createNode(doc, "div", "ekdp-ac-pool-handle");
    const grip = createNode(doc, "span", "ekdp-ac-grip");
    grip.draggable = !state.saving;
    grip.addEventListener("dragstart", onDragStart);
    grip.addEventListener("dragend", onDragEnd);
    grip.title = "拖动调整优先级顺位（也支持 Alt+↑ / ↓）";
    grip.setAttribute("aria-hidden", "true");
    grip.append(createSvgIcon(doc, "grip"));
    const rank = createNode(doc, "span", "ekdp-ac-rank");
    rank.title = `优先级第 ${index + 1} 位`;
    rank.textContent = String(index + 1);
    handle.append(grip, rank);

    const fields = createNode(doc, "div", "ekdp-ac-pool-fields");

    const modelWrap = createNode(doc, "div", "ekdp-ac-pool-model");
    const selectOptions = trimmedKey && !state.modelKeys.has(trimmedKey)
      ? [state.selectOptions[0], { value: trimmedKey, label: `${trimmedKey}（模型缺失）` }, ...state.selectOptions.slice(1)]
      : state.selectOptions;
    const modelSelect = kit.createSelect({
      value: entry.key,
      options: selectOptions,
      disabled: Boolean(state.saving),
      ariaLabel: `第 ${index + 1} 位子代理模型`,
      onChange: (nextKey) => {
        const wasDefault = entry.key.trim() && entry.key.trim() === effectiveDefault;
        if (entry.key !== nextKey) entry.effort = state.remote?.modelEfforts?.[nextKey] || "";
        entry.key = nextKey;
        if (wasDefault) {
          state.defaultModel = nextKey.trim();
        }
        refreshPoolDirty();
        render();
      },
    });
    contentDisposers.push(() => modelSelect.dispose?.());
    modelWrap.append(modelSelect);

    const descWrap = createNode(doc, "div", "ekdp-ac-pool-desc");
    const descInput = kit.createInput({
      value: entry.desc,
      placeholder: "用途说明（例如 日常实现 / 深度审查）",
      disabled: Boolean(state.saving),
      ariaLabel: `${entry.key || "模型"} 的用途说明`,
      onInput: (nextVal) => {
        entry.desc = nextVal;
        refreshPoolDirty();
        syncPoolLiveState();
      },
    });
    contentDisposers.push(() => descInput.dispose?.());
    descWrap.append(descInput);

    const effortWrap = createNode(doc, "div", "ekdp-ac-pool-effort");
    const declared = state.remote?.effortOptions?.[trimmedKey];
    const levels = active && Array.isArray(declared) ? declared : [];
    const base = state.remote?.modelDefaults?.[trimmedKey];
    const options = [{ value: "", label: base ? `模型默认（${base}）` : "模型默认" }, ...levels.map(level => ({
      value: level, label: `固定 ${level[0].toUpperCase()}${level.slice(1)}`,
    }))];
    if (entry.effort && !levels.includes(entry.effort)) {
      const reason = !active ? "未生效" : levels.length ? "已不支持" : "档位待核对";
      options.push({ value: entry.effort, label: `${entry.effort}（${reason}）` });
    }
    const effortSelect = kit.createSelect({
      value: entry.effort || "", options,
      ariaLabel: `${trimmedKey || "模型"} 的思考强度`,
      disabled: Boolean(state.saving) || (!levels.length && !entry.effort),
      onChange: level => {
        if (level && !levels.includes(level)) return;
        entry.effort = level;
        refreshPoolDirty();
        syncPoolLiveState();
      },
    });
    contentDisposers.push(() => effortSelect.dispose?.());
    effortWrap.append(createNode(doc, "span", "ekdp-ac-toolbar-label", "思考强度"), effortSelect);
    if (active && trimmedKey && !levels.length) {
      const message = state.modelKeys.has(trimmedKey) ? "请在模型管理中配置可选档位" : "请核对供应商和模型编号";
      const help = createNode(doc, "span", "ekdp-ac-purpose", message);
      help.id = `${entry.id}-effort-help`;
      effortSelect.setAttribute("aria-describedby", help.id);
      effortWrap.append(help);
    }
    fields.append(modelWrap, descWrap, effortWrap);

    const actions = createNode(doc, "div", "ekdp-ac-pool-actions");

    if (isDefault) {
      const defBadge = kit.createBadge({ label: "默认", tone: "info" });
      defBadge.title = "当前默认子代理模型";
      contentDisposers.push(() => defBadge.dispose?.());
      actions.append(defBadge);
    } else {
      const setDefBtn = kit.createButton({
        label: "设为默认",
        variant: "ghost",
        size: "sm",
        disabled: Boolean(state.saving) || !trimmedKey,
        ariaLabel: `将 ${trimmedKey || "当前模型"} 设为默认`,
        onClick: () => {
          state.defaultModel = trimmedKey;
          refreshPoolDirty();
          render();
        },
      });
      setDefBtn.classList.add("ekdp-ac-default-btn");
      contentDisposers.push(() => setDefBtn.dispose?.());
      actions.append(setDefBtn);
    }

    const upBtn = createIconButton({
      disabled: Boolean(state.saving) || index === 0,
      label: "上移优先级", title: "上移优先级 (Alt+↑)", icon: "up",
      onClick: () => movePoolEntry(entry.id, -1),
    });

    const downBtn = createIconButton({
      disabled: Boolean(state.saving) || index === state.entries.length - 1,
      label: "下移优先级", title: "下移优先级 (Alt+↓)", icon: "down",
      onClick: () => movePoolEntry(entry.id, 1),
    });

    const onDel = () => {
      state.entries = state.entries.filter((item) => item.id !== entry.id);
      if (state.defaultModel === entry.key.trim()) {
        state.defaultModel = resolveEffectiveDefaultModel(state.entries, "");
      }
      refreshPoolDirty();
      render();
    };
    const delBtn = createIconButton({
      danger: true, disabled: Boolean(state.saving),
      label: "移除这个模型", title: "移除这个模型", icon: "trash", onClick: onDel,
    });

    actions.append(upBtn, downBtn, delBtn);
    card.append(handle, fields, actions);
    poolList.append(card);
  });

  poolBody.append(poolList);

  if (state.pendingFocusEntryId) {
    const focusId = state.pendingFocusEntryId;
    state.pendingFocusEntryId = null;
    const targetCard = poolList.querySelector(`.ekdp-ac-pool-card[data-entry-id="${focusId}"]`);
    if (targetCard) {
      queueMicrotask(() => {
        if (!isDisposed() && targetCard.isConnected) targetCard.focus();
      });
    }
  }
}
