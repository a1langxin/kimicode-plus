import { summarizeModelCapabilities, hasCustomModelConfig } from "../model/models.js";
import { rowAlias, TABLE_MOUNT_ATTR } from "../services/host-table.js";
import { getPendingModel, pendingScopeFor } from "../services/pending-drafts.js";
import { formatSuggestionSummary } from "../services/suggestions.js";
import { CHEVRON_DOWN_PATHS, SLIDERS_ICON_PATHS, createNode, createSvgIcon, insertAfterNode, prependChild, setTextIfChanged } from "./dom.js";
import { button } from "./editor-form.js";
import { canUseSmartTools } from "./table-catalog.js";

export function indexRow(index, id, row, remove = false) {
  if (!id) return;
  if (remove) {
    const rows = index.get(id);
    rows?.delete(row);
    if (!rows?.size) index.delete(id);
  } else {
    if (!index.has(id)) index.set(id, new Set());
    index.get(id).add(row);
  }
}

export function createTableRows({ doc, stillMounted, recordFor, paint, editor, catalog, inline, projectTable, officialCompositions }) {
  const { paintCheckbox, paintToolbar, setCatalogPreview } = catalog;
  const { cancelRowSuggest, removeRowSuggestBar, runRowSuggest, scheduleRowSuggest } = inline;

  function createTail(ts, row, passive) {
    const node = row.node;
    const tail = passive ? createNode(doc, "span", "ekdp-mc-row-readonly") : button(doc, "ekdp-mc-row-btn", undefined, "", (event) => {
      event.stopPropagation?.();
      const current = ts.rows.get(node);
      if (!current || !stillMounted(ts)) return;
      editor.openEditor(ts, tail, current, [current.id]);
    });
    tail.setAttribute(TABLE_MOUNT_ATTR, "1");
    const label = passive ? tail : createNode(doc, "span", "ekdp-mc-row-btn-label");
    let dot;
    if (passive) tail.setAttribute("data-ekdp-mc-readonly", "1");
    else {
      tail.setAttribute("data-ekdp-mc-trigger", "1");
      tail.setAttribute("aria-expanded", "false");
      const caret = createNode(doc, "span", "ekdp-mc-row-caret");
      caret.append(createSvgIcon(doc, CHEVRON_DOWN_PATHS));
      dot = createNode(doc, "span", "ekdp-mc-row-dot");
      dot.setAttribute("aria-hidden", "true");
      tail.append(createSvgIcon(doc, SLIDERS_ICON_PATHS), label, dot, caret);
    }
    paint(tail);
    insertAfterNode(row.fields.action, tail);
    Object.assign(row, { tail, label, dot, passive });
  }

  function projectRow(ts, row) {
    const passive = ts.readonly && !ts.managed;
    if (!row.tail || row.passive !== passive) {
      if (editor.current?.row === row) editor.close(true);
      row.tail?.remove();
      createTail(ts, row, passive);
    }
    row.record = recordFor(ts, row);
    if (row.record.saved && !ts.readonly) ts.eligible.add(row);
    else {
      ts.eligible.delete(row);
      ts.selected.delete(row);
    }
    const pending = row.id ? getPendingModel(ts.form, pendingScopeFor(ts.providerId), row.id) : null;
    if (passive) {
      if (ts.statusCode === "new-form" && pending) {
        setTextIfChanged(row.label, "已配能力 · 待保存");
        row.tail.setAttribute("data-ekdp-mc-pending", "1");
        row.tail.title = `待随表单保存写入：${formatSuggestionSummary(pending)}`;
      } else {
        setTextIfChanged(row.label, ts.statusCode === "ambiguous" ? "只读（未唯一匹配）" : "保存后配置");
        row.tail.removeAttribute("data-ekdp-mc-pending");
        row.tail.title = ts.reason;
      }
      row.tail.setAttribute("data-ekdp-mc-readonly-status", ts.statusCode);
    } else {
      const summary = !row.record.saved && pending
        ? `待随保存写入：${formatSuggestionSummary(pending)}`
        : (row.record.reason || (row.record.slashReadbackLimited ? "含 / 模型（可写入）" : summarizeModelCapabilities(row.record.model, ts.managed)));
      setTextIfChanged(row.label, ts.managed ? "只读" : (!row.record.saved && pending ? "已配 · 待保存" : "能力与限制"));
      row.tail.setAttribute("data-ekdp-mc-summary", summary);
      row.tail.setAttribute("aria-label", `${row.id || "新模型"}的能力与限制，${summary}`);
      row.tail.title = summary;
      row.dot.hidden = ts.managed || (!pending && !hasCustomModelConfig(row.record.model));
    }
    row.select.setAttribute("aria-label", `选择模型 ${row.id}`);
    paintCheckbox(ts, row);
  }

  function handleRowInput(ts, row, identityMayChange) {
    if (!stillMounted(ts)) return;
    if (!identityMayChange) {
      projectRow(ts, row);
      return;
    }
    const id = String(row.fields.id.value ?? "").trim();
    if (id === row.id) return;
    cancelRowSuggest(row);
    removeRowSuggestBar(row);
    const priorAlias = rowAlias(row.id);
    const nextAlias = rowAlias(id);
    if (editor.current?.row === row || editor.current?.ids?.includes(row.id)) editor.close(true);
    if (row.dismissedId && row.dismissedId !== id) row.dismissedId = "";
    indexRow(ts.byId, row.id, row, true);
    indexRow(ts.aliases, priorAlias, row, true);
    row.id = id;
    ts.selected.delete(row);
    indexRow(ts.byId, id, row);
    indexRow(ts.aliases, nextAlias, row);
    const affected = new Set([row, ...(ts.aliases.get(priorAlias) ?? []), ...(ts.aliases.get(nextAlias) ?? [])]);
    for (const item of affected) projectRow(ts, item);
    paintToolbar(ts);
  }

  function addRow(ts, node, fields) {
    const selection = createNode(doc, "label", "ekdp-mc-sel");
    const select = createNode(doc, "input", "ekdp-mc-sel-input");
    select.type = "checkbox";
    selection.setAttribute(TABLE_MOUNT_ATTR, "1");
    selection.append(select);
    prependChild(node, selection);
    node.setAttribute("data-ekdp-mc-row", "1");
    const id = String(fields.id.value ?? "").trim();
    const row = {
      node, id, fields, selection, select,
      composingId: false, suggestTimer: null, suggestAbort: null, suggestSeq: 0,
      lastQueriedId: id, dismissedId: "", suggestBar: null, candidates: [], activeCandidateIdx: 0,
    };
    const startIdComposition = () => { row.composingId = true; };
    const endIdComposition = (event) => {
      row.composingId = false;
      handleRowInput(ts, row, true);
      if (canUseSmartTools(ts)) scheduleRowSuggest(ts, row);
      void event;
    };
    const idInput = (event) => {
      if (event.isComposing || row.composingId) return;
      handleRowInput(ts, row, true);
      if (canUseSmartTools(ts)) {
        const nextId = String(row.fields.id.value ?? "").trim();
        if (nextId.length < 2) {
          cancelRowSuggest(row);
          removeRowSuggestBar(row);
        } else if (nextId !== row.dismissedId) {
          scheduleRowSuggest(ts, row);
        }
      }
    };
    const idBlur = () => {
      if (row.composingId || !canUseSmartTools(ts)) return;
      const nextId = String(row.fields.id.value ?? "").trim();
      if (nextId.length >= 2 && nextId !== row.lastQueriedId && nextId !== row.dismissedId) {
        void runRowSuggest(ts, row);
      }
    };
    const contextInput = (event) => { if (!event.isComposing) handleRowInput(ts, row, false); };
    select.addEventListener("input", event => event.stopPropagation?.());
    select.addEventListener("change", event => {
      event.stopPropagation?.();
      setCatalogPreview(ts, null);
      if (select.checked && ts.eligible.has(row)) ts.selected.add(row);
      else ts.selected.delete(row);
      paintCheckbox(ts, row);
      paintToolbar(ts);
    });
    fields.id.addEventListener("input", idInput);
    fields.id.addEventListener("compositionstart", startIdComposition);
    fields.id.addEventListener("compositionend", endIdComposition);
    fields.id.addEventListener("blur", idBlur);
    fields.id.addEventListener("change", projectAfterIdentityChange);
    const startComposition = () => officialCompositions.add(fields.context);
    const endComposition = event => {
      officialCompositions.delete(fields.context);
      contextInput(event);
    };
    fields.context.addEventListener("input", contextInput);
    fields.context.addEventListener("compositionstart", startComposition);
    fields.context.addEventListener("compositionend", endComposition);
    function projectAfterIdentityChange(event) {
      idInput(event);
      if (stillMounted(ts)) projectTable(ts);
    }
    row.dispose = () => {
      cancelRowSuggest(row);
      removeRowSuggestBar(row);
      fields.id.removeEventListener("input", idInput);
      fields.id.removeEventListener("compositionstart", startIdComposition);
      fields.id.removeEventListener("compositionend", endIdComposition);
      fields.id.removeEventListener("blur", idBlur);
      fields.id.removeEventListener("change", projectAfterIdentityChange);
      fields.context.removeEventListener("input", contextInput);
      fields.context.removeEventListener("compositionstart", startComposition);
      fields.context.removeEventListener("compositionend", endComposition);
      row.selection.remove();
      row.tail?.remove();
      node.removeAttribute("data-ekdp-mc-row");
    };
    ts.rows.set(node, row);
    indexRow(ts.byId, id, row);
    indexRow(ts.aliases, rowAlias(id), row);
  }

  function reindex(ts, shape) {
    for (const [node, row] of ts.rows) {
      const current = shape.fields.get(node);
      if (current?.id === row.fields.id && current?.context === row.fields.context && current?.action === row.fields.action && current?.name === row.fields.name) continue;
      if (editor.current?.row === row) editor.close(true);
      indexRow(ts.byId, row.id, row, true);
      indexRow(ts.aliases, rowAlias(row.id), row, true);
      ts.eligible.delete(row);
      ts.selected.delete(row);
      ts.busyEligible.delete(row);
      ts.busySelected.delete(row);
      row.dispose();
      ts.rows.delete(node);
    }
    for (const [node, fields] of shape.fields) {
      const row = ts.rows.get(node);
      if (!row) addRow(ts, node, fields);
      else handleRowInput(ts, row, true);
    }
  }


  return { projectRow, handleRowInput, reindex };
}
