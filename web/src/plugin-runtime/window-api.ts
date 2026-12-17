import type { Bridge } from "./bridge.js";
import { PluginError, type PluginContext, type ResizeHudOptions } from "./context.js";
import type { RuntimeOptions } from "./runtime-types.js";
import type { Scope } from "./scope.js";

const DIRECTORY_PICKER_CAPABILITIES = [
  "schedule:manage", "sessions:send", "handoff", "attachments", "planner:run",
  "ui:main-area", "ui:right-panel", "ui:sidebar", "ui:settings", "ui:floating", "ui:settings-slot", "ui:composer-toolbar", "ui:provider-form",
];
const OPEN_SETTINGS_CAPABILITIES = [
  "ui:main-area", "ui:sidebar-nav", "ui:right-panel", "ui:sidebar", "ui:settings", "ui:entry", "ui:floating", "ui:settings-slot", "ui:composer-toolbar", "ui:provider-form", "schedule:manage",
];

type WindowOptions = Pick<RuntimeOptions, "windowHost" | "layoutHost" | "pickDirectory" | "openSettings">;
type HudMethods = Pick<PluginContext["ui"], "openHud" | "closeHud" | "setAlwaysOnTop" | "getAlwaysOnTop" | "resizeHud">;

function hudMethods(id: string, bridge: Bridge, options: WindowOptions): HudMethods {
  // Availability is checked at activation. Resolve the current host again after authorization.
  const methods: HudMethods = {};
  if (options.windowHost!.openHud) {
    methods.openHud = async function openHud() {
      await bridge.call("ui.hud");
      await options.windowHost!.openHud!(id);
    };
    methods.closeHud = async function closeHud() {
      await bridge.call("ui.hud");
      await options.windowHost!.closeHud?.(id);
    };
  }
  if (options.windowHost!.setAlwaysOnTop) {
    methods.setAlwaysOnTop = async function setAlwaysOnTop(pinned: boolean) {
      await bridge.call("ui.hud");
      return await options.windowHost!.setAlwaysOnTop!(Boolean(pinned));
    };
  }
  if (options.windowHost!.getAlwaysOnTop) {
    methods.getAlwaysOnTop = async function getAlwaysOnTop() {
      await bridge.call("ui.hud");
      return await options.windowHost!.getAlwaysOnTop!();
    };
  }
  if (options.windowHost!.resizeHud) {
    methods.resizeHud = async function resizeHud(height: number, resizeOptions?: ResizeHudOptions) {
      await bridge.call("ui.hud");
      return options.windowHost!.resizeHud!(height, resizeOptions);
    };
  }
  return methods;
}

export function createUIActions(id: string, granted: string[], bridge: Bridge, options: WindowOptions) {
  return {
    async pickDirectory(pickerOptions?: { title?: string; defaultPath?: string }): Promise<string | null> {
      if (!DIRECTORY_PICKER_CAPABILITIES.some(capability => granted.includes(capability))) {
        throw new PluginError(403, "PLUGIN_CAPABILITY_DENIED", "插件没有打开目录选择器的能力");
      }
      if (!options.pickDirectory) {
        throw new PluginError(409, "PLUGIN_DIRECTORY_PICKER_UNAVAILABLE", "当前宿主没有目录选择器");
      }
      const chosen = await options.pickDirectory(pickerOptions);
      return typeof chosen === "string" && chosen.trim() ? chosen.trim() : null;
    },
    openSettings: async (tab?: string) => {
      if (!OPEN_SETTINGS_CAPABILITIES.some(capability => granted.includes(capability))) {
        throw new PluginError(403, "PLUGIN_CAPABILITY_DENIED", "插件没有打开设置的能力");
      }
      if (!options.openSettings) {
        throw new PluginError(409, "PLUGIN_SETTINGS_UNAVAILABLE", "当前宿主无法直接打开设置页");
      }
      await options.openSettings(typeof tab === "string" ? tab : "");
    },
    ...(granted.includes("ui:hud") && options.windowHost ? hudMethods(id, bridge, options) : {}),
  };
}

export function createWindowApi(
  id: string,
  granted: string[],
  bridge: Bridge,
  options: WindowOptions,
  scope: Scope,
): Pick<PluginContext, "window" | "layout"> {
  return {
    window: (granted.includes("ui:right-panel") || granted.includes("ui:hud")) && options.windowHost
      ? {
        async popout() {
          await bridge.call("ui.popout");
          await options.windowHost!.popout(id);
        },
        close: () => options.windowHost!.close(),
        ...(granted.includes("ui:hud") ? hudMethods(id, bridge, options) : {}),
      }
      : undefined,
    layout: granted.includes("ui:layout") && options.layoutHost
      ? {
        acquireSidebarCollapse() {
          const handle = options.layoutHost!.acquireSidebarCollapse(id);
          scope.add(handle);
          return handle;
        },
      }
      : undefined,
  };
}
