import { PluginError, type Disposable, type PluginContext, type PluginModule } from "./context.js";
import type { ActivePlugin, LazyPluginRegistration, PluginInstallOptions } from "./runtime-types.js";
import { Scope } from "./scope.js";

const FAULT_REPORTED_SYMBOL = Symbol.for("ekdp.faultReported");
const FAULT_FATAL_REPORTED_SYMBOL = Symbol.for("ekdp.faultFatalReported");

interface DeferredActivationError {
  rawError: unknown;
  error: Error;
  code: string;
  message: string;
}

export interface LazyEntryState {
  registration: LazyPluginRegistration;
  generation: number;
  placeholderScope: Scope;
  activatingPromise: Promise<ActivePlugin> | null;
  cancelled: boolean;
  handoff: boolean;
}

export interface ActivationInstance {
  readonly id: string;
  readonly generation: number;
  readonly token: string;
  readonly revision: number | string | undefined;
  readonly scope: Scope;
  activePlugin: ActivePlugin | null;
  activatingEntry: ActivatingEntry | null;
  pendingInitialMounts: Set<symbol>;
  readyPending: boolean;
  readyReported: boolean;
  readyController?: AbortController;
  readyAttempts: number;
  readyRetryTimer: ReturnType<typeof setTimeout> | null;
  disposed: boolean;
}

export interface ActivatingEntry {
  instance: ActivationInstance;
  promise: Promise<ActivePlugin>;
  cancelled: boolean;
  failed: boolean;
  mountFailure: Error | null;
  deferredErrors: DeferredActivationError[];
  pendingMounts: Set<Promise<void>>;
  cancel: () => void;
}

export function createActivation(install: PluginInstallOptions, generation: number) {
  const scope = new Scope();
  const ownedContainers = new Set<HTMLElement>();
  scope.add(() => ownedContainers.clear());
  const instance: ActivationInstance = {
    id: install.id,
    generation,
    token: install.token,
    revision: install.revision,
    scope,
    activePlugin: null,
    activatingEntry: null,
    pendingInitialMounts: new Set(),
    readyPending: false,
    readyReported: false,
    readyAttempts: 0,
    readyRetryTimer: null,
    disposed: false,
  };
  scope.add(() => {
    instance.disposed = true;
    instance.readyPending = false;
    instance.readyController?.abort();
    clearReadyRetryTimer(instance);
    instance.pendingInitialMounts.clear();
  });
  let resolve!: (plugin: ActivePlugin) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<ActivePlugin>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  const entry: ActivatingEntry = {
    instance,
    promise,
    cancelled: false,
    failed: false,
    mountFailure: null,
    deferredErrors: [],
    pendingMounts: new Set(),
    cancel() {
      reject(new PluginError(409, "PLUGIN_DISABLED", "插件已停用"));
    },
  };
  instance.activatingEntry = entry;
  return { entry, ownedContainers, resolve, reject };
}

// Call the module immediately. Keep cleanup subscribed even if the deadline wins the race.
export function startActivation(
  entry: ActivatingEntry,
  module: PluginModule | null,
  context: PluginContext,
  isSandbox: boolean,
  install: PluginInstallOptions,
  activationTimeoutMs: number,
) {
  const { instance, pendingMounts } = entry;
  const { scope } = instance;
  const stopped = () => entry.cancelled || entry.failed || instance.disposed;
  const activation = new Promise<Awaited<ReturnType<PluginModule["activate"]>>>(resolve => {
    if (!module) {
      throw new PluginError(
        400,
        "PLUGIN_SANDBOX_ENTRY_INVALID",
        isSandbox ? "沙箱插件缺少 frame 入口源码" : "插件入口模块不可用",
      );
    }
    resolve(module.activate(context));
  });
  void activation.then(activated => {
    if (stopped()) {
      disposeCleanupResult(activated);
    } else if (typeof activated === "function") {
      scope.add(activated);
    } else if (activated && typeof activated === "object" && "dispose" in activated && typeof activated.dispose === "function") {
      scope.add(activated);
    }
  }, () => {});

  async function waitForMounts() {
    const activated = await activation;
    if (entry.mountFailure) throw entry.mountFailure;
    while (!entry.cancelled && pendingMounts.size > 0) {
      await Promise.all([...pendingMounts]);
      if (entry.mountFailure) throw entry.mountFailure;
    }
    return activated;
  }

  return withActivationTimeout(
    activationTimeoutMs,
    waitForMounts(),
    `插件 ${install.id} 激活或初始挂载超过 ${activationTimeoutMs}ms 未完成`,
    cancel => {
      if (stopped()) cancel();
      else scope.add(cancel);
    },
  );
}

export function disposeCleanupResult(cleanup: unknown): void {
  if (!cleanup) return;
  try {
    if (typeof cleanup === "function") {
      (cleanup as () => void)();
    } else if (typeof cleanup === "object" && "dispose" in cleanup && typeof (cleanup as Disposable).dispose === "function") {
      (cleanup as Disposable).dispose();
    }
  } catch {
    void 0;
  }
}

export function tagErrorWithCode(error: unknown, defaultCode: string, fallbackMessage?: string): Error {
  if (error instanceof Error) {
    const existing = (error as { code?: unknown }).code;
    if (typeof existing === "string" && existing.trim() !== "") {
      return error;
    }
    const desc = Object.getOwnPropertyDescriptor(error, "code");
    if (!desc || desc.writable || desc.set) {
      try {
        Object.defineProperty(error, "code", {
          value: defaultCode,
          writable: true,
          enumerable: true,
          configurable: true,
        });
        return error;
      } catch {
        // Frozen or non-configurable error object (e.g. DOMException).
      }
    }
    const wrapped = new Error(error.message || fallbackMessage || defaultCode);
    wrapped.name = error.name || "Error";
    if (error.stack) wrapped.stack = error.stack;
    (wrapped as { code?: string; cause?: unknown }).code = defaultCode;
    (wrapped as { cause?: unknown }).cause = error;
    return wrapped;
  }
  const wrapped = new Error(fallbackMessage || String(error));
  (wrapped as { code?: string; cause?: unknown }).code = defaultCode;
  (wrapped as { cause?: unknown }).cause = error;
  return wrapped;
}

export function markErrorReported(error: object, fatal: boolean): void {
  try {
    (error as Record<symbol, unknown>)[FAULT_REPORTED_SYMBOL] = true;
    if (fatal) {
      (error as Record<symbol, unknown>)[FAULT_FATAL_REPORTED_SYMBOL] = true;
    }
  } catch {
    // Ignore frozen error objects; WeakSet tracking still deduplicates them.
  }
}

export function withActivationTimeout<T>(
  activationTimeoutMs: number,
  work: PromiseLike<T>,
  message: string,
  onRegisterCancel?: (cancel: () => void) => void,
): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const clear = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      timer = null;
      reject(new PluginError(504, "PLUGIN_ACTIVATION_TIMEOUT", message));
    }, activationTimeoutMs);
    (timer as unknown as { unref?: () => void }).unref?.();
  });
  onRegisterCancel?.(clear);
  return Promise.race([Promise.resolve(work), timeoutPromise]).finally(clear);
}

export function clearReadyRetryTimer(instance: ActivationInstance): void {
  if (instance.readyRetryTimer !== null) {
    clearTimeout(instance.readyRetryTimer);
    instance.readyRetryTimer = null;
  }
}
