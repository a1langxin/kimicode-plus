import { el } from "./dom.js";
import { cleanModelDisplayName } from "../services/extbridge.js";
import { deriveModelSyncNotice } from "./panel-model.js";

export function buildModelsCard(ctx, store, snap, data, models) {
  const busy = Boolean(snap.busy);
    const injectEnabled = data.injectModels !== false;
    const syncMode = data.modelSyncMode === "selected" ? "selected" : "all";
    const savedSelectedIds = Array.isArray(data.selectedModelIds)
      ? data.selectedModelIds.filter(id => typeof id === "string" && id.trim())
      : [];
    const availableIds = new Set(models.map(m => m.id));
    const selectedSet = new Set(savedSelectedIds.filter(id => availableIds.has(id)));
    const activeInjectedCount = !injectEnabled
      ? 0
      : (syncMode === "selected" ? selectedSet.size : models.length);

    const injectCheck = el("input", {
      type: "checkbox",
      checked: injectEnabled,
      disabled: busy,
      onChange: e => void store.save({ injectModels: Boolean(e.target.checked) }),
    });

    const hideOfficialCheck = injectEnabled
      ? el(
          "label",
          { className: "kcp-eb-check" },
          el("input", {
            type: "checkbox",
            checked: Boolean(data.hideOfficialModels),
            disabled: busy,
            onChange: e => void store.save({ hideOfficialModels: Boolean(e.target.checked) }),
          }),
          "隐藏官方模型（仅显示 Kimi Code 导入的模型；不隐藏时官方模型在前，导入模型在后）",
        )
      : null;

    const modeAllRadio = el("input", {
      type: "radio",
      name: "kcp-eb-sync-mode",
      value: "all",
      checked: syncMode === "all",
      disabled: busy,
      onChange: () => {
        if (syncMode !== "all") void store.save({ modelSyncMode: "all" });
      },
    });
    const modeSelectedRadio = el("input", {
      type: "radio",
      name: "kcp-eb-sync-mode",
      value: "selected",
      checked: syncMode === "selected",
      disabled: busy,
      onChange: () => {
        if (syncMode !== "selected") {
          const initial = selectedSet.size > 0 ? [...selectedSet] : models.map(m => m.id);
          void store.save({ modelSyncMode: "selected", selectedModelIds: initial });
        }
      },
    });

    let modelPickerNode = null;
    if (injectEnabled && syncMode === "selected") {
      const selectAllBtn = el("button", {
        type: "button",
        className: "kcp-eb-btn kcp-eb-btn--xs",
        disabled: busy || models.length === 0 || selectedSet.size === models.length,
        text: "全选",
        onClick: () => void store.save({ modelSyncMode: "selected", selectedModelIds: models.map(m => m.id) }),
      });
      const clearAllBtn = el("button", {
        type: "button",
        className: "kcp-eb-btn kcp-eb-btn--xs",
        disabled: busy || selectedSet.size === 0,
        text: "清空",
        onClick: () => void store.save({ modelSyncMode: "selected", selectedModelIds: [] }),
      });
      const grid = el(
        "div",
        { className: "kcp-eb-model-grid" },
        ...models.map(m => {
          const clean = cleanModelDisplayName(m);
          const checked = selectedSet.has(m.id);
          return el(
            "label",
            { className: "kcp-eb-model-item", title: m.providerLabel ? `${clean} · ${m.providerLabel}` : clean },
            el("input", {
              type: "checkbox",
              checked,
              disabled: busy,
              onChange: e => {
                const next = new Set(selectedSet);
                if (e.target.checked) next.add(m.id);
                else next.delete(m.id);
                void store.save({ modelSyncMode: "selected", selectedModelIds: [...next] });
              },
            }),
            el("span", { className: "kcp-eb-model-name", text: clean }),
            m.providerLabel ? el("span", { className: "kcp-eb-model-prov", text: m.providerLabel }) : null,
          );
        }),
      );
      modelPickerNode = el(
        "div",
        { className: "kcp-eb-model-picker" },
        el(
          "div",
          { className: "kcp-eb-row" },
          el("span", {
            className: "kcp-eb-muted",
            text: models.length > 0
              ? `已勾选 ${selectedSet.size} / ${models.length} 个模型导入浏览器扩展侧边栏`
              : "暂未发现可用的 Kimi Code 模型",
          }),
          el("div", { className: "kcp-eb-actions" }, selectAllBtn, clearAllBtn),
        ),
        models.length > 0 ? grid : null,
        models.length > 0 && selectedSet.size === 0
          ? el("p", { className: "kcp-eb-muted", text: "未勾选任何模型时，侧边栏下拉框将仅保留官方模型。" })
          : null,
      );
    }

    const modeSection = injectEnabled
      ? el(
          "div",
          { className: "kcp-eb-mode-group" },
          el("span", { className: "kcp-eb-label", text: "模型导入方式" }),
          el(
            "div",
            { className: "kcp-eb-mode-options" },
            el("label", { className: "kcp-eb-check" }, modeAllRadio, `同步全部 Kimi Code 模型（与当前配置保持一致，共 ${models.length} 个）`),
            el("label", { className: "kcp-eb-check" }, modeSelectedRadio, "仅导入选定模型"),
          ),
          modelPickerNode,
        )
      : null;

    const currentTarget = data.overrideQuickActions || data.overrideOfficial ? (data.targetModelId || "") : "";
    const selectEl = el("select", {
      className: "kcp-eb-select",
      disabled: busy,
      onChange: e => {
        const val = e.target.value;
        if (!val) {
          void store.save({ targetModelId: "", overrideQuickActions: false, overrideOfficial: false });
        } else {
          void store.save({ targetModelId: val, overrideQuickActions: true });
        }
      },
    });
    selectEl.appendChild(el("option", {
      value: "",
      selected: !currentTarget,
      text: "官方默认（不替换网页划词，侧边栏仍可自由选择 kcp/ 模型）",
    }));
    for (const m of models) {
      const clean = cleanModelDisplayName(m);
      const recTag = m.id === data.recommendedModelId ? " · 推荐" : "";
      const prov = m.providerLabel ? ` · ${m.providerLabel}` : "";
      const proto = m.protocol && m.protocol !== "openai" ? ` [${m.protocol}]` : "";
      selectEl.appendChild(el("option", {
        value: m.id,
        selected: currentTarget === m.id,
        text: `${clean}${prov}${proto}${recTag}`,
      }));
    }
    if (currentTarget && !models.some(m => m.id === currentTarget)) {
      selectEl.appendChild(el("option", {
        value: currentTarget,
        selected: true,
        text: `${currentTarget}（已从 Kimi Code 移除）`,
      }));
    }

    const activeTarget = data.activeTargetModel;
    const unavailableBanner = (data.overrideQuickActions || data.overrideOfficial) && activeTarget && activeTarget.available === false
      ? el("div", {
          className: "kcp-eb-banner",
          dataset: { tone: "error" },
          text: `已选模型「${activeTarget.id}」当前不可用：划词/替换请求会直接报错，绝不静默回退扣官方额度，请改选其他模型或切回「官方默认」。`,
        })
      : null;

    const overrideOfficialCheck = currentTarget
      ? el(
          "label",
          { className: "kcp-eb-check" },
          el("input", {
            type: "checkbox",
            checked: Boolean(data.overrideOfficial),
            disabled: busy,
            onChange: e => void store.save({ overrideOfficial: Boolean(e.target.checked), targetModelId: currentTarget }),
          }),
          "同时设为浏览器扩展默认模型（覆盖官方默认模型）",
        )
      : null;

    const modelSyncNotice = deriveModelSyncNotice(data);
    const modelSyncBanner = modelSyncNotice
      ? el("div", {
          className: "kcp-eb-banner",
          dataset: { tone: modelSyncNotice.tone, ebSyncNotice: "true" },
          text: modelSyncNotice.text,
        })
      : null;

    const modelsCard = el(
      "div",
      { className: "kcp-eb-card" },
      el(
        "div",
        { className: "kcp-eb-head" },
        el("h4", {
          className: "kcp-eb-title",
          text: syncMode === "selected" && injectEnabled
            ? `Kimi Code 模型映射（已选 ${activeInjectedCount} / ${models.length} 个模型）`
            : `Kimi Code 模型映射（已发现 ${models.length} 个模型）`,
        }),
        el("span", { className: "kcp-eb-muted", text: "零重复录 Key · 关窗常驻在线" }),
      ),
      el(
        "label",
        { className: "kcp-eb-check" },
        injectCheck,
        "向浏览器扩展侧边栏下拉框注入 Kimi Code 模型（kcp/ 前缀）",
      ),
      hideOfficialCheck,
      modeSection,
      modelSyncBanner,
      el(
        "div",
        { className: "kcp-eb-field" },
        el("span", { className: "kcp-eb-label", text: "网页划词解释 / 翻译模型" }),
        selectEl,
        el("p", {
          className: "kcp-eb-muted",
          text: "支持 OpenAI / Kimi Code / Anthropic / OpenAI Responses / Gemini 全协议流式转发；kcp/managed:kimi-code 自动跟随多账号切换。",
        }),
      ),
      overrideOfficialCheck,
      unavailableBanner,
    );
  return modelsCard;
}
