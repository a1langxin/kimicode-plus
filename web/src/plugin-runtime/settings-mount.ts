import { createRedactor, PluginError, type PluginContext, type SettingsModule } from "./context.js";
import type { ActivePlugin, PluginInstallOptions } from "./runtime-types.js";
import { sandboxFaultReporters, sandboxReadyHooks } from "./sandbox-module.js";
import { normalizeSettingsSchemaFields, renderSchemaSettings } from "./schema-settings.js";
import { Scope } from "./scope.js";
import type { createUIHost } from "./ui-host.js";
import { createUIKit } from "./ui/kit.js";

interface SettingsHost {
  install: PluginInstallOptions;
  context: PluginContext;
  scope: Scope;
  ownedContainers: Set<HTMLElement>;
  defaultSandboxSettingsModule?: SettingsModule;
  isSandbox: boolean;
  uiHost: Pick<ReturnType<typeof createUIHost>, "theme" | "subscribeTheme" | "resolveDoc" | "mountPluginOverlay">;
  isLive(): boolean;
  report(error: unknown, code: string, message: string): void;
}

function mountCancelled() {
  return Object.assign(new Error("插件设置页挂载已取消"), { code: "SETTINGS_MOUNT_CANCELLED" });
}

export function createActivePlugin(host: SettingsHost): ActivePlugin {
  const { install, context, scope, ownedContainers, defaultSandboxSettingsModule, isSandbox, isLive, report } = host;
  const { theme, subscribeTheme, resolveDoc, mountPluginOverlay } = host.uiHost;
  const granted = [...install.granted];
  const schema = install.contributes?.settingsSchema;
  const hasSchema = Boolean(schema && normalizeSettingsSchemaFields(schema).length > 0);
  return {
    id: install.id,
    theme,
    async mountSettings(settingsModule, element, mountOptions) {
      const resolvedSettingsModule = settingsModule ?? defaultSandboxSettingsModule;
      // A schema alone can render with storage access. Custom pages must be authorized first.
      if (resolvedSettingsModule || !hasSchema) {
        if (!granted.includes("ui:settings")) {
          throw new PluginError(403, "PLUGIN_CAPABILITY_DENIED", "插件没有提供设置页的能力");
        }
        if (!resolvedSettingsModule || typeof resolvedSettingsModule.renderSettings !== "function") {
          throw new Error("插件设置模块没有导出 renderSettings(ctx, element)");
        }
      }
      const signal = mountOptions?.signal;
      if (signal?.aborted) throw mountCancelled();
      const mountRoot = createSettingsMountRoot(element);
      const isolated = mountRoot !== element;
      const clearRoot = () => {
        if (isolated) {
          mountRoot.remove?.();
          mountRoot.replaceChildren?.();
        } else {
          element.replaceChildren?.();
        }
      };
      const childScope = new Scope();
      let released = false;
      let cancelled = false;
      const release = () => {
        if (released) return;
        released = true;
        childScope.dispose();
        clearRoot();
      };
      const onAbort = () => {
        cancelled = true;
        release();
      };
      if (signal) {
        signal.addEventListener("abort", onAbort, { once: true });
        childScope.add(() => signal.removeEventListener("abort", onAbort));
      }
      scope.add(release);
      if (released) {
        if (cancelled || signal?.aborted) throw mountCancelled();
        return { dispose: release };
      }
      if (isolated) {
        mountRoot.className = "ekdp-settings-mount";
        if (mountRoot.dataset) mountRoot.dataset.ekdpPlugin = install.id;
        element.replaceChildren?.();
        element.append(mountRoot);
      }
      const mountDoc = mountRoot.ownerDocument ?? resolveDoc() ?? undefined;
      ownedContainers.add(mountRoot);
      childScope.add(() => ownedContainers.delete(mountRoot));
      const settingsKit = createUIKit({
        document: mountDoc,
        theme,
        onDispose: cleanup => childScope.add(cleanup),
        mountOverlay: (overlay, meta) => mountPluginOverlay(install.id, granted, ownedContainers, overlay, meta),
        onCallbackError: (error, info) => {
          report(error, "PLUGIN_UI_CALLBACK_FAILED", `设置页 UI 组件 ${info.component}.${info.callback} 回调异常`);
        },
      });
      const settingsContext: PluginContext = {
        ...context,
        redact: createRedactor(),
        ui: {
          ...context.ui,
          onThemeChange: listener => subscribeTheme(childScope, listener),
          kit: settingsKit,
        },
        onDispose(cleanup) {
          childScope.add(cleanup);
        },
      };
      if (isSandbox) {
        const ready = sandboxReadyHooks.get(context);
        if (ready) sandboxReadyHooks.set(settingsContext, ready);
        const fault = sandboxFaultReporters.get(context);
        if (fault) sandboxFaultReporters.set(settingsContext, fault);
      } else {
        sandboxFaultReporters.set(settingsContext, error => {
          report(error, "PLUGIN_SANDBOX_FAULT", "沙箱设置页运行异常");
        });
      }
      function section(className: string): HTMLElement {
        const child = createSettingsMountRoot(mountRoot);
        child.className = className;
        mountRoot.append(child);
        return child;
      }
      try {
        if (hasSchema && schema) {
          const target = resolvedSettingsModule ? section("ekdp-schema-header") : mountRoot;
          childScope.add(await renderSchemaSettings(settingsContext, target, schema));
        }
        if (resolvedSettingsModule) {
          // Mount only after the schema has finished. A disposed scope runs late cleanup immediately.
          const target = hasSchema ? section("ekdp-settings-custom") : mountRoot;
          childScope.add(await resolvedSettingsModule.renderSettings(settingsContext, target));
        }
      } catch (error) {
        const suppressed = cancelled || released || Boolean(signal?.aborted) || !isLive();
        release();
        if (!suppressed) report(error, "PLUGIN_SETTINGS_FAILED", "设置页挂载失败");
        throw error;
      }
      if (released) {
        childScope.dispose();
        clearRoot();
      }
      return { dispose: release };
    },
    dispose: () => scope.dispose(),
  };
}

function createSettingsMountRoot(element: HTMLElement): HTMLElement {
  const fromOwner = element.ownerDocument?.createElement?.("div");
  if (fromOwner) return fromOwner;
  const fromGlobal = typeof document !== "undefined" ? document?.createElement?.("div") : null;
  if (fromGlobal) return fromGlobal;
  const ctor: unknown = (element as { constructor?: unknown })?.constructor;
  if (typeof ctor === "function" && ctor !== Object) {
    try {
      const created = new (ctor as new (tag: string) => HTMLElement)("div");
      if (created && typeof created === "object" && typeof (created as { remove?: unknown }).remove === "function") {
        return created;
      }
    } catch {
      // Fall back to the caller container if the test element cannot construct a child node.
    }
  }
  return element;
}
