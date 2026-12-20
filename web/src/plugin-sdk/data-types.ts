export interface ProxyResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
  url: string;
  redirectTo?: string;
}

export interface ProxyRequestInit {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  /**
   * A credential name from `credentials:<name>`. The core injects the plaintext
   * into the outbound request; the plugin never sees the value.
   */
  credential?: string;
  credentialHeader?: string;
  credentialPrefix?: string;
}

export interface PluginBlobMeta {
  id: string;
  name: string;
  contentType: string;
  size: number;
  sha256: string;
  createdAt: string;
}

export interface PluginBlobData extends PluginBlobMeta {
  dataBase64: string;
}

export interface PluginBlobListResult {
  items: PluginBlobMeta[];
  totalBytes: number;
  quotaBytes: number;
  maxCount?: number;
}

export interface PluginNetDownloadInit {
  name?: string;
  contentType?: string;
  headers?: Record<string, string>;
  credential?: string;
  credentialHeader?: string;
  credentialPrefix?: string;
}

export interface PluginNetDownloadResult {
  status: number;
  headers: Record<string, string>;
  url: string;
  redirectTo?: string;
  blob?: PluginBlobMeta | null;
}
