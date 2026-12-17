import { clearReadyRetryTimer, type ActivatingEntry } from "./activation-state.js";
import type { RuntimeOptions } from "./runtime-types.js";
import {
  PluginError,
  type Disposable,
  type MainAreaHandle,
  type PluginContext,
  type PluginContributes,
  type PluginModule,
  type RightPanelHandle,
  type SettingsModule,
} from "./context.js";
import {
  mountSandboxFrame,
  type SandboxFrameHandle,
  type SandboxSlot,
  type SandboxUserActionRequest,
} from "./sandbox.js";

export interface SandboxPluginModuleMeta {
  id: string;
  contributes?: PluginContributes;
  granted: string[];
  title?: string;
  kitStylesText?: string;
  onFault?: (error: Error) => void;
}

export const sandboxFaultReporters = new WeakMap<PluginContext, (error: unknown) => void>();
export const sandboxReadyHooks = new WeakMap<
  PluginContext,
  {
    readyTimeoutMs?: number;
    authorizeUserAction?: (request: SandboxUserActionRequest) => Promise<boolean> | boolean;
    trackSurfaceReady(ready: Promise<void>): void;
  }
>();

interface SandboxActivation {
  entry: ActivatingEntry;
  readyTimeoutMs: number;
  authorizeUserAction: RuntimeOptions["authorizeSandboxUserAction"];
  isCurrent(): boolean;
  isLive(): boolean;
  flushReady(): Promise<void>;
  report(error: unknown, code: string, message: string, fatal?: boolean): void;
}

export function bindSandboxActivation(context: PluginContext, host: SandboxActivation): void {
  const { entry, isCurrent, isLive, flushReady, report } = host;
  const { instance, pendingMounts } = entry;
  const token = Symbol(`sandbox-initial:${instance.id}`);
  instance.pendingInitialMounts.add(token);

  function recordFailure(cause: unknown) {
    if (!entry.mountFailure) {
      entry.mountFailure = cause instanceof Error ? cause : new Error(String(cause ?? "沙箱插件挂载失败"));
    }
  }

  function failInitialMount(error: unknown): boolean {
    if (!instance.pendingInitialMounts.delete(token)) return false;
    instance.readyPending = false;
    clearReadyRetryTimer(instance);
    if (isCurrent()) recordFailure(error);
    else report(error, "PLUGIN_SANDBOX_MOUNT_FAILED", "沙箱插件首次挂载失败", true);
    return true;
  }

  const isDisposedError = (error: unknown) => error instanceof PluginError && error.code === "PLUGIN_SANDBOX_DISPOSED";
  sandboxReadyHooks.set(context, {
    readyTimeoutMs: host.readyTimeoutMs,
    authorizeUserAction: host.authorizeUserAction,
    trackSurfaceReady(ready) {
      // All surfaces opened during activation participate in the deadline.
      // Only the first successful one releases the initial readiness barrier.
      if (isCurrent() && !entry.cancelled && !entry.failed && !instance.disposed) {
        const tracked = ready.catch(error => {
          if (!isDisposedError(error)) recordFailure(error);
        });
        pendingMounts.add(tracked);
        void tracked.finally(() => { pendingMounts.delete(tracked); });
      }
      void ready.then(
        () => {
          if (isLive() && instance.pendingInitialMounts.delete(token)) void flushReady();
        },
        error => {
          if (!instance.disposed && !isDisposedError(error)) failInitialMount(error);
        },
      );
    },
  });
  sandboxFaultReporters.set(context, error => {
    if (!failInitialMount(error)) report(error, "PLUGIN_SANDBOX_FAULT", "沙箱插件运行异常");
  });
}

function mountSandboxSurface(
  ctx: PluginContext,
  container: HTMLElement,
  slot: SandboxSlot,
  entryId: string,
  title: string,
  frameSource: string,
  granted: readonly string[],
  meta: SandboxPluginModuleMeta,
): Disposable {
  let disposed = false;
  const readyHook = sandboxReadyHooks.get(ctx);
  const handle: SandboxFrameHandle = mountSandboxFrame({
    container,
    frameSource,
    plugin: ctx.plugin,
    slot,
    entryId,
    granted,
    theme: () => ctx.ui.theme(),
    context: ctx,
    title,
    baseStyles: meta.kitStylesText,
    readyTimeoutMs: readyHook?.readyTimeoutMs,
    authorizeUserAction: readyHook?.authorizeUserAction,
    onFault: error => {
      meta.onFault?.(error);
      sandboxFaultReporters.get(ctx)?.(error);
    },
  });
  readyHook?.trackSurfaceReady(handle.ready);
  const themeSubscription = ctx.ui.onThemeChange?.(nextTheme => handle.updateTheme(nextTheme));
  return {
    dispose() {
      if (disposed) return;
      disposed = true;
      themeSubscription?.dispose();
      handle.dispose();
    },
  };
}

export function createSandboxPluginModule(
  frameSource: string,
  meta: SandboxPluginModuleMeta,
): { module: PluginModule; settingsModule?: SettingsModule } {
  const granted = [...meta.granted];
  const fallbackTitle = meta.title?.trim() || meta.id;

  const module: PluginModule = {
    async activate(ctx: PluginContext) {
      const activeRightPanels = new Map<string, RightPanelHandle>();
      let activeMainArea: MainAreaHandle | null = null;
      const handles: Disposable[] = [];
      const registeredCommandIds: string[] = [];
      let primarySlot: string = ctx.rightPanel ? "right-panel" : "main-area";
      let primaryEntryId = "main";
      let primaryTitle = fallbackTitle;

      const openInRightPanel = (entryId: string, title: string) => {
        if (!ctx.rightPanel) {
          throw new PluginError(403, "PLUGIN_CAPABILITY_DENIED", "插件没有挂载右侧面板的能力");
        }
        let panel = activeRightPanels.get(entryId);
        if (!panel) {
          panel = ctx.rightPanel.mount({
            title,
            render(el) {
              return mountSandboxSurface(
                ctx,
                el,
                "right-panel",
                entryId,
                title,
                frameSource,
                granted,
                meta,
              );
            },
          });
          activeRightPanels.set(entryId, panel);
        }
        panel.open();
      };

      const openInMainArea = (entryId: string, title: string) => {
        if (!ctx.mainArea) {
          throw new PluginError(403, "PLUGIN_CAPABILITY_DENIED", "插件没有挂载主区域的能力");
        }
        activeMainArea?.dispose();
        activeMainArea = ctx.mainArea.mount({
          mode: "page",
          render(el) {
            return mountSandboxSurface(
              ctx,
              el,
              "main-area",
              entryId,
              title,
              frameSource,
              granted,
              meta,
            );
          },
        });
      };

      const openTarget = (slot: string, entryId: string, title: string) => {
        if (slot === "main-area" || slot === "sidebar-nav") {
          if (ctx.mainArea) {
            openInMainArea(entryId, title);
            return;
          }
          if (ctx.rightPanel) {
            openInRightPanel(entryId, title);
            return;
          }
        } else {
          if (ctx.rightPanel) {
            openInRightPanel(entryId, title);
            return;
          }
          if (ctx.mainArea) {
            openInMainArea(entryId, title);
            return;
          }
        }
        throw new PluginError(409, "PLUGIN_SURFACE_UNAVAILABLE", "当前宿主未提供可用的沙箱面板容器");
      };

      const contributedEntries = meta.contributes?.entries ?? [];
      let registeredAny = false;

      for (const item of contributedEntries) {
        if (!item?.id) continue;
        const title = item.title?.trim() || fallbackTitle;
        if (item.slot === "sidebar-nav" && granted.includes("ui:sidebar-nav") && ctx.sidebarNav) {
          if (!registeredAny) {
            primarySlot = "sidebar-nav";
            primaryEntryId = item.id;
            primaryTitle = title;
          }
          handles.push(
            ctx.sidebarNav.add({
              id: item.id,
              title,
              icon: item.icon,
              open: () => openTarget("sidebar-nav", item.id, title),
            }),
          );
          registeredAny = true;
        } else if (
          (item.slot === "entry" || item.slot === "right-panel" || item.slot === "main-area")
          && granted.includes("ui:entry")
          && ctx.entry
        ) {
          if (!registeredAny) {
            primarySlot = item.slot;
            primaryEntryId = item.id;
            primaryTitle = title;
          }
          handles.push(
            ctx.entry.add({
              id: item.id,
              title,
              icon: item.icon,
              open: () => openTarget(item.slot, item.id, title),
            }),
          );
          registeredAny = true;
        }
      }

      if (!registeredAny) {
        if (granted.includes("ui:entry") && ctx.entry && (ctx.rightPanel || ctx.mainArea)) {
          const defaultSlot = ctx.rightPanel ? "right-panel" : "main-area";
          primarySlot = defaultSlot;
          handles.push(
            ctx.entry.add({
              id: "main",
              title: fallbackTitle,
              open: () => openTarget(defaultSlot, "main", fallbackTitle),
            }),
          );
        } else if (granted.includes("ui:sidebar-nav") && ctx.sidebarNav && (ctx.mainArea || ctx.rightPanel)) {
          const defaultSlot = ctx.mainArea ? "main-area" : "right-panel";
          primarySlot = defaultSlot;
          handles.push(
            ctx.sidebarNav.add({
              id: "main",
              title: fallbackTitle,
              open: () => openTarget(defaultSlot, "main", fallbackTitle),
            }),
          );
        } else if (granted.includes("ui:right-panel") && ctx.rightPanel) {
          primarySlot = "right-panel";
          const panel = ctx.rightPanel.mount({
            title: fallbackTitle,
            render(el) {
              return mountSandboxSurface(
                ctx,
                el,
                "right-panel",
                "main",
                fallbackTitle,
                frameSource,
                granted,
                meta,
              );
            },
          });
          activeRightPanels.set("main", panel);
        } else if (granted.includes("ui:main-area") && ctx.mainArea) {
          primarySlot = "main-area";
          openInMainArea("main", fallbackTitle);
        }
      }

      if (ctx.plugin.surface === "popout") {
        const existingPanel = activeRightPanels.get(primaryEntryId) ?? activeRightPanels.get("main");
        if (existingPanel) {
          existingPanel.open();
        } else if (ctx.rightPanel) {
          openInRightPanel(primaryEntryId, primaryTitle);
        } else if (ctx.mainArea) {
          openInMainArea(primaryEntryId, primaryTitle);
        }
      }

      const contributedCommands = meta.contributes?.commands ?? [];
      if (granted.includes("commands") && ctx.commands && contributedCommands.length > 0) {
        for (const cmd of contributedCommands) {
          if (!cmd?.id) continue;
          const cmdTitle = cmd.title?.trim() || primaryTitle;
          try {
            await ctx.commands.register(cmd.id, {
              title: cmdTitle,
              run: () => {
                openTarget(primarySlot, primaryEntryId, primaryTitle);
                return { opened: true, entryId: primaryEntryId };
              },
            });
            registeredCommandIds.push(cmd.id);
          } catch (error) {
            ctx.log("warn", `沙箱插件注册命令 ${cmd.id} 失败：${error instanceof Error ? error.message : String(error)}`);
          }
        }
      }

      return () => {
        for (const cmdId of registeredCommandIds.splice(0, registeredCommandIds.length)) {
          try { void ctx.commands?.unregister(cmdId).catch(() => {}); } catch {}
        }
        for (const handle of handles.splice(0, handles.length)) {
          try { handle.dispose(); } catch {}
        }
        for (const panel of activeRightPanels.values()) {
          try { panel.dispose(); } catch {}
        }
        activeRightPanels.clear();
        if (activeMainArea) {
          try { activeMainArea.dispose(); } catch {}
          activeMainArea = null;
        }
      };
    },
  };

  const settingsModule: SettingsModule | undefined = granted.includes("ui:settings")
    ? {
      renderSettings(ctx: PluginContext, element: HTMLElement) {
        return mountSandboxSurface(
          ctx,
          element,
          "settings",
          "settings",
          `${fallbackTitle} 设置`,
          frameSource,
          granted,
          meta,
        );
      },
    }
    : undefined;

  return settingsModule ? { module, settingsModule } : { module };
}
