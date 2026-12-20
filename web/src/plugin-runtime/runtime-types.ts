import type {
  BridgeCallOptions,
  BrowserHost,
  Disposable,
  EntryMountHost,
  LayoutHost,
  MainAreaHost,
  PluginContributes,
  PluginExecutionMode,
  PluginIdentity,
  PluginModule,
  PluginTheme,
  ResizeHudOptions,
  ResizeHudResult,
  RightPanelHost,
  RuntimeRequest,
  SettingsModule,
  SettingsSlotHost,
  SidebarNavHost,
  SlotElement,
  SlotName,
} from "./context.js";
import type { PluginAssetReader } from "./asset-api.js";
import type { FaultDecision, PluginFaultBreaker } from "./fault-breaker.js";
import type { SandboxUserActionRequest } from "./sandbox.js";

/**
 * One runtime serves every installed plugin in this renderer. Slot mount points
 * are registered once by the host, and a plugin only receives the ones its grant
 * covers; an ungranted slot is refused by the runtime as well as by the core, so
 * a manifest/consent mismatch cannot end in a silent permission escalation.
 */
export interface SlotHost {
  mount(slot: SlotName, element: HTMLElement): Disposable;
}

export interface PluginInstallOptions {
  id: string;
  version: string;
  apiVersion?: number;
  revision?: number | string;
  granted: string[];
  token: string;
  contributes?: PluginContributes;
  activationEvents?: readonly string[];
  executionMode?: PluginExecutionMode;
  frameSource?: string;
}

export interface LazyPluginRegistration {
  id: string;
  version: string;
  apiVersion?: number;
  revision?: number | string;
  granted: string[];
  token?: string;
  resolveToken?: () => Promise<string>;
  contributes?: PluginContributes;
  activationEvents?: readonly string[];
  executionMode?: PluginExecutionMode;
  frameSource?: string;
  load: () => Promise<{ module?: PluginModule; token?: string; frameSource?: string }>;
}

export interface RuntimeOptions {
  /** Slot element providers, keyed by slot. A missing slot is simply unavailable. */
  slots: Partial<Record<SlotName, () => SlotElement | null>>;
  /** Transport for core requests. The runtime never calls fetch directly. */
  request: RuntimeRequest;
  host?: { version?: string; features?: readonly string[] };
  theme?: () => PluginTheme;
  /** Optional explicit document for headless tests or isolated containers. */
  document?: Document;
  /** Full UI Kit CSS text injected into light DOM when host slots mount. */
  kitStylesText?: string;
  surface?: "host" | "popout";
  instanceId?: string;
  platformLimitations?: PluginIdentity["platformLimitations"];
  /** Optional shared fault breaker so host and runtime maintain one circuit-breaker state. */
  faultBreaker?: PluginFaultBreaker;
  /** Called for every failure the runtime isolates from the rest of the page. */
  onError?: (id: string, error: unknown) => void;
  /** Called after the fault breaker evaluates a non-passive plugin error. */
  onFault?: (
    id: string,
    error: unknown,
    decision: FaultDecision,
    meta?: { token?: string; revision?: number | string },
  ) => void;
  /** Called when the fault breaker trips and automatically deactivates the plugin. */
  onFaultTrip?: (id: string, error: unknown, decision: FaultDecision) => void;
  /** Called after a plugin finishes activate() and reports readiness to the core. */
  onActivated?: (id: string, info: { token: string; revision?: number | string }) => void | Promise<void>;
  /** Called when the core indicates a plugin sync is required (for example after rollback). */
  onSyncRequired?: (reason?: string, detail?: unknown) => void | Promise<void>;
  /**
   * API v2 host surfaces. Each one is optional: a renderer that does not provide
   * a surface simply refuses the matching call, which keeps the runtime usable in
   * tests and in a plain browser preview.
   */
  entryHost?: EntryMountHost;
  sidebarNavHost?: SidebarNavHost;
  mainAreaHost?: MainAreaHost;
  rightPanelHost?: RightPanelHost;
  layoutHost?: LayoutHost;
  settingsSlotHost?: SettingsSlotHost;
  browserHost?: BrowserHost;
  /** File picker for host surfaces that provide one; `attachments.pick` uses a renderer file input. */
  pickFiles?: () => Promise<Array<{ path: string; name: string }>>;
  /** Native directory picker for workspace/project selection. */
  pickDirectory?: (options?: { title?: string; defaultPath?: string }) => Promise<string | null>;
  /** Navigates to the official settings dialog (optional tab key such as "general"). */
  openSettings?: (tab?: string) => Promise<void>;
  openSession?: (id: string, callOptions?: BridgeCallOptions) => Promise<void>;
  activeSession?: () => string;
  readAsset?: PluginAssetReader;
  authorizeSandboxUserAction?: (request: SandboxUserActionRequest) => Promise<boolean> | boolean;
  windowHost?: {
    popout(pluginId: string): Promise<void>;
    close(): Promise<void>;
    openHud?(pluginId: string): Promise<void>;
    closeHud?(pluginId: string): Promise<void>;
    setAlwaysOnTop?(pinned: boolean): Promise<boolean>;
    getAlwaysOnTop?(): Promise<boolean>;
    resizeHud?(height: number, options?: ResizeHudOptions): Promise<ResizeHudResult | void>;
  };
  commandHost?: {
    register(pluginId: string, name: string, token?: string): Promise<unknown>;
    unregister(pluginId: string, name: string, token?: string): Promise<unknown>;
    invoke(pluginId: string, name: string, args: unknown, token?: string): Promise<unknown>;
  };
  /** Retry backoff delays (ms) when `report.ready` fails transiently. */
  readyRetryDelaysMs?: readonly number[];
  /** Deadline (ms) for plugin module load, activate() and initial async mounts. Defaults to 15000. */
  activationTimeoutMs?: number;
}

export interface ActivePlugin {
  id: string;
  theme(): PluginTheme;
  /**
   * Mounts the plugin's settings module (and/or declarative settingsSchema) into a
   * container the caller owns. The returned handle disposes the module and empties
   * the container, so a detail page that closes cannot leave either a live scope
   * or stale nodes behind.
   */
  mountSettings(
    module: SettingsModule | null | undefined,
    element: HTMLElement,
    options?: { signal?: AbortSignal },
  ): Promise<Disposable>;
  dispose(): void;
}
