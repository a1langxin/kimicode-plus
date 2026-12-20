// In-memory core, model list and settings slots. The controls come from the host UIKit.
export const ALIAS = "moonshot/kimi-k2@kp1-fixed-high-a1b2c3d4e5";
const models = [
  { provider: "moonshot", model: "kimi-k2", displayName: "Kimi K2", capabilities: ["thinking"] },
  { provider: "deepseek", model: "deepseek-v3", displayName: "DeepSeek V3", capabilities: ["thinking"] },
];

export function createHost({ fixed = false } = {}) {
  const items = structuredClone(models);
  const remote = {
    revision: "rev-1",
    entries: [
      { key: "moonshot/kimi-k2", desc: "日常实现" },
      { key: "deepseek/deepseek-v3", desc: "深度审查" },
    ],
    defaultModel: "moonshot/kimi-k2",
    timeoutMs: 90000,
    maxStepsPerTurn: 40,
    effortMode: "model",
    effortActive: true,
    effortOptions: {
      "moonshot/kimi-k2": ["low", "high"],
      "deepseek/deepseek-v3": ["low", "high", "max"],
    },
  };
  if (fixed) {
    remote.fixedEfforts = { "moonshot/kimi-k2": "high" };
    remote.commonEffort = "xhigh";
    remote.legacyPoolIds = { [ALIAS]: "moonshot/kimi-k2" };
    remote.legacyModelIds = [ALIAS];
    items.unshift({ provider: "moonshot", id: ALIAS, model: "kimi-k2", displayName: "旧副本" });
  }

  let revision = 1;
  const host = {
    remote, items, calls: [], modelsCalls: [], commands: new Map(), settingsOpened: [],
    failSet: null, readbackNext: false, holdGet: null, nextWriteWarning: null,
    async request(action, payload) {
      const input = structuredClone(payload);
      host.calls.push({ action, payload: input });
      if (action === "agents.pool.get") {
        const hold = host.holdGet;
        host.holdGet = null;
        if (hold) await hold;
        return structuredClone(host.remote);
      }
      if (action !== "agents.pool.set") throw Error("意外的宿主请求 " + action);
      if (host.failSet) {
        const message = host.failSet;
        host.failSet = null;
        throw message instanceof Error ? message : Error(message);
      }
      if (input.revision !== host.remote.revision) {
        throw Object.assign(Error("revision conflict"), { status: 409 });
      }
      const next = { ...host.remote, revision: `rev-${++revision}` };
      if (input.clearPool) {
        next.entries = [];
        next.defaultModel = "";
        next.fixedEfforts = {};
      } else if (input.entries) {
        next.entries = input.entries.map(({ key, desc }) => ({ key, desc }));
        next.defaultModel = input.defaultModel;
        next.fixedEfforts = { ...input.fixedEfforts };
      } else if (input.clearTimeout || "timeoutMs" in input) {
        next.timeoutMs = input.clearTimeout ? 0 : input.timeoutMs;
      } else if ("maxStepsPerTurn" in input) {
        next.maxStepsPerTurn = input.maxStepsPerTurn;
      } else {
        throw Error("无法识别的 agents.pool.set 载荷 " + JSON.stringify(input));
      }
      if (input.migrateLegacy) {
        delete next.legacyPoolIds;
        for (const item of items) {
          const key = next.recoverableModelIds?.[item.id];
          if (key) item.id = key;
        }
        delete next.recoverableModelIds;
      }
      if (Object.keys(input.fixedEfforts ?? {}).length) delete next.commonEffort;
      host.remote = next;
      const response = structuredClone(next);
      if (input.migrateLegacy) Object.assign(response, { migrationBackup: "fixture.bak", legacyRetained: 1 });
      Object.assign(response, host.nextWriteWarning);
      host.nextWriteWarning = null;
      if (host.readbackNext) {
        host.readbackNext = false;
        response.readbackMatched = false;
      }
      return response;
    },
    async modelsList(_query, options) {
      host.modelsCalls.push({ hasSignal: Boolean(options?.signal) });
      return structuredClone(items);
    },
  };
  return host;
}

export async function mountSlot(activate, kit, app, host) {
  let slot;
  let disposeCallback;
  const cleanup = await activate({
    ui: {
      kit,
      theme: () => ({ scheme: "light" }),
      openSettings: async tab => { host.settingsOpened.push(tab); },
      mountSettingsSlot(name, render) {
        if (name !== "agent-subagent") return { dispose() {} };
        slot = document.createElement("div");
        slot.dataset.ekdpSlot = name;
        app.append(slot);
        const release = render(slot);
        return { dispose() {
          release?.();
          slot.remove();
        } };
      },
    },
    models: { list: host.modelsList },
    core: { request: host.request },
    commands: {
      async register(id, command) { host.commands.set(id, command); },
      async unregister(id) {
        await Promise.resolve();
        host.commands.delete(id);
      },
    },
    onDispose(fn) { disposeCallback = fn; },
  });
  if (typeof cleanup !== "function" || typeof disposeCallback !== "function") {
    throw Error("未登记插件清理回调");
  }
  const root = slot?.querySelector('[data-ekdp-ac-section="agent-subagent"]');
  if (!root) throw Error("agent-subagent 区域未渲染");
  return { root, slot, dispose: cleanup };
}
