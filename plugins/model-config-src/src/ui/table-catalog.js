import { describeChanges, describeReadback } from "../model/draft.js";
import { readFormConnectionInfo, setNativeInputValue, TABLE_MOUNT_ATTR } from "../services/host-table.js";
import { pendingScopeFor, setPendingModel } from "../services/pending-drafts.js";
import { buildCatalogBackfillEdit, formatCatalogFreshness, formatSuggestionSummary, loadCatalogSuggestions, refreshPublicCatalog, suggestionToPendingEdit } from "../services/suggestions.js";
import { createNode, errorMessage, insertBeforeNode, setTextIfChanged } from "./dom.js";
import { button } from "./editor-form.js";

export const isNewForm = ts => ts.statusCode === "new-form";
export const canUseSmartTools = ts => ts.smart && !ts.managed && (!ts.readonly || isNewForm(ts));

export function createTableCatalog({ ctx, doc, store, stillMounted, projectRow, paint, editor, closeDiscoverDrawer, runDiscoverModels }) {
  const { close, liveTargets, write, openEditor } = editor;

  function feedback(ts, text, tone = "") {
    setTextIfChanged(ts.status, text);
    ts.status.dataset.tone = tone;
  }

  function updateCatalogAge(ts, status) {
    if (!ts?.catalogAge || !status) return;
    setTextIfChanged(ts.catalogAge, formatCatalogFreshness(status));
    ts.catalogAge.hidden = false;
  }

  function paintSelection(ts) {
    for (const row of ts.rows.values()) paintCheckbox(ts, row);
    paintToolbar(ts);
  }

  function nonEmptyRows(ts) {
    return [...ts.rows.values()].filter(row => Boolean(row.id));
  }

  function paintToolbar(ts) {
    const newFormMode = isNewForm(ts);
    if (ts.selecting && !newFormMode) ts.table.setAttribute("data-ekdp-mc-selecting", "1");
    else ts.table.removeAttribute("data-ekdp-mc-selecting");
    ts.headSel.hidden = !ts.selecting || newFormMode;
    ts.batchToggle.hidden = newFormMode;
    ts.selectAll.hidden = ts.batchEdit.hidden = !ts.selecting || newFormMode;
    const selected = ts.selected.size;
    const affected = newFormMode ? nonEmptyRows(ts) : (ts.selecting ? [...ts.selected] : [...ts.eligible]);
    const busy = ts.selecting ? ts.busySelected : ts.busyEligible;
    const catalogBusy = Boolean(ts.catalog || ts.discovering || ts.refreshingCatalog);
    ts.discoverBtn.hidden = ts.refreshCatalogBtn.hidden = !canUseSmartTools(ts);
    ts.discoverBtn.disabled = catalogBusy;
    ts.refreshCatalogBtn.disabled = catalogBusy;
    ts.backfill.disabled = ts.previewCatalog.disabled = catalogBusy || (newFormMode && !canUseSmartTools(ts)) || !affected.length || Boolean(busy.size);
    ts.applyCatalog.disabled = catalogBusy || Boolean(busy.size);
    ts.batchEdit.disabled = !selected || catalogBusy || Boolean(ts.busySelected.size);
    ts.selectAll.disabled = !ts.eligible.size || catalogBusy;
    ts.batchToggle.disabled = catalogBusy;
    setTextIfChanged(ts.batchToggle, ts.selecting ? "退出批量配置" : "批量配置");
    setTextIfChanged(ts.selectionCount, ts.selecting && !newFormMode ? `已选 ${selected} 个模型` : "");
  }

  function paintCheckbox(ts, row) {
    const busy = ts.eligible.has(row) && store.isBusy([row.record.writeKey]);
    if (busy) ts.busyEligible.add(row);
    else ts.busyEligible.delete(row);
    if (busy && ts.selected.has(row)) ts.busySelected.add(row);
    else ts.busySelected.delete(row);
    row.selection.hidden = !ts.selecting || isNewForm(ts);
    row.select.disabled = !ts.eligible.has(row) || Boolean(ts.catalog);
    row.select.checked = ts.selected.has(row);
    if (ts.eligible.has(row)) row.selection.removeAttribute("data-empty");
    else row.selection.setAttribute("data-empty", "1");
  }

  function setCatalogPreview(ts, plan) {
    ts.plan = plan;
    ts.preview.hidden = !plan;
    ts.previewList.replaceChildren(...(plan?.changes ?? []).map(change => createNode(doc, "li", "", change)));
  }

  async function runRefreshCatalog(ts) {
    if (!stillMounted(ts) || ts.refreshingCatalog) return;
    const controller = new AbortController();
    ts.refreshingCatalog = controller;
    paintToolbar(ts);
    feedback(ts, "正在更新公共模型库（models.dev + OpenRouter）…");
    try {
      const status = await refreshPublicCatalog(ctx.core, controller.signal);
      if (!stillMounted(ts)) return;
      updateCatalogAge(ts, status);
      const failed = status?.sources?.filter(source => source.lastError) ?? [];
      if (failed.length) {
        const names = failed.map(source => source.id === "openrouter" ? "OpenRouter" : source.id).join("、");
        const retained = failed.some(source => source.modelCount > 0) ? "，已保留旧缓存" : "";
        feedback(ts, `${names} 更新失败${retained}；其他来源已更新（共收录 ${status.modelCount ?? 0} 个规范模型）。`, "error");
      } else {
        feedback(ts, `公共模型库已更新（共收录 ${status?.modelCount ?? 0} 个规范模型）。`, "ok");
      }
    } catch (error) {
      if (stillMounted(ts)) {
        feedback(ts, `更新模型库失败（已保留旧缓存）：${errorMessage(error)}`, "error");
      }
    } finally {
      ts.refreshingCatalog = null;
      if (stillMounted(ts)) paintToolbar(ts);
    }
  }

  async function catalogBackfill(ts, previewOnly = false, plan = null) {
    if (!stillMounted(ts) || ts.catalog || !close()) return;
    const newFormMode = isNewForm(ts);
    if (newFormMode && !canUseSmartTools(ts)) return;
    const rows = newFormMode ? nonEmptyRows(ts) : [...(ts.selecting ? ts.selected : ts.eligible)];
    const ids = rows.map(row => row.id);
    const requested = new Set(ids);
    const providerId = ts.providerId;
    if (!newFormMode && plan && (plan.generation !== store.snapshot.generation || plan.providerId !== providerId
      || plan.ids.length !== ids.length || plan.ids.some(id => !requested.has(id)))) {
      setCatalogPreview(ts, null);
      feedback(ts, "模型或所选范围已变化。请重新预览目录建议。", "error");
      return;
    }
    if (!ids.length) return;
    if (!newFormMode && !liveTargets(ts, providerId, ids)) return;

    const release = newFormMode ? () => {} : store.lock(ids.map(id => `${providerId}/${id}`));
    if (!release) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12_000);
    ts.catalog = controller;
    if (!plan) setCatalogPreview(ts, null);
    paintSelection(ts);
    ts.backfill.setAttribute("aria-busy", "true");
    if (!plan) feedback(ts, "正在匹配公共模型库建议…");
    try {
      let edits = plan?.edits;
      if (!edits) {
        const conn = ts.smart ? readFormConnectionInfo(ts.form) : null;
        const suggestions = await loadCatalogSuggestions(
          ctx.core,
          providerId,
          ids.map(id => (providerId ? `${providerId}/${id}` : id)),
          controller.signal,
          conn,
        );
        if (!stillMounted(ts) || controller.signal.aborted) return;
        edits = new Map();
        const changes = [];
        if (newFormMode) {
          for (const row of rows) {
            const suggestion = suggestions[row.id];
            const edit = suggestionToPendingEdit(suggestion);
            if (Object.keys(edit).length) {
              edits.set(row.id, edit);
              changes.push(`${row.id}：${formatSuggestionSummary(suggestion)}`);
            }
          }
        } else {
          const current = liveTargets(ts, providerId, ids);
          if (!current) return;
          for (const [id, { record }] of current) {
            const suggestion = Object.hasOwn(suggestions, id) ? suggestions[id] : suggestions[record.writeKey];
            const edit = buildCatalogBackfillEdit(record.model, suggestion);
            if (Object.keys(edit).length) {
              edits.set(id, edit);
              changes.push(`${id}：${describeChanges(record.model, edit).join("、")}`);
            }
          }
        }
        if (previewOnly && edits.size) {
          setCatalogPreview(ts, { ids, providerId, edits, changes, generation: store.snapshot.generation });
          feedback(ts, `可预览 ${edits.size} 个模型的目录建议。`);
          return;
        }
      }
      if (!edits.size) {
        feedback(ts, "公共模型库没有可套用的新建议。", "ok");
        return;
      }
      if (newFormMode) {
        const scopeKey = pendingScopeFor("");
        for (const row of rows) {
          const edit = edits.get(row.id);
          if (!edit) continue;
          if (Number.isSafeInteger(edit.max_context_size) && edit.max_context_size > 0) {
            setNativeInputValue(row.fields.context, edit.max_context_size);
          }
          setPendingModel(ts.form, scopeKey, row.id, edit);
          projectRow(ts, row);
        }
        setCatalogPreview(ts, null);
        feedback(ts, `已为 ${edits.size} 个未保存模型填入推荐能力，点击官方表单「保存」生效。`, "ok");
        return;
      }
      feedback(ts, `正在套用 ${edits.size} 个模型的目录建议。`);
      const result = await write(ts, providerId, [...edits.keys()], edits, true);
      if (!result.validRows) return;
      const summaries = [...result.validRows].slice(0, 3).map(([id, { record }]) => {
        const saved = result.receipt.get(record.writeKey) ?? (result.refreshed ? record.model : null);
        return saved ? `${id} ${describeReadback(saved)}` : "";
      }).filter(Boolean);
      ts.selecting = false;
      ts.selected.clear();
      setCatalogPreview(ts, null);
      feedback(ts, `已按公共模型目录补全 ${edits.size} 个模型。${summaries.join(" ") || "当前无法读回核对，可刷新后查看。"}`, "ok");
    } catch (error) {
      if (stillMounted(ts)) feedback(ts, `按目录补全失败。保留现有选择，可重试。${errorMessage(error)}`, "error");
    } finally {
      clearTimeout(timeout);
      ts.catalog = null;
      release();
      if (stillMounted(ts)) {
        ts.backfill.removeAttribute("aria-busy");
        paintSelection(ts);
      }
    }
  }

  function createToolbar(ts) {
    ts.status = createNode(doc, "span", "ekdp-mc-tb-status");
    ts.status.setAttribute("role", "status");
    ts.selectionCount = createNode(doc, "span", "ekdp-mc-d-meta");
    ts.catalogAge = createNode(doc, "span", "ekdp-mc-catalog-age");
    ts.catalogAge.hidden = true;
    ts.discoverBtn = button(doc, "ekdp-mc-tb-btn ekdp-mc-tb-btn--primary", "拉取并匹配模型", "discover", () => void runDiscoverModels(ts));
    ts.previewCatalog = button(doc, "ekdp-mc-tb-btn", "预览目录建议", "preview-backfill", () => void catalogBackfill(ts, true));
    ts.backfill = button(doc, "ekdp-mc-tb-btn", "直接按目录补全", "backfill", () => void catalogBackfill(ts));
    ts.refreshCatalogBtn = button(doc, "ekdp-mc-tb-btn", "更新模型库", "refresh-catalog", () => void runRefreshCatalog(ts));
    ts.batchToggle = button(doc, "ekdp-mc-tb-btn", "批量配置", "batch-toggle", () => {
      if (editor.current?.batch && !close()) return;
      setCatalogPreview(ts, null);
      closeDiscoverDrawer(ts);
      ts.selecting = !ts.selecting;
      if (!ts.selecting) ts.selected.clear();
      paintSelection(ts);
    });
    ts.selectAll = button(doc, "ekdp-mc-tb-btn", "全选已保存", "select-all", () => {
      setCatalogPreview(ts, null);
      ts.selected = new Set(ts.eligible);
      paintSelection(ts);
    });
    ts.batchEdit = button(doc, "ekdp-mc-d-primary", "编辑能力模板", "batch-edit", () => {
      if (!ts.selecting || !ts.selected.size) return;
      const ids = [...ts.selected].map(row => row.id);
      openEditor(ts, ts.batchEdit, null, ids, true);
    });
    ts.batchEdit.setAttribute("aria-expanded", "false");
    const toolbar = createNode(doc, "div", "ekdp-mc-table-toolbar");
    toolbar.setAttribute(TABLE_MOUNT_ATTR, "1");
    toolbar.setAttribute("role", "group");
    toolbar.setAttribute("aria-label", "模型能力与批量配置");
    paint(toolbar);
    toolbar.append(
      ts.status,
      ts.selectionCount,
      ts.discoverBtn,
      ts.previewCatalog,
      ts.backfill,
      ts.batchToggle,
      ts.selectAll,
      ts.batchEdit,
      ts.refreshCatalogBtn,
      ts.catalogAge,
    );
    insertBeforeNode(ts.table, toolbar);
    ts.toolbar = toolbar;

    ts.preview = createNode(doc, "section", "ekdp-mc-drawer ekdp-mc-catalog-preview");
    ts.preview.setAttribute(TABLE_MOUNT_ATTR, "1");
    ts.preview.hidden = true;
    paint(ts.preview);
    ts.previewList = createNode(doc, "ul", "ekdp-mc-catalog-changes");
    const buttons = createNode(doc, "div", "ekdp-mc-d-actions");
    ts.applyCatalog = button(doc, "ekdp-mc-d-primary", "应用目录建议", "apply-backfill", () => {
      if (ts.plan) void catalogBackfill(ts, false, ts.plan);
    });
    buttons.append(ts.applyCatalog, button(doc, "ekdp-mc-d-quiet", "关闭预览", "", () => setCatalogPreview(ts, null)));
    ts.preview.append(createNode(doc, "p", "ekdp-mc-d-meta", "来源：models.dev 公共模型目录 / OpenRouter"), ts.previewList, buttons);
    ts.toolbar.append(ts.preview);

    ts.discoverDrawer = createNode(doc, "section", "ekdp-mc-drawer ekdp-mc-discover-drawer");
    ts.discoverDrawer.setAttribute(TABLE_MOUNT_ATTR, "1");
    ts.discoverDrawer.setAttribute("data-ekdp-mc-discover-drawer", "1");
    ts.discoverDrawer.hidden = true;
    for (const ev of ["input", "change"]) ts.discoverDrawer.addEventListener(ev, e => e.stopPropagation?.());
    paint(ts.discoverDrawer);
    ts.toolbar.append(ts.discoverDrawer);
  }

  return { feedback, updateCatalogAge, paintSelection, paintToolbar, paintCheckbox, setCatalogPreview, createToolbar };
}
