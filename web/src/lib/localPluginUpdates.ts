import { coreRequest, type PluginPreview, type PluginRecord } from "../api";

export interface LocalPluginUpdate {
  id: string;
  name: string;
  version: string;
  revision: number;
  bundled: boolean;
  enabled: boolean;
  root?: string;
  preview?: PluginPreview;
  changed: boolean;
  review: boolean;
  granted?: string[];
  problem?: string;
}

interface LocalUpdateList {
  items: LocalPluginUpdate[];
  warnings?: string[];
}

export function checkLocalUpdates() {
  return coreRequest<LocalUpdateList>("/plugins/updates/local", { method: "POST", body: {} });
}

export function bindLocalSource({ id, revision }: LocalPluginUpdate, root: string) {
  return coreRequest<void>("/plugins/updates/local-source", { method: "POST", body: { id, revision, root } });
}

export function applyLocalUpdate(row: LocalPluginUpdate, capabilities?: string[], confirmPrivileged?: boolean) {
  const { id, revision, root, preview } = row;
  return coreRequest<PluginRecord>("/plugins/updates/local-apply", {
    method: "POST",
    body: { id, revision, root, packageDigest: preview?.packageDigest, capabilities, confirmPrivileged },
  });
}
