const HTTP_STATUS_TEXT = {
  200: 'OK',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  409: 'Conflict',
  422: 'Unprocessable Entity',
  500: 'Internal Server Error',
  502: 'Bad Gateway',
  503: 'Service Unavailable',
  504: 'Gateway Timeout',
};

function isLoopbackHost(hostname) {
  const host = String(hostname || '').toLowerCase();
  return host === '127.0.0.1' || host === 'localhost' || host === '[::1]' || host === '::1';
}

function urlText(raw) {
  if (typeof raw === 'string') return raw.trim();
  if (typeof URL === 'function' && raw instanceof URL) return raw.href;
  return '';
}

function readLocation() {
  try {
    return globalThis.location || (typeof window !== 'undefined' ? window.location : null);
  } catch {
    return null;
  }
}

function readQueryOrigin() {
  const loc = readLocation();
  try {
    let search = typeof loc?.search === 'string' ? loc.search : '';
    if (!search && typeof loc?.href === 'string') search = new URL(loc.href).search;
    if (!search) return '';
    if (typeof URLSearchParams === 'function') return new URLSearchParams(search).get('kimi_origin') || '';
    const qs = search.startsWith('?') ? search : `?${search}`;
    return new URL(`http://localhost/${qs}`).searchParams.get('kimi_origin') || '';
  } catch {
    return '';
  }
}

function readSessionStorageOrigin() {
  try {
    const storage = globalThis.sessionStorage || (typeof window !== 'undefined' ? window.sessionStorage : null);
    return storage?.getItem?.('kimi-desktop-server-origin') || '';
  } catch {
    return '';
  }
}

function parseOfficialBase(raw, originOnly = false) {
  const text = urlText(raw);
  if (!text) return null;
  let parsed;
  try {
    parsed = new URL(text);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  if (!isLoopbackHost(parsed.hostname)) return null;
  if (originOnly) return { origin: parsed.origin, basePath: '' };
  const basePath = parsed.pathname.replace(/\/v1\/?$/, '').replace(/\/$/, '');
  return { origin: parsed.origin, basePath };
}

export function createOfficialRequest(officialOrigin, excludeOrigins, getInstallExcludeOrigins) {
  function resolveOfficialBase() {
    if (officialOrigin !== undefined && officialOrigin !== null) {
      return parseOfficialBase(typeof officialOrigin === 'function' ? officialOrigin() : officialOrigin);
    }
    const queryOrigin = readQueryOrigin();
    if (queryOrigin && queryOrigin.trim()) return parseOfficialBase(queryOrigin);
    const storedOrigin = readSessionStorageOrigin();
    if (storedOrigin && storedOrigin.trim()) return parseOfficialBase(storedOrigin);
    const loc = readLocation();
    return parseOfficialBase(loc?.origin, true) || parseOfficialBase(loc?.href, true);
  }

  function resolveExcludedOrigins() {
    const excluded = new Set();
    for (const source of [excludeOrigins, getInstallExcludeOrigins()]) {
      const rawList = typeof source === 'function' ? source() : source;
      if (!rawList) continue;
      for (const item of rawList) {
        const text = urlText(item);
        if (!text) continue;
        try {
          const parsed = new URL(text);
          if (parsed.origin && parsed.origin !== 'null') excluded.add(parsed.origin);
        } catch {}
      }
    }
    return excluded;
  }

  function parseOfficialApiRequest(input, init, openingOrigin = '') {
    const method = String(init?.method ?? (input && typeof input === 'object' ? input.method : '') ?? 'GET').toUpperCase();
    const official = resolveOfficialBase();
    if (!official || official.basePath) return null;
    const rawUrl = urlText(input) || (typeof input?.url === 'string' ? input.url : '');
    if (!rawUrl) return null;
    let parsed;
    try {
      const loc = readLocation();
      const base = typeof loc?.href === 'string' && loc.href ? loc.href : undefined;
      try {
        parsed = base ? new URL(rawUrl, base) : new URL(rawUrl);
      } catch {
        parsed = new URL(rawUrl);
      }
    } catch {
      return null;
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (parsed.origin !== official.origin && parsed.origin !== openingOrigin) return null;
    if (resolveExcludedOrigins().has(parsed.origin)) return null;
    return { method, origin: parsed.origin, pathname: parsed.pathname };
  }

  return { resolveOfficialBase, parseOfficialApiRequest };
}

export function abortReason(signal) {
  if (signal?.reason !== undefined) return signal.reason;
  if (typeof DOMException === 'function') return new DOMException('The operation was aborted.', 'AbortError');
  return Object.assign(new Error('The operation was aborted.'), { name: 'AbortError' });
}

export function raceWithSignal(promise, signal) {
  if (!signal) return promise;
  if (signal.aborted) {
    Promise.resolve(promise).catch(() => {});
    return Promise.reject(abortReason(signal));
  }
  let onAbort;
  const abortPromise = new Promise((_, reject) => {
    onAbort = () => reject(abortReason(signal));
    signal.addEventListener('abort', onAbort, { once: true });
  });
  const guarded = Promise.resolve(promise);
  guarded.catch(() => {});
  return Promise.race([guarded, abortPromise]).finally(() => {
    signal.removeEventListener('abort', onAbort);
  });
}

export function createDaemonJsonResponse(status, bodyObj) {
  const statusText = HTTP_STATUS_TEXT[status] || (status >= 200 && status < 300 ? 'OK' : 'Error');
  const bodyStr = JSON.stringify(bodyObj);
  if (typeof Response === 'function') {
    return new Response(bodyStr, {
      status,
      statusText,
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  }
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText,
    headers: {
      get: key => (String(key).toLowerCase() === 'content-type' ? 'application/json; charset=utf-8' : null),
      [Symbol.iterator]: function* () {
        yield ['content-type', 'application/json; charset=utf-8'];
      },
    },
    clone() { return this; },
    text: async () => bodyStr,
    json: async () => JSON.parse(bodyStr),
  };
}

export function createSaveErrorResponse(err) {
  const status = Number.isInteger(err?.status) && err.status >= 400 && err.status < 600 ? err.status : 503;
  const kapCode = Number.isInteger(err?.kapCode) ? err.kapCode : status === 409 ? 40900 : 50300;
  const msg = String(err?.message || '无法读取或合并最新增强模型配置，已中止保存，请重试。');
  return createDaemonJsonResponse(status, { code: kapCode, msg, data: null });
}

export async function readFetchJSON(input, init, signal) {
  if (signal?.aborted) throw abortReason(signal);
  try {
    if (typeof init?.body === 'string') return JSON.parse(init.body);
    if (init?.body == null && typeof Request === 'function' && input instanceof Request && input.body && !input.bodyUsed) {
      return await raceWithSignal(input.clone().json(), signal);
    }
  } catch (err) {
    if (signal?.aborted) throw abortReason(signal);
  }
  return null;
}

