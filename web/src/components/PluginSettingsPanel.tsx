import { useEffect, useRef, useState } from "react";
import type { PluginRecord } from "../api";
import { pluginHostBridge } from "../plugin-runtime/host";
import { ErrorNotice, SkeletonRows } from "./ui";

/**
 * Hosts a plugin's own settings module. The page owns the container and the
 * lifetime: switching detail, disabling, uninstalling or leaving the panel all
 * dispose the renderer-side release, which empties the container.
 *
 * The bridge exists only inside the native host. In a plain web page there is no
 * plugin runtime, so the panel explains that instead of rendering nothing.
 */
export function PluginSettingsPanel({
  plugin,
  onRevisionMismatch,
}: {
  plugin: PluginRecord;
  onRevisionMismatch?: () => Promise<unknown> | void;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const onRevisionMismatchRef = useRef(onRevisionMismatch);
  onRevisionMismatchRef.current = onRevisionMismatch;
  const [state, setState] = useState<"loading" | "ready" | "unavailable" | "failed">("loading");
  const stateRef = useRef(state);
  stateRef.current = state;
  const [message, setMessage] = useState("");
  const [retrySeq, setRetrySeq] = useState(0);
  const capabilitiesKey = (plugin.capabilities ?? []).join(",");

  useEffect(() => {
    const bridge = pluginHostBridge();
    const element = hostRef.current;
    if (!bridge || !element) {
      setState("unavailable");
      return;
    }
    const controller = new AbortController();
    let released = false;
    let dispose: (() => void) | null = null;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    setState("loading");
    setMessage("");
    bridge
      .mountSettings(plugin.id, element, {
        signal: controller.signal,
        version: plugin.version,
        updatedAt: plugin.updatedAt,
        capabilities: plugin.capabilities,
      })
      .then(release => {
        if (released || controller.signal.aborted) {
          release();
          return;
        }
        dispose = release;
        setState("ready");
      })
      .catch(error => {
        if (released || controller.signal.aborted) return;
        const code = (error as { code?: string } | null)?.code;
        const reload = onRevisionMismatchRef.current;
        if (code === "PLUGIN_REVISION_MISMATCH" && reload) {
          const fallbackMessage = error instanceof Error ? error.message : String(error);
          Promise.resolve()
            .then(() => reload())
            .catch(() => {})
            .finally(() => {
              if (released || controller.signal.aborted) return;
              fallbackTimer = setTimeout(() => {
                fallbackTimer = null;
                if (released || controller.signal.aborted) return;
                setState("failed");
                setMessage(fallbackMessage);
              }, 50);
            });
          return;
        }
        setState("failed");
        setMessage(error instanceof Error ? error.message : String(error));
      });
    return () => {
      released = true;
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      controller.abort();
      dispose?.();
    };
  }, [plugin.id, plugin.version, plugin.updatedAt, capabilitiesKey, retrySeq]);

  useEffect(() => {
    const bridge = pluginHostBridge();
    if (!bridge?.subscribe) return;
    let active = true;
    let recovering = false;
    let sawDisabled = false;
    let lastTriggeredRev = "";
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;
    const unsubscribe = bridge.subscribe(() => {
      if (!active || recovering) return;
      const latest = bridge.list?.()?.find(item => item.id === plugin.id);
      if (!latest || !latest.enabled) {
        sawDisabled = true;
        lastTriggeredRev = "";
        return;
      }
      const latestCaps = Array.isArray(latest.capabilities) ? latest.capabilities.join(",") : capabilitiesKey;
      const revisionChanged = Boolean(
        (latest.version && latest.version !== plugin.version)
        || (latest.updatedAt && latest.updatedAt !== plugin.updatedAt)
        || latestCaps !== capabilitiesKey,
      );
      const latestRev = `${latest.version || plugin.version}|${latest.updatedAt || plugin.updatedAt}|${latestCaps}`;
      if (revisionChanged) {
        if (lastTriggeredRev === latestRev) return;
        lastTriggeredRev = latestRev;
        sawDisabled = false;
      } else {
        if (!sawDisabled || stateRef.current !== "failed") return;
        sawDisabled = false;
      }
      recovering = true;
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      setState("loading");
      setMessage("");
      const reload = onRevisionMismatchRef.current;
      Promise.resolve()
        .then(() => reload?.())
        .catch(() => {})
        .finally(() => {
          recovering = false;
          if (!active) return;
          if (!revisionChanged) {
            setRetrySeq(v => v + 1);
            return;
          }
          fallbackTimer = setTimeout(() => {
            fallbackTimer = null;
            if (!active) return;
            setState("failed");
            setMessage("插件版本已更新，请重新打开设置页");
          }, 50);
        });
    });
    return () => {
      active = false;
      if (fallbackTimer !== null) {
        clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      unsubscribe();
    };
  }, [plugin.id, plugin.version, plugin.updatedAt, capabilitiesKey]);

  return (
    <section className="plugin-settings-section" aria-label="增强插件设置">
      <div className="plugin-section-head">
        <h3>设置</h3>
      </div>
      {state === "unavailable" ? (
        <p className="panel-note">增强插件设置只在 Kimi Code 宿主内可用。当前页面没有运行增强插件运行时。</p>
      ) : state === "loading" ? (
        <SkeletonRows rows={2} cols={1} />
      ) : state === "failed" ? (
        <ErrorNotice message={message || "增强插件设置页加载失败。"} recovery="停用再启用增强插件后重试；仍然失败时检查增强插件文件是否为最新版本。" />
      ) : null}
      <div className="ekdp-settings-mount" ref={hostRef} hidden={state !== "ready"} />
    </section>
  );
}
