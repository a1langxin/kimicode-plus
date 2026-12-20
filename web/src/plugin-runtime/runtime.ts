import {
  createActivation, startActivation, tagErrorWithCode, withActivationTimeout,
  type ActivatingEntry, type ActivationInstance, type LazyEntryState,
} from "./activation-state.js";
import { createCommands } from "./commands.js";
import { createPluginContexts } from "./plugin-context.js";
import { createRuntimeReports, type FaultOrigin } from "./runtime-reports.js";
import { createUIHost } from "./ui-host.js";
import { createNavigation } from "./navigation.js";
export { ensureFloatingLayer } from "./ui-host.js";
export { SETTINGS_SLOT_SECTIONS } from "./surface-mounts.js";
import {
  PluginError,
  type Disposable,
  type PluginActivationEvent,
  type PluginHostInfo,
  type PluginModule,
  type SlotName,
} from "./context.js";
import { DecorationHub } from "./decoration.js";
import { createFaultBreaker } from "./fault-breaker.js";
import type { ActivePlugin, LazyPluginRegistration, PluginInstallOptions, RuntimeOptions } from "./runtime-types.js";
import { bindSandboxActivation, createSandboxPluginModule } from "./sandbox-module.js";
import { createActivePlugin } from "./settings-mount.js";
import { Scope } from "./scope.js";

export type { ActivePlugin, LazyPluginRegistration, PluginInstallOptions, RuntimeOptions, SlotHost } from "./runtime-types.js";
export type { SandboxPluginModuleMeta } from "./sandbox-module.js";
export { createSandboxPluginModule };
export { defaultTheme, DARK_THEME_TOKENS, LIGHT_THEME_TOKENS } from "./theme.js";

export function shouldActivateOnStartup(activationEvents?: readonly string[]): boolean {
  if (!Array.isArray(activationEvents) || activationEvents.length === 0) return true;
  return activationEvents.includes("onStartup");
}

export function createPluginRuntime(options: RuntimeOptions) {
  const host: PluginHostInfo = Object.freeze({
    version: options.host?.version ?? "",
    features: Object.freeze([...new Set(options.host?.features ?? [])]),
  });
  const active = new Map<string, ActivePlugin>();
  const activating = new Map<string, ActivatingEntry>();
  const lazyEntries = new Map<string, LazyEntryState>();
  const navigation = createNavigation(options);
  const currentGeneration = new Map<string, number>();
  let generationSeq = 0;
  const faultBreaker = options.faultBreaker ?? createFaultBreaker();
  const uiHost = createUIHost(options);
  const { syncSlots } = uiHost;
  const reports = createRuntimeReports(options, {
    faultBreaker, currentGeneration, isInstanceLive, isOriginCurrent, deactivate,
  });
  const { activationTimeoutMs, reportFailure, flushPendingReady, resetFaultBreakerIfRevisionChanged } = reports;
  const commands = createCommands(options, {
    isInstanceLive,
    currentGeneration,
    activationForCommand(id) {
      return lazyEntries.has(id) ? ensureActivated(id) : activating.get(id)?.promise;
    },
  });
  const contexts = createPluginContexts(options, {
    host, uiHost, navigation, commands, reports, currentActivation, isInstanceLive,
  });

  function currentActivation(instance: ActivationInstance): ActivatingEntry | null {
    const entry = instance.activatingEntry;
    return entry && activating.get(instance.id) === entry && !entry.cancelled && !entry.failed && !instance.disposed
      ? entry
      : null;
  }

  function isInstanceLive(instance: ActivationInstance): boolean {
    if (instance.scope.closed) return false;
    if (currentGeneration.get(instance.id) !== instance.generation) return false;
    const matchesActive = instance.activePlugin !== null && active.get(instance.id) === instance.activePlugin;
    return matchesActive || currentActivation(instance) !== null;
  }

  function isOriginCurrent(id: string, origin: FaultOrigin): boolean {
    if (origin.kind === "activation") {
      const inst = origin.instance;
      if (inst.id !== id) return false;
      if (origin.finalizingActivationFailure) {
        return (
          !inst.activatingEntry?.cancelled
          && currentGeneration.get(id) === inst.generation
          && !active.has(id)
          && !activating.has(id)
        );
      }
      return isInstanceLive(inst);
    }
    return (
      !origin.state.cancelled
      && lazyEntries.get(id) === origin.state
      && currentGeneration.get(id) === origin.state.generation
    );
  }

  function releaseIfInactive(id: string): void {
    if (!active.has(id) && !activating.has(id)) contexts.releaseEvents(id);
  }

  function existingActivation(id: string): Promise<ActivePlugin> | undefined {
    const existing = active.get(id);
    if (existing) return Promise.resolve(existing);
    const inflight = activating.get(id);
    if (inflight && !inflight.cancelled) return inflight.promise;
    return undefined;
  }

  function activate(
    module: null | undefined,
    install: PluginInstallOptions & { executionMode: "sandbox"; frameSource: string },
  ): Promise<ActivePlugin>;
  function activate(
    module: PluginModule,
    install: PluginInstallOptions,
  ): Promise<ActivePlugin>;
  function activate(
    module: PluginModule | null | undefined,
    install: PluginInstallOptions,
  ): Promise<ActivePlugin> {
    const existing = existingActivation(install.id);
    if (existing) return existing;
    resetFaultBreakerIfRevisionChanged(install.id, install.version, install.revision);
    const isSandbox = install.executionMode === "sandbox";
    const sandboxBuilt =
      isSandbox && typeof install.frameSource === "string" && install.frameSource.trim()
        ? createSandboxPluginModule(install.frameSource, {
          id: install.id,
          contributes: install.contributes,
          granted: install.granted,
          kitStylesText: options.kitStylesText,
        })
        : null;
    const effectiveModule: PluginModule | null = module ?? sandboxBuilt?.module ?? null;
    const generation = ++generationSeq;
    currentGeneration.set(install.id, generation);
    const { entry, ownedContainers, resolve, reject } = createActivation(install, generation);
    const { instance } = entry;
    const { scope } = instance;
    const origin: FaultOrigin = { kind: "activation", instance };
    const report = (error: unknown, code: string, message: string, fatal?: boolean) => {
      reportFailure(install.id, error, code, message, { origin, fatal });
    };
    const isCurrent = () => activating.get(install.id) === entry;
    const isLive = () => isInstanceLive(instance);
    activating.set(install.id, entry);
    const context = contexts.createContext(install, instance, ownedContainers);
    if (isSandbox) {
      bindSandboxActivation(context, {
        entry,
        readyTimeoutMs: activationTimeoutMs,
        authorizeUserAction: options.authorizeSandboxUserAction,
        isCurrent,
        isLive,
        flushReady: () => flushPendingReady(instance),
        report,
      });
    }

    function abandon(plugin?: ActivePlugin) {
      scope.dispose();
      if (plugin && active.get(install.id) === plugin) active.delete(install.id);
      releaseIfInactive(install.id);
      entry.cancel();
    }

    void (async () => {
      try {
        await startActivation(entry, effectiveModule, context, isSandbox, install, activationTimeoutMs);
      } catch (error) {
        const wasCurrentActivating = isCurrent() && !entry.cancelled;
        if (isCurrent()) activating.delete(install.id);
        entry.failed = true;
        // A failed activation may already own panels and listeners. Release them before reporting.
        scope.dispose();
        if (entry.cancelled || !wasCurrentActivating) {
          releaseIfInactive(install.id);
          entry.cancel();
          return;
        }
        const matchedDeferred = entry.deferredErrors.find(item => item.rawError === error || item.error === error);
        const failureSource = matchedDeferred ? matchedDeferred.error : error;
        const failure = tagErrorWithCode(failureSource, "PLUGIN_ACTIVATION_FAILED", "插件激活失败");
        if (!reports.wasFatal(failure) && !reports.wasFatal(error)) {
          reportFailure(install.id, failure, "PLUGIN_ACTIVATION_FAILED", "插件激活失败", {
            fatal: true,
            origin: { kind: "activation", instance, finalizingActivationFailure: true },
          });
        }
        if (currentGeneration.get(install.id) === instance.generation) {
          const remainingLazy = lazyEntries.get(install.id);
          if (remainingLazy && !remainingLazy.cancelled) {
            currentGeneration.set(install.id, remainingLazy.generation);
          } else {
            currentGeneration.delete(install.id);
          }
        }
        reject(failure);
        return;
      }
      if (isCurrent()) activating.delete(install.id);
      if (entry.cancelled) return abandon();
      const plugin = createActivePlugin({
        install, context, scope, ownedContainers, isSandbox, uiHost, isLive, report,
        defaultSandboxSettingsModule: sandboxBuilt?.settingsModule,
      });
      instance.activePlugin = plugin;
      active.set(install.id, plugin);
      faultBreaker.reset(install.id);
      const superseded = () => entry.cancelled || active.get(install.id) !== plugin;
      for (const item of entry.deferredErrors.splice(0)) {
        if (superseded()) break;
        report(item.error, item.code, item.message);
      }
      if (superseded()) return abandon(plugin);
      scope.add(entry.cancel);
      try {
        instance.readyPending = true;
        await flushPendingReady(instance);
        if (superseded()) return abandon(plugin);
        await Promise.resolve(
          options.onActivated?.(install.id, { token: install.token, revision: install.revision }),
        ).catch(() => {});
        if (superseded() || scope.closed) return abandon(plugin);
        resolve(plugin);
      } finally {
        scope.remove(entry.cancel);
      }
    })().catch(reject);
    return entry.promise;
  }

  function ensureActivated(id: string): Promise<ActivePlugin> {
    const existing = existingActivation(id);
    if (existing) return existing;
    const lazy = lazyEntries.get(id);
    if (!lazy) {
      return Promise.reject(new PluginError(404, "PLUGIN_NOT_FOUND", `插件 ${id} 未注册`));
    }
    if (lazy.activatingPromise) return lazy.activatingPromise;

    const reportLazyFailure = (error: unknown, message: string) => {
      if (lazy.cancelled || lazyEntries.get(id) !== lazy) return;
      if (reports.wasFatal(error)) return;
      reportFailure(id, error, "PLUGIN_ACTIVATION_FAILED", message, {
        fatal: true,
        origin: {
          kind: "lazy",
          state: lazy,
          token: lazy.registration.token ?? "",
          revision: lazy.registration.revision,
        },
      });
    };

    const run = (async () => {
      lazy.handoff = true;
      let loaded: { module?: PluginModule; token?: string; frameSource?: string };
      try {
        loaded = await withActivationTimeout(
          activationTimeoutMs,
          lazy.registration.load(),
          `插件 ${id} 模块加载超过 ${activationTimeoutMs}ms 未完成`,
        );
      } catch (error) {
        lazy.handoff = false;
        reportLazyFailure(error, "插件模块加载失败");
        throw error;
      }
      if (lazy.cancelled || lazyEntries.get(id) !== lazy) {
        lazy.handoff = false;
        throw new PluginError(409, "PLUGIN_DISABLED", "插件已停用");
      }
      lazy.placeholderScope.dispose();
      const token = loaded.token ?? lazy.registration.token ?? "";
      if (token) {
        lazy.registration.token = token;
      }
      const install = {
        id: lazy.registration.id,
        version: lazy.registration.version,
        apiVersion: lazy.registration.apiVersion,
        revision: lazy.registration.revision,
        granted: lazy.registration.granted,
        token,
        contributes: lazy.registration.contributes,
        activationEvents: lazy.registration.activationEvents,
      };
      const instance = loaded.module
        ? await activate(loaded.module, {
          ...install,
          executionMode: lazy.registration.executionMode,
          frameSource: loaded.frameSource ?? lazy.registration.frameSource,
        })
        : await activate(null, {
          ...install,
          executionMode: "sandbox",
          frameSource: loaded.frameSource ?? lazy.registration.frameSource ?? "",
        });
      if (lazyEntries.get(id) === lazy) {
        lazyEntries.delete(id);
      }
      return instance;
    })().catch(error => {
      lazy.handoff = false;
      if (lazyEntries.get(id) === lazy) {
        lazy.activatingPromise = null;
        reportLazyFailure(error, "插件懒激活失败");
      }
      throw error;
    });

    lazy.activatingPromise = run;
    return run;
  }

  function registerLazy(registration: LazyPluginRegistration): Disposable {
    const id = registration.id;
    if (active.has(id) || activating.has(id)) {
      return { dispose: () => deactivate(id) };
    }
    const existingLazy = lazyEntries.get(id);
    if (existingLazy) {
      existingLazy.handoff = false;
      existingLazy.cancelled = true;
      existingLazy.placeholderScope.dispose();
      lazyEntries.delete(id);
    }

    resetFaultBreakerIfRevisionChanged(id, registration.version, registration.revision);
    const generation = ++generationSeq;
    currentGeneration.set(id, generation);

    const placeholderScope = new Scope();
    const state: LazyEntryState = {
      registration,
      generation,
      placeholderScope,
      activatingPromise: null,
      cancelled: false,
      handoff: false,
    };
    lazyEntries.set(id, state);

    if (shouldActivateOnStartup(registration.activationEvents)) {
      void ensureActivated(id).catch(() => {});
      return { dispose: () => deactivate(id) };
    }

    const contributes = registration.contributes;
    navigation.registerPlaceholders(id, registration, contributes, placeholderScope, ensureActivated);

    commands.registerPlaceholders(
      id, state, contributes,
      () => !state.cancelled && lazyEntries.get(id) === state,
      () => !state.handoff && !active.has(id) && !activating.has(id),
      (error, token) => reportFailure(id, error, "PLUGIN_COMMAND_REGISTER_FAILED", "注册懒加载命令失败", {
        origin: { kind: "lazy", state, token, revision: registration.revision },
      }),
    );

    return {
      dispose() {
        if (lazyEntries.get(id) === state) {
          state.handoff = false;
          state.cancelled = true;
          state.placeholderScope.dispose();
          lazyEntries.delete(id);
          if (currentGeneration.get(id) === state.generation) {
            currentGeneration.delete(id);
          }
        }
      },
    };
  }

  async function triggerActivation(event: PluginActivationEvent, pluginId?: string): Promise<ActivePlugin[]> {
    const matched: string[] = [];
    for (const [id, entry] of [...lazyEntries.entries()]) {
      if (pluginId && id !== pluginId) continue;
      const events = entry.registration.activationEvents ?? [];
      if (events.includes(event) || (event === "onSettings" && pluginId === id)) {
        matched.push(id);
      }
    }
    const settled = await Promise.allSettled(matched.map(id => ensureActivated(id)));
    const activated: ActivePlugin[] = [];
    let firstError: unknown = undefined;
    let hasError = false;
    for (const outcome of settled) {
      if (outcome.status === "fulfilled") {
        activated.push(outcome.value);
      } else if (!hasError) {
        hasError = true;
        firstError = outcome.reason;
      }
    }
    if (hasError) throw firstError;
    return activated;
  }

  function triggerSlot(slot: string): Promise<ActivePlugin[]> {
    syncSlots(slot as SlotName);
    return triggerActivation(`onSlot:${slot}`);
  }

  function deactivate(id: string): void {
    const lazy = lazyEntries.get(id);
    if (lazy) {
      lazy.handoff = false;
      lazy.cancelled = true;
      lazyEntries.delete(id);
      lazy.placeholderScope.dispose();
    }
    const inflight = activating.get(id);
    if (inflight) {
      inflight.cancelled = true;
      activating.delete(id);
      inflight.instance.scope.dispose();
    }
    active.get(id)?.dispose();
    active.delete(id);
    currentGeneration.delete(id);
    navigation.release(id);
    commands.release(id);
    // Dropping this plugin's subscriptions leaves the shared loop running for
    // every other plugin.
    releaseIfInactive(id);
    inflight?.cancel();
  }

  return {
    activate,
    registerLazy,
    ensureActivated,
    triggerActivation,
    triggerSlot,
    syncSlots,
    hasLazy: (id: string) => lazyEntries.has(id),
    listLazy: () => [...lazyEntries.keys()],
    listCommands: commands.listCommands,
    deactivate,
    get: (id: string) => active.get(id) ?? null,
    faultBreaker,
    invokeLocal: commands.invokeLocal,
    dispose() {
      for (const id of [...lazyEntries.keys()]) deactivate(id);
      for (const id of [...activating.keys()]) deactivate(id);
      for (const id of [...active.keys()]) deactivate(id);
      uiHost.disposeSlots();
      reports.clearIdentities();
      uiHost.disposeLayersAndStyles();
      contexts.dispose();
    },
    /** Diagnostics for active event connections. */
    eventLoops: contexts.eventLoops,
    /** Diagnostics for the plugin page: how many decorators and plugins are live. */
    stats() {
      return { plugins: active.size, decorators: contexts.decoratorCount() };
    },
    hostSupported: () => DecorationHub.hostSupported(document),
  };
}

export type PluginRuntime = ReturnType<typeof createPluginRuntime>;
