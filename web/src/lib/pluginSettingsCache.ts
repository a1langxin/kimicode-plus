import type { AddonFeatures } from "../native.js";
import type { ExtBridgeState, PluginList, PluginUpdateStatus } from "../api.js";

export interface PluginSettingsSnapshotCache {
  list: PluginList | null;
  updates: PluginUpdateStatus | null;
  features: AddonFeatures | null;
  extBridge: ExtBridgeState | null;
}

export const pluginSettingsCache: PluginSettingsSnapshotCache = {
  list: null,
  updates: null,
  features: null,
  extBridge: null,
};

export function resetPluginSettingsCache(): void {
  pluginSettingsCache.list = null;
  pluginSettingsCache.updates = null;
  pluginSettingsCache.features = null;
  pluginSettingsCache.extBridge = null;
}
