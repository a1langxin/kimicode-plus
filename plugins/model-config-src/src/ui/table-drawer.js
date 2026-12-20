import {
  findHostTable, inspectHostTable, providerIdentity, resolveRowModelRecord, resolveTableProviderId,
  TABLE_MOUNT_ATTR, TABLE_MOUNT_SELECTOR,
} from "../services/host-table.js";
import { discardPendingModels, pendingScopeFor } from "../services/pending-drafts.js";
import { loadCatalogStatus } from "../services/suggestions.js";
import { connectSync } from "../state/sync.js";
import { acquireStyles, observeTheme } from "../styles/styles.js";
import { createNode, prependChild, setTextIfChanged } from "./dom.js";
import { button } from "./editor-form.js";
import { mountOverview } from "./overview.js";
import { createInlineSuggestions } from "./inline-suggestions.js";
import { createProviderDiscovery } from "./provider-discovery.js";
import { canUseSmartTools, createTableCatalog } from "./table-catalog.js";
import { createTableEditor } from "./table-editor.js";
import { createTableRows } from "./table-rows.js";

const FALLBACK_DELAY_MS = 1500;
const UNKNOWN_TABLE = "无法确认官方模型表的列或模型 ID，已停用行内编辑。请打开模型能力总览。";

function mountFallback(ctx, container, onOpen, reason, store) {
  const doc = container.ownerDocument;
  const root = createNode(doc, "div", "ekdp-mc-root");
  root.setAttribute("data-ekdp-mc-fallback", "1");
  root.setAttribute(TABLE_MOUNT_ATTR, "1");
  const releaseStyles = acquireStyles(container);
  const releaseTheme = observeTheme(ctx, root);
  const inner = createNode(doc, "div", "ekdp-mc-quick-card");
  const copy = createNode(doc, "p", "ekdp-mc-quick-meta", reason);
  let overview;
  const open = button(doc, "ekdp-p-btn", "打开模型能力总览", "", () => {
    if (!store) {
      void onOpen();
      return;
    }
    if (overview) {
      overview();
      overview = null;
    } else overview = mountOverview(ctx, root, store);
    open.setAttribute("aria-expanded", String(Boolean(overview)));
    setTextIfChanged(open, overview ? "收起模型能力总览" : "打开模型能力总览");
  });
  if (store) open.setAttribute("aria-expanded", "false");
  open.setAttribute("data-ekdp-mc-fallback-open", "1");
  inner.append(copy, open);
  root.append(inner);
  container.append(root);
  return {
    get isOpen() { return Boolean(overview); },
    setReason: text => setTextIfChanged(copy, text),
    dispose() {
      overview?.();
      releaseTheme();
      releaseStyles();
      root.remove();
    },
  };
}

export function mountProviderFormEntry(ctx, container, store, onOpen) {
  const doc = container.ownerDocument ?? document;
  const win = doc.defaultView ?? globalThis.window;
  const slashKeys = ctx.host?.features?.includes("models.slashKey") ?? false;
  const scope = container.closest(".pf")?.parentElement ?? container.parentElement ?? container;
  const sync = connectSync(win, store);
  let table;
  let fallback;
  let fallbackReason;
  let fallbackTimer;
  let scanTimer;
  let disposed = false;
  let scheme = ctx.ui?.theme?.()?.scheme === "dark" ? "dark" : "light";
  const officialCompositions = new WeakSet();

  function paint(node) {
    if (node) node.dataset.ekdpScheme = scheme;
  }
  function stillMounted(ts) {
    return !disposed && table === ts && ts.table.isConnected && ts.form.isConnected && ts.form.contains(ts.table);
  }

  function resolution(ts, ids = ts.byId.keys(), identity = providerIdentity(ts.form)) {
    return resolveTableProviderId(ts.form, [], ids, { index: store.snapshot, hostSupportsSlashKey: slashKeys, identity });
  }

  function recordFor(ts, row) {
    return resolveRowModelRecord({
      providerId: ts.providerId, rowModelId: row.id, rowContextText: row.fields.context.value,
      hostSupportsSlashKey: slashKeys, sessionSavedModels: store.receipts, knownOutputs: store.knownOutputs,
      rowIds: ts.byId, aliases: ts.aliases, index: store.snapshot,
    });
  }

  const editor = createTableEditor({ ctx, doc, container, scope, store, sync, stillMounted, resolution, recordFor, paint, onOpen, officialCompositions,
    feedback: (...args) => feedback(...args), paintSelection: ts => paintSelection(ts) });
  const catalog = createTableCatalog({ ctx, doc, store, stillMounted, projectRow: (...args) => projectRow(...args), paint, editor,
    closeDiscoverDrawer: ts => closeDiscoverDrawer(ts), runDiscoverModels: ts => runDiscoverModels(ts) });
  const { feedback, updateCatalogAge, paintSelection, paintToolbar, paintCheckbox, setCatalogPreview, createToolbar } = catalog;
  const inline = createInlineSuggestions({ ctx, doc, store, stillMounted, paint, handleRowInput: (...args) => handleRowInput(...args),
    recordFor, write: editor.write, feedback, projectRow: (...args) => projectRow(...args), canUseSmartTools, updateCatalogAge });
  const { projectRow, handleRowInput, reindex } = createTableRows({ doc, stillMounted, recordFor, paint, editor, catalog, inline, projectTable, officialCompositions });
  const { closeDiscoverDrawer, runDiscoverModels } = createProviderDiscovery({ ctx, doc, store, stillMounted, feedback, reindex,
    projectTable, recordFor, projectRow, write: editor.write, canUseSmartTools, close: editor.close, setCatalogPreview, paintToolbar, updateCatalogAge });

  const theme = ctx.ui?.onThemeChange?.(value => {
    scheme = value?.scheme === "dark" ? "dark" : "light";
    if (table) {
      for (const node of [
        table.toolbar, table.preview, table.discoverDrawer, table.headCol,
        ...[...table.rows.values()].flatMap(row => [row.tail, row.suggestBar]),
      ]) paint(node);
    }
    paint(editor.current?.node);
  });

  function projectTable(ts) {
    if (!stillMounted(ts)) return;
    const next = resolution(ts);
    if (ts.nativeReadonly && !next.managed) {
      Object.assign(next, { readonly: true, status: "ambiguous", reason: UNKNOWN_TABLE });
    }
    if (ts.providerId !== next.providerId) {
      editor.close(true);
      closeDiscoverDrawer(ts);
      ts.selecting = false;
      ts.selected.clear();
    }
    Object.assign(ts, {
      providerId: next.providerId, managed: next.managed, readonly: next.readonly,
      statusCode: next.status, reason: next.reason,
    });
    ts.toolbar.hidden = next.readonly && !canUseSmartTools(ts);
    discardPendingModels(ts.form, (scope, id) => scope === pendingScopeFor(ts.providerId) && ts.byId.has(id));
    for (const row of ts.rows.values()) projectRow(ts, row);
    paintToolbar(ts);
    if (editor.current?.editor && editor.current.ts === ts && !editor.current.batch && editor.current.row?.record?.saved) {
      editor.current.editor.rebase(editor.current.row.record.model);
    }
    if (next.status === "ambiguous" || (next.status === "unmatched" && store.snapshot.loaded)) showFallback(next.reason);
    else clearFallback();
  }

  function clearFallback(force = false) {
    if (fallbackTimer) clearTimeout(fallbackTimer);
    fallbackTimer = null;
    if (fallback?.isOpen && !force) return;
    fallback?.dispose();
    fallback = null;
    fallbackReason = null;
  }

  function showFallback(reason) {
    if (disposed || fallbackReason === reason) return;
    if (fallback?.isOpen) {
      fallback.setReason(reason);
      fallbackReason = reason;
      return;
    }
    clearFallback();
    fallbackReason = reason;
    fallback = mountFallback(ctx, container, onOpen, reason, table || reason === UNKNOWN_TABLE ? store : null);
  }

  function detach(replacementForm) {
    if (!table) return;
    const ts = table;
    table = null;
    if (replacementForm !== ts.form) discardPendingModels(ts.form);
    editor.close(true);
    ts.catalogProbe?.abort();
    ts.catalog?.abort();
    ts.discovering?.abort();
    ts.refreshingCatalog?.abort();
    ts.nameInput?.removeEventListener("change", ts.nameChange);
    for (const name of ["data-ekdp-mc-table", "data-ekdp-mc-selecting", "data-ekdp-mc-cols"]) ts.table.removeAttribute(name);
    ts.toolbar.remove();
    ts.preview.remove();
    ts.discoverDrawer?.remove();
    ts.headSel.remove();
    ts.headCol.remove();
    for (const row of ts.rows.values()) row.dispose();
    ts.releaseStyles();
    if (!disposed) observeTable();
  }

  async function probeCatalog(ts) {
    const controller = new AbortController();
    ts.catalogProbe = controller;
    try {
      const status = await loadCatalogStatus(ctx.core, controller.signal);
      if (!stillMounted(ts) || !status || !Object.hasOwn(status, "modelCount")) return;
      ts.smart = true;
      updateCatalogAge(ts, status);
      projectTable(ts);
    } catch {
      if (stillMounted(ts)) ctx.log?.("info", "模型目录状态不可用，沿用现有模型配置。");
    } finally {
      ts.catalogProbe = null;
    }
  }

  function rescan() {
    if (disposed) return;
    const target = findHostTable(container, scope);
    if (!target) {
      detach();
      if (!fallbackTimer && !fallback) fallbackTimer = setTimeout(() => {
        fallbackTimer = null;
        if (findHostTable(container, scope)) rescan();
        else showFallback("未检测到可用的官方模型表。可在模型能力总览中编辑已保存的模型。");
      }, FALLBACK_DELAY_MS);
      return;
    }
    const shape = inspectHostTable(target.table);
    if (!shape) {
      detach();
      showFallback(UNKNOWN_TABLE);
      return;
    }
    if (table?.table !== target.table || table.head !== shape.head || table.hasName !== shape.hasName || table.nativeReadonly !== shape.nativeReadonly) {
      detach(target.form);
      table = {
        ...target, head: shape.head, hasName: shape.hasName, nativeReadonly: shape.nativeReadonly,
        rows: new Map(), byId: new Map(), aliases: new Map(),
        eligible: new Set(), selected: new Set(), busyEligible: new Set(), busySelected: new Set(),
        providerId: "", selecting: false, discoverSelected: new Set(), discoverQuery: "", discoverOverwrite: false,
        releaseStyles: acquireStyles(target.table, "table"),
      };
      table.table.setAttribute("data-ekdp-mc-table", "1");
      if (!table.hasName) table.table.setAttribute("data-ekdp-mc-cols", "3");
      table.headSel = createNode(doc, "span", "ekdp-mc-head-sel");
      table.headSel.setAttribute("aria-hidden", "true");
      table.headSel.setAttribute(TABLE_MOUNT_ATTR, "1");
      prependChild(table.head, table.headSel);
      table.headCol = createNode(doc, "span", "ekdp-mc-head-col", "能力与限制");
      table.headCol.setAttribute(TABLE_MOUNT_ATTR, "1");
      table.headCol.setAttribute("data-ekdp-mc-head", "1");
      paint(table.headCol);
      table.head.append(table.headCol);
      createToolbar(table);
      void probeCatalog(table);
      table.nameChange = () => { if (table) projectTable(table); };
      observeTable(table);
    }
    const { input: name } = providerIdentity(table.form);
    if (name !== table.nameInput) {
      table.nameInput?.removeEventListener("change", table.nameChange);
      table.nameInput = name;
      name?.addEventListener("change", table.nameChange);
    }
    reindex(table, shape);
    projectTable(table);
  }

  function own(node) {
    return node?.nodeType === 1 && node.closest(TABLE_MOUNT_SELECTOR);
  }
  const Observer = win?.MutationObserver ?? globalThis.MutationObserver;
  const observer = Observer && new Observer(records => {
    if (disposed) return;
    if (records.length && !records.some(record => {
      if (own(record.target)) return false;
      const changes = [...(record.addedNodes ?? []), ...(record.removedNodes ?? [])];
      return !changes.length || !changes.every(own);
    })) return;
    if (!scanTimer) scanTimer = setTimeout(() => {
      scanTimer = null;
      rescan();
    }, 0);
  });
  function observeTable(ts) {
    if (!observer) return;
    observer.disconnect();
    observer.observe(scope, { childList: true, subtree: true });
    if (!ts) return;
    const attrs = { attributes: true, attributeFilter: ["style", "hidden", "aria-hidden", "class"] };
    observer.observe(ts.form, attrs);
    observer.observe(ts.table, attrs);
    observer.observe(ts.head, { childList: true, subtree: true, characterData: true });
  }
  observeTable();
  const unsubscribe = store.subscribe(change => {
    if (!table || !stillMounted(table)) return;
    if (change.type === "snapshot") projectTable(table);
    else {
      if (editor.current?.keys?.some(key => change.keys.includes(key))) editor.current.editor?.render();
      const prefix = `${table.providerId}/`;
      for (const key of change.keys) {
        if (!key.startsWith(prefix)) continue;
        for (const row of table.byId.get(key.slice(prefix.length)) ?? []) paintCheckbox(table, row);
      }
      paintToolbar(table);
    }
  });
  const keydown = event => {
    if (!editor.current || event.key !== "Escape" || event.isComposing) return;
    event.preventDefault?.();
    event.stopImmediatePropagation?.();
    editor.close();
  };
  scope.addEventListener?.("keydown", keydown);
  rescan();
  if (!store.snapshot.loaded) void store.refresh();

  return () => {
    if (disposed) return;
    disposed = true;
    observer?.disconnect();
    if (scanTimer) clearTimeout(scanTimer);
    clearFallback(true);
    detach();
    unsubscribe();
    sync.release();
    theme?.dispose?.();
    scope.removeEventListener?.("keydown", keydown);
  };
}
