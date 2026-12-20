import { PluginError, type BridgeCallOptions, type PluginContext } from "./context.js";

export type PluginAssetReader = (
  id: string, path: string, options?: BridgeCallOptions,
) => Promise<{ source: string; encoding?: "utf8" | "base64" }>;

const mimeTypePattern = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+\/[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;

function normalizePath(rawPath: string): string {
  const path = typeof rawPath === "string" ? rawPath.trim() : "";
  if (!path.startsWith("assets/") || path.includes("..") || /[\\?#:%\u0000-\u001f\u007f]/.test(path)
    || path.split("/").some(segment => !segment || segment === ".")) {
    throw new PluginError(400, "PLUGIN_ASSET_INVALID_PATH", "插件静态资源路径必须位于 assets/ 目录内");
  }
  return path;
}

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = "";
  for (let offset = 0; offset < bytes.length; offset += 8192) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
  }
  return btoa(binary);
}

export function createAssetApi(
  reader: PluginAssetReader | undefined,
  id: string,
  lifetime: AbortSignal,
  isLive: () => boolean,
): PluginContext["assets"] {
  if (!reader) return undefined;
  const assertLive = () => {
    if (!isLive() || lifetime.aborted) throw new PluginError(409, "PLUGIN_DISABLED", "插件已停用");
  };
  const read = async (path: string, options?: BridgeCallOptions) => {
    const signal = options?.signal ? AbortSignal.any([lifetime, options.signal]) : lifetime;
    try {
      signal.throwIfAborted();
      const loaded = await reader(id, path, { ...options, signal });
      signal.throwIfAborted();
      return loaded;
    } finally {
      assertLive();
    }
  };
  return {
    async readText(path, options) {
      assertLive();
      const { source, encoding } = await read(normalizePath(path), options);
      if (encoding === "base64") {
        throw new PluginError(415, "PLUGIN_ASSET_BINARY", "该资源为二进制文件，请使用 readDataURL 读取");
      }
      return source;
    },
    async readDataURL(path, mimeType, options) {
      assertLive();
      const normalized = normalizePath(path);
      const mime = typeof mimeType === "string" ? mimeType.trim() : "";
      if (!mimeTypePattern.test(mime)) throw new PluginError(400, "PLUGIN_ASSET_INVALID_MIME", "MIME 类型无效");
      const { source, encoding } = await read(normalized, options);
      return `data:${mime};base64,${encoding === "base64" ? source : toBase64(source)}`;
    },
  };
}
