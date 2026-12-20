import { readFormConnectionInfo, setNativeInputValue, TABLE_MOUNT_ATTR } from "../services/host-table.js";
import { pendingScopeFor, setPendingModel } from "../services/pending-drafts.js";
import { buildCatalogBackfillEdit, formatSuggestionSummary, loadModelPreviewCandidates, suggestionToPendingEdit } from "../services/suggestions.js";
import { createNode, errorMessage } from "./dom.js";
import { button } from "./editor-form.js";

export function createSourceBadge(doc, matchLevel, sourceLabel) {
  const badge = createNode(doc, "span", "ekdp-mc-source-badge", sourceLabel || "目录匹配");
  if (matchLevel) badge.dataset.level = matchLevel;
  return badge;
}
const INLINE_SUGGEST_DEBOUNCE_MS = 350;

export function createInlineSuggestions({ ctx, doc, store, stillMounted, paint, handleRowInput, recordFor, write, feedback, projectRow, canUseSmartTools, updateCatalogAge }) {
  function removeRowSuggestBar(row) {
    if (row.suggestBar) {
      row.suggestBar.remove();
      row.suggestBar = null;
    }
    row.candidates = [];
    row.activeCandidateIdx = 0;
  }

  function cancelRowSuggest(row) {
    if (row.suggestTimer) {
      clearTimeout(row.suggestTimer);
      row.suggestTimer = null;
    }
    if (row.suggestAbort) {
      row.suggestAbort.abort();
      row.suggestAbort = null;
    }
  }

  function scheduleRowSuggest(ts, row, delay = INLINE_SUGGEST_DEBOUNCE_MS) {
    cancelRowSuggest(row);
    row.suggestTimer = setTimeout(() => {
      row.suggestTimer = null;
      void runRowSuggest(ts, row);
    }, delay);
  }

  async function applyInlineCandidate(ts, row, candidate, { updateDisplayName = false, replaceModelId = false } = {}) {
    if (!stillMounted(ts) || !row.node.isConnected || !candidate?.suggestion) return;
    const typedId = String(row.fields.id.value ?? "").trim();
    if (!typedId) return;

    let effectiveId = typedId;
    const scopeKey = pendingScopeFor(ts.providerId);
    if (replaceModelId && candidate.canonicalId && candidate.canonicalId !== typedId) {
      setNativeInputValue(row.fields.id, candidate.canonicalId);
      effectiveId = candidate.canonicalId;
      handleRowInput(ts, row, true);
    }

    if (updateDisplayName && row.fields.name && candidate.displayName) {
      setNativeInputValue(row.fields.name, candidate.displayName);
    }

    const latestRecord = recordFor(ts, row);
    const canDirectSave = Boolean(latestRecord.saved && !ts.readonly && effectiveId === typedId);
    if (canDirectSave) {
      const edit = buildCatalogBackfillEdit(latestRecord.model, candidate.suggestion, { overwriteManual: true });
      if (Object.keys(edit).length > 0) {
        const release = store.lock([latestRecord.writeKey]);
        if (!release) {
          feedback(ts, "模型正在保存，请稍后重试。", "error");
          return;
        }
        try {
          const result = await write(ts, ts.providerId, [effectiveId], new Map([[effectiveId, edit]]), false);
          if (!result.validRows) return;
          feedback(ts, `已为 ${effectiveId} 应用推荐能力（${candidate.sourceLabel || "模型库"}）。`, "ok");
        } catch (err) {
          feedback(ts, `应用推荐能力失败：${errorMessage(err)}`, "error");
          return;
        } finally {
          release();
        }
      }
    } else {
      const pendingEdit = suggestionToPendingEdit(candidate.suggestion);
      if (Number.isSafeInteger(pendingEdit.max_context_size) && pendingEdit.max_context_size > 0) {
        setNativeInputValue(row.fields.context, pendingEdit.max_context_size);
      }
      setPendingModel(ts.form, scopeKey, effectiveId, pendingEdit);
      projectRow(ts, row);
      feedback(ts, `已为 ${effectiveId} 填入推荐能力，点击官方表单「保存」即可生效。`, "ok");
    }

    row.dismissedId = effectiveId;
    removeRowSuggestBar(row);
  }

  function renderRowSuggestBar(ts, row, typedId) {
    if (!stillMounted(ts) || !row.node.isConnected || !row.candidates?.length) {
      removeRowSuggestBar(row);
      return;
    }
    const active = row.candidates[row.activeCandidateIdx] ?? row.candidates[0];
    if (!active) {
      removeRowSuggestBar(row);
      return;
    }

    if (!row.suggestBar) {
      const bar = createNode(doc, "div", "ekdp-mc-inline-suggest");
      bar.setAttribute(TABLE_MOUNT_ATTR, "1");
      bar.setAttribute("data-ekdp-mc-inline-suggest", "1");
      bar.setAttribute("role", "region");
      bar.setAttribute("aria-label", "模型能力自动推荐");
      for (const ev of ["input", "change"]) bar.addEventListener(ev, e => e.stopPropagation?.());
      paint(bar);
      row.suggestBar = bar;
      row.node.append(bar);
    }

    const bar = row.suggestBar;
    bar.replaceChildren();

    if (row.candidates.length > 1) {
      const chips = createNode(doc, "div", "ekdp-mc-inline-candidates");
      row.candidates.forEach((cand, idx) => {
        const chip = button(
          doc,
          `ekdp-mc-inline-chip${idx === row.activeCandidateIdx ? " is-active" : ""}`,
          cand.displayName || cand.canonicalId,
          "",
          (ev) => {
            ev.stopPropagation?.();
            row.activeCandidateIdx = idx;
            renderRowSuggestBar(ts, row, typedId);
          },
        );
        chip.setAttribute("data-ekdp-mc-candidate-idx", String(idx));
        chip.setAttribute("aria-pressed", String(idx === row.activeCandidateIdx));
        chips.append(chip);
      });
      bar.append(chips);
    }

    const head = createNode(doc, "div", "ekdp-mc-inline-head");
    const titleWrap = createNode(doc, "div", "ekdp-mc-inline-title-wrap");
    titleWrap.append(
      createNode(doc, "span", "ekdp-mc-inline-title", `匹配推荐：${active.displayName || active.canonicalId}`),
      createSourceBadge(doc, active.matchLevel, active.sourceLabel),
    );
    head.append(titleWrap);
    bar.append(head);

    const summary = createNode(doc, "p", "ekdp-mc-inline-summary", formatSuggestionSummary(active.suggestion));
    bar.append(summary);

    const actions = createNode(doc, "div", "ekdp-mc-inline-actions");
    let replaceCheck = null;
    if (active.canonicalId && active.canonicalId !== typedId) {
      const checkLabel = createNode(doc, "label", "ekdp-mc-inline-check");
      replaceCheck = createNode(doc, "input");
      replaceCheck.type = "checkbox";
      replaceCheck.checked = false;
      replaceCheck.setAttribute("data-ekdp-mc-replace-id", "1");
      checkLabel.append(replaceCheck, createNode(doc, "span", "", `同时替换为标准 ID (${active.canonicalId})`));
      actions.append(checkLabel);
    }

    const btnCaps = button(doc, "ekdp-mc-d-primary", "仅填能力", "inline-apply-caps", (ev) => {
      ev.stopPropagation?.();
      void applyInlineCandidate(ts, row, active, { updateDisplayName: false, replaceModelId: false });
    });
    const btnWithName = button(doc, "ekdp-mc-tb-btn", "填能力并更新显示名", "inline-apply-name", (ev) => {
      ev.stopPropagation?.();
      void applyInlineCandidate(ts, row, active, {
        updateDisplayName: true,
        replaceModelId: Boolean(replaceCheck?.checked),
      });
    });
    const btnDismiss = button(doc, "ekdp-mc-d-quiet", "忽略", "inline-dismiss", (ev) => {
      ev.stopPropagation?.();
      row.dismissedId = typedId;
      removeRowSuggestBar(row);
    });
    actions.append(btnCaps, btnWithName, btnDismiss);
    bar.append(actions);
  }

  async function runRowSuggest(ts, row) {
    if (!stillMounted(ts) || !row.node.isConnected || !canUseSmartTools(ts)) {
      removeRowSuggestBar(row);
      return;
    }
    const typedId = String(row.fields.id.value ?? "").trim();
    if (typedId.length < 2 || typedId === row.dismissedId) {
      removeRowSuggestBar(row);
      return;
    }
    cancelRowSuggest(row);
    const seq = ++row.suggestSeq;
    row.lastQueriedId = typedId;
    const controller = new AbortController();
    row.suggestAbort = controller;
    try {
      const conn = readFormConnectionInfo(ts.form);
      const res = await loadModelPreviewCandidates(ctx.core, {
        providerId: ts.providerId,
        baseUrl: conn.baseUrl,
        protocol: conn.type,
        modelId: typedId,
      }, controller.signal);
      if (controller.signal.aborted || !stillMounted(ts) || !row.node.isConnected || row.suggestSeq !== seq) return;
      if (String(row.fields.id.value ?? "").trim() !== typedId) return;
      if (res.catalogStatus) updateCatalogAge(ts, res.catalogStatus);
      const candidates = res.candidates.filter(c => c?.suggestion && Object.keys(c.suggestion).length > 0);
      if (!candidates.length) {
        removeRowSuggestBar(row);
        return;
      }
      row.candidates = candidates;
      row.activeCandidateIdx = 0;
      renderRowSuggestBar(ts, row, typedId);
    } catch {
      if (!controller.signal.aborted && stillMounted(ts)) ctx.log?.("warn", "模型能力预览不可用。");
    } finally {
      if (row.suggestAbort === controller) row.suggestAbort = null;
    }
  }

  return { cancelRowSuggest, removeRowSuggestBar, runRowSuggest, scheduleRowSuggest };
}
