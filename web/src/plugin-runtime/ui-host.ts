import { PluginError, type Disposable, type PluginContext, type PluginTheme, type SlotName } from "./context.js";
import type { DecorationHub, DecorationTarget } from "./decoration.js";
import type { RuntimeOptions } from "./runtime-types.js";
import type { Scope } from "./scope.js";
import type { DynamicSlotMount } from "./surface-mounts.js";
import { defaultTheme } from "./theme.js";
import { watchHostTheme } from "./theme-watch.js";
import { ensureUIKitStyles, type UIKitOverlayMountResult, type UIKitStylesHandle } from "./ui/kit.js";

/** Maps a granted capability to the slot it unlocks. */
const SLOT_CAPABILITY: Record<SlotName, string> = {
  sidebar: "ui:sidebar",
  settings: "ui:settings",
  thinking: "ui:thinking",
  message: "ui:message",
  floating: "ui:floating",
  "settings-slot": "ui:settings-slot",
  "composer-toolbar": "ui:composer-toolbar",
  "provider-form": "ui:provider-form",
  "account-menu": "ui:floating",
};

export function grantedSlots(granted: string[]): SlotName[] {
  return (Object.keys(SLOT_CAPABILITY) as SlotName[]).filter(slot => granted.includes(SLOT_CAPABILITY[slot]));
}

export function createDecorator(
  hub: DecorationHub,
  granted: string[],
  scope: Scope,
  report: (error: unknown, message: string) => void,
): PluginContext["ui"]["decorate"] {
  return function decorate(target, decorator, decoratorOptions) {
    const slot = target as DecorationTarget;
    if (!granted.includes(SLOT_CAPABILITY[slot])) {
      throw new PluginError(403, "PLUGIN_CAPABILITY_DENIED", `插件没有装饰 ${slot} 的能力`);
    }
    const onError = (error: unknown) => report(error, `装饰 ${slot} 失败`);
    return hub.register(
      slot,
      (block, info) => {
        try {
          return decorator(block, info);
        } catch (error) {
          onError(error);
          throw error;
        }
      },
      scope,
      onError,
      decoratorOptions?.includeEnhanced === true,
    );
  };
}

export function ensureFloatingLayer(doc?: Document | null): HTMLElement | null {
  const targetDoc = doc ?? (typeof document !== "undefined" ? document : null);
  if (!targetDoc || !targetDoc.body) return null;
  const existing = targetDoc.querySelector?.("#ekdp-floating-layer") as HTMLElement | null;
  const layer = existing ?? targetDoc.createElement("div");
  if (!existing) {
    layer.id = "ekdp-floating-layer";
    layer.className = "ekdp-floating-layer";
    layer.setAttribute?.("data-ekdp-floating-layer", "true");
    layer.setAttribute?.("data-ekdp-managed", "true");
  }
  layer.style.position = "fixed";
  layer.style.inset = "0";
  layer.style.pointerEvents = "none";
  layer.style.zIndex = "9000";
  if (!existing) targetDoc.body.append(layer);
  return layer;
}

export function createUIHost(options: RuntimeOptions) {
  const theme = options.theme ?? defaultTheme;
  const resolveDoc = (): Document | null => options.document ?? (typeof document !== "undefined" ? document : null);
  const docStyleHandles = new Map<Document, UIKitStylesHandle>();
  const activeFloatingLayers = new Set<HTMLElement>();
  const dynamicSlotMounts = new Set<DynamicSlotMount>();
  let floatingZIndexSeq = 9500;
  let floatingOverlayCount = 0;
  const themeSubscribers = new Set<(current: PluginTheme) => void>();
  let themeWatch: Disposable | undefined;
  let themeSignature = "";

  function subscribeTheme(owner: Scope, listener: (current: PluginTheme) => void): Disposable {
    if (!themeWatch) {
      themeSignature = JSON.stringify(theme());
      themeWatch = watchHostTheme(resolveDoc(), () => {
        const current = theme();
        const nextSignature = JSON.stringify(current);
        if (nextSignature === themeSignature) return;
        themeSignature = nextSignature;
        for (const subscriber of [...themeSubscribers]) {
          if (!themeSubscribers.has(subscriber)) continue;
          try { subscriber({ scheme: current.scheme, tokens: { ...current.tokens } }); } catch {}
        }
      });
    }
    const subscription = (current: PluginTheme) => listener(current);
    themeSubscribers.add(subscription);
    const handle = { dispose() {
      if (!themeSubscribers.delete(subscription) || themeSubscribers.size) return;
      themeWatch?.dispose();
      themeWatch = undefined;
    } };
    owner.add(handle);
    return handle;
  }

  function ensureDocumentKitStyles(doc: Document | null | undefined): void {
    if (!doc || docStyleHandles.has(doc)) return;
    docStyleHandles.set(doc, ensureUIKitStyles(doc, { cssText: options.kitStylesText, theme }));
  }

  function cleanupFloatingLayerIfEmpty(layer: unknown): void {
    const el = layer as HTMLElement | null | undefined;
    if (!el) return;
    const childCount = el.children?.length ?? el.childNodes?.length ?? 0;
    if (childCount !== 0) return;
    if (activeFloatingLayers.delete(el)) el.remove?.();
    if (floatingOverlayCount === 0) floatingZIndexSeq = 9500;
  }

  function acquireFloatingLayer(): HTMLElement | null {
    const provider = options.slots?.floating;
    let layer: HTMLElement | null;
    if (typeof provider === "function") {
      layer = (provider() as unknown as HTMLElement | null | undefined) ?? null;
    } else if (provider && typeof provider === "object") {
      layer = provider as unknown as HTMLElement;
    } else if (provider === undefined) {
      layer = ensureFloatingLayer(resolveDoc());
    } else {
      layer = null;
    }
    if (!layer) return null;
    ensureDocumentKitStyles(layer.ownerDocument ?? resolveDoc());
    if (layer.getAttribute?.("data-ekdp-managed") === "true" && layer.getAttribute?.("data-ekdp-floating-layer") === "true") {
      activeFloatingLayers.add(layer);
    }
    return layer;
  }

  function isOwnedContainer(ownedContainers: Set<HTMLElement>, candidate: HTMLElement | null | undefined): boolean {
    if (!candidate) return false;
    const doc = candidate.ownerDocument ?? resolveDoc();
    if (doc && (candidate === doc.body || candidate === doc.documentElement)) return false;
    if (ownedContainers.has(candidate)) return true;
    for (const root of ownedContainers) {
      if (typeof root.contains === "function" && root.contains(candidate)) return true;
      let cursor: HTMLElement | null | undefined = candidate.parentElement;
      while (cursor) {
        if (cursor === root) return true;
        cursor = cursor.parentElement;
      }
    }
    return false;
  }

  function mountPluginOverlay(
    pluginId: string,
    granted: string[],
    ownedContainers: Set<HTMLElement>,
    overlay: HTMLElement,
    meta: { kind: "drawer" | "modal"; title: string; target?: HTMLElement | null },
  ): UIKitOverlayMountResult {
    if (meta.target) {
      if (!isOwnedContainer(ownedContainers, meta.target)) {
        throw new PluginError(
          403,
          "PLUGIN_CAPABILITY_DENIED",
          "插件只能将弹窗或抽屉挂载到自身受管容器内，禁止直接写入宿主或 document.body",
        );
      }
      ensureDocumentKitStyles(meta.target.ownerDocument ?? resolveDoc());
      meta.target.append(overlay);
      return {
        container: meta.target,
        dispose() {
          overlay.remove?.();
        },
      };
    }
    if (!granted.includes("ui:floating")) {
      throw new PluginError(
        403,
        "PLUGIN_CAPABILITY_DENIED",
        `插件没有 ui:floating 能力，无法在宿主浮层创建 ${meta.kind}`,
      );
    }
    const layer = acquireFloatingLayer();
    if (!layer || !layer.ownerDocument) {
      throw new PluginError(409, "PLUGIN_FLOATING_UNAVAILABLE", "当前宿主没有可用的浮层容器");
    }
    const wrapper = layer.ownerDocument.createElement("div");
    wrapper.className = "ekdp-slot ekdp-slot-floating ekdp-kit-overlay-host";
    wrapper.dataset.ekdpPlugin = pluginId;
    wrapper.dataset.ekdpOverlayKind = meta.kind;
    wrapper.style.pointerEvents = "auto";
    wrapper.style.position = "fixed";
    wrapper.style.inset = "0";
    const zIndex = floatingZIndexSeq;
    floatingZIndexSeq += 1;
    floatingOverlayCount += 1;
    wrapper.style.zIndex = String(zIndex);
    overlay.style.zIndex = String(zIndex);
    wrapper.append(overlay);
    layer.append(wrapper);
    let released = false;
    return {
      container: wrapper,
      dispose() {
        if (released) return;
        released = true;
        floatingOverlayCount = Math.max(0, floatingOverlayCount - 1);
        overlay.remove?.();
        wrapper.remove?.();
        cleanupFloatingLayerIfEmpty(layer);
      },
    };
  }

  function syncSlots(slot?: SlotName): void {
    if (dynamicSlotMounts.size === 0) return;
    for (const record of [...dynamicSlotMounts]) {
      if (!slot || record.slot === slot) record.sync();
    }
  }

  return {
    theme,
    subscribeTheme,
    resolveDoc,
    mountPluginOverlay,
    mountHost: {
      options, dynamicSlotMounts, resolveDoc, ensureDocumentKitStyles, acquireFloatingLayer, cleanupFloatingLayerIfEmpty,
    },
    syncSlots,
    disposeSlots() {
      for (const record of [...dynamicSlotMounts]) record.dispose();
      dynamicSlotMounts.clear();
    },
    disposeLayersAndStyles() {
      for (const layer of [...activeFloatingLayers]) cleanupFloatingLayerIfEmpty(layer);
      activeFloatingLayers.clear();
      for (const styleHandle of docStyleHandles.values()) styleHandle.dispose();
      docStyleHandles.clear();
    },
  };
}
