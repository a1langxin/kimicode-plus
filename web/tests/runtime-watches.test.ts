import test from "node:test";
import assert from "node:assert/strict";
import { createPluginRuntime } from "../src/plugin-runtime/runtime.js";
import type { PluginContext, RuntimeRequest, TaskWatchResult } from "../src/plugin-runtime/context.js";

type Call = { path: string; token: string; params: Record<string, unknown> };

function createTransport(respond?: (call: Call) => unknown) {
  const calls: Call[] = [];
  const request: RuntimeRequest = async (path, body) => {
    const payload = (body ?? {}) as { token?: string; params?: Record<string, unknown> };
    const call: Call = { path, token: String(payload.token ?? ""), params: payload.params ?? {} };
    calls.push(call);
    return { value: await respond?.(call) };
  };
  return { request, calls };
}

function taskResult(call: Call): TaskWatchResult {
  return {
    watching: call.path.endsWith(".watch"),
    sessionId: String(call.params.id),
    agentId: String(call.params.agentId ?? "main"),
    taskId: String(call.params.taskId),
  };
}

function defaultResult(call: Call) {
  return call.path.startsWith("/plugin-runtime/tasks.")
    ? taskResult(call)
    : { watching: call.path.endsWith(".watch"), sessionId: String(call.params.id) };
}

function deferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  const promise = new Promise<T>(res => { resolve = res; });
  return { promise, resolve };
}

test("tasks.watch ref-counts by session, task and normalized agentId; unwatch decrements; deactivate releases remaining", async () => {
  const { request, calls } = createTransport(defaultResult);
  const runtime = createPluginRuntime({ slots: {}, request });
  let ctxRef: PluginContext | null = null;
  let firstWatch: TaskWatchResult | null = null;
  const active = await runtime.activate({
    async activate(ctx) {
      ctxRef = ctx;
      firstWatch = await ctx.tasks!.watch("s1", "t1");
      await ctx.tasks!.watch("s1", "t1");
      await ctx.tasks!.watch("s1", "t1", { agentId: "   " });
      await ctx.tasks!.watch("s1", "t1", { agentId: " sub-1 " });
      await ctx.tasks!.watch("s1", "t1", { agentId: "sub-1" });
      await ctx.tasks!.watch("s2", "t1");
      await ctx.tasks!.watch("s1", "t2", { agentId: " sub-1 ", sinceOffset: 0, tailBytes: 64 });
    },
  }, { id: "p.w1", version: "1.0.0", granted: ["sessions:read"], token: "tok-w1" });

  assert.deepEqual(firstWatch, { watching: true, sessionId: "s1", agentId: "main", taskId: "t1" });
  assert.deepEqual(calls.splice(0), [
    { path: "/plugin-runtime/tasks.watch", token: "tok-w1", params: { id: "s1", taskId: "t1" } },
    { path: "/plugin-runtime/tasks.watch", token: "tok-w1", params: { id: "s1", taskId: "t1" } },
    { path: "/plugin-runtime/tasks.watch", token: "tok-w1", params: { id: "s1", taskId: "t1" } },
    { path: "/plugin-runtime/tasks.watch", token: "tok-w1", params: { id: "s1", taskId: "t1", agentId: "sub-1" } },
    { path: "/plugin-runtime/tasks.watch", token: "tok-w1", params: { id: "s1", taskId: "t1", agentId: "sub-1" } },
    { path: "/plugin-runtime/tasks.watch", token: "tok-w1", params: { id: "s2", taskId: "t1" } },
    { path: "/plugin-runtime/tasks.watch", token: "tok-w1", params: { id: "s1", taskId: "t2", agentId: "sub-1", sinceOffset: 0, tailBytes: 64 } },
  ]);

  await ctxRef!.tasks!.unwatch("s1", "t1");
  await ctxRef!.tasks!.unwatch("s1", "t1", { agentId: " sub-1 " });
  await ctxRef!.tasks!.unwatch("s1", "t2", { agentId: "sub-1" });
  assert.deepEqual(calls.splice(0), [
    { path: "/plugin-runtime/tasks.unwatch", token: "tok-w1", params: { id: "s1", taskId: "t1" } },
    { path: "/plugin-runtime/tasks.unwatch", token: "tok-w1", params: { id: "s1", taskId: "t1", agentId: "sub-1" } },
    { path: "/plugin-runtime/tasks.unwatch", token: "tok-w1", params: { id: "s1", taskId: "t2", agentId: "sub-1" } },
  ]);

  runtime.deactivate("p.w1");
  assert.deepEqual(calls.splice(0), [
    { path: "/plugin-runtime/tasks.unwatch", token: "tok-w1", params: { id: "s1", taskId: "t1" } },
    { path: "/plugin-runtime/tasks.unwatch", token: "tok-w1", params: { id: "s1", taskId: "t1" } },
    { path: "/plugin-runtime/tasks.unwatch", token: "tok-w1", params: { id: "s1", taskId: "t1", agentId: "sub-1" } },
    { path: "/plugin-runtime/tasks.unwatch", token: "tok-w1", params: { id: "s2", taskId: "t1" } },
  ]);
  active.dispose();
  assert.deepEqual(calls, []);

  runtime.dispose();
});

test("session watch and unwatch forward only nonempty agent lists", async () => {
  const { request, calls } = createTransport(defaultResult);
  const runtime = createPluginRuntime({ slots: {}, request });
  await runtime.activate({
    async activate(ctx) {
      await ctx.sessions!.watch("sess-1", { agentIds: ["main", "sub"] });
      await ctx.sessions!.watch("sess-1", { agentIds: [] });
      await ctx.sessions!.watch("sess-1");
      await ctx.sessions!.unwatch("sess-1", { agentIds: ["sub"] });
      await ctx.sessions!.unwatch("sess-1");
    },
  }, { id: "p.sess", version: "1.0.0", granted: ["sessions:read"], token: "tok-sess" });
  assert.deepEqual(calls, [
    { path: "/plugin-runtime/sessions.watch", token: "tok-sess", params: { id: "sess-1", agentIds: ["main", "sub"] } },
    { path: "/plugin-runtime/sessions.watch", token: "tok-sess", params: { id: "sess-1" } },
    { path: "/plugin-runtime/sessions.watch", token: "tok-sess", params: { id: "sess-1" } },
    { path: "/plugin-runtime/sessions.unwatch", token: "tok-sess", params: { id: "sess-1", agentIds: ["sub"] } },
    { path: "/plugin-runtime/sessions.unwatch", token: "tok-sess", params: { id: "sess-1" } },
  ]);
  runtime.deactivate("p.sess");
  runtime.dispose();
});

test("old pending watch resolving after deactivate unwatches with old token without touching the new same-id version", async () => {
  const oldReply = deferred<TaskWatchResult>();
  const { request, calls } = createTransport(call =>
    call.path === "/plugin-runtime/tasks.watch" && call.token === "tok-old" ? oldReply.promise : defaultResult(call));
  const runtime = createPluginRuntime({ slots: {}, request });
  let oldWatch: Promise<TaskWatchResult> | null = null;
  const oldActive = await runtime.activate({
    activate(ctx) {
      oldWatch = ctx.tasks!.watch("s1", "t1", { agentId: " sub-1 " });
    },
  }, { id: "p.w2", version: "1.0.0", granted: ["sessions:read"], token: "tok-old" });

  assert.deepEqual(calls, [
    { path: "/plugin-runtime/tasks.watch", token: "tok-old", params: { id: "s1", taskId: "t1", agentId: "sub-1" } },
  ]);
  runtime.deactivate("p.w2");
  assert.equal(calls.length, 1, "pending watch must not be released before it resolves");

  let newWatch: TaskWatchResult | null = null;
  const newActive = await runtime.activate({
    async activate(ctx) {
      newWatch = await ctx.tasks!.watch("s1", "t1", { agentId: "sub-1" });
    },
  }, { id: "p.w2", version: "2.0.0", granted: ["sessions:read"], token: "tok-new" });
  assert.equal(runtime.get("p.w2"), newActive);
  assert.deepEqual(newWatch, { watching: true, sessionId: "s1", agentId: "sub-1", taskId: "t1" });
  assert.deepEqual(calls.slice(1), [
    { path: "/plugin-runtime/tasks.watch", token: "tok-new", params: { id: "s1", taskId: "t1", agentId: "sub-1" } },
  ]);

  const expectedOldResult: TaskWatchResult = { watching: true, sessionId: "s1", agentId: "sub-1", taskId: "t1" };
  oldReply.resolve(expectedOldResult);
  assert.ok(oldWatch);
  assert.deepEqual(await oldWatch, expectedOldResult);
  assert.deepEqual(calls.slice(2), [
    { path: "/plugin-runtime/tasks.unwatch", token: "tok-old", params: { id: "s1", taskId: "t1", agentId: "sub-1" } },
  ]);

  oldActive.dispose();
  oldActive.dispose();
  assert.equal(calls.length, 3, "repeated dispose of a deactivated instance must not send unwatch again");
  assert.equal(runtime.get("p.w2"), newActive);

  runtime.deactivate("p.w2");
  assert.deepEqual(calls.slice(3), [
    { path: "/plugin-runtime/tasks.unwatch", token: "tok-new", params: { id: "s1", taskId: "t1", agentId: "sub-1" } },
  ]);
  assert.equal(calls.filter(c => c.token === "tok-new" && c.path.endsWith(".unwatch")).length, 1);
  newActive.dispose();
  runtime.deactivate("p.w2");
  assert.equal(calls.length, 4, "repeated dispose/deactivate of the new instance must not send unwatch again");
  runtime.dispose();
});

test("failed watch is not held and failed unwatch keeps its reference so deactivate still releases all remaining holds", async () => {
  let failUnwatchTask: string | null = "t2";
  const { request, calls } = createTransport(call => {
    if (call.path === "/plugin-runtime/tasks.watch" && call.params.taskId === "t-fail") throw new Error("watch denied");
    if (call.path === "/plugin-runtime/tasks.unwatch" && call.params.taskId === failUnwatchTask) throw new Error("unwatch denied");
    return defaultResult(call);
  });
  const runtime = createPluginRuntime({ slots: {}, request });
  await runtime.activate({
    async activate(ctx) {
      await ctx.tasks!.watch("s1", "t1");
      await assert.rejects(ctx.tasks!.watch("s1", "t-fail"), /watch denied/);
      await ctx.tasks!.watch("s1", "t2");
      await ctx.tasks!.watch("s1", "t2");
      await assert.rejects(ctx.tasks!.unwatch("s1", "t2"), /unwatch denied/);
      failUnwatchTask = null;
      await ctx.tasks!.unwatch("s1", "t2");
    },
  }, { id: "p.w3", version: "1.0.0", granted: ["sessions:read"], token: "tok-w3" });

  assert.deepEqual(calls.map(c => [c.path, c.params.id, c.params.taskId]), [
    ["/plugin-runtime/tasks.watch", "s1", "t1"],
    ["/plugin-runtime/tasks.watch", "s1", "t-fail"],
    ["/plugin-runtime/tasks.watch", "s1", "t2"],
    ["/plugin-runtime/tasks.watch", "s1", "t2"],
    ["/plugin-runtime/tasks.unwatch", "s1", "t2"],
    ["/plugin-runtime/tasks.unwatch", "s1", "t2"],
  ]);

  failUnwatchTask = "t1";
  runtime.deactivate("p.w3");
  assert.deepEqual(calls.slice(6), [
    { path: "/plugin-runtime/tasks.unwatch", token: "tok-w3", params: { id: "s1", taskId: "t1" } },
    { path: "/plugin-runtime/tasks.unwatch", token: "tok-w3", params: { id: "s1", taskId: "t2" } },
  ]);
  assert.equal(calls.filter(c => c.params.taskId === "t-fail" && c.path.endsWith(".unwatch")).length, 0);
  assert.equal(calls.filter(c => c.params.taskId === "t1" && c.path.endsWith(".unwatch")).length, 1);
  assert.equal(calls.filter(c => c.params.taskId === "t2" && c.path.endsWith(".unwatch")).length, 3);
  await Promise.resolve();
  runtime.dispose();
});
