import type { ActivatingEntry, ActivationInstance } from "./activation-state.js";
import { createAssetApi } from "./asset-api.js";
import type { createCommands } from "./commands.js";
import type { createNavigation } from "./navigation.js";
import type { createRuntimeReports, FaultOrigin } from "./runtime-reports.js";
import type { PluginInstallOptions, RuntimeOptions } from "./runtime-types.js";
import { sandboxFaultReporters } from "./sandbox-module.js";
import { createDecorator, grantedSlots, type createUIHost } from "./ui-host.js";
import { createMountLifecycle } from "./mount-lifecycle.js";
import { createSurfaceMounts } from "./surface-mounts.js";
import { createUIActions, createWindowApi } from "./window-api.js";
import { createBridge } from "./bridge.js";
import { createBrowserApi } from "./browser-api.js";
import { createAttachmentsApi, createNetworkApi, createStorageApi } from "./data-api.js";
import { createPlanningApis, createSessionApis } from "./session-api.js";
import { createEventPump } from "./event-pump.js";
import { createSharedReads } from "./shared-reads.js";
import { createRedactor, PluginError, type BridgeCallOptions, type PluginContext, type PluginHostInfo, type PluginIdentity } from "./context.js";
import { DecorationHub } from "./decoration.js";
import { createUIKit } from "./ui/kit.js";

const cleanupActions = new Set(["attachments.release", "commands.unregister", "recovery.unwatch", "sessions.unwatch"]);

interface ContextServices {
  host: PluginHostInfo;
  uiHost: ReturnType<typeof createUIHost>;
  navigation: Pick<ReturnType<typeof createNavigation>, "forPlugin">;
  commands: Pick<ReturnType<typeof createCommands>, "forPlugin">;
  reports: Pick<ReturnType<typeof createRuntimeReports>, "reportFailure" | "reportEventFailure" | "flushPendingReady" | "activationTimeoutMs">;
  currentActivation(instance: ActivationInstance): ActivatingEntry | null;
  isInstanceLive(instance: ActivationInstance): boolean;
}

export function createPluginContexts(options: RuntimeOptions, services: ContextServices) {
  const { host, uiHost, navigation, commands, reports, currentActivation, isInstanceLive } = services;
  const { theme, resolveDoc, subscribeTheme, mountPluginOverlay } = uiHost;
  const { reportFailure, reportEventFailure, flushPendingReady, activationTimeoutMs } = reports;
  const hub = new DecorationHub();
  const reads = createSharedReads();
  const view = resolveDoc()?.defaultView;
  const configEvents = ["ekd:official-config-changed", "ekd:config-saved"];
  const invalidateConfig = () => reads.invalidate("config");
  for (const event of configEvents) view?.addEventListener?.(event, invalidateConfig, true);
  const pump = createEventPump<FaultOrigin>(reportEventFailure, reads.invalidate, reads.clear);

  function createContext(
    install: PluginInstallOptions,
    instance: ActivationInstance,
    ownedContainers: Set<HTMLElement>,
  ): PluginContext {
    const { id, version, apiVersion, granted, token } = install;
    const { scope } = instance;
    const isLive = () => isInstanceLive(instance);
    const activationOrigin: FaultOrigin = { kind: "activation", instance };
    const authorize = reads.forPlugin(isLive);
    const lifetime = new AbortController();
    const disabled = () => new PluginError(409, "PLUGIN_DISABLED", "插件已停用");
    scope.add(() => lifetime.abort(disabled()));
    const bridge = createBridge({
      token, granted, request: options.request,
      async afterAuthorization(action, params, caller, send) {
        if (action === "tasks.unwatch" || (cleanupActions.has(action) && !lifetime.signal.aborted)) {
          return authorize(action, params, caller, send);
        }
        if (!isLive()) throw disabled();
        if (action === "tasks.watch") return authorize(action, params, caller, send);
        const signal = caller ? AbortSignal.any([caller, lifetime.signal]) : lifetime.signal;
        try {
          const value = await authorize(action, params, signal, send);
          if (!isLive()) throw disabled();
          return value;
        } catch (error) {
          if (!isLive()) throw disabled();
          throw error;
        }
      },
    });
    // The plugin sees the API version its own manifest declares, not the newest
    // one this host supports: a v1 plugin must not be told it is v2.
    const identity: PluginIdentity = {
      id, version, dataVersion: apiVersion ?? 2, surface: options.surface ?? "host",
      platformLimitations: options.platformLimitations?.filter(item => granted.includes(item.capability)).map(item => ({ ...item })),
    };
    const slots = grantedSlots(granted);

    const sessionApis = createSessionApis(bridge, granted, scope, options);
    const browser = createBrowserApi(id, granted, scope, bridge, options, error => {
      reportFailure(id, error, "PLUGIN_BROWSER_NAVIGATE", "浏览器导航监听错误", {
        origin: activationOrigin,
      });
    });
    const planningApis = createPlanningApis(bridge, granted, options);
    const commandsV2 = granted.includes("commands") ? commands.forPlugin(id, token, instance, bridge) : undefined;
    const attachments = granted.includes("attachments") ? createAttachmentsApi(bridge) : undefined;
    const modelsV2 = granted.includes("models:read")
      ? {
        async list() {
          const page = await bridge.call<{ items: Array<{ id: string; name: string }> }>("models.list");
          return page?.items ?? [];
        },
      }
      : undefined;

    const kit = createUIKit({
      document: resolveDoc() ?? undefined,
      theme,
      onDispose: cleanup => scope.add(cleanup),
      mountOverlay: (overlay, meta) => mountPluginOverlay(id, granted, ownedContainers, overlay, meta),
      onCallbackError: (error, info) => {
        reportFailure(id, error, "PLUGIN_UI_CALLBACK_FAILED", `UI 组件 ${info.component}.${info.callback} 回调异常`, {
          origin: activationOrigin,
        });
      },
    });

    const lifecycle = createMountLifecycle({
      instance,
      activationTimeoutMs,
      currentActivation: () => currentActivation(instance),
      isLive,
      flushPendingReady: () => flushPendingReady(instance),
      reportFailure: (error, message, fatal) => {
        reportFailure(id, error, "PLUGIN_MOUNT_FAILED", message, { fatal, origin: activationOrigin });
      },
    });
    const mounts = createSurfaceMounts(id, scope, ownedContainers, slots, uiHost.mountHost, lifecycle);

    const net = createNetworkApi(bridge, granted);
    const storage = createStorageApi(bridge, granted);
    const assets = createAssetApi(options.readAsset, id, lifetime.signal, isLive);
    const builtContext: PluginContext = {
      plugin: identity,
      host,
      redact: createRedactor(),
      core: {
        async request<T = unknown>(action: string, params?: unknown, callOptions?: BridgeCallOptions): Promise<T> {
          const value = await bridge.call<T>(action, params, callOptions);
          if (action === "events.poll") {
            const page = value as { reset?: boolean; events?: Array<{ scope: string }> } | null;
            if (page?.reset) reads.clear();
            for (const event of page?.events ?? []) reads.invalidate(event.scope);
          }
          return value;
        },
      },
      // The host's own idea of the focused session. It is an id, not a stream and
      // not a transcript: a sidebar panel needs to know which session's counters
      // to read, and reading those still goes through metrics:read.
      activeSessionId: () => options.activeSession?.() || "",
      events: pump.forPlugin(id, token, bridge, scope, activationOrigin, granted, isLive),
      ui: {
        mount: mounts.mount,
        mountSettingsSlot: mounts.mountSettingsSlot,
        decorate: createDecorator(hub, granted, scope, (error, message) => {
          reportFailure(id, error, "PLUGIN_DECORATE_FAILED", message, { origin: activationOrigin });
        }),
        theme,
        onThemeChange: listener => subscribeTheme(scope, listener),
        kit,
        ...createUIActions(id, granted, bridge, options),
      },
      net,
      ...sessionApis,
      browser,
      ...planningApis,
      commands: commandsV2,
      attachments,
      models: modelsV2,
      ...navigation.forPlugin(id, granted, scope, lifecycle.isLive),
      ...mounts.panels(granted),
      ...createWindowApi(id, granted, bridge, options, scope),
      workspace: granted.includes("workspace:read")
        ? {
          worktrees: (input: { path: string; includeStatus?: boolean }) => bridge.call("workspace.worktrees", input),
          conflicts: (input: { sessions: Array<{ id: string; title?: string; cwd: string }> }) => bridge.call("workspace.conflicts", input),
        }
        : undefined,
      storage,
      ...(assets ? { assets } : {}),
      log(level, message) {
        if (level === "error") console.error(`[plugin:${id}]`, message);
        else if (level === "warn") console.warn(`[plugin:${id}]`, message);
        else console.info(`[plugin:${id}]`, message);
        void bridge.call("log", { level, message }).catch(() => {});
      },
      onDispose(cleanup) {
        scope.add(cleanup);
      },
    };
    sandboxFaultReporters.set(builtContext, error => {
      reportFailure(id, error, "PLUGIN_SANDBOX_FAULT", "沙箱插件运行异常", {
        origin: activationOrigin,
      });
    });
    return builtContext;
  }

  return {
    createContext,
    releaseEvents: pump.release,
    eventLoops: () => pump.loopCount,
    decoratorCount: () => hub.count,
    dispose() {
      for (const event of configEvents) view?.removeEventListener?.(event, invalidateConfig, true);
      pump.stop();
      reads.clear();
      hub.dispose();
    },
  };
}
