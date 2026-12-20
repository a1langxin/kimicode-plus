import { describeChanges } from "../model/draft.js";
import { findAddModelButton, inspectHostTable, readFormConnectionInfo, setNativeInputValue } from "../services/host-table.js";
import { pendingScopeFor, setPendingModel } from "../services/pending-drafts.js";
import { buildCatalogBackfillEdit, discoverUpstreamModels, formatSuggestionSummary, suggestionToPendingEdit } from "../services/suggestions.js";
import { createNode, errorMessage, setTextIfChanged } from "./dom.js";
import { button } from "./editor-form.js";
import { createSourceBadge } from "./inline-suggestions.js";

export function createProviderDiscovery({ ctx, doc, store, stillMounted, feedback, reindex, projectTable, recordFor, projectRow, write, canUseSmartTools, close, setCatalogPreview, paintToolbar, updateCatalogAge }) {
  function closeDiscoverDrawer(ts) {
    if (!ts?.discoverDrawer) return;
    ts.discoverData = null;
    ts.discoverSelected = new Set();
    ts.discoverDrawer.hidden = true;
    ts.discoverDrawer.replaceChildren();
  }

  async function waitForAddedRow(ts, previousNodes, timeoutMs = 400) {
    const start = Date.now();
    while (stillMounted(ts) && Date.now() - start < timeoutMs) {
      const shape = inspectHostTable(ts.table);
      if (shape) {
        for (const [node, fields] of shape.fields) {
          if (!previousNodes.has(node)) return { node, fields };
        }
      }
      await new Promise(resolve => setTimeout(resolve, 15));
    }
    return null;
  }

  async function importSelectedDiscoveredModels(ts, selectedItems) {
    if (!stillMounted(ts) || !selectedItems.length || ts.importingModels) return;
    ts.importingModels = true;
    try {
      await importRows(ts, selectedItems);
    } finally {
      ts.importingModels = false;
    }
  }

  async function importRows(ts, selectedItems) {
    const scopeKey = pendingScopeFor(ts.providerId);
    const addBtn = findAddModelButton(ts.table);
    let imported = 0;
    const fallbackIds = [];

    for (const item of selectedItems) {
      if (!stillMounted(ts) || !canUseSmartTools(ts) || scopeKey !== pendingScopeFor(ts.providerId)) break;
      const shape = inspectHostTable(ts.table);
      if (!shape) break;

      let targetFields = null;
      for (const [, fields] of shape.fields) {
        if (!String(fields.id.value ?? "").trim()) {
          targetFields = fields;
          break;
        }
      }
      if (!targetFields) {
        if (!addBtn) {
          fallbackIds.push(item.id);
          continue;
        }
        const before = new Set(shape.fields.keys());
        addBtn.click();
        const added = await waitForAddedRow(ts, before);
        if (!stillMounted(ts) || scopeKey !== pendingScopeFor(ts.providerId)) return;
        if (!added) {
          fallbackIds.push(item.id);
          continue;
        }
        targetFields = added.fields;
      }

      if ([...shape.fields.values()].some(fields => String(fields.id.value ?? "").trim() === item.id)) continue;
      setNativeInputValue(targetFields.id, item.id);
      const pendingEdit = suggestionToPendingEdit(item.suggestion);
      if (Number.isSafeInteger(pendingEdit.max_context_size) && pendingEdit.max_context_size > 0) {
        setNativeInputValue(targetFields.context, pendingEdit.max_context_size);
      }
      if (targetFields.name && item.displayName) {
        setNativeInputValue(targetFields.name, item.displayName);
      }
      setPendingModel(ts.form, scopeKey, item.id, pendingEdit);
      imported++;
    }

    if (!stillMounted(ts)) return;
    const latestShape = inspectHostTable(ts.table);
    if (latestShape) {
      reindex(ts, latestShape);
      projectTable(ts);
    }

    if (fallbackIds.length > 0 && imported === 0) {
      feedback(ts, `未找到官方「添加模型」按钮，请手动添加以下模型 ID：${fallbackIds.slice(0, 5).join("、")}`, "error");
      return;
    }
    closeDiscoverDrawer(ts);
    feedback(
      ts,
      fallbackIds.length > 0
        ? `已导入 ${imported} 个模型并填入能力（另有 ${fallbackIds.length} 个需手动添加）。请点击官方表单「保存」生效。`
        : `已导入 ${imported} 个模型并填入推荐能力，请点击官方表单「保存」一次性生效。`,
      "ok",
    );
  }

  function renderDiscoverDrawer(ts) {
    const data = ts.discoverData;
    const drawer = ts.discoverDrawer;
    if (!data || !drawer) return;
    drawer.replaceChildren();
    drawer.hidden = false;

    const head = createNode(doc, "div", "ekdp-mc-d-head");
    const titleWrap = createNode(doc, "div", "ekdp-mc-d-title");
    titleWrap.append(
      createNode(doc, "span", "ekdp-mc-d-name", `拉取到 ${data.total} 个上游模型`),
      createNode(doc, "span", "ekdp-mc-d-id", data.baseUrl || ""),
    );
    const closeBtn = button(doc, "ekdp-mc-d-quiet", "收起", "discover-close", () => closeDiscoverDrawer(ts));
    head.append(titleWrap, closeBtn);
    drawer.append(head);

    const existingModels = [];
    const newModels = [];
    for (const item of data.models) {
      if (ts.byId.has(item.id)) existingModels.push(item);
      else if (!item.existing) newModels.push(item);
    }

    if (existingModels.length > 0) {
      const sec1 = createNode(doc, "div", "ekdp-mc-discover-sec");
      const secHead = createNode(doc, "div", "ekdp-mc-discover-sec-head");
      secHead.append(createNode(doc, "span", "ekdp-mc-d-label", `当前列表可补全模型（${existingModels.length}）`));

      const overwriteLabel = createNode(doc, "label", "ekdp-mc-inline-check");
      const overwriteCheck = createNode(doc, "input");
      overwriteCheck.type = "checkbox";
      overwriteCheck.checked = Boolean(ts.discoverOverwrite);
      overwriteCheck.setAttribute("data-ekdp-mc-discover-overwrite", "1");
      overwriteCheck.addEventListener("change", () => {
        ts.discoverOverwrite = overwriteCheck.checked;
        renderDiscoverDrawer(ts);
      });
      overwriteLabel.append(overwriteCheck, createNode(doc, "span", "", "覆盖已有手动配置"));
      secHead.append(overwriteLabel);
      sec1.append(secHead);

      const diffList = createNode(doc, "ul", "ekdp-mc-catalog-changes");
      const actionable = [];
      for (const item of existingModels) {
        const rows = [...(ts.byId.get(item.id) ?? [])];
        const row = rows[0];
        if (!row) continue;
        const rec = recordFor(ts, row);
        const edit = rec.saved && !ts.readonly
          ? buildCatalogBackfillEdit(rec.model, item.suggestion, { overwriteManual: Boolean(ts.discoverOverwrite) })
          : suggestionToPendingEdit(item.suggestion);
        if (!Object.keys(edit).length) continue;
        actionable.push({ item, row });
        const li = createNode(doc, "li", "ekdp-mc-discover-diff-item");
        const desc = rec.saved && !ts.readonly
          ? describeChanges(rec.model, edit).join("、")
          : formatSuggestionSummary(item.suggestion);
        li.append(
          createNode(doc, "strong", "", item.id),
          createSourceBadge(doc, item.matchLevel, item.sourceLabel),
          createNode(doc, "span", "", ` ${desc}`),
        );
        diffList.append(li);
      }

      if (actionable.length > 0) {
        sec1.append(diffList);
        const applyBtn = button(doc, "ekdp-mc-d-primary", `应用到当前模型（${actionable.length}）`, "discover-apply-existing", async () => {
          if (!stillMounted(ts) || ts.discoverData !== data || !canUseSmartTools(ts)) return;
          const providerId = ts.providerId;
          const scopeKey = pendingScopeFor(providerId);
          const savedEdits = new Map();
          const pending = [];
          for (const { item, row } of actionable) {
            if (!row.node.isConnected || String(row.fields.id.value ?? "").trim() !== item.id) continue;
            const record = recordFor(ts, row);
            if (record.saved && !ts.readonly) {
              const edit = buildCatalogBackfillEdit(record.model, item.suggestion, { overwriteManual: Boolean(ts.discoverOverwrite) });
              if (Object.keys(edit).length) savedEdits.set(item.id, edit);
            } else {
              pending.push({ item, row, edit: suggestionToPendingEdit(item.suggestion) });
            }
          }
          if (savedEdits.size) {
            const ids = [...savedEdits.keys()];
            const release = store.lock(ids.map(id => `${providerId}/${id}`));
            if (!release) {
              feedback(ts, "模型正在保存，请稍后重试。", "error");
              return;
            }
            try {
              const result = await write(ts, providerId, ids, savedEdits, true);
              if (!result.validRows) return;
            } catch (err) {
              feedback(ts, `补全已有模型失败：${errorMessage(err)}`, "error");
              return;
            } finally {
              release();
            }
          }
          if (!stillMounted(ts) || ts.discoverData !== data || ts.providerId !== providerId) return;
          let stagedCount = 0;
          for (const { item, row, edit } of pending) {
            if (!row.node.isConnected || String(row.fields.id.value ?? "").trim() !== item.id) continue;
            if (Number.isSafeInteger(edit.max_context_size) && edit.max_context_size > 0) {
              setNativeInputValue(row.fields.context, edit.max_context_size);
            }
            setPendingModel(ts.form, scopeKey, item.id, edit);
            projectRow(ts, row);
            stagedCount++;
          }
          feedback(
            ts,
            savedEdits.size && stagedCount
              ? `已更新 ${savedEdits.size} 个已保存模型，并为 ${stagedCount} 个未保存模型备好能力（点保存生效）。`
              : savedEdits.size
                ? `已按上游拉取与模型库更新 ${savedEdits.size} 个模型的配置。`
                : `已为 ${stagedCount} 个模型填入推荐能力，点击官方表单「保存」生效。`,
            "ok",
          );
          renderDiscoverDrawer(ts);
        });
        const actRow = createNode(doc, "div", "ekdp-mc-d-actions");
        actRow.append(applyBtn);
        sec1.append(actRow);
      } else {
        sec1.append(createNode(doc, "p", "ekdp-mc-d-meta", "当前列表中的模型能力已与匹配结果一致（勾选「覆盖已有手动配置」可强制重填）。"));
      }
      drawer.append(sec1);
    }

    const sec2 = createNode(doc, "div", "ekdp-mc-discover-sec");
    const sec2Head = createNode(doc, "div", "ekdp-mc-discover-sec-head");
    sec2Head.append(createNode(doc, "span", "ekdp-mc-d-label", `上游新增可用模型（${newModels.length}）`));
    sec2.append(sec2Head);

    if (newModels.length === 0) {
      sec2.append(createNode(doc, "p", "ekdp-mc-d-meta", "上游返回的模型都已在当前表单中。"));
    } else {
      const filterBar = createNode(doc, "div", "ekdp-mc-discover-filter");
      const searchInput = createNode(doc, "input", "ekdp-mc-d-input ekdp-mc-discover-search");
      searchInput.type = "search";
      searchInput.placeholder = "搜索上游模型 ID 或名称…";
      searchInput.setAttribute("aria-label", "搜索上游模型 ID 或名称");
      searchInput.value = ts.discoverQuery || "";
      searchInput.setAttribute("data-ekdp-mc-discover-search", "1");

      const listEl = createNode(doc, "div", "ekdp-mc-discover-list");
      const importBtn = button(doc, "ekdp-mc-d-primary", "导入所选模型并填入能力", "discover-import-selected", () => {
        const picked = newModels.filter(m => ts.discoverSelected.has(m.id));
        void importSelectedDiscoveredModels(ts, picked);
      });

      const getFiltered = () => {
        const q = String(ts.discoverQuery || "").trim().toLowerCase();
        if (!q) return newModels;
        return newModels.filter(m =>
          m.id.toLowerCase().includes(q) || String(m.displayName || "").toLowerCase().includes(q),
        );
      };

      const renderList = () => {
        const filtered = getFiltered();
        listEl.replaceChildren();
        const capped = filtered.slice(0, 120);
        for (const item of capped) {
          const rowLabel = createNode(doc, "label", "ekdp-mc-discover-item");
          const cb = createNode(doc, "input");
          cb.type = "checkbox";
          cb.checked = ts.discoverSelected.has(item.id);
          cb.setAttribute("data-ekdp-mc-discover-id", item.id);
          cb.addEventListener("change", () => {
            if (cb.checked) ts.discoverSelected.add(item.id);
            else ts.discoverSelected.delete(item.id);
            updateImportBtn();
          });
          const body = createNode(doc, "div", "ekdp-mc-discover-item-body");
          const line1 = createNode(doc, "div", "ekdp-mc-discover-item-head");
          line1.append(
            createNode(doc, "span", "ekdp-mc-discover-item-id", item.id),
            item.displayName && item.displayName !== item.id
              ? createNode(doc, "span", "ekdp-mc-discover-item-name", item.displayName)
              : createNode(doc, "span", ""),
            createSourceBadge(doc, item.matchLevel, item.sourceLabel),
          );
          const line2 = createNode(doc, "span", "ekdp-mc-d-meta", formatSuggestionSummary(item.suggestion));
          body.append(line1, line2);
          rowLabel.append(cb, body);
          listEl.append(rowLabel);
        }
        if (filtered.length > capped.length) {
          listEl.append(createNode(doc, "p", "ekdp-mc-d-meta", `仅展示前 ${capped.length} 项（共 ${filtered.length} 项），请输入关键词进一步筛选。`));
        }
        if (!filtered.length) {
          listEl.append(createNode(doc, "p", "ekdp-mc-d-meta", "没有匹配搜索条件的模型。"));
        }
        updateImportBtn();
      };

      const updateImportBtn = () => {
        const count = ts.discoverSelected.size;
        setTextIfChanged(importBtn, count ? `导入所选模型（${count}）并填入能力` : "勾选要导入的模型");
        importBtn.disabled = count === 0;
      };

      searchInput.addEventListener("input", () => {
        ts.discoverQuery = searchInput.value;
        renderList();
      });

      const selFilteredBtn = button(doc, "ekdp-mc-tb-btn", "选择筛选结果前 50 项", "discover-select-filtered", () => {
        for (const item of getFiltered().slice(0, 50)) ts.discoverSelected.add(item.id);
        renderList();
      });
      const clearSelBtn = button(doc, "ekdp-mc-d-quiet", "清空选择", "discover-clear-selection", () => {
        ts.discoverSelected.clear();
        renderList();
      });

      filterBar.append(searchInput, selFilteredBtn, clearSelBtn);
      sec2.append(filterBar, listEl);
      const foot = createNode(doc, "div", "ekdp-mc-d-actions");
      foot.append(importBtn);
      sec2.append(foot);
      renderList();
    }
    drawer.append(sec2);
  }

  async function runDiscoverModels(ts) {
    if (!stillMounted(ts) || ts.discovering || !canUseSmartTools(ts)) return;
    if (!close()) return;
    setCatalogPreview(ts, null);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 18_000);
    ts.discovering = controller;
    paintToolbar(ts);
    ts.discoverBtn.setAttribute("aria-busy", "true");
    feedback(ts, "正在从上游接口拉取模型列表并自动匹配能力…");
    try {
      const providerId = ts.providerId;
      const connection = providerId ? { providerId } : readFormConnectionInfo(ts.form);
      const result = await discoverUpstreamModels(ctx.core, connection, controller.signal);
      if (!stillMounted(ts) || controller.signal.aborted || ts.providerId !== providerId) return;
      if (result?.catalogStatus) updateCatalogAge(ts, result.catalogStatus);
      const models = Array.isArray(result?.models) ? result.models : [];
      if (!models.length) {
        closeDiscoverDrawer(ts);
        feedback(ts, "上游接口未返回可用模型，可在下方手动输入模型 ID 获取自动匹配推荐。", "ok");
        return;
      }
      ts.discoverData = { ...result, models };
      ts.discoverSelected = new Set();
      ts.discoverQuery = "";
      ts.discoverOverwrite = false;
      renderDiscoverDrawer(ts);
      feedback(ts, `已拉取 ${models.length} 个模型，请按需应用补全或勾选导入。`, "ok");
    } catch (error) {
      if (stillMounted(ts)) {
        feedback(ts, `拉取上游模型失败：${errorMessage(error)}`, "error");
      }
    } finally {
      clearTimeout(timeout);
      ts.discovering = null;
      if (stillMounted(ts)) {
        ts.discoverBtn.removeAttribute("aria-busy");
        paintToolbar(ts);
      }
    }
  }

  return { closeDiscoverDrawer, runDiscoverModels };
}
