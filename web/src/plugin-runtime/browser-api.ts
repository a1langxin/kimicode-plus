import { requireGrant, type Bridge } from "./bridge.js";
import { PluginError, type BrowserView, type PluginContext } from "./context.js";
import type { RuntimeOptions } from "./runtime-types.js";
import type { Scope } from "./scope.js";

export function createBrowserApi(
  pluginId: string,
  grants: string[],
  owner: Scope,
  bridge: Bridge,
  options: Pick<RuntimeOptions, "browserHost" | "instanceId">,
  onNavigationError: (error: unknown) => void,
): PluginContext["browser"] {
  const enabled = grants.includes("browser:view");
  const instanceId = options.instanceId ?? globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  if (!enabled) return undefined;
  return {
    async open(viewId: string, url: string): Promise<BrowserView> {
      requireGrant(grants, "browser:view", "browser.open");
      const host = options.browserHost;
      if (!host) throw new PluginError(409, "PLUGIN_BROWSER_UNAVAILABLE", "当前宿主没有网页视图");
      if (!/^[A-Za-z0-9_-]{1,64}$/.test(viewId)) {
        throw new PluginError(400, "PLUGIN_BROWSER_VIEW", "viewId 只允许字母、数字、下划线和连字符");
      }
      const created = await bridge.call<{ viewId: string; url: string }>("browser.open", { viewId, url, instanceId });
      let closeView: void | (() => Promise<void>);
      try {
        closeView = await host.open(pluginId, created.viewId, created.url);
      } catch (error) {
        await bridge.call("browser.close", { viewId: created.viewId, instanceId }).catch(() => {});
        throw error;
      }
      let closed = false;
      let currentUrl = created.url;
      const navListeners = new Set<(url: string) => void>();
      const unlistenNav = host.onNavigate?.(pluginId, created.viewId, nextUrl => {
        if (closed || typeof nextUrl !== "string" || !nextUrl) return;
        currentUrl = nextUrl;
        for (const listener of [...navListeners]) {
          try {
            listener(nextUrl);
          } catch (error) {
            onNavigationError(error);
          }
        }
      });
      const release = () => {
        if (closed) return;
        closed = true;
        navListeners.clear();
        unlistenNav?.();
        void (closeView ? closeView() : host.close(pluginId, created.viewId)).catch(() => {});
      };
      owner.add(release);
      return {
        id: created.viewId,
        get url() { return currentUrl; },
        async navigate(next: string) {
          const result = await bridge.call<{ url: string }>("browser.navigate", { viewId: created.viewId, url: next, instanceId });
          await host.navigate(pluginId, created.viewId, result.url);
          currentUrl = result.url;
        },
        async back() {
          await bridge.call("browser.back", { viewId: created.viewId, instanceId });
          return host.history(pluginId, created.viewId, "back");
        },
        async forward() {
          await bridge.call("browser.forward", { viewId: created.viewId, instanceId });
          return host.history(pluginId, created.viewId, "forward");
        },
        async reload() {
          await bridge.call("browser.reload", { viewId: created.viewId, instanceId });
          await host.history(pluginId, created.viewId, "reload");
        },
        async openExternal() {
          await bridge.call("browser.openExternal", { viewId: created.viewId, instanceId });
          await host.external(pluginId, created.viewId);
        },
        async setBounds(bounds) {
          const visible = bounds.visible && bounds.width > 0 && bounds.height > 0;
          await bridge.call("browser.bounds", { viewId: created.viewId, ...bounds, instanceId, visible });
          await host.bounds(pluginId, created.viewId, { ...bounds, visible });
        },
        async show(bounds) {
          const visible = bounds.width > 0 && bounds.height > 0;
          await bridge.call("browser.visible", { viewId: created.viewId, ...bounds, instanceId, visible });
          await host.bounds(pluginId, created.viewId, { ...bounds, visible });
        },
        async hide() {
          await bridge.call("browser.visible", { viewId: created.viewId, visible: false, instanceId });
          await host.bounds(pluginId, created.viewId, { x: 0, y: 0, width: 0, height: 0, visible: false });
        },
        async extract() {
          await bridge.call("browser.extract", { viewId: created.viewId, instanceId });
          return host.extract(pluginId, created.viewId);
        },
        /**
         * Runs a site adapter against this view. The plugin supplies the
         * function body and its arguments; the core authorizes the view and
         * the host executes it in the page, returning a bounded JSON value.
         */
        async adapter<T = unknown>(source: string, args?: unknown): Promise<T> {
          requireGrant(grants, "browser:view", "browser.adapter");
          if (typeof source !== "string" || !source.trim()) {
            throw new PluginError(400, "PLUGIN_ADAPTER_REQUIRED", "站点适配器缺少函数体");
          }
          const answer = await bridge.call<{ adapter: { source: string; args: unknown } }>("browser.adapter", {
            viewId: created.viewId,
            instanceId,
            adapter: { source, args: args ?? null },
          });
          return host.adapter(pluginId, created.viewId, answer.adapter) as Promise<T>;
        },
        onNavigate(listener: (url: string) => void) {
          if (closed) return { dispose() {} };
          navListeners.add(listener);
          const dispose = () => { navListeners.delete(listener); };
          owner.add(dispose);
          return { dispose };
        },
        async close() {
          await bridge.call("browser.close", { viewId: created.viewId, instanceId });
          release();
        },
      };
    },
  };
}
