import { createIcon, el } from "./dom.js";
import { buildSelectedCommandsExport } from "../model/export-format.js";
import { copyTextWithFallback, downloadMarkdownFile, makeCommandScriptFilename } from "../services/export.js";

export function mountCommandSelection(toolbar, ledger, state, commandList, { ctx, showToast, updateExportCount }) {
  const selBar = el("div", "ekl-selection-bar");
  const count = el("span", "ekl-num");
  count.setAttribute("aria-live", "polite");
  selBar.appendChild(count);

  const selActions = el("div", "ekl-selection-actions");

  const selectAllBtn = el("button", "ekl-btn ekl-btn--ghost ekl-btn--xs", "全选");
  selectAllBtn.type = "button";
  selectAllBtn.addEventListener("click", () => {
    state.userTouchedSelection = true;
    state.selectedCommandIds = new Set(ledger.commands.map(c => c.id));
    updateSelection(true);
  });
  selActions.appendChild(selectAllBtn);

  const selectRealOnlyBtn = el("button", "ekl-btn ekl-btn--ghost ekl-btn--xs", "只选实际跑过的命令");
  selectRealOnlyBtn.type = "button";
  selectRealOnlyBtn.title = "选中全部实际跑过的命令并取消口头说法勾选";
  selectRealOnlyBtn.addEventListener("click", () => {
    state.userTouchedSelection = true;
    state.selectedCommandIds = new Set(ledger.commands.map(c => c.id));
    state.selectedClaimIds.clear();
    updateSelection(true);
    showToast("已清除声明的勾选", "info");
  });
  selActions.appendChild(selectRealOnlyBtn);

  const selectVerifBtn = el("button", "ekl-btn ekl-btn--ghost ekl-btn--xs", "仅选构建/测试");
  selectVerifBtn.type = "button";
  selectVerifBtn.addEventListener("click", () => {
    state.userTouchedSelection = true;
    state.selectedCommandIds = new Set(ledger.commands.filter(c => c.isVerification).map(c => c.id));
    updateSelection(true);
  });
  selActions.appendChild(selectVerifBtn);

  const clearSelBtn = el("button", "ekl-btn ekl-btn--ghost ekl-btn--xs", "清空");
  clearSelBtn.type = "button";
  clearSelBtn.addEventListener("click", () => {
    state.userTouchedSelection = true;
    state.selectedCommandIds.clear();
    updateSelection(true);
  });
  selActions.appendChild(clearSelBtn);

  selBar.appendChild(selActions);
  toolbar.appendChild(selBar);

  const batchActions = el("div", "ekl-batch-actions");
  const copySelectedBtn = el("button", "ekl-btn ekl-btn--primary");
  copySelectedBtn.type = "button";
  copySelectedBtn.appendChild(createIcon("copy", 13));
  const copyLabel = el("span");
  copySelectedBtn.appendChild(copyLabel);
  copySelectedBtn.addEventListener("click", async () => {
    const plan = buildSelectedCommandsExport(ledger.commands, state.selectedCommandIds, { sessionCwd: ledger.session.cwd });
    if (!plan.content) return;
    const selectedCount = plan.commands.length;
    const res = await copyTextWithFallback(plan.content, ctx);
    const copiedText = plan.windowsNative ? `已按原顺序复制 ${selectedCount} 条命令纯文本，仅供人工复核` : `已按原顺序复制 ${selectedCount} 条命令`;
    const failedText = plan.windowsNative ? "无法直接写入剪贴板，请下载命令文本或逐条复制" : "无法直接写入剪贴板，请下载 .sh 或逐条复制";
    showToast(res.ok ? copiedText : failedText, res.ok ? "success" : "warning");
  });
  batchActions.appendChild(copySelectedBtn);

  const downloadScriptBtn = el("button", "ekl-btn");
  downloadScriptBtn.type = "button";
  downloadScriptBtn.title = "仅汇总命令，不会自动执行；运行前请核对工作目录与命令状态";
  downloadScriptBtn.appendChild(createIcon("download", 13));
  const downloadLabel = el("span", "", "下载已选命令");
  downloadScriptBtn.appendChild(downloadLabel);
  downloadScriptBtn.addEventListener("click", async () => {
    const plan = buildSelectedCommandsExport(ledger.commands, state.selectedCommandIds, { sessionCwd: ledger.session.cwd });
    if (!plan.content) return;
    const filename = makeCommandScriptFilename(ledger.session.title, plan.extension);
    const res = await downloadMarkdownFile(filename, plan.content, ctx);
    const successText = plan.windowsNative
      ? `已请求下载纯文本复核「${filename}」，不会生成可执行 .sh，也不会自动运行`
      : `已请求下载「${filename}」，脚本不会自动执行`;
    showToast(res.ok ? successText : `导出不可用：${res.error}；可先点击「复制已选命令」`, res.ok ? "success" : "warning");
  });
  batchActions.appendChild(downloadScriptBtn);
  const exportHint = el("span", "ekl-time", "含注释与状态 · 不自动执行");
  batchActions.appendChild(exportHint);
  toolbar.appendChild(batchActions);

  function updateSelection(alignCheckboxes = false) {
    const selected = state.selectedCommandIds.size;
    const plan = selected > 0
      ? buildSelectedCommandsExport(ledger.commands, state.selectedCommandIds, { sessionCwd: ledger.session.cwd })
      : null;
    const windowsText = plan?.windowsNative === true;
    count.textContent = `已勾选 ${selected} / ${ledger.commands.length} 条用于导出`;
    copyLabel.textContent = windowsText ? `复制已选 ${selected} 条命令文本` : `复制已选 ${selected} 条命令`;
    downloadLabel.textContent = selected === 0
      ? "下载已选命令"
      : (windowsText ? "下载命令文本复核 (.txt)" : "下载已选命令 (.sh)");
    downloadScriptBtn.title = windowsText
      ? "所选记录含 Windows 命令或工作路径，仅导出纯文本供人工复核，不生成 .sh，也不会自动运行"
      : "仅汇总命令，不会自动执行；运行前请核对工作目录与命令状态";
    exportHint.textContent = windowsText
      ? "含 Windows 命令/路径 · 仅纯文本复核 · 不自动运行"
      : "含注释与状态 · 不自动执行";
    copySelectedBtn.disabled = downloadScriptBtn.disabled = selected === 0;
    updateExportCount();
    if (alignCheckboxes) {
      for (const [id, { checkbox }] of commandList.cards) checkbox.checked = state.selectedCommandIds.has(id);
    }
  }

  return updateSelection;
}
