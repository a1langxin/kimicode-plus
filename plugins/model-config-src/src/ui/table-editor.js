import { normalizeModelItem } from "../model/models.js";
import { describeReadback } from "../model/draft.js";
import { findHostTable, inspectHostRow, inspectHostTable, rowAlias, setNativeInputValue, TABLE_MOUNT_ATTR } from "../services/host-table.js";
import { getPendingModel, pendingScopeFor } from "../services/pending-drafts.js";
import { createNode, insertAfterNode } from "./dom.js";
import { button, createEditorForm } from "./editor-form.js";
import { indexRow } from "./table-rows.js";

const UNKNOWN_TABLE = "无法确认官方模型表的列或模型 ID，已停用行内编辑。请打开模型能力总览。";
const activeDrawerIds = new WeakMap();
let nextDrawer = 0;

function takeDrawerId(doc) {
  let ids = activeDrawerIds.get(doc);
  if (!ids) {
    ids = new Set();
    activeDrawerIds.set(doc, ids);
  }
  let id = "ekdp-mc-drawer";
  while (ids.has(id) || doc.querySelector?.(`#${id}`)) id = `ekdp-mc-drawer-${++nextDrawer}`;
  ids.add(id);
  return { id, release: () => ids.delete(id) };
}

export function createTableEditor({ ctx, doc, container, scope, store, sync, stillMounted, resolution, recordFor, paint, onOpen, feedback, paintSelection, officialCompositions }) {
  let opened;

  function close(force = false) {
    if (!opened) return true;
    if (!force && (opened.editor?.isSaving || opened.editor?.isComposing)) return false;
    if (!force && opened.editor?.isDirty) {
      opened.editor.promptUnsaved();
      return false;
    }
    const drawer = opened;
    opened = null;
    drawer.editor?.dispose();
    drawer.trigger.setAttribute("aria-expanded", "false");
    drawer.trigger.removeAttribute("aria-controls");
    drawer.node.remove();
    drawer.releaseId();
    if (!force && drawer.trigger.isConnected) drawer.trigger.focus?.();
    return true;
  }

  function mountDrawer(ts, trigger, row, batch) {
    const identity = takeDrawerId(doc);
    const node = createNode(doc, "div", "ekdp-mc-drawer");
    node.id = identity.id;
    node.setAttribute("role", "region");
    node.setAttribute("aria-label", batch ? "批量能力模板" : "能力与限制");
    node.setAttribute(TABLE_MOUNT_ATTR, "1");
    if (batch) node.setAttribute("data-ekdp-mc-batch", "1");
    for (const event of ["input", "change"]) node.addEventListener(event, e => e.stopPropagation?.());
    paint(node);
    trigger.setAttribute("aria-expanded", "true");
    trigger.setAttribute("aria-controls", identity.id);
    if (row) row.node.append(node);
    else insertAfterNode(ts.toolbar, node);
    opened = { node, trigger, row, batch, releaseId: identity.release };
    return opened;
  }

  function openInfo(ts, row, text) {
    const drawer = mountDrawer(ts, row.tail, row, false);
    drawer.node.append(createNode(doc, "p", "ekdp-mc-d-notice", text),
      button(doc, "ekdp-mc-d-quiet", "打开模型能力总览", "", () => void onOpen()),
      button(doc, "ekdp-mc-d-quiet", "收起", "close", () => close()));
  }

  function liveTargets(ts, providerId, ids, writable = true) {
    if (!stillMounted(ts)) return null;
    const candidate = findHostTable(container, scope);
    if (candidate?.table !== ts.table) return null;
    const shape = inspectHostTable(ts.table);
    if (!shape || shape.head !== ts.head || shape.hasName !== ts.hasName || (writable && shape.nativeReadonly)) return null;
    const live = new Map();
    const byId = new Map();
    const aliases = new Map();
    for (const [node, fields] of shape.fields) {
      const id = String(fields.id.value ?? "").trim();
      if (id) {
        const item = { node, fields, id };
        live.set(id, item);
        indexRow(byId, id, item);
        indexRow(aliases, rowAlias(id), item);
      }
    }
    const probed = resolution(ts, byId.keys());
    if (probed.providerId !== providerId || (writable && probed.readonly)) return null;
    const records = new Map();
    for (const id of ids) {
      const item = live.get(id);
      if (!item || !item.node.isConnected) return null;
      const record = recordFor({ providerId, byId, aliases }, item);
      if (!record.saved) return null;
      records.set(id, { ...item, record });
    }
    return records;
  }

  async function write(ts, providerId, ids, edits, batch) {
    const targets = liveTargets(ts, providerId, ids);
    if (!targets) throw new Error(UNKNOWN_TABLE);
    const before = new Map([...targets].map(([id, row]) => [id, String(row.fields.context.value ?? "")]));
    const receipt = await store.save(providerId, ids.map(id => ({ model: `${providerId}/${id}`, edit: edits.get(id) })), batch);
    const after = liveTargets(ts, providerId, ids);
    if (after) {
      for (const [id, row] of after) {
        const patch = edits.get(id);
        if (!stillMounted(ts) || !row.node.isConnected || !ts.table.contains(row.node)) continue;
        const fields = inspectHostRow(row.node, ts.hasName);
        if (fields?.context !== row.fields.context || String(fields.id.value ?? "").trim() !== id) continue;
        if (!Object.hasOwn(patch, "max_context_size") || officialCompositions.has(row.fields.context)
          || String(row.fields.context.value ?? "") !== before.get(id)) continue;
        const actual = receipt.get(row.record.writeKey)?.maxContextSize || patch.max_context_size;
        setNativeInputValue(row.fields.context, actual);
      }
    }
    const refreshed = await sync.saved();
    return { receipt, refreshed, validRows: liveTargets(ts, providerId, ids) };
  }

  function openEditor(ts, trigger, row, ids, batch = false) {
    const previous = opened?.trigger;
    if (!close() || previous === trigger || !stillMounted(ts)) return;
    const providerId = ts.providerId;
    const latest = liveTargets(ts, providerId, ids, !ts.managed);
    if (!latest) {
      if (row) {
        const pending = getPendingModel(ts.form, pendingScopeFor(ts.providerId), row.id);
        const hint = pending
          ? "已为该未保存模型准备好推荐能力，点击官方表单「保存」即可写入生效。"
          : (row.record?.reason || "请先保存模型并确认模型 ID。也可在模型能力总览中编辑已保存的模型。");
        openInfo(ts, row, hint);
      }
      return;
    }
    const first = latest.get(ids[0]);
    const model = batch ? normalizeModelItem({ id: `${providerId}/${ids[0]}` }) : first.record.model;
    const drawer = mountDrawer(ts, trigger, row, batch);
    const title = createNode(doc, "div", "ekdp-mc-d-head");
    title.append(createNode(doc, "span", "ekdp-mc-d-name", batch ? "批量能力模板" : "能力与限制"),
      createNode(doc, "span", "ekdp-mc-d-id", batch ? `${providerId} · ${ids.length} 个模型` : `${providerId} / ${ids[0]}`));
    drawer.node.append(title);
    if (batch) {
      drawer.node.append(createNode(doc, "p", "ekdp-mc-d-meta", "套用输入、工具和思考配置，保留各自的上下文及输出上限。"),
        createNode(doc, "p", "ekdp-mc-d-id", ids.join("、")));
    } else if (model.readonly) drawer.node.append(createNode(doc, "p", "ekdp-mc-d-notice", model.readonlyReason));
    else if (first.record.slashReadbackLimited) {
      const note = createNode(doc, "p", "ekdp-mc-d-notice ekdp-mc-d-notice--warn", first.record.hasSessionSnapshot
        ? "当前核心版本无法回显已存值。此处显示本次会话保存时的读回值。"
        : "当前核心版本无法回显已存值，保存后会直接写入生效。");
      note.setAttribute("data-ekdp-mc-slash-notice", "1");
      drawer.node.append(note);
    }
    drawer.ts = ts;
    drawer.providerId = providerId;
    drawer.ids = ids;
    drawer.keys = ids.map(id => `${providerId}/${id}`);
    drawer.editor = createEditorForm({
      doc, core: ctx.core, store, model, keys: drawer.keys, batch,
      valid: () => opened === drawer && stillMounted(ts) && (!row || (row.node.isConnected && ts.rows.get(row.node) === row
        && String(row.fields.id.value ?? "").trim() === ids[0])) && Boolean(liveTargets(ts, providerId, ids, !ts.managed)),
      onClose: close,
      onSave: async edit => {
        const { receipt, refreshed, validRows } = await write(ts, providerId, ids, new Map(ids.map(id => [id, edit])), batch);
        if (!validRows || opened !== drawer) return {};
        if (batch) {
          ts.selecting = false;
          ts.selected.clear();
          const models = [...validRows.values()].slice(0, 3).map(item => {
            const actual = receipt.get(item.record.writeKey) ?? (refreshed ? item.record.model : null);
            return actual ? `${actual.name} ${describeReadback(actual)}` : "";
          }).filter(Boolean);
          feedback(ts, `已保存 ${ids.length} 个模型。${models.join(" ") || "当前无法读回核对，可刷新后查看。"}`, "ok");
          paintSelection(ts);
        }
        return { model: receipt.get(drawer.keys[0]) ?? (refreshed ? validRows.get(ids[0])?.record.model : null) };
      },
    });
    drawer.node.append(drawer.editor.node);
  }


  return { get current() { return opened; }, close, write, liveTargets, openEditor };
}
