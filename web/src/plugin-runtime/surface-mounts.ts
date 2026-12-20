import {
  PluginError,
  type Cleanup,
  type Disposable,
  type MainAreaDefinition,
  type PluginContext,
  type RightPanelDefinition,
  type SettingsSlotMountOptions,
  type SettingsSlotSection,
  type SlotElement,
  type SlotName,
} from "./context.js";
import { findComposerToolbarAnchor, findProviderFormAnchor, resolveSettingsSlotTarget } from "./contracts.js";
import type { createMountLifecycle } from "./mount-lifecycle.js";
import type { RuntimeOptions } from "./runtime-types.js";
import { Scope } from "./scope.js";

export const SETTINGS_SLOT_SECTIONS: ReadonlySet<SettingsSlotSection> = new Set([
  "account",
  "agent-permissions",
  "agent-subagent",
  "lab",
  "plugins",
  "general",
  "cache",
]);

type Render = (element: HTMLElement) => Cleanup | void;
type DynamicSlot = "composer-toolbar" | "provider-form" | "account-menu";
export interface DynamicSlotMount extends Disposable {
  slot: DynamicSlot;
  sync(): void;
}

interface MountHost {
  options: Pick<RuntimeOptions, "slots" | "settingsSlotHost" | "mainAreaHost" | "rightPanelHost">;
  dynamicSlotMounts: Set<DynamicSlotMount>;
  resolveDoc(): Document | null;
  ensureDocumentKitStyles(doc: Document | null | undefined): void;
  acquireFloatingLayer(): HTMLElement | null;
  cleanupFloatingLayerIfEmpty(layer: unknown): void;
}

export function createSurfaceMounts(
  id: string,
  scope: Scope,
  ownedContainers: Set<HTMLElement>,
  slots: SlotName[],
  host: MountHost,
  lifecycle: ReturnType<typeof createMountLifecycle>,
) {
  const { options, dynamicSlotMounts, resolveDoc, ensureDocumentKitStyles } = host;
  const { acquireFloatingLayer, cleanupFloatingLayerIfEmpty } = host;
  const { runMountRender, trackInitialMount, isLive } = lifecycle;

  // The host can replace a panel's element without replacing its registration.
  // Each render owns a separate scope and cannot release its successor.
  function hostedRender(
    label: string,
    getRender: () => Render,
    initial?: ReturnType<typeof trackInitialMount>,
  ) {
    let handle: Disposable | undefined;
    let activeRelease: (() => void) | undefined;
    function releaseCurrent() {
      activeRelease?.();
      activeRelease = undefined;
    }
    const render = (el: HTMLElement) => {
      releaseCurrent();
      if (initial) {
        initial.begin();
        ensureDocumentKitStyles(el.ownerDocument ?? resolveDoc());
      }
      ownedContainers.add(el);
      const childScope = new Scope();
      let released = false;
      const release = () => {
        if (released) return;
        released = true;
        if (activeRelease === release) activeRelease = undefined;
        ownedContainers.delete(el);
        childScope.dispose();
      };
      activeRelease = release;
      runMountRender(label, el, getRender(), childScope, () => {
        release();
        handle?.dispose();
      }, initial);
      return release;
    };
    return {
      render,
      releaseCurrent,
      attach(registered: Disposable) { handle = registered; },
    };
  }

  function mountPanel<D extends MainAreaDefinition | RightPanelDefinition, H extends Disposable>(
    label: "main-area" | "right-panel",
    definition: D,
    register: (wrapped: D) => H,
  ) {
    const panel = hostedRender(label, () => definition.render);
    let handle: H | undefined;
    let released = false;
    const dispose = scope.once(() => {
      released = true;
      const current = handle;
      handle = undefined;
      panel.releaseCurrent();
      current?.dispose();
    });
    panel.attach({ dispose });
    const mounted = register({ ...definition, render: (el: HTMLElement) => {
      if (!released) return panel.render(el);
    } });
    if (released) mounted.dispose();
    else handle = mounted;
    return { current: () => handle, dispose };
  }

  const mountSettingsSlot = (section: SettingsSlotSection, render: Render): Disposable => {
    if (!isLive()) return { dispose() {} };
    if (!slots.includes("settings-slot")) {
      throw new PluginError(403, "PLUGIN_CAPABILITY_DENIED", "插件没有挂载 settings-slot 的能力");
    }
    if (!SETTINGS_SLOT_SECTIONS.has(section)) {
      throw new PluginError(400, "PLUGIN_SETTINGS_SLOT_INVALID", `不支持的设置分区 ${String(section)}`);
    }
    if (options.settingsSlotHost) {
      const label = `settings-slot:${section}`;
      const initial = trackInitialMount(label);
      const panel = hostedRender(label, () => render, initial);
      const handle = options.settingsSlotHost.mount(id, section, panel.render);
      const wrappedHandle = {
        dispose: scope.once(() => {
          initial.stop();
          panel.releaseCurrent();
          handle.dispose();
          initial.settle();
        }),
      };
      panel.attach(wrappedHandle);
      return wrappedHandle;
    }

    const settingsSlotProvider = options.slots?.["settings-slot"];
    const doc = resolveDoc();
    let containerParent: SlotElement | Element | null = null;
    let anchor: Element | null = null;
    let isFallback = false;

    if (typeof settingsSlotProvider === "function") {
      containerParent = settingsSlotProvider() ?? null;
      if (!containerParent) {
        return { dispose: () => {} };
      }
    } else if (settingsSlotProvider && typeof settingsSlotProvider === "object") {
      containerParent = settingsSlotProvider as unknown as SlotElement;
    } else if (settingsSlotProvider === undefined && doc) {
      const fallbackCandidate = (options.slots?.settings?.() as Element | null) ?? null;
      const resolved = resolveSettingsSlotTarget(doc, section, fallbackCandidate);
      if (resolved) {
        containerParent = resolved.container;
        anchor = resolved.anchor ?? null;
        isFallback = resolved.fallback;
      }
    }

    if (!containerParent) {
      return { dispose: () => {} };
    }

    const ownerDoc = (containerParent as { ownerDocument?: Document }).ownerDocument ?? doc;
    if (!ownerDoc) {
      return { dispose: () => {} };
    }

    ensureDocumentKitStyles(ownerDoc);
    const container = ownerDoc.createElement("div");
    container.className = isFallback
      ? "ekdp-slot ekdp-slot-settings-slot ekdp-slot-settings-fallback"
      : "ekdp-slot ekdp-slot-settings-slot";
    container.dataset.ekdpPlugin = id;
    container.dataset.ekdpSettingsSlot = section;
    container.dataset.ekdpSlotFallback = String(isFallback);
    if (anchor && typeof (anchor as HTMLElement).after === "function") {
      (anchor as HTMLElement).after(container);
    } else {
      (containerParent as SlotElement).append(container);
    }

    return mountContainer(`settings-slot:${section}`, container, render);
  };

  function resolveAnchor(slot: DynamicSlot): SlotElement | null {
    const slotProvider = options.slots?.[slot];
    if (typeof slotProvider === "function") {
      return slotProvider() ?? null;
    }
    if (slotProvider && typeof slotProvider === "object") {
      return slotProvider as unknown as SlotElement;
    }
    if (slotProvider !== undefined) {
      return null;
    }
    const doc = resolveDoc();
    if (!doc) return null;
    if (slot === "composer-toolbar") {
      return findComposerToolbarAnchor(doc) as SlotElement | null;
    }
    if (slot === "provider-form") {
      return findProviderFormAnchor(doc) as SlotElement | null;
    }
    return (doc.querySelector?.(".user-menu") ?? null) as SlotElement | null;
  }

  function mountDynamic(slot: DynamicSlot, render: Render): Disposable {
    const initial = trackInitialMount(`dynamic-slot:${slot}`);
    let mountedAnchor: SlotElement | null = null;
    let container: HTMLElement | null = null;
    let childScope: Scope | null = null;
    let disposed = false;

    const unmountCurrent = () => {
      if (container) ownedContainers.delete(container);
      childScope?.dispose();
      childScope = null;
      container?.remove();
      container = null;
      mountedAnchor = null;
    };

    const release = () => {
      if (disposed) return;
      disposed = true;
      initial.stop();
      dynamicSlotMounts.delete(record);
      unmountCurrent();
      initial.settle();
    };

    const sync = () => {
      if (disposed) return;
      const anchor = resolveAnchor(slot);
      if (!anchor) {
        unmountCurrent();
        return;
      }
      const stillConnected = container
        ? (typeof container.isConnected === "boolean" ? container.isConnected : true)
        : false;
      if (container && stillConnected && mountedAnchor === anchor) {
        return;
      }
      initial.begin();
      unmountCurrent();
      ensureDocumentKitStyles((anchor as unknown as HTMLElement).ownerDocument ?? resolveDoc());
      const nextContainer = anchor.ownerDocument.createElement("div");
      nextContainer.className = `ekdp-slot ekdp-slot-${slot}`;
      nextContainer.dataset.ekdpPlugin = id;
      anchor.append(nextContainer);
      ownedContainers.add(nextContainer);
      const nextScope = new Scope();
      container = nextContainer;
      mountedAnchor = anchor;
      childScope = nextScope;
      runMountRender(slot, nextContainer, render, nextScope, release, initial);
    };

    const record = { slot, sync, dispose: release };
    dynamicSlotMounts.add(record);
    scope.add(release);
    sync();
    return { dispose: release };
  }

  function mountContainer(label: string, container: HTMLElement, render: Render, layer?: SlotElement): Disposable {
    ownedContainers.add(container);
    const childScope = new Scope();
    // The returned handle releases this one mount, not the whole plugin: a
    // plugin that mounts twice must be able to drop one surface and keep
    // the other, and the container has to leave the DOM either way.
    const release = () => {
      ownedContainers.delete(container);
      childScope.dispose();
      container.remove();
      if (layer) cleanupFloatingLayerIfEmpty(layer);
    };
    scope.add(release);
    runMountRender(label, container, render, childScope, release);
    return { dispose: release };
  }

  const mount = (slot: SlotName, render: Render, mountOptions?: SettingsSlotMountOptions): Disposable => {
    if (!isLive()) return { dispose() {} };
    if (slot === "settings-slot") return mountSettingsSlot(mountOptions?.section ?? "general", render);
    if (!slots.includes(slot)) {
      throw new PluginError(403, "PLUGIN_CAPABILITY_DENIED", `插件没有挂载 ${slot} 的能力`);
    }
    if (slot === "composer-toolbar" || slot === "provider-form" || slot === "account-menu") {
      return mountDynamic(slot, render);
    }
    let element: SlotElement | null = null;
    if (slot === "floating") {
      element = acquireFloatingLayer() as unknown as SlotElement | null;
    } else {
      element = options.slots[slot]?.() ?? null;
    }
    if (!element) {
      return { dispose: () => {} };
    }
    const container = element.ownerDocument.createElement("div");
    container.className = `ekdp-slot ekdp-slot-${slot}`;
    container.dataset.ekdpPlugin = id;
    if (slot === "floating") {
      container.style.pointerEvents = "auto";
    }
    element.append(container);
    return mountContainer(slot, container, render, slot === "floating" ? element : undefined);
  };

  function panels(granted: string[]): Pick<PluginContext, "mainArea" | "rightPanel"> {
    return {
      mainArea: granted.includes("ui:main-area") && options.mainAreaHost
        ? {
          mount(definition) {
            if (!isLive()) return { dispose() {}, setWidth() {}, width: () => 0 };
            const { current, dispose } = mountPanel("main-area", definition, wrapped => options.mainAreaHost!.mount(id, wrapped));
            return { dispose, setWidth: px => current()?.setWidth(px), width: () => current()?.width() ?? 0 };
          },
        }
        : undefined,
      rightPanel: granted.includes("ui:right-panel") && options.rightPanelHost
        ? {
          mount(definition) {
            if (!isLive()) return { dispose() {}, open() {}, close() {}, open_: false };
            const { current, dispose } = mountPanel("right-panel", definition, wrapped => options.rightPanelHost!.mount(id, wrapped));
            return {
              dispose,
              open: () => current()?.open(),
              close: () => current()?.close(),
              get open_() { return current()?.open_ ?? false; },
            };
          },
        }
        : undefined,
    };
  }

  return { mount, mountSettingsSlot, panels };
}
