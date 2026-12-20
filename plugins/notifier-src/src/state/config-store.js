import { STORAGE_CONFIG_KEY, normalizeConfig, createDefaultConfig, configSnapshot } from "../model/config.js";
import { updateStoredValue } from "../../../build/shared/storage.js";

export function createConfigStore({ ctx, state, isDisposed, bump, errorText }) {
  let configWrites = Promise.resolve();
  let committedConfig = createDefaultConfig();
  const pendingConfigChanges = [];

  async function loadConfig() {
    if (!ctx?.storage?.get) return;
    let rawConfig;
    try {
      rawConfig = await ctx.storage.get(STORAGE_CONFIG_KEY);
    } catch (err) {
      ctx.log?.("warn", `读取通知配置失败：${errorText(err)}`);
    }
    if (isDisposed()) return;
    state.config = normalizeConfig(rawConfig);
    committedConfig = state.config;
    state.filterDraft = { ...state.config.filters };
    bump("header", "tabs", "channels", "rules", "sounds");
  }

  // A caller may delete credentials after its own write succeeds. Never
  // let another queued edit consume that write or its rejection.
  async function commitNextConfig() {
    const change = pendingConfigChanges[0];
    try {
      const saved = await updateStoredValue(
        ctx.storage,
        STORAGE_CONFIG_KEY,
        current => configSnapshot(normalizeConfig(change(normalizeConfig(current)))),
        { fallback: committedConfig },
      );
      committedConfig = normalizeConfig(saved);
    } finally {
      pendingConfigChanges.shift();
      let view = committedConfig;
      for (const pending of pendingConfigChanges) {
        // A concurrent change can invalidate an optimistic edit (e.g. the
        // channel limit). Its own commit will report that error to its caller.
        try { view = normalizeConfig(pending(view)); } catch { /* skip preview */ }
      }
      state.config = view;
    }
  }

  function persistConfig(change = current => current) {
    const optimistic = normalizeConfig(change(state.config));
    configSnapshot(optimistic);
    state.config = optimistic;
    if (isDisposed() || !ctx?.storage?.set) return Promise.resolve(state.config);
    pendingConfigChanges.push(change);
    const write = configWrites.then(commitNextConfig);
    configWrites = write.catch(() => {});
    return write.then(() => state.config);
  }

  return { loadConfig, persistConfig };
}
