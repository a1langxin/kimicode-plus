import { desktopAction } from "../api.js";

export interface ExtBridgeModel {
  id: string;
  displayName?: string;
  providerLabel?: string;
  protocol?: string;
  isKimiCode?: boolean;
}

export interface ExtBridgeState {
  enabled: boolean;
  port: number;
  targetModelId: string;
  overrideQuickActions: boolean;
  overrideOfficial: boolean;
  injectModels: boolean;
  hideOfficialModels?: boolean;
  modelSyncMode?: "all" | "selected";
  selectedModelIds?: string[];
  autoSystemProxy: boolean;
  recommendedModelId?: string;
  models: ExtBridgeModel[];
  runtime?: {
    running?: boolean;
    port?: number;
    modelsConfigRev?: number;
    modelsSyncedRev?: number;
    modelsSyncedAt?: number;
    cert?: { exists?: boolean; trusted?: boolean };
    systemProxy?: {
      supported?: boolean;
      active?: boolean;
      ownService?: boolean;
      configuredUrl?: string;
      conflictPac?: boolean;
      conflictPacUrl?: string;
      chainedProxy?: string;
      siblingOwner?: { appId?: string; appName?: string; alive?: boolean } | null;
    };
    interceptedRequests?: number;
    passthroughRequests?: number;
    lastError?: string;
    lastModel?: string;
  };
}

export interface ExtBridgeActionResponse {
  ok: boolean;
  state: ExtBridgeState;
  takeover?: { ok?: boolean; warning?: string };
  systemProxy?: ExtBridgeState["runtime"] extends infer R ? (R extends { systemProxy?: infer S } ? S : never) : never;
}

export function extBridgeStatus(): Promise<ExtBridgeState> {
  return desktopAction<ExtBridgeState>("extbridge.status");
}

export function extBridgeSave(patch: Record<string, unknown>): Promise<ExtBridgeActionResponse> {
  return desktopAction<ExtBridgeActionResponse>("extbridge.save", patch);
}

export function extBridgeTakeover(patch: Record<string, unknown>): Promise<ExtBridgeActionResponse> {
  return desktopAction<ExtBridgeActionResponse>("extbridge.takeover", patch);
}

export const extBridgeApi = {
  status: () => desktopAction<ExtBridgeState>("extbridge.status"),
  save: (patch: Record<string, unknown>) => desktopAction<ExtBridgeActionResponse>("extbridge.save", patch),
  takeover: (patch: Record<string, unknown>) => desktopAction<ExtBridgeActionResponse>("extbridge.takeover", patch),
};
