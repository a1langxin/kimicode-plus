import { ALIAS, createHost, mountSlot } from "./pool-host.mjs";
import { recoverModel } from "./pool-recovery.mjs";

function check(ok, message) {
  if (!ok) throw Error(message);
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.keys(value).sort().map(key => [key, stable(value[key])]));
}

function equal(actual, expected, message) {
  const a = JSON.stringify(stable(actual));
  const e = JSON.stringify(stable(expected));
  check(a === e, `${message} / 期望 ${e}，实际 ${a}`);
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(predicate, message) {
  for (let attempt = 0; attempt < 200; attempt++) {
    if (predicate()) return;
    await sleep(10);
  }
  throw Error("等待超时：" + message);
}

const text = element => element?.textContent ?? "";
function findButton(scope, label) {
  const match = [...scope.querySelectorAll("button")].find(button => text(button).trim() === label);
  check(match, `找不到按钮 ${label}`);
  return match;
}

function cardByTitle(root, title) {
  const heading = [...root.querySelectorAll("h4")].find(item => text(item).trim() === title);
  const card = heading?.closest(".ekdp-ac-card");
  check(card, `找不到卡片 ${title}`);
  return card;
}

function part(row, selector, label) {
  const node = row.querySelector(selector);
  check(node, `找不到${label}`);
  return node;
}

function type(input, value) {
  input.value = value;
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

function choose(select, value) {
  select.value = value;
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

const rowButton = (row, label) => part(row, `button[aria-label="${label}"]`, label);
const poolCard = root => cardByTitle(root, "子代理模型池");
const rows = root => [...root.querySelectorAll(".ekdp-ac-pool-card")];
const modelSelect = row => part(row, ".ekdp-ac-pool-model select", "模型下拉框");
const descInput = row => part(row, ".ekdp-ac-pool-desc input", "用途说明输入框");
const effortSelect = row => part(row, ".ekdp-ac-pool-effort select", "思考强度下拉框");
const optionValues = select => [...select.options].map(option => option.value);
const callsOf = (host, action) => host.calls.filter(call => call.action === action);
const payloadOf = (host, action, index = -1) => callsOf(host, action).at(index)?.payload;
const limitInput = (root, title) => cardByTitle(root, title).querySelector("input");
const limitSave = (root, title) => findButton(cardByTitle(root, title), "保存");
const limitStatus = (root, title) => text(cardByTitle(root, title).querySelector(".ekdp-ac-status"));
const poolSave = root => findButton(poolCard(root), "保存模型池");
const poolStatus = root => text(poolCard(root).querySelector(".ekdp-ac-status"));
const rowOrder = root => rows(root).map(row => modelSelect(row).value);
const descValues = root => rows(root).map(row => descInput(row).value);

async function openPanel(activate, kit, app, host, { waitRows = 2 } = {}) {
  const view = await mountSlot(activate, kit, app, host);
  if (waitRows !== null) await until(() => rows(view.root).length === waitRows, `模型池加载为 ${waitRows} 行`);
  return view;
}

async function initialLoad(activate, kit, app) {
  const deferred = {};
  deferred.promise = new Promise(resolve => { deferred.resolve = resolve; });
  const host = createHost({ fixed: true });
  host.holdGet = deferred.promise;
  const view = await openPanel(activate, kit, app, host, { waitRows: null });
  check(text(view.root).includes("正在读取子代理配置"), "初始加载应显示加载文案");
  deferred.resolve();
  await until(() => rows(view.root).length === 2, "初始加载完成");
  const first = rows(view.root)[0], second = rows(view.root)[1];
  equal(rowOrder(view.root), ["moonshot/kimi-k2", "deepseek/deepseek-v3"], "初始模型顺位");
  equal(descValues(view.root), ["日常实现", "深度审查"], "初始用途说明");
  equal([effortSelect(first).value, effortSelect(second).value], ["high", ""], "固定强度回显");
  equal(optionValues(effortSelect(first)), ["", "low", "high"], "第一行强度选项");
  equal(optionValues(effortSelect(second)), ["", "low", "high", "max"], "第二行强度选项");
  const options = optionValues(modelSelect(first));
  check(!options.includes(ALIAS) && !optionValues(modelSelect(second)).includes(ALIAS), "别名模型不应出现在下拉选项");
  check(options.includes("moonshot/kimi-k2") && options.includes("deepseek/deepseek-v3"), "模型下拉应包含可选模型");
  check(!text(first).includes(ALIAS) && !text(first).includes("旧副本") && text(view.root).includes("已按原模型合并"), "旧副本合并后只显示原模型");
  check(!poolSave(view.root).disabled && text(view.root).includes("xhigh"), "有旧池和统一强度时可直接保存");
  check(first.classList.contains("is-default") &&
    !first.querySelector(".ekdp-ac-default-btn") &&
    Boolean(second.querySelector(".ekdp-ac-default-btn")), "默认模型与设为默认按钮");
  equal([limitInput(view.root, "子代理超时").value, limitInput(view.root, "单轮最大步数").value], ["90", "40"], "初始超时与步数");
  equal(host.calls.map(call => call.action), ["agents.pool.get"], "初始只读取池配置");
  check(host.modelsCalls.length === 1 && host.modelsCalls[0].hasSignal, "模型列表请求携带信号");
  choose(effortSelect(second), "max");
  check(!poolSave(view.root).disabled, "修改强度后应可保存模型池");
  poolSave(view.root).click();
  findButton(view.root, "取消迁移").click();
  equal(callsOf(host, "agents.pool.set").length, 0, "取消迁移不写配置");
  host.nextWriteWarning = { configWriteWarning: "backup-unverified", configWriteBackup: ".config.toml.ekd-ab0123456789cdef.tmp.0.bak" };
  poolSave(view.root).click();
  findButton(view.root, "备份并迁移").click();
  await until(() => callsOf(host, "agents.pool.set").length === 1, "保存固定强度请求");
  equal(payloadOf(host, "agents.pool.set"), {
    revision: "rev-1", clearPool: false,
    entries: [{ key: "moonshot/kimi-k2", desc: "日常实现" }, { key: "deepseek/deepseek-v3", desc: "深度审查" }],
    defaultModel: "moonshot/kimi-k2", effortMode: "model", migrateLegacy: true,
    fixedEfforts: { "moonshot/kimi-k2": "high", "deepseek/deepseek-v3": "max" },
  }, "固定思考强度保存载荷");
  await until(() => poolStatus(view.root).includes("已按当前顺位保存 2 个模型"), "保存成功提示");
  equal(effortSelect(rows(view.root)[1]).value, "max", "保存后固定强度回显");
  check(poolStatus(view.root).includes("fixture.bak") && poolStatus(view.root).includes("保留 1"), "迁移后报告备份和保留数量");
  const warning = view.root.querySelector('[role="status"].is-warning');
  check(warning?.textContent.includes("配置已生效，原文件备份未能核对") && warning.textContent.includes(".config.toml.ekd-ab0123456789cdef.tmp.0.bak"), "成功提示同时显示备份警告和安全文件名");
  const draft = descInput(rows(view.root)[0]);
  type(draft, "草稿");
  draft.focus();
  host.items.push({ id: "other/key", model: "kimi-k2", provider: "moonshot", displayName: "新原模型" });
  host.remote.modelEfforts = { "other/key": "medium" };
  host.remote.effortOptions["other/key"] = ["medium", "high"];
  const detail = { changeId: Symbol() };
  for (const name of ["ekdp-mc:models-updated", "ekd:config-saved"]) window.dispatchEvent(new CustomEvent(name, { detail }));
  await until(() => optionValues(modelSelect(rows(view.root)[0])).includes("other/key"), "同步供应商模型 ID");
  check(host.modelsCalls.length === 2 && descValues(view.root)[0] === "草稿" && document.activeElement === descInput(rows(view.root)[0]), "刷新保留草稿和焦点");
  choose(modelSelect(rows(view.root)[0]), "other/key");
  equal(effortSelect(rows(view.root)[0]).value, "medium", "切换后读回原模型固定值");
  choose(effortSelect(rows(view.root)[0]), "high");
  host.failSet = Object.assign(Error("缺少 models:write"), { code: "PLUGIN_CAPABILITY_DENIED" });
  poolSave(view.root).click();
  await until(() => text(view.root).includes("补齐权限") && text(view.root).includes("恢复内置版"), "升级缺少模型写入权限时提供操作指引");
  view.dispose();
}

async function reorder(activate, kit, app) {
  const host = createHost();
  const view = await openPanel(activate, kit, app, host);
  const order = () => rowOrder(view.root);
  equal(order(), ["moonshot/kimi-k2", "deepseek/deepseek-v3"], "排序前顺位");
  const firstRow = rows(view.root)[0];
  firstRow.focus();
  const down = new KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, bubbles: true, cancelable: true });
  firstRow.dispatchEvent(down);
  check(down.defaultPrevented, "Alt+↓ 应阻止默认行为");
  await sleep(0);
  equal(order(), ["deepseek/deepseek-v3", "moonshot/kimi-k2"], "Alt+↓ 下移顺位");
  check(document.activeElement === rows(view.root)[1], "移动后焦点应跟随被移动行");
  const up = new KeyboardEvent("keydown", { key: "ArrowUp", altKey: true, bubbles: true, cancelable: true });
  rows(view.root)[1].dispatchEvent(up);
  check(up.defaultPrevented, "Alt+↑ 应阻止默认行为");
  await sleep(0);
  equal(order(), ["moonshot/kimi-k2", "deepseek/deepseek-v3"], "Alt+↑ 上移顺位");
  rowButton(rows(view.root)[0], "下移优先级").click();
  equal(order(), ["deepseek/deepseek-v3", "moonshot/kimi-k2"], "下移箭头排序");
  rowButton(rows(view.root)[1], "上移优先级").click();
  equal(order(), ["moonshot/kimi-k2", "deepseek/deepseek-v3"], "上移箭头排序");
  const source = rows(view.root)[0], target = rows(view.root)[1];
  const grip = source.querySelector(".ekdp-ac-grip");
  check(grip, "缺少拖动手柄");
  grip.dispatchEvent(new Event("dragstart", { bubbles: true, cancelable: true }));
  check(source.classList.contains("is-dragging"), "拖拽开始应标记源行");
  const rect = target.getBoundingClientRect();
  const y = rect.top + Math.max(rect.height, 1) * 0.75;
  const over = new MouseEvent("dragover", { bubbles: true, cancelable: true, clientY: y });
  target.dispatchEvent(over);
  check(over.defaultPrevented && target.classList.contains("is-drop-after"), "拖到目标下半部应标记插入位置");
  target.dispatchEvent(new MouseEvent("drop", { bubbles: true, cancelable: true, clientY: y }));
  equal(order(), ["deepseek/deepseek-v3", "moonshot/kimi-k2"], "拖拽排序");
  check(!poolSave(view.root).disabled, "排序后应可保存");
  view.dispose();
}

async function saveDrafts(activate, kit, app) {
  const host = createHost();
  const view = await openPanel(activate, kit, app, host);
  rows(view.root)[1].querySelector(".ekdp-ac-default-btn").click();
  check(rows(view.root)[1].classList.contains("is-default") &&
    !rows(view.root)[1].querySelector(".ekdp-ac-default-btn") &&
    Boolean(rows(view.root)[0].querySelector(".ekdp-ac-default-btn")), "设为默认后切换默认行");
  type(descInput(rows(view.root)[0]), "日常实现（改）");
  type(limitInput(view.root, "子代理超时"), "45");
  type(limitInput(view.root, "单轮最大步数"), "60");
  check(!poolSave(view.root).disabled, "修改默认后应可保存");
  poolSave(view.root).click();
  await until(() => callsOf(host, "agents.pool.set").length === 1, "保存模型池请求");
  equal(payloadOf(host, "agents.pool.set"), {
    revision: "rev-1", clearPool: false,
    entries: [{ key: "moonshot/kimi-k2", desc: "日常实现（改）" }, { key: "deepseek/deepseek-v3", desc: "深度审查" }],
    defaultModel: "deepseek/deepseek-v3",
  }, "保存默认模型载荷");
  await until(() => poolStatus(view.root).includes("已按当前顺位保存 2 个模型（默认：deepseek/deepseek-v3）"), "默认模型保存成功提示");
  equal([limitInput(view.root, "子代理超时").value, limitInput(view.root, "单轮最大步数").value], ["45", "60"], "保存模型池后其他草稿保留");
  check(!limitSave(view.root, "子代理超时").disabled && !limitSave(view.root, "单轮最大步数").disabled, "其他草稿仍可保存");
  host.nextWriteWarning = { configWriteWarning: "backup-cleanup", configWriteBackup: "C:\\private\\<img>.bak" };
  limitSave(view.root, "子代理超时").click();
  await until(() => callsOf(host, "agents.pool.set").length === 2, "保存超时请求");
  equal(payloadOf(host, "agents.pool.set", 1), { revision: "rev-2", timeoutMs: 45000 }, "超时请求使用新版本");
  await until(() => limitStatus(view.root, "子代理超时").includes("已保存为 45 秒并读回核对"), "超时保存成功提示");
  const timeoutStatus = limitStatus(view.root, "子代理超时");
  check(timeoutStatus.includes("配置已生效，原文件备份清理失败") && !timeoutStatus.includes("private") && !timeoutStatus.includes("<img>"), "超时警告过滤非安全文件名");
  equal(limitInput(view.root, "单轮最大步数").value, "60", "保存超时后步数草稿保留");
  limitSave(view.root, "单轮最大步数").click();
  await until(() => callsOf(host, "agents.pool.set").length === 3, "保存步数请求");
  equal(payloadOf(host, "agents.pool.set", 2), { revision: "rev-3", maxStepsPerTurn: 60 }, "步数请求使用最新版本");
  await until(() => limitStatus(view.root, "单轮最大步数").includes("已保存为 60 步并读回核对"), "步数保存成功提示");
  equal([host.remote.defaultModel, host.remote.timeoutMs, host.remote.maxStepsPerTurn], ["deepseek/deepseek-v3", 45000, 60], "远端配置已更新");
  view.dispose();
}

async function limits(activate, kit, app) {
  const host = createHost();
  const view = await openPanel(activate, kit, app, host);
  const timeoutInput = () => limitInput(view.root, "子代理超时");
  const stepsInput = () => limitInput(view.root, "单轮最大步数");
  type(timeoutInput(), "0.5");
  check(text(cardByTitle(view.root, "子代理超时").querySelector(".ekdp-ac-issue")).includes("请输入 1–7200 秒") &&
    timeoutInput().getAttribute("aria-invalid") === "true" &&
    limitSave(view.root, "子代理超时").disabled, "无效超时提示并禁用保存");
  type(timeoutInput(), "abc");
  check(limitSave(view.root, "子代理超时").disabled, "非数字超时禁用保存");
  type(timeoutInput(), "1.5s");
  check(!timeoutInput().hasAttribute("aria-invalid") && !limitSave(view.root, "子代理超时").disabled, "合法超时应允许保存");
  limitSave(view.root, "子代理超时").click();
  await until(() => callsOf(host, "agents.pool.set").length === 1, "保存超时请求");
  equal(payloadOf(host, "agents.pool.set"), { revision: "rev-1", timeoutMs: 1500 }, "1.5s 转毫秒保存");
  await until(() => limitStatus(view.root, "子代理超时").includes("已保存为 1.5 秒并读回核对"), "超时保存成功");
  equal(timeoutInput().value, "1.5", "保存后回显秒数");
  type(timeoutInput(), "");
  check(!limitSave(view.root, "子代理超时").disabled, "清空超时应允许保存");
  limitSave(view.root, "子代理超时").click();
  await until(() => callsOf(host, "agents.pool.set").length === 2, "清空超时请求");
  equal(payloadOf(host, "agents.pool.set", 1), { revision: "rev-2", clearTimeout: true }, "留空清除超时");
  await until(() => limitStatus(view.root, "子代理超时").includes("已保存为 未设置"), "清空超时成功提示");
  equal(timeoutInput().value, "", "清除后输入为空");
  type(stepsInput(), "0");
  check(text(cardByTitle(view.root, "单轮最大步数").querySelector(".ekdp-ac-issue")).includes("请填写 1–5000 之间的整数（单位：步）") &&
    stepsInput().getAttribute("aria-invalid") === "true" &&
    limitSave(view.root, "单轮最大步数").disabled, "无效步数提示并禁用保存");
  type(stepsInput(), "5001");
  check(limitSave(view.root, "单轮最大步数").disabled, "步数过大禁用保存");
  type(stepsInput(), "");
  check(text(cardByTitle(view.root, "单轮最大步数").querySelector(".ekdp-ac-issue")).includes("不能留空") &&
    limitSave(view.root, "单轮最大步数").disabled, "步数留空提示并禁用保存");
  type(stepsInput(), "25");
  check(!stepsInput().hasAttribute("aria-invalid") && !limitSave(view.root, "单轮最大步数").disabled, "合法步数允许保存");
  limitSave(view.root, "单轮最大步数").click();
  await until(() => callsOf(host, "agents.pool.set").length === 3, "保存步数请求");
  equal(payloadOf(host, "agents.pool.set", 2), { revision: "rev-3", maxStepsPerTurn: 25 }, "步数保存载荷");
  await until(() => limitStatus(view.root, "单轮最大步数").includes("已保存为 25 步并读回核对，下一轮生效"), "步数保存成功");
  view.dispose();
}

async function retrySave(activate, kit, app) {
  const host = createHost();
  const view = await openPanel(activate, kit, app, host);
  type(descInput(rows(view.root)[0]), "失败草稿");
  host.failSet = "模拟写入失败";
  poolSave(view.root).click();
  await until(() => Boolean(view.root.querySelector(".ekdp-ac-banner.is-error")), "保存失败横幅");
  const banner = view.root.querySelector(".ekdp-ac-banner.is-error");
  check(banner.getAttribute("role") === "alert" &&
    text(banner.querySelector(".ekdp-ac-banner-title")) === "保存失败" &&
    text(banner).includes("模拟写入失败"), "失败横幅内容");
  check(descInput(rows(view.root)[0]).value === "失败草稿" &&
    !poolSave(view.root).disabled &&
    host.remote.entries[0].desc === "日常实现", "失败后保留草稿并恢复按钮");
  poolSave(view.root).click();
  await until(() => poolStatus(view.root).includes("已按当前顺位保存 2 个模型"), "失败后重试成功");
  check(host.remote.entries[0].desc === "失败草稿" && !view.root.querySelector(".ekdp-ac-banner"), "重试后写入草稿并清除横幅");
  view.dispose();
}

async function discard(activate, kit, app) {
  const host = createHost();
  const view = await openPanel(activate, kit, app, host);
  type(descInput(rows(view.root)[0]), "临时说明");
  rows(view.root)[1].querySelector(".ekdp-ac-default-btn").click();
  type(limitInput(view.root, "子代理超时"), "123");
  type(limitInput(view.root, "单轮最大步数"), "77");
  findButton(poolCard(view.root), "放弃修改").click();
  const restored = rows(view.root);
  equal(descValues(view.root), ["日常实现", "深度审查"], "放弃模型池草稿恢复说明");
  check(restored[0].classList.contains("is-default") &&
    Boolean(restored[1].querySelector(".ekdp-ac-default-btn")) &&
    poolSave(view.root).disabled, "放弃后恢复原默认且不可保存");
  equal([limitInput(view.root, "子代理超时").value, limitInput(view.root, "单轮最大步数").value], ["123", "77"], "放弃模型池不清除其他草稿");
  findButton(cardByTitle(view.root, "子代理超时"), "放弃修改").click();
  equal([limitInput(view.root, "子代理超时").value, limitInput(view.root, "单轮最大步数").value], ["90", "77"], "放弃超时草稿恢复原值");
  findButton(cardByTitle(view.root, "单轮最大步数"), "放弃修改").click();
  equal(limitInput(view.root, "单轮最大步数").value, "40", "放弃步数草稿恢复原值");
  check(limitSave(view.root, "子代理超时").disabled && limitSave(view.root, "单轮最大步数").disabled, "放弃后上限不可保存");
  view.dispose();
}

async function clearPool(activate, kit, app) {
  const host = createHost();
  const view = await openPanel(activate, kit, app, host);
  findButton(poolCard(view.root), "清空").click();
  check(rows(view.root).length === 0 &&
    text(view.root).includes("模型池为空") &&
    text(view.root).includes("已清空当前列表") &&
    findButton(poolCard(view.root), "清空").disabled, "清空后显示空状态");
  poolSave(view.root).click();
  await until(() => callsOf(host, "agents.pool.set").length === 1, "清空保存请求");
  const payload = payloadOf(host, "agents.pool.set");
  equal(payload, { revision: "rev-1", clearPool: true, entries: [] }, "清空模型池载荷");
  check(!("fixedEfforts" in payload), "清空载荷不应包含固定强度");
  await until(() => poolStatus(view.root).includes("模型池已清空并读回核对"), "清空成功提示");
  check(rows(view.root).length === 0 &&
    poolSave(view.root).disabled &&
    text(view.root).includes("未配置时，子代理跟随调用方的模型"), "清空后保持空池并提示跟随调用方");
  view.dispose();
}

async function conflict(activate, kit, app) {
  const host = createHost();
  const view = await openPanel(activate, kit, app, host);
  type(descInput(rows(view.root)[0]), "冲突草稿");
  host.remote = { ...host.remote, revision: "rev-external", entries: [{ key: "deepseek/deepseek-v3", desc: "外部修改" }], defaultModel: "deepseek/deepseek-v3" };
  poolSave(view.root).click();
  await until(() => text(view.root).includes("版本冲突"), "版本冲突横幅");
  check(text(view.root).includes("另一处已修改配置"), "冲突说明");
  findButton(view.root, "对比差异").click();
  await until(() => Boolean(view.root.querySelector(".ekdp-ac-comparison")), "冲突对比内容");
  const comparison = view.root.querySelector(".ekdp-ac-comparison");
  check(text(comparison).includes("最新配置") &&
    text(comparison).includes("你的草稿") &&
    text(comparison).includes("外部修改") &&
    text(comparison).includes("冲突草稿"), "对比展示双方内容");
  const confirm = [...comparison.querySelectorAll("button")].find(button => text(button).includes("强制确认"));
  check(confirm, "对比后应提供强制确认");
  confirm.click();
  await until(() => callsOf(host, "agents.pool.set").length === 2, "强制确认保存请求");
  const forced = payloadOf(host, "agents.pool.set", 1);
  check(forced.revision === "rev-external" &&
    JSON.stringify(forced.entries[0]) === JSON.stringify({ key: "moonshot/kimi-k2", desc: "冲突草稿" }), "强制确认使用所展示版本并提交草稿");
  await until(() => poolStatus(view.root).includes("已按当前顺位保存 2 个模型"), "冲突解决后成功提示");
  check(host.remote.entries[0].desc === "冲突草稿", "强制确认后远端更新为草稿");
  view.dispose();
}

async function readbackMismatch(activate, kit, app) {
  const host = createHost();
  const view = await openPanel(activate, kit, app, host);
  host.readbackNext = true;
  type(descInput(rows(view.root)[0]), "读回不一致草稿");
  poolSave(view.root).click();
  await until(() => Boolean(view.root.querySelector(".ekdp-ac-banner.is-warning")), "读回不一致横幅");
  const banner = view.root.querySelector(".ekdp-ac-banner.is-warning");
  check(text(banner.querySelector(".ekdp-ac-banner-title")) === "读回校验不一致" &&
    text(banner).includes("官方核心读回的值与刚提交的不一致") &&
    Boolean(findButton(banner, "重新读取")), "读回不一致提示");
  check(!poolStatus(view.root).includes("已按当前顺位保存") && descInput(rows(view.root)[0]).value === "读回不一致草稿", "读回不一致不显示成功且保留提交内容");
  host.remote.entries[0].desc = "重新读取的服务端内容";
  findButton(banner, "重新读取").click();
  await until(() => descValues(view.root)[0] === "重新读取的服务端内容", "新配置应显示在输入框");
  equal(callsOf(host, "agents.pool.get").length, 2, "仅重新读取一次");
  // The original refresh updates data but keeps the warning until the next save or discard.
  check(text(view.root.querySelector(".ekdp-ac-banner.is-warning")).includes("读回校验不一致"), "普通刷新保留原有警告");
  view.dispose();
}

async function unmount(activate, kit, app) {
  const baseChildren = app.children.length;
  const host = createHost();
  const view = await openPanel(activate, kit, app, host);
  check(Boolean(document.head.querySelector("style[data-ekdp-ac-styles]")) &&
    view.root.isConnected &&
    view.slot.isConnected &&
    host.commands.has("kimicode-plus.agent-config.open"), "挂载后样式、节点与命令就绪");
  view.dispose();
  check(!view.root.isConnected && !view.slot.isConnected &&
    !document.head.querySelector("style[data-ekdp-ac-styles]"), "卸载后清理节点与样式");
  await until(() => !host.commands.has("kimicode-plus.agent-config.open"), "异步注销设置命令");
  view.dispose();
  check(app.children.length === baseChildren, "卸载后不残留槽容器");
}

async function screenshot(activate, kit, app) {
  window.scrollTo(0, 0);
  const finalHost = createHost();
  const finalView = await openPanel(activate, kit, app, finalHost);
  equal(rowOrder(finalView.root), ["moonshot/kimi-k2", "deepseek/deepseek-v3"], "最终视图两模型顺位");
  check(rows(finalView.root)[0].classList.contains("is-default") &&
    !finalView.root.querySelector(".ekdp-ac-banner") &&
    poolSave(finalView.root).disabled, "最终视图默认模型且无改动");
  equal([poolStatus(finalView.root), limitStatus(finalView.root, "子代理超时"), limitStatus(finalView.root, "单轮最大步数")], ["", "", ""], "最终状态为空");
  if (document.activeElement &&
    document.activeElement !== document.body &&
    typeof document.activeElement.blur === "function") document.activeElement.blur();
  await sleep(0);
  check((document.activeElement === document.body || document.activeElement === null) &&
    !finalView.root.contains(document.activeElement), "控件不应残留焦点");
  return finalView.root;
}

async function editRows(activate, kit, app) {
  const host = createHost();
  const {root, dispose} = await openPanel(activate, kit, app, host);
  findButton(poolCard(root), "添加模型").click();
  check(poolSave(root).disabled && text(root).includes("每一行都要选择模型"), "空行禁止保存");
  choose(modelSelect(rows(root)[2]), "moonshot/kimi-k2");
  check(poolSave(root).disabled && text(root).includes("同一个模型只能出现一次"), "重复模型禁止保存");
  rowButton(rows(root)[2], "移除这个模型").click();
  check(rows(root).length === 2 && poolSave(root).disabled, "删除新增行后恢复原草稿");
  rowButton(rows(root)[0], "移除这个模型").click();
  check(rows(root)[0].classList.contains("is-default"), "删除默认行后选择第一行");
  check(callsOf(host, "agents.pool.set").length === 0, "编辑不应触发写入");
  dispose();
}

async function missingModels(activate, kit, app) {
  const host = createHost();
  host.modelsList = async () => [];
  const {root, dispose} = await openPanel(activate, kit, app, host);
  const missing = modelSelect(rows(root)[0]);
  equal(missing.value, "moonshot/kimi-k2", "保留不可用的原模型");
  check(text(missing.selectedOptions[0]).includes("（模型缺失）"), "缺失的模型必须有提示");
  findButton(poolCard(root), "清空").click();
  check(text(root).includes("请先在官方「模型供应商」中配置可用模型"), "应给出供应商设置指引");
  findButton(root, "打开模型供应商设置").click();
  equal(host.settingsOpened, ["providers"], "打开官方供应商设置");
  equal(callsOf(host, "agents.pool.set").length, 0, "打开设置不写入模型池");
  dispose();
}

async function limitConflict(activate, kit, app) {
  const host = createHost();
  const {root, dispose} = await openPanel(activate, kit, app, host);
  type(descInput(rows(root)[0]), "尚未保存的模型用途");
  type(limitInput(root, "子代理超时"), "12");
  type(limitInput(root, "单轮最大步数"), "55");
  host.remote = { ...host.remote, revision: "other-window", timeoutMs: 67000 };
  limitSave(root, "子代理超时").click();
  await until(() => text(root).includes("版本冲突"), "超时版本冲突");
  findButton(root, "对比差异").click();
  await until(() => root.querySelector(".ekdp-ac-comparison"), "超时对比");
  const comparison = root.querySelector(".ekdp-ac-comparison");
  equal([...comparison.querySelectorAll("pre")].map(node => JSON.parse(text(node))), ["67", "12"], "对比仅显示超时值");
  findButton(comparison, "强制确认：用我的草稿覆盖此版本").click();
  await until(() => limitStatus(root, "子代理超时").includes("已保存为 12 秒"), "确认覆盖后保存超时");
  equal(payloadOf(host, "agents.pool.set"), {revision: "other-window", timeoutMs: 12000}, "仅覆盖所展示的超时版本");
  equal([descValues(root)[0], limitInput(root, "单轮最大步数").value], ["尚未保存的模型用途", "55"], "保留其他两项草稿");
  poolSave(root).click();
  await until(() => text(root).includes("版本冲突"), "旧模型草稿必须独立解决冲突");
  equal(payloadOf(host, "agents.pool.set").revision, "rev-1", "不能让不同版本的草稿自动换成新版本");
  limitSave(root, "单轮最大步数").click();
  await until(() => callsOf(host, "agents.pool.set").length === 4 && text(root).includes("版本冲突"), "旧步数草稿必须独立解决冲突");
  equal(payloadOf(host, "agents.pool.set"), {revision: "rev-1", maxStepsPerTurn: 55}, "步数仍使用编辑时的版本");
  equal(host.remote.maxStepsPerTurn, 40, "冲突不能覆盖远端步数");
  findButton(root, "重新加载最新配置").click();
  await until(() => !text(root).includes("版本冲突"), "明确重新加载才清除冲突");
  equal([descValues(root)[0], limitInput(root, "单轮最大步数").value], ["日常实现", "40"], "重新加载清空未保存的其他草稿");
  dispose();
}

async function limitReadback(activate, kit, app) {
  const host = createHost();
  const {root, dispose} = await openPanel(activate, kit, app, host);
  type(descInput(rows(root)[0]), "先保存步数");
  type(limitInput(root, "单轮最大步数"), "75");
  host.readbackNext = true;
  limitInput(root, "单轮最大步数").dispatchEvent(new KeyboardEvent("keydown", {key: "Enter", bubbles: true}));
  await until(() => text(root).includes("读回校验不一致"), "步数读回警告");
  equal(payloadOf(host, "agents.pool.set"), {revision: "rev-1", maxStepsPerTurn: 75}, "回车保存步数");
  equal(limitStatus(root, "单轮最大步数"), "", "读回不一致不显示成功");
  poolSave(root).click();
  await until(() => poolStatus(root).includes("已按当前顺位保存"), "保存之前的模型池草稿");
  equal(payloadOf(host, "agents.pool.set").revision, "rev-2", "同一基准的草稿使用步数保存返回的版本");
  check(!root.querySelector(".ekdp-ac-banner"), "成功保存后清除已有警告");
  type(limitInput(root, "单轮最大步数"), "88");
  limitInput(root, "单轮最大步数").dispatchEvent(new KeyboardEvent("keydown", {key: "Escape", bubbles: true}));
  equal(limitInput(root, "单轮最大步数").value, "75", "Esc 恢复已保存的步数");
  equal(callsOf(host, "agents.pool.set").length, 2, "放弃不写入");
  dispose();
}

export default async function run(activate, {kit}) {
  const app = document.getElementById("app");
  const scenarios = [initialLoad, recoverModel, missingModels, reorder, editRows, saveDrafts, limits, retrySave, discard,
    clearPool, conflict, limitConflict, limitReadback, readbackMismatch, unmount];
  for (const scenario of scenarios) {
    await scenario(activate, kit, app);
    check(!app.children.length, `场景 ${scenario.name} 卸载后还残留面板`);
  }
  await screenshot(activate, kit, app);
}
