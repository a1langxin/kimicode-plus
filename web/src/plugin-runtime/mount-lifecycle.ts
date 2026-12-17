import {
  clearReadyRetryTimer, disposeCleanupResult, markErrorReported, tagErrorWithCode, withActivationTimeout,
  type ActivatingEntry, type ActivationInstance,
} from "./activation-state.js";
import type { Cleanup } from "./context.js";
import type { Scope } from "./scope.js";

interface MountOwner {
  instance: ActivationInstance;
  activationTimeoutMs: number;
  currentActivation(): ActivatingEntry | null;
  isLive(): boolean;
  flushPendingReady(): Promise<void>;
  reportFailure(error: Error, message: string, fatal: boolean): void;
}

function isPromiseLike<T = unknown>(value: unknown): value is PromiseLike<T> {
  return Boolean(
    value
    && (typeof value === "object" || typeof value === "function")
    && typeof (value as { then?: unknown }).then === "function",
  );
}

// Activation waits for its own live mounts only. Removing a pending mount
// releases that wait, even when its renderer never resolves.
function trackPendingMount(entry: ActivatingEntry) {
  let resolve!: () => void;
  let reject!: (reason: unknown) => void;
  const pending = new Promise<void>((ok, fail) => {
    resolve = ok;
    reject = fail;
  });
  void pending.catch(() => {});
  entry.pendingMounts.add(pending);
  return {
    settle() {
      if (entry.pendingMounts.delete(pending)) resolve();
    },
    fail(error: Error) {
      if (entry.pendingMounts.delete(pending)) reject(error);
    },
  };
}

export function createMountLifecycle(owner: MountOwner) {
  const { instance, activationTimeoutMs, currentActivation, isLive, flushPendingReady, reportFailure } = owner;
  const { id, pendingInitialMounts } = instance;

  // An absent slot need not delay readiness. Once its first render begins
  // during activation, the token stays with the slot across remounts.
  function trackInitialMount(label: string) {
    const token = Symbol(label);
    const activation = currentActivation();
    let awaitingFirstMount = activation !== null;
    const isPending = () => awaitingFirstMount || pendingInitialMounts.has(token);
    return {
      isPending,
      begin() {
        if (awaitingFirstMount && currentActivation() === activation) pendingInitialMounts.add(token);
      },
      stop() {
        awaitingFirstMount = false;
      },
      settle() {
        awaitingFirstMount = false;
        if (pendingInitialMounts.delete(token)) void flushPendingReady();
      },
      fail() {
        const wasPending = isPending();
        awaitingFirstMount = false;
        pendingInitialMounts.delete(token);
        if (wasPending) {
          instance.readyPending = false;
          clearReadyRetryTimer(instance);
        }
        return wasPending;
      },
    };
  }

  function runMountRender(
    mountLabel: string,
    targetContainer: HTMLElement,
    render: (element: HTMLElement) => Cleanup | void,
    childScope: Scope,
    onRelease: () => void,
    initial?: ReturnType<typeof trackInitialMount>,
  ): void {
    const captureActivation = currentActivation();
    const message = `挂载 ${mountLabel} 失败`;
    let mountDisposed = false;
    let cancelTimeout: (() => void) | null = null;
    let pending: ReturnType<typeof trackPendingMount> | undefined;
    const clearMountTimeout = () => {
      if (!cancelTimeout) return;
      const cancel = cancelTimeout;
      cancelTimeout = null;
      cancel();
    };
    const markMountDisposed = () => {
      if (mountDisposed) return;
      mountDisposed = true;
      clearMountTimeout();
      pending?.settle();
    };
    childScope.add(markMountDisposed);
    const isMountLive = () => !mountDisposed && !instance.disposed;

    function complete(cleanup: Cleanup | void) {
      if (isMountLive()) {
        childScope.add(cleanup);
        initial?.settle();
      } else {
        disposeCleanupResult(cleanup);
      }
      pending?.settle();
    }

    function trackAsyncRender(rawPromise: Promise<Cleanup | void>) {
      if (!isMountLive()) {
        rawPromise.then(
          lateCleanup => disposeCleanupResult(lateCleanup),
          () => {},
        );
        return;
      }
      const isDeferredInitial = !captureActivation && initial?.isPending();
      let settledCleanup = false;
      let timedOut = false;
      let deferredCleanup: { value: Cleanup | void } | null = null;
      if (isDeferredInitial) {
        rawPromise.then(
          lateCleanup => {
            if (timedOut || !isMountLive()) {
              if (!settledCleanup) {
                settledCleanup = true;
                disposeCleanupResult(lateCleanup);
              }
            } else {
              deferredCleanup = { value: lateCleanup };
            }
          },
          () => {},
        );
      }
      const mountPromise = isDeferredInitial
        ? withActivationTimeout(
            activationTimeoutMs,
            rawPromise,
            `插件 ${id} 首次挂载 ${mountLabel} 超过 ${activationTimeoutMs}ms 未完成`,
            cancel => {
              if (mountDisposed) {
                cancel();
              } else {
                cancelTimeout = cancel;
              }
            },
          )
        : rawPromise;
      if (captureActivation) pending = trackPendingMount(captureActivation);
      const mountTask = mountPromise.then(
        cleanup => {
          cancelTimeout = null;
          deferredCleanup = null;
          if (settledCleanup) {
            pending?.settle();
            return;
          }
          settledCleanup = true;
          complete(cleanup);
        },
        error => {
          cancelTimeout = null;
          if ((error as { code?: unknown } | null)?.code === "PLUGIN_ACTIVATION_TIMEOUT") {
            timedOut = true;
            if (deferredCleanup && !settledCleanup) {
              settledCleanup = true;
              disposeCleanupResult(deferredCleanup.value);
              deferredCleanup = null;
            }
          }
          if (!isMountLive()) {
            pending?.settle();
            return;
          }
          const tagged = tagErrorWithCode(error, "PLUGIN_MOUNT_FAILED", message);
          const deferredFatal = initial?.fail() ?? false;
          // An async failure must reject the activation wait before releasing
          // the mount, since disposal would otherwise resolve the same wait.
          const captured = captureActivation && currentActivation() === captureActivation;
          if (captured) {
            captureActivation.mountFailure ??= tagged;
            pending?.fail(tagged);
          }
          markMountDisposed();
          onRelease();
          if (captured) return;
          if (isLive()) {
            reportFailure(tagged, message, deferredFatal);
          } else if (typeof console !== "undefined") {
            console.warn(`[plugin:${id}] stale async mount rejection ignored`, mountLabel, error);
          }
        },
      );
      void mountTask.catch(() => {});
    }

    try {
      const rendered = render(targetContainer);
      if (isPromiseLike<Cleanup | void>(rendered)) {
        trackAsyncRender(Promise.resolve(rendered));
      } else {
        complete(rendered);
      }
    } catch (error) {
      clearMountTimeout();
      if (!isMountLive()) return;
      const tagged = tagErrorWithCode(error, "PLUGIN_MOUNT_FAILED", message);
      const deferredFatal = initial?.fail() ?? false;
      markMountDisposed();
      onRelease();
      // A synchronous throw propagates to the caller. Release may itself
      // deactivate the plugin, so check ownership after it returns.
      if (captureActivation && currentActivation() === captureActivation) {
        captureActivation.mountFailure ??= tagged;
        captureActivation.deferredErrors.push({ rawError: error, error: tagged, code: "PLUGIN_MOUNT_FAILED", message });
      } else if (isLive()) {
        reportFailure(tagged, message, deferredFatal);
        if (error && typeof error === "object") markErrorReported(error, deferredFatal);
      }
      throw error;
    }
  }

  return { runMountRender, trackInitialMount, isLive };
}
