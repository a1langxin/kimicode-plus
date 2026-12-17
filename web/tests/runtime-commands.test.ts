import test from "node:test";
import assert from "node:assert/strict";
import { createPluginRuntime, type RuntimeOptions } from "../src/plugin-runtime/runtime.js";
import { PluginError, type CommandInfo, type PluginContext, type RuntimeRequest } from "../src/plugin-runtime/context.js";

function deferred<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((onResolve, onReject) => { resolve = onResolve; reject = onReject; });
  return { promise, resolve, reject };
}

function tick(): Promise<void> {
  return new Promise(resolve => setImmediate(resolve));
}

function commandResponse(body: unknown, pluginId: string) {
  const params = (body as { params?: { name?: string; title?: string } }).params;
  return { value: { name: params?.name ?? "", pluginId, pluginName: pluginId, title: params?.title ?? params?.name ?? "" } };
}

function hostRecorder() {
  const calls: Array<{ action: "register" | "unregister"; pluginId: string; name: string; token: string }> = [];
  const current = new Map<string, string>();
  const commandHost: NonNullable<RuntimeOptions["commandHost"]> = {
    async register(pluginId, name, token) {
      calls.push({ action: "register", pluginId, name, token: token ?? "" });
      current.set(`${pluginId}:${name}`, token ?? "");
    },
    async unregister(pluginId, name, token) {
      calls.push({ action: "unregister", pluginId, name, token: token ?? "" });
      current.delete(`${pluginId}:${name}`);
    },
    async invoke() { throw new Error("commandHost.invoke is not used in this test"); },
  };
  return { calls, current, commandHost, describe: () => calls.map(call => `${call.action}:${call.pluginId}:${call.name}:${call.token}`) };
}

test("re-registering a command during a pending unregister keeps the new handler and host entry", async t => {
  const gate = deferred<{ value: { removed: boolean } }>();
  const entered = deferred<void>();
  const host = hostRecorder();
  const request: RuntimeRequest = async (path, body) => {
    if (path === "/plugin-runtime/commands.register") return commandResponse(body, "test.cmd");
    if (path === "/plugin-runtime/commands.unregister") {
      assert.deepEqual(body, { token: "tok-1", params: { name: "run" } });
      entered.resolve(undefined);
      return gate.promise;
    }
    throw new Error(`Unexpected action ${path}`);
  };
  const runtime = createPluginRuntime({ slots: {}, request, commandHost: host.commandHost });
  t.after(() => runtime.dispose());
  let context!: PluginContext;
  await runtime.activate(
    { async activate(ctx) { context = ctx; await ctx.commands!.register("run", { run: () => "old" }); } },
    { id: "test.cmd", version: "1.0.0", granted: ["commands"], token: "tok-1" },
  );
  assert.equal(await runtime.invokeLocal({ ownerId: "test.cmd", command: "run" }), "old");
  let settled = false;
  const staleUnregister = context.commands!.unregister("run").finally(() => { settled = true; });
  await Promise.race([entered.promise, staleUnregister]);
  await context.commands!.register("run", { run: () => "new" });
  assert.equal(settled, false, "unregister must wait for the core");
  gate.resolve({ value: { removed: true } });
  assert.equal(await staleUnregister, true, "stale unregister must return the core removal result");
  assert.equal(await runtime.invokeLocal({ ownerId: "test.cmd", command: "run" }), "new");
  assert.deepEqual(host.describe(), ["register:test.cmd:run:tok-1", "register:test.cmd:run:tok-1"]);
  assert.equal(host.current.get("test.cmd:run"), "tok-1");
  assert.deepEqual(runtime.listCommands(), [{ ownerId: "test.cmd", command: "run", title: "run" }]);
});

test("duplicate command names refuse ownerless invocation and listCommands returns a detached snapshot", async t => {
  const request: RuntimeRequest = async (path, body) =>
    path === "/plugin-runtime/commands.register" ? commandResponse(body, "") : { value: {} };
  const runtime = createPluginRuntime({ slots: {}, request });
  t.after(() => runtime.dispose());
  async function activate(id: string, entries: Array<[string, string]>) {
    await runtime.activate(
      { async activate(ctx) { for (const [name, result] of entries) await ctx.commands!.register(name, { run: () => result }); } },
      { id, version: "1.0.0", granted: ["commands"], token: `tok-${id}` },
    );
  }
  await activate("test.a", [["shared.cmd", "A"], ["only.a", "A-only"]]);
  await activate("test.b", [["shared.cmd", "B"], ["only.b", "B-only"]]);
  await assert.rejects(
    runtime.invokeLocal({ command: "shared.cmd" }),
    (error: unknown) => error instanceof PluginError && error.status === 502
      && error.code === "PLUGIN_COMMAND_PROTOCOL" && error.message === "核心没有返回命令归属",
  );
  assert.equal(await runtime.invokeLocal({ command: "only.b" }), "B-only");
  assert.equal(await runtime.invokeLocal({ command: "only.a" }), "A-only");
  const expected = [
    { ownerId: "test.a", command: "shared.cmd", title: "shared.cmd" },
    { ownerId: "test.a", command: "only.a", title: "only.a" },
    { ownerId: "test.b", command: "shared.cmd", title: "shared.cmd" },
    { ownerId: "test.b", command: "only.b", title: "only.b" },
  ];
  assert.deepEqual(runtime.listCommands(), expected);
  const mutated = runtime.listCommands();
  mutated[0]!.command = "tampered";
  mutated[0]!.ownerId = "tampered";
  mutated.push({ ownerId: "fake", command: "fake" });
  assert.deepEqual(runtime.listCommands(), expected, "mutating a returned snapshot must not touch the registry");
  const staleSnapshot = runtime.listCommands();
  runtime.deactivate("test.b");
  assert.deepEqual(staleSnapshot, expected, "deactivation must not mutate a previously returned snapshot");
  assert.deepEqual(
    runtime.listCommands().map(entry => `${entry.ownerId}:${entry.command}`).sort(),
    ["test.a:only.a", "test.a:shared.cmd"],
  );
  assert.equal(await runtime.invokeLocal({ command: "shared.cmd" }), "A");
  await assert.rejects(runtime.invokeLocal({ command: "only.b" }), { code: "PLUGIN_COMMAND_PROTOCOL", status: 502 });
  await assert.rejects(
    runtime.invokeLocal({ command: "only.b", ownerId: "test.b" }),
    { code: "PLUGIN_COMMAND_UNAVAILABLE", status: 409 },
  );
});

test("lazy command placeholders hand off without unregistering and share one activation", async t => {
  const host = hostRecorder();
  const gate = deferred<void>();
  let loads = 0;
  const request: RuntimeRequest = async (path, body) =>
    path === "/plugin-runtime/commands.register" ? commandResponse(body, "lazy.cmd") : { value: {} };
  const runtime = createPluginRuntime({ slots: {}, request, commandHost: host.commandHost });
  t.after(() => runtime.dispose());
  runtime.registerLazy({
    id: "lazy.cmd", version: "1.0.0", granted: ["commands"], token: "tok-lazy", activationEvents: ["onCommand:go"],
    contributes: { commands: [{ id: "go", title: "Go" }] },
    async load() {
      loads += 1;
      await gate.promise;
      return {
        token: "tok-real",
        module: {
          async activate(ctx) { await ctx.commands!.register("go", { run: args => `done:${String(args)}` }); },
        },
      };
    },
  });
  assert.equal(loads, 0);
  assert.deepEqual(host.describe(), ["register:lazy.cmd:go:tok-lazy"]);
  assert.equal(host.current.get("lazy.cmd:go"), "tok-lazy");
  const first = runtime.invokeLocal({ command: "go", ownerId: "lazy.cmd", args: "a" });
  const second = runtime.invokeLocal({ command: "go", ownerId: "lazy.cmd", args: "b" });
  assert.equal(loads, 1, "concurrent first invocations must share one load");
  gate.resolve(undefined);
  assert.deepEqual(await Promise.all([first, second]), ["done:a", "done:b"]);
  assert.deepEqual(host.describe(), ["register:lazy.cmd:go:tok-lazy", "register:lazy.cmd:go:tok-real"]);
  assert.equal(host.current.get("lazy.cmd:go"), "tok-real");
  assert.equal(runtime.hasLazy("lazy.cmd"), false);
  assert.ok(runtime.get("lazy.cmd"));
});

test("stale token resolution is ignored while an active registration failure is reported", async t => {
  const host = hostRecorder();
  const errors: Array<{ id: string; code?: string; status: number | null; message: string }> = [];
  const paths: string[] = [];
  const request: RuntimeRequest = async path => {
    paths.push(path);
    return { value: {} };
  };
  const runtime = createPluginRuntime({
    slots: {},
    request,
    commandHost: host.commandHost,
    onError: (id, error) => {
      const tagged = error as { code?: string; status?: number; message?: string };
      errors.push({ id, code: tagged.code, status: tagged.status ?? null, message: String(tagged.message) });
    },
  });
  t.after(() => runtime.dispose());

  const lateToken = deferred<string>();
  runtime.registerLazy({
    id: "lazy.replace", version: "1.0.0", granted: ["commands"], activationEvents: ["onCommand:ping"],
    contributes: { commands: [{ id: "ping", title: "Ping" }] },
    resolveToken: () => lateToken.promise,
    load: async () => ({ module: { activate: async () => {} } }),
  });
  assert.equal(host.calls.length, 0, "placeholder registration must wait for the resolved token");
  runtime.registerLazy({
    id: "lazy.replace", version: "2.0.0", granted: ["commands"], token: "tok-v2", activationEvents: ["onCommand:ping"],
    contributes: { commands: [{ id: "ping", title: "Ping" }] },
    load: async () => ({ module: { activate: async () => {} } }),
  });
  assert.deepEqual(host.describe(), ["register:lazy.replace:ping:tok-v2"]);
  lateToken.resolve("tok-old-late");
  await lateToken.promise;
  await tick();
  assert.deepEqual(host.describe(), ["register:lazy.replace:ping:tok-v2"], "a stale resolved token must not register on the host");
  assert.deepEqual(errors, []);

  const cancelToken = deferred<string>();
  runtime.registerLazy({
    id: "lazy.cancel", version: "1.0.0", granted: ["commands"], activationEvents: ["onCommand:off"],
    contributes: { commands: [{ id: "off", title: "Off" }] },
    resolveToken: () => cancelToken.promise,
    load: async () => ({ module: { activate: async () => {} } }),
  });
  runtime.deactivate("lazy.cancel");
  cancelToken.reject(new Error("token request failed"));
  await cancelToken.promise.catch(() => undefined);
  await tick();
  assert.equal(host.calls.some(call => call.pluginId === "lazy.cancel"), false);
  assert.deepEqual(errors, [], "a stale rejected token must not report a failure");

  runtime.registerLazy({
    id: "lazy.fail", version: "1.0.0", revision: 5, granted: ["commands"], activationEvents: ["onCommand:fail.cmd"],
    contributes: { commands: [{ id: "fail.cmd", title: "Fail" }] },
    resolveToken: async () => { throw new Error("token endpoint failed"); },
    load: async () => ({ module: { activate: async () => {} } }),
  });
  await tick();
  assert.deepEqual(errors, [
    { id: "lazy.fail", code: "PLUGIN_COMMAND_REGISTER_FAILED", status: null, message: "token endpoint failed" },
  ]);

  runtime.registerLazy({
    id: "lazy.empty", version: "1.0.0", granted: ["commands"], activationEvents: ["onCommand:empty.cmd"],
    contributes: { commands: [{ id: "empty.cmd", title: "Empty" }] },
    resolveToken: async () => "",
    load: async () => ({ module: { activate: async () => {} } }),
  });
  await tick();
  assert.equal(errors.length, 2);
  assert.deepEqual(errors[1], {
    id: "lazy.empty",
    code: "PLUGIN_TOKEN_UNAVAILABLE",
    status: 401,
    message: "懒加载插件 lazy.empty 缺少令牌，无法注册命令",
  });
  assert.equal(paths.some(path => path.endsWith("report.error")), false, "empty-token failure must not send report.error");
});

test("a command registration waiting on commandHost rejects after its generation is replaced", async t => {
  const gate = deferred<void>();
  const entered = deferred<void>();
  const calls: string[] = [];
  let staleRegister!: Promise<CommandInfo>;
  const request: RuntimeRequest = async (path, body) => {
    if (path !== "/plugin-runtime/commands.register") return { value: {} };
    const { token, params } = body as { token?: string; params?: { name?: string } };
    return {
      value: {
        name: params?.name ?? "",
        pluginId: "test.race",
        pluginName: "Race",
        title: token === "tok-old" ? "Old" : "New",
      },
    };
  };
  const runtime = createPluginRuntime({
    slots: {},
    request,
    commandHost: {
      async register(_pluginId, _name, token) {
        calls.push(`register:${token ?? ""}`);
        if (token === "tok-old") {
          entered.resolve(undefined);
          await gate.promise;
        }
      },
      async unregister(_pluginId, _name, token) { calls.push(`unregister:${token ?? ""}`); },
      async invoke() { return undefined; },
    },
  });
  t.after(() => runtime.dispose());
  await runtime.activate(
    { activate(ctx) { staleRegister = ctx.commands!.register("run", { run: () => "old" }); } },
    { id: "test.race", version: "1.0.0", granted: ["commands"], token: "tok-old" },
  );
  await entered.promise;
  assert.deepEqual(calls, ["register:tok-old"]);
  runtime.deactivate("test.race");
  await runtime.activate(
    { async activate(ctx) { await ctx.commands!.register("run", { run: () => "new" }); } },
    { id: "test.race", version: "2.0.0", granted: ["commands"], token: "tok-new" },
  );
  assert.equal(await runtime.invokeLocal({ ownerId: "test.race", command: "run" }), "new");
  const rejection = assert.rejects(
    staleRegister,
    (error: unknown) => error instanceof PluginError && error.status === 409
      && error.code === "PLUGIN_DISABLED" && error.message === "插件已停用",
  );
  gate.resolve(undefined);
  await rejection;
  assert.equal(await runtime.invokeLocal({ ownerId: "test.race", command: "run" }), "new");
  assert.deepEqual(runtime.listCommands(), [{ ownerId: "test.race", command: "run", title: "New" }]);
  assert.deepEqual(calls, ["register:tok-old", "register:tok-new"]);
});
