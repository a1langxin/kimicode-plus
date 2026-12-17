import { actionAllowed, type Bridge } from "./bridge.js";
import {
  PluginError,
  type AttachmentPick,
  type BridgeCallOptions,
  type PluginBlobData,
  type PluginBlobListResult,
  type PluginBlobMeta,
  type PluginContext,
  type PluginNetDownloadInit,
  type PluginNetDownloadResult,
} from "./context.js";

function bytesToBase64(bytes: Uint8Array): string {
  // Chunked so a large file cannot blow the argument limit of String.fromCharCode.
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  }
  return btoa(binary);
}

export function createAttachmentsApi(bridge: Bridge): NonNullable<PluginContext["attachments"]> {
  const attachments = {
    async pick(): Promise<{ files: AttachmentPick[]; batch: string }> {
      const input = document.createElement("input");
      input.type = "file";
      input.multiple = true;
      try {
        const selected = new Promise<File[]>(resolve => {
          input.addEventListener("change", () => resolve(Array.from(input.files ?? [])), { once: true });
          input.addEventListener("cancel", () => resolve([]), { once: true });
        });
        input.click();
        const files = await selected;
        return files.length ? await attachments.stage(files) : { files: [], batch: "" };
      } finally {
        input.remove();
      }
    },
    /**
     * Stages files the user dropped. A renderer only holds the File object,
     * so the bytes go to the core, which writes them under its own staging
     * root and returns the paths `send` accepts. The batch is removed with
     * the send; a caller that stages and never sends leaves it to the TTL
     * sweep.
     */
    async stage(files: ArrayLike<File>): Promise<{ files: AttachmentPick[]; batch: string }> {
      const list = Array.from(files ?? []);
      if (!list.length) throw new PluginError(400, "PLUGIN_ATTACHMENT_EMPTY", "没有选择附件");
      const payload = [];
      for (const file of list) {
        if (!(file instanceof Blob)) throw new PluginError(400, "PLUGIN_ATTACHMENT_INVALID", "只能暂存拖入的文件");
        payload.push({ name: file.name, data: await bytesToBase64(new Uint8Array(await file.arrayBuffer())) });
      }
      return bridge.call<{ files: AttachmentPick[]; batch: string }>("attachments.stage", { files: payload });
    },
    release(batch: string): Promise<{ released: boolean }> {
      return bridge.call("attachments.release", { batch });
    },
    /**
     * The whole drop interaction a plugin's own surface needs: refuse the
     * browser default so the web view does not open the file, read the
     * dropped File objects and stage them. Called from a `drop` listener; a
     * drop with no files is refused locally instead of staging nothing.
     */
    async stageFromDrop(event: DragEvent): Promise<{ files: AttachmentPick[]; batch: string }> {
      event.preventDefault();
      if (!event.dataTransfer?.files?.length) {
        throw new PluginError(400, "PLUGIN_ATTACHMENT_EMPTY", "没有可暂存的拖入文件");
      }
      return attachments.stage(event.dataTransfer.files);
    },
    async send(input: { id: string; text: string; paths: string[]; mode?: "normal" | "plan" | "tower" | "inherit"; batch?: string }) {
      return bridge.call("attachments.send", input);
    },
  };
  return attachments;
}

export function createNetworkApi(bridge: Bridge, granted: string[]): PluginContext["net"] {
  return {
    fetch: (url, init, callOptions) => bridge.fetch(url, init, callOptions),
    ...(actionAllowed("net.download", granted)
      ? {
        download: (url: string, init?: PluginNetDownloadInit, callOptions?: BridgeCallOptions): Promise<PluginNetDownloadResult> =>
          bridge.download(url, init, callOptions),
      }
      : {}),
  };
}

function decodeStoredValue<T>(value: unknown): T {
  // The core may return JSON text. Decoding preserves numbers, booleans and null.
  return typeof value === "string" ? JSON.parse(value) as T : value as T;
}

export function createStorageApi(bridge: Bridge, granted: string[]): PluginContext["storage"] {
  const blobsApi = granted.includes("storage:blob")
    ? {
      put(input: { name: string; contentType: string; dataBase64: string }, callOptions?: BridgeCallOptions): Promise<PluginBlobMeta> {
        return bridge.call<PluginBlobMeta>("storage.blob.put", input, callOptions);
      },
      get(blobId: string, callOptions?: BridgeCallOptions): Promise<PluginBlobData> {
        return bridge.call<PluginBlobData>("storage.blob.get", { id: blobId }, callOptions);
      },
      delete(blobId: string, callOptions?: BridgeCallOptions): Promise<{ deleted: boolean }> {
        return bridge.call<{ deleted: boolean }>("storage.blob.delete", { id: blobId }, callOptions);
      },
      list(prefix = "", callOptions?: BridgeCallOptions): Promise<PluginBlobListResult> {
        return bridge.call<PluginBlobListResult>("storage.blob.list", { prefix }, callOptions);
      },
      importZip(input: { dataBase64: string; prefix?: string }, callOptions?: BridgeCallOptions): Promise<{ items: PluginBlobMeta[]; totalBytes: number; quotaBytes: number }> {
        return bridge.call<{ items: PluginBlobMeta[]; totalBytes: number; quotaBytes: number }>("storage.blob.importZip", input, callOptions);
      },
    }
    : undefined;

  return {
    async get<T>(key: string, callOptions?: BridgeCallOptions) {
      const result = await bridge.call<{ value: unknown; found: boolean }>("storage.get", { key }, callOptions);
      if (!result.found) return undefined;
      return decodeStoredValue<T>(result.value);
    },
    async set(key, value, callOptions?: BridgeCallOptions) {
      await bridge.call("storage.set", { key, value }, callOptions);
    },
    async delete(key, callOptions?: BridgeCallOptions) {
      await bridge.call("storage.delete", { key }, callOptions);
    },
    async list(prefix = "", callOptions?: BridgeCallOptions) {
      const result = await bridge.call<{ keys: string[] }>("storage.list", { prefix }, callOptions);
      return result.keys;
    },
    async claimLease(key: string, owner: string, ttlMs: number, callOptions?: BridgeCallOptions) {
      return bridge.call<{ acquired: boolean; owner?: string; expiresAt?: number }>("storage.lease", { op: "claim", key, owner, ttlMs }, callOptions);
    },
    async renewLease(key: string, owner: string, ttlMs: number, callOptions?: BridgeCallOptions) {
      return bridge.call<{ renewed: boolean; owner?: string; expiresAt?: number }>("storage.lease", { op: "renew", key, owner, ttlMs }, callOptions);
    },
    async releaseLease(key: string, owner: string, callOptions?: BridgeCallOptions) {
      return bridge.call<{ released: boolean; owner?: string; expiresAt?: number }>("storage.lease", { op: "release", key, owner }, callOptions);
    },
    async compareAndSet<T = unknown>(key: string, expected: unknown, value: unknown, callOptions?: BridgeCallOptions) {
      const params = expected === undefined
        ? { key, expectedExists: false, value }
        : { key, expectedExists: true, expected, value };
      const result = await bridge.call<{ swapped: boolean; found: boolean; current?: unknown }>("storage.cas", params, callOptions);
      if (!result.found) return { swapped: Boolean(result.swapped), found: false };
      const current = decodeStoredValue<T | undefined>(result.current);
      return { swapped: Boolean(result.swapped), found: true, current };
    },
    ...(blobsApi ? { blobs: blobsApi } : {}),
  };
}
