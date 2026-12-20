import type { NativeHost } from "../native";

export const FEATURE_ENTRIES: ReadonlyArray<{
  label: string;
  where: string;
  tab: string;
  note: string;
  focusPluginId?: string;
}> = [
  { label: "增强插件", where: "插件 → KimiCode+", tab: "plugins-ekd", note: "按需安装与管理全部 21 项官方扩展、会话并排与本地插件。" },
  {
    label: "浏览器扩展桥接",
    where: "插件 → KimiCode+",
    tab: "plugins-ekd",
    focusPluginId: "kimicode-plus.browser-ext",
    note: "把 Kimi Code 已配置的全部或自选模型接入 Chrome / Edge 官方 Kimi 浏览器扩展，支持网页划词替换，与 KimiWork+ 零冲突共存。",
  },
];

export function focusFeaturePlugin(host: Pick<NativeHost, "openSettings">, pluginId: string) {
  try {
    window.sessionStorage.setItem("ekd.pendingPluginFocus", pluginId);
  } catch {
    // Ignore storage errors in restricted environments.
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ekd:focus-plugin", { detail: { id: pluginId } }));
  }
  void host.openSettings("plugins-ekd").catch(() => {});
}
