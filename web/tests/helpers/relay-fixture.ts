import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import type { TestContext } from "node:test";
import { FakeDocument, type FakeElement } from "./fake-dom.js";

export const relay = await import(new URL("../../../../../plugins/relay/renderer.js", import.meta.url).href);
export type Row = Record<string, any>;
export type Field = FakeElement & { value: string; selectionStart: number; selectionEnd: number; disabled?: boolean; focus(): void };
type Options = {
  storage?: Map<string, any>;
  models?: Row[];
  active?: string;
  handoff?: boolean;
  noReceipt?: boolean;
  createWithHistory?: boolean;
  outcomes?: Array<{ text?: string; failed?: boolean; running?: boolean; rateLimited?: boolean }>;
  recovery?: Row;
  onSet?(key: string, value: any): void | Promise<void>;
};

export class RelayDocument extends FakeDocument {
  activeElement: FakeElement | null = null;

  createTextNode(text: string) {
    const node = this.createElement("text-node");
    node.textContent = text;
    return node;
  }

  createElementNS(_namespace: string, tag: string) { return this.createElement(tag); }

  createElement(tag: string) {
    const node = super.createElement(tag) as Field;
    node.value = "";
    node.selectionStart = 0;
    node.selectionEnd = 0;
    Object.assign(node, {
      focus: () => { this.activeElement = node; },
      setSelectionRange: (start: number, end: number) => { node.selectionStart = start; node.selectionEnd = end; },
    });
    return node;
  }
}

export const text = (node: FakeElement): string => [node.textContent, ...node.children.filter(child => child.tagName !== "STYLE").map(text)].filter(Boolean).join(" ");

function control(root: FakeElement, title: string) {
  const node = root.querySelectorAll("button").find(button => text(button).trim() === title);
  assert.ok(node, `missing control ${title}\n${text(root).slice(0, 1200)}`);
  return node;
}

function field(root: FakeElement, key: string): Field {
  const node = root.querySelectorAll("[data-rl-focus]").find(item => item.getAttribute("data-rl-focus") === key);
  assert.ok(node, `missing field ${key}`);
  return node as Field;
}

function edit(input: Field, value: string, type = "input") {
  input.value = value;
  input.focus();
  input.dispatchEvent({ type, target: input, preventDefault() {}, stopPropagation() {} });
}

async function until(predicate: () => unknown, detail: () => string = () => "state transition") {
  for (let i = 0; i < 800; i += 1) {
    if (predicate()) return;
    await setImmediate();
  }
  assert.fail(`timed out waiting for ${detail()}`);
}

function turn(id: string, time = Date.now(), failed = false, model = "") {
  return { turn_id: id, status: "completed", end_reason: failed ? "failed" : "completed", started_at: new Date(time).toISOString(), ended_at: new Date(time + 50).toISOString(), model };
}

function snapshot(id: string, turns: Row[] = [], messages: Row[] = []) {
  return { session: { id, status: "idle", busy: false, pending_interaction: "none" }, turns, messages };
}

function record(storage: Map<string, any>, id: string) {
  const meta = storage.get(`relay:run:${id}:meta`);
  if (!meta) return undefined;
  return { ...meta, stages: meta.stages.map((_: unknown, index: number) => storage.get(`relay:run:${id}:stage:${index}${meta.stageSlots[index] ? ":alternate" : ""}`)) };
}

export const catalog = [
  { id: "reasoner", name: "Reasoner Pro", support_efforts: ["high"] },
  { id: "codex", name: "Codex", provider: "Coding" },
  { id: "reviewer", name: "Review Model" },
];

async function start(t: TestContext, options: Options = {}) {
  const doc = new RelayDocument();
  const root = doc.createElement("div");
  doc.body.append(root);
  const storage = options.storage || new Map<string, any>();
  const writes: string[] = [];
  const calls: Array<{ method: string; input: Row }> = [];
  const sends: Array<Row> = [];
  const opens: string[] = [];
  const views = new Map<string, ReturnType<typeof snapshot>>();
  const lists = [{ id: "base", title: "已有会话", cwd: "/workspace" }, { id: "existing", title: "恢复目标", cwd: "/workspace" }];
  if (options.active) views.set(options.active, snapshot(options.active));
  let opener: (() => void) | undefined;
  let clean: (() => void) | undefined;
  let counter = 0;
  const watched = new Set<string>();
  const listeners = new Map<string, (event: Row) => void>();
  const logs: string[] = [];

  function makeTarget(withHistory = false) {
    const id = `session-${++counter}`;
    lists.push({ id, title: id, cwd: "/workspace" });
    views.set(id, withHistory ? snapshot(id, [turn("old", Date.now() - 10000)], [{ id: "old-user", turnId: "old", role: "user", text: "old" }]) : snapshot(id));
    return id;
  }

  function send(id: string, input: Row) {
    const summary = storage.get("relay:history:index:v1")?.[0];
    const stage = summary && record(storage, summary.id)?.stages[record(storage, summary.id).currentStageIndex];
    assert.equal(stage?.status, "dispatching", "must persist the baseline before calling the host");
    assert.ok(stage.dispatchedAtMs <= Date.now());
    if (options.createWithHistory) assert.ok(stage.baselineTurnIds.includes("old"));
    sends.push({ ...input, id, baselineMs: stage.dispatchedAtMs });
    const num = sends.length;
    const idForTurn = `turn-${num}`;
    const outcome = options.outcomes?.[num - 1];
    const prior = views.get(id) || snapshot(id);
    const turnState = turn(idForTurn, stage.dispatchedAtMs - 450, outcome?.failed || outcome?.rateLimited, input.model || "host-default");
    if (outcome?.rateLimited) Object.assign(turnState, { error: { statusCode: 429, code: "rate_limited", message: "429 Too Many Requests" } });
    if (outcome?.running) Object.assign(turnState, { status: "running", end_reason: "", ended_at: "" });
    views.set(id, snapshot(id,
      [...prior.turns, turnState],
      [...prior.messages,
        { id: `user-${num}`, turnId: idForTurn, role: "user", text: input.text },
        { id: `assistant-${num}-1`, role: "assistant", text: outcome?.text ?? `stage ${num} complete` },
        { id: `assistant-${num}-2`, role: "assistant", text: "## 验证\n- `go test ./...` 通过" },
      ],
    ));
    return options.noReceipt ? { sessionId: id } : { sessionId: id, turnId: idForTurn, promptId: `prompt-${num}`, userMessageId: `user-${num}` };
  }

  const handle = await relay.activate({
    plugin: { id: "kimicode-plus.relay", surface: "main" },
    storage: {
      async get(key: string) { return storage.has(key) ? structuredClone(storage.get(key)) : undefined; },
      async set(key: string, value: any) {
        assert.ok(relay.jsonByteLength(value) <= 28000, `oversized write ${key}`);
        await options.onSet?.(key, value);
        writes.push(key);
        storage.set(key, structuredClone(value));
      },
      async delete(key: string) { storage.delete(key); },
    },
    models: { async list() { return options.models ?? catalog; } },
    sessions: { activeId: () => options.active || "", async open(id: string) { opens.push(id); }, async watch(id: string) { watched.add(id); }, async unwatch(id: string) { watched.delete(id); } },
    events: { subscribe(scope: string, listener: (event: Row) => void) { listeners.set(scope, listener); return { dispose() { listeners.delete(scope); } }; } },
    handoff: options.handoff ? { async commit(input: Row) { calls.push({ method: "handoff.commit", input }); return send(makeTarget(), input); } } : undefined,
    core: {
      async request(method: string, input: Row) {
        calls.push({ method, input });
        switch (method) {
          case "sessions.list": return { items: lists };
          case "sessions.create": return { id: makeTarget(options.createWithHistory) };
          case "sessions.send": return send(String(input.id), input);
          case "sessions.view": return views.get(String(input.id)) || snapshot(String(input.id));
          case "sessions.prompts": return { active: null, queued: [], items: [] };
          case "sessions.wait": return { session: { id: input.id, status: "idle" } };
          case "recovery.get": if (options.recovery) return options.recovery; throw new Error(`unexpected request ${method}`);
          default: throw new Error(`unexpected request ${method}`);
        }
      },
    },
    ui: { theme: () => ({ scheme: "light" }), onThemeChange: () => ({ dispose() {} }) },
    sidebarNav: { add(entry: { open(): void }) { opener = entry.open; } },
    mainArea: { mount({ render }: { render(node: FakeElement): () => void }) { clean = render(root); return { dispose: () => clean?.() }; } },
    log(_level: string, message: string) { logs.push(message); },
  });
  t.after(() => handle.dispose());
  opener!();
  await until(() => root.querySelectorAll("button").some(button => text(button).includes("开始任务接力")), () => `builder ready (${logs.join("; ")})`);
  async function waitStatus(status: string) {
    await until(() => storage.get("relay:history:index:v1")?.[0]?.status === status, () => `${status}, current ${storage.get("relay:history:index:v1")?.[0]?.status}\n${text(root).slice(0, 1400)}\n${logs.join("; ")}`);
    return record(storage, storage.get("relay:history:index:v1")[0].id);
  }
  return { doc, root, storage, writes, calls, sends, opens, views, watched, listeners, logs, handle, waitStatus, open: opener! };
}

function stage(index: number, overrides: Row = {}) {
  return { id: `step-${index}`, name: `第 ${index + 1} 步`, model: "", target: "new_session", handoffMode: "normal", gate: "auto_on_clean", prompt: `第 ${index + 1} 步\n{{goal}}\n{{prev_session}}\n{{prev_output}}`, ...overrides };
}

function legacyRun(id: string, stages: Row[], overrides: Row = {}) {
  return { id, templateId: "test-flow", templateName: id, goal: "续跑目标", cwd: "/workspace", baseSessionId: "base", status: "running", currentStageIndex: 0, startedAt: new Date().toISOString(), stages, logs: [], ...overrides };
}

function draft(stages: Row[], baseSessionId = "") {
  return new Map<string, any>([
    ["relay:templates:v1", [{ id: "test-flow", name: "测试流程", stages }]],
    ["relay:draft:v1", { selectedTemplateId: "test-flow", draftGoal: "测试一个发布流程", draftCwd: "/workspace", draftBaseSessionId: baseSessionId }],
  ]);
}

function remember(storage: Map<string, any>, ...runs: Row[]) {
  storage.set("relay:history:index:v1", runs.map(run => ({ id: run.id, templateName: run.templateName, templateId: run.templateId, goal: run.goal, status: run.status, startedAt: run.startedAt, stageCount: run.stages.length, completedCount: run.stages.filter((s: Row) => s.status === "completed").length })));
  for (const run of runs) storage.set(`relay:run:${run.id}`, run);
}

async function recover(root: FakeElement, name: string) {
  control(root, "历史记录").click();
  const card = root.querySelectorAll(".rl-history-card").find(row => text(row).startsWith(name));
  assert.ok(card, name);
  control(card, "查看详情").click();
  await until(() => root.querySelectorAll("button").some(button => text(button) === "从断点续跑"));
  control(root, "从断点续跑").click();
}

export { control, draft, edit, field, legacyRun, record, recover, remember, snapshot, stage, start, turn, until };
