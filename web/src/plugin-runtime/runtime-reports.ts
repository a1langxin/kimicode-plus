import {
  clearReadyRetryTimer, markErrorReported, tagErrorWithCode,
  type ActivationInstance, type LazyEntryState,
} from "./activation-state.js";
import type { PluginFaultBreaker } from "./fault-breaker.js";
import type { RuntimeOptions } from "./runtime-types.js";

const DEFAULT_READY_RETRY_DELAYS_MS: readonly number[] = [1000, 2000, 4000, 8000, 15000];

export type FaultOrigin =
  | {
    kind: "activation";
    instance: ActivationInstance;
    finalizingActivationFailure?: boolean;
  }
  | {
    kind: "lazy";
    state: LazyEntryState;
    token: string;
    revision: number | string | undefined;
  };

function installIdentityKey(version: string, revision?: number | string): string {
  return `${version}|${revision === undefined ? "" : String(revision)}`;
}

function unwrapActionPayload(result: unknown): Record<string, unknown> | null {
  if (!result || typeof result !== "object") return null;
  const record = result as Record<string, unknown>;
  if (record.value && typeof record.value === "object") {
    return record.value as Record<string, unknown>;
  }
  return record;
}

function originIdentity(origin: FaultOrigin): {
  token: string;
  revision: number | string | undefined;
  generation: number;
} {
  if (origin.kind === "activation") {
    return {
      token: origin.instance.token,
      revision: origin.instance.revision,
      generation: origin.instance.generation,
    };
  }
  return {
    token: origin.token,
    revision: origin.revision,
    generation: origin.state.generation,
  };
}

interface ReportLifecycle {
  faultBreaker: PluginFaultBreaker;
  currentGeneration: ReadonlyMap<string, number>;
  isInstanceLive(instance: ActivationInstance): boolean;
  isOriginCurrent(id: string, origin: FaultOrigin): boolean;
  deactivate(id: string): void;
}

export function createRuntimeReports(options: RuntimeOptions, lifecycle: ReportLifecycle) {
  const { faultBreaker, currentGeneration, isInstanceLive, isOriginCurrent, deactivate } = lifecycle;
  const lastPluginIdentity = new Map<string, string>();
  const reportedErrors = new WeakSet<object>();
  const reportedFatalErrors = new WeakSet<object>();
  const readyRetryDelaysMs = options.readyRetryDelaysMs ?? DEFAULT_READY_RETRY_DELAYS_MS;
  const activationTimeoutMs =
    typeof options.activationTimeoutMs === "number"
    && Number.isFinite(options.activationTimeoutMs)
    && options.activationTimeoutMs > 0
      ? options.activationTimeoutMs
      : 15000;

  function resetFaultBreakerIfRevisionChanged(id: string, version: string, revision?: number | string): void {
    const nextKey = installIdentityKey(version, revision);
    const prevKey = lastPluginIdentity.get(id);
    if (prevKey !== undefined && prevKey !== nextKey) {
      faultBreaker.reset(id);
    }
    lastPluginIdentity.set(id, nextKey);
  }

  function requestRollback(
    instance: ActivationInstance,
    expectedRevision: number,
    isStillCurrent: () => boolean,
    error: unknown,
  ) {
    instance.readyPending = false;
    const code = "PLUGIN_READY_FAILED";
    const message = "核心未确认插件激活，请回滚未确认的更新";
    options.onError?.(instance.id, tagErrorWithCode(error, code, message));
    void Promise.resolve().then(() => {
      if (!isStillCurrent()) return;
      return options.request("/plugin-runtime/report.error", {
        token: instance.token,
        params: { revision: expectedRevision, fatal: true, pendingUpdateOnly: true, code, message },
      });
    }).then(result => {
      if (!isStillCurrent()) return;
      const payload = unwrapActionPayload(result);
      return options.onSyncRequired?.(payload?.rolledBack === true ? "rollback" : "ready-failed", payload);
    }, failure => {
      if (!isStillCurrent()) return;
      const retryError = tagErrorWithCode(failure, code, "无法向核心请求回滚，请重试");
      options.onError?.(instance.id, retryError);
      if (typeof console !== "undefined") console.warn(`[plugin:${instance.id}] ${code}`, retryError);
      return options.onSyncRequired?.("ready-failed", failure);
    }).catch(() => {});
  }

  function flushPendingReady(instance: ActivationInstance): Promise<void> {
    if (
      !instance.readyPending
      || instance.readyReported
      || instance.readyController
      || instance.pendingInitialMounts.size > 0
      || !isInstanceLive(instance)
    ) {
      return Promise.resolve();
    }
    // Popout windows share the plugin's token with the main host; only the main
    // host may confirm a pending official update so `.previous` stays available
    // if the main host fails to mount the new version.
    const readySurface: "host" | "popout" = options.surface === "popout" ? "popout" : "host";
    if (readySurface === "popout") {
      instance.readyPending = false;
      clearReadyRetryTimer(instance);
      return Promise.resolve();
    }
    const readyRevision =
      typeof instance.revision === "number"
      && Number.isInteger(instance.revision)
      && instance.revision > 0
        ? instance.revision
        : null;
    if (readyRevision === null || !instance.token) {
      instance.readyPending = false;
      instance.readyReported = true;
      clearReadyRetryTimer(instance);
      return Promise.resolve();
    }
    clearReadyRetryTimer(instance);
    const controller = new AbortController();
    instance.readyController = controller;
    const expectedRevision = readyRevision;
    const expectedGeneration = instance.generation;
    const isStillCurrent = () =>
      isInstanceLive(instance)
      && instance.generation === expectedGeneration
      && instance.revision === expectedRevision;
    const { signal } = controller;
    const timeout = setTimeout(() => controller.abort(), activationTimeoutMs);
    (timeout as unknown as { unref?: () => void }).unref?.();
    const requestPromise = new Promise<unknown>((resolve, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      options.request("/plugin-runtime/report.ready", {
        token: instance.token,
        params: { revision: expectedRevision, surface: readySurface },
      }, { signal }).then(resolve, reject);
    }).finally(() => {
      clearTimeout(timeout);
      instance.readyController = undefined;
    });
    const retryOrRollback = (error: unknown) => {
      if (!isStillCurrent() || instance.readyReported || !instance.readyPending) return;
      const retryIndex = instance.readyAttempts;
      if (retryIndex >= readyRetryDelaysMs.length) {
        requestRollback(instance, expectedRevision, isStillCurrent, error);
        return;
      }
      instance.readyAttempts = retryIndex + 1;
      const rawDelay = readyRetryDelaysMs[retryIndex] ?? 1000;
      const delay = Number.isFinite(rawDelay) && rawDelay >= 0 ? rawDelay : 0;
      clearReadyRetryTimer(instance);
      const timer = setTimeout(() => {
        if (instance.readyRetryTimer === timer) {
          instance.readyRetryTimer = null;
        }
        if (!isStillCurrent()) return;
        void flushPendingReady(instance);
      }, delay);
      (timer as unknown as { unref?: () => void }).unref?.();
      instance.readyRetryTimer = timer;
    };
    return requestPromise.then(result => {
      const payload = unwrapActionPayload(result);
      if (payload?.stale === true || (payload?.committed !== true && payload?.recorded !== true)) {
        retryOrRollback(new Error(payload?.stale === true ? "插件激活 revision 已失效" : "核心未返回插件激活确认"));
        return;
      }
      if (!isStillCurrent()) return;
      instance.readyPending = false;
      instance.readyReported = true;
      clearReadyRetryTimer(instance);
    }, retryOrRollback);
  }

  function wasFatal(error: unknown): boolean {
    return Boolean(error && typeof error === "object" && reportedFatalErrors.has(error));
  }

  function reportEventFailure(id: string, error: unknown, code: string, message: string, origin: FaultOrigin) {
    // Transport failures are connection diagnostics. Only plugin failures count towards deactivation.
    if (code === "PLUGIN_EVENT_POLL_FAILED") {
      if (!isOriginCurrent(id, origin)) return;
      const diagnostic = tagErrorWithCode(error, code, message);
      if (options.onError) options.onError(id, diagnostic);
      else console.warn(`[plugin:${id}] ${code}`, message, diagnostic);
      return;
    }
    reportFailure(id, error, code, message, { origin });
  }

  function reportFailure(
    id: string,
    error: unknown,
    code: string,
    message: string,
    reportOptions: { fatal?: boolean; origin: FaultOrigin },
  ): void {
    if (!isOriginCurrent(id, reportOptions.origin)) {
      if (typeof console !== "undefined") console.warn(`[plugin:${id}] stale ${code} ignored`, message, error);
      return;
    }
    // The host reports this code to the core, which records it as the reason a
    // plugin was stopped. A raw error often carries no code of its own, so the
    // failure is tagged here instead of letting it arrive as the generic
    // RENDERER_ERROR with no hint about which phase broke.
    const isFatal = Boolean(reportOptions.fatal) || code === "PLUGIN_ACTIVATION_FAILED";
    const tagged = tagErrorWithCode(error, code, message);
    const rawObject = error && typeof error === "object" ? error : null;
    // A previously reported callback error can become fatal during activation.
    // Record that escalation once, without emitting a second user notification.
    if (wasFatal(tagged) || wasFatal(rawObject)) return;
    const alreadyNotified = reportedErrors.has(tagged) || Boolean(rawObject && reportedErrors.has(rawObject));
    if (alreadyNotified && !isFatal) return;
    if (isFatal) {
      reportedFatalErrors.add(tagged);
      if (rawObject) reportedFatalErrors.add(rawObject);
    }
    reportedErrors.add(tagged);
    if (rawObject) reportedErrors.add(rawObject);
    markErrorReported(tagged, isFatal);
    if (rawObject) markErrorReported(rawObject, isFatal);
    const { token, revision, generation } = originIdentity(reportOptions.origin);
    if (!alreadyNotified) {
      options.onError?.(id, tagged);
    }
    const decision = isFatal
      ? faultBreaker.recordActivationFailure(id, tagged)
      : faultBreaker.record(id, tagged);
    if (!decision.ignored) {
      const fatal = decision.fatal && options.surface !== "popout";
      if (options.onFault) {
        options.onFault(id, tagged, { ...decision, fatal }, { token, revision });
      } else if (token && revision !== undefined) {
        const params: Record<string, unknown> = {
          code: decision.code,
          message: decision.message,
          fatal,
          revision,
        };
        void Promise.resolve(
          options.request("/plugin-runtime/report.error", { token, params }),
        ).then(async result => {
          const payload = unwrapActionPayload(result);
          if (payload?.rolledBack === true) {
            await options.onSyncRequired?.("rollback", payload);
          }
        }).catch(() => {});
      }
    }
    if (decision.tripped && currentGeneration.get(id) === generation) {
      deactivate(id);
      options.onFaultTrip?.(id, tagged, decision);
    }
    if (typeof console !== "undefined") console.warn(`[plugin:${id}] ${code}`, message, error);
  }

  return {
    activationTimeoutMs,
    resetFaultBreakerIfRevisionChanged,
    flushPendingReady,
    reportFailure,
    reportEventFailure,
    wasFatal,
    clearIdentities: () => lastPluginIdentity.clear(),
  };
}
