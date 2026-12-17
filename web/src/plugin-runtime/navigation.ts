import type { Disposable, EntryDefinition, PluginContext, SidebarNavDefinition } from "./context.js";
import type { LazyPluginRegistration, RuntimeOptions } from "./runtime-types.js";
import type { Scope } from "./scope.js";

export function createNavigation(options: Pick<RuntimeOptions, "entryHost" | "sidebarNavHost">) {
  const entries = new Map<string, EntryDefinition>();
  const sidebarNavs = new Map<string, SidebarNavDefinition>();

  function forPlugin(
    id: string,
    granted: string[],
    scope: Scope,
    isLive: () => boolean,
  ): Pick<PluginContext, "entry" | "sidebarNav"> {
    function registration<T extends { id: string }>(registry: Map<string, T>, register: (definition: T) => Disposable) {
      return {
        add(definition: T) {
          if (!isLive()) return { dispose() {} };
          const key = `${id}:${definition.id}`;
          registry.set(key, definition);
          const handle = register(definition);
          const release = () => {
            if (registry.get(key) === definition) registry.delete(key);
            handle.dispose();
          };
          scope.add(release);
          return { dispose: release };
        },
      };
    }

    return {
      entry: granted.includes("ui:entry") && options.entryHost
        ? registration(entries, definition => options.entryHost!.register(id, definition))
        : undefined,
      sidebarNav: granted.includes("ui:sidebar-nav") && options.sidebarNavHost
        ? registration(sidebarNavs, definition => options.sidebarNavHost!.register(id, definition))
        : undefined,
    };
  }

  function registerPlaceholders(
    id: string,
    registration: LazyPluginRegistration,
    contributes: LazyPluginRegistration["contributes"],
    scope: Scope,
    ensureActivated: (id: string) => Promise<unknown>,
  ) {
    if (!contributes?.entries?.length) return;
    for (const item of contributes.entries) {
      const sidebar = item.slot === "sidebar-nav";
      if (!sidebar && item.slot !== "entry" && item.slot !== "right-panel" && item.slot !== "main-area") continue;
      if (!registration.granted.includes(sidebar ? "ui:sidebar-nav" : "ui:entry")) continue;
      const host = sidebar ? options.sidebarNavHost : options.entryHost;
      if (!host) continue;
      const registry = sidebar ? sidebarNavs : entries;
      scope.add(host.register(id, {
        id: item.id,
        title: item.title,
        icon: item.icon,
        async open() {
          await ensureActivated(id);
          const real = registry.get(`${id}:${item.id}`);
          if (real) await real.open();
        },
      }));
    }
  }

  return {
    forPlugin,
    registerPlaceholders,
    release(id: string) {
      for (const registry of [entries, sidebarNavs]) {
        for (const key of [...registry.keys()]) {
          if (key.startsWith(`${id}:`)) registry.delete(key);
        }
      }
    },
  };
}
