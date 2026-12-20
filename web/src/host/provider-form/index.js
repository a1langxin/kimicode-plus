import { createOpeningSnapshot, findForm, isEditForm } from "./opening-snapshot.js";
import { abortReason, createDaemonJsonResponse, createOfficialRequest, createSaveErrorResponse, raceWithSignal, readFetchJSON } from "./official-http.js";
import { consumePendingEntries, mergePendingIntoModels, readPendingStore } from "./pending-models.js";

export function createProviderEnhance({ request, officialOrigin, excludeOrigins, readOfficialConfig, retryDelayMs } = {}) {
  const CATALOG_IMPORT_TTL_MS = 60000;
  const FORM_SELECTOR = '.settings-dialog, .ui-dialog, [role="dialog"], .pf, .pmt';
  const DIALOG_SELECTOR = '.settings-dialog, .ui-dialog, [role="dialog"]';
  const recentCatalogImports = new Map();
  let enabled = false;
  let installed = false;
  let removed = false;
  let observer = null;
  let timer;
  let originalFetch = null;
  let wrappedFetch = null;
  let listenersAttached = false;
  let selfDispatching = false;
  let installExcludeOrigins = null;
  let installReadOfficialConfig = null;
  void retryDelayMs;
  const { resolveOfficialBase, parseOfficialApiRequest } = createOfficialRequest(officialOrigin, excludeOrigins, () => installExcludeOrigins);
  const opening = createOpeningSnapshot(resolveOfficialBase, () => installReadOfficialConfig ?? readOfficialConfig);

  function matchCatalogImportPost(input, init) {
    const parsed = parseOfficialApiRequest(input, init);
    if (!parsed || parsed.method !== 'POST' || parsed.pathname !== '/api/v1/providers:import_catalog') return null;
    return { origin: parsed.origin };
  }

  function recordCatalogImport(origin, providerId) {
    if (!origin || !providerId || providerId.startsWith('managed:')) return;
    recentCatalogImports.set(`${origin}\n${providerId}`, Date.now());
  }

  function hasRecentCatalogImport(origin, providerId) {
    const key = `${origin}\n${providerId}`;
    const timestamp = recentCatalogImports.get(key);
    if (timestamp === undefined) return false;
    if (Date.now() - timestamp > CATALOG_IMPORT_TTL_MS) {
      recentCatalogImports.delete(key);
      return false;
    }
    return true;
  }

  function matchProviderPost(input, init) {
    const parsed = parseOfficialApiRequest(input, init);
    if (!parsed || parsed.method !== 'POST' || parsed.pathname !== '/api/v1/providers') return null;
    return { origin: parsed.origin };
  }

  function matchProviderPut(input, init) {
    const openingOrigin = opening.origin();
    const parsed = parseOfficialApiRequest(input, init, openingOrigin);
    if (!parsed || parsed.method !== 'PUT') return null;
    const match = /^\/api\/v1\/providers\/([^/?#]+)$/.exec(parsed.pathname);
    if (!match) return null;
    let providerId;
    try {
      providerId = decodeURIComponent(match[1]);
    } catch {
      return null;
    }
    if (!providerId || providerId.startsWith('managed:')) return null;
    return { providerId, origin: parsed.origin };
  }

  function dispatchOfficialConfigChanged() {
    if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
    const EventCtor = typeof CustomEvent === 'function' ? CustomEvent : (typeof Event === 'function' ? Event : null);
    if (!EventCtor) return;
    selfDispatching = true;
    try {
      window.dispatchEvent(new EventCtor('ekd:official-config-changed'));
    } catch {} finally {
      selfDispatching = false;
    }
  }

  async function forwardMergedProviderPut(providerId, expectedOrigin, payload, signal, { preserveCatalogImport = false } = {}) {
    if (signal?.aborted) throw abortReason(signal);
    if (!preserveCatalogImport) opening.ensure(providerId);
    const activeFormOrigin = opening.origin();
    if (resolveOfficialBase()?.origin !== expectedOrigin || (!preserveCatalogImport && activeFormOrigin && activeFormOrigin !== expectedOrigin)) {
      return createDaemonJsonResponse(409, {
        code: 40900,
        msg: '当前窗口连接的官方服务实例已变化，请关闭表单后重新打开再保存。',
        data: null,
      });
    }
    if (preserveCatalogImport) opening.forget(providerId);
    const draft = preserveCatalogImport ? null : mergePendingIntoModels(payload.models, providerId);
    const effectivePayload = draft?.consumed.size ? { ...payload, models: draft.models } : payload;
    const openingObj = preserveCatalogImport ? {} : opening.serialize(providerId);
    for (const modelId of draft?.consumed.keys() ?? []) delete openingObj[modelId];
    const requestPayload = {
      providerId,
      expectedOrigin,
      payload: effectivePayload,
      opening: openingObj,
    };
    if (preserveCatalogImport) requestPayload.preserveCatalogImport = true;
    let result;
    try {
      result = await raceWithSignal(request('providers.saveOfficialForm', requestPayload, { signal }), signal);
    } catch (err) {
      if (signal?.aborted || err?.name === 'AbortError') {
        throw signal?.aborted ? abortReason(signal) : err;
      }
      return createSaveErrorResponse(err);
    }
    if (signal?.aborted) throw abortReason(signal);
    if (!result || typeof result !== 'object' || Array.isArray(result)) return createSaveErrorResponse(null);
    if (draft?.consumed.size) consumePendingEntries(draft.consumed.values());
    if (preserveCatalogImport) recentCatalogImports.delete(`${expectedOrigin}\n${providerId}`);
    if (!removed && enabled) {
      const nextProviderId = typeof effectivePayload.new_id === 'string' && effectivePayload.new_id.trim() ? effectivePayload.new_id.trim() : providerId;
      opening.storeAfterSave(providerId, nextProviderId, payload, result.mergedModels);
      dispatchOfficialConfigChanged();
      scan();
    }
    return createDaemonJsonResponse(200, { code: 0, msg: '', data: result?.data ?? null });
  }

  async function handleFetch(baseFetch, thisArg, input, init) {
    const signal = init?.signal !== undefined ? init.signal : (input && typeof input === 'object' ? input.signal : null);
    const catalogImport = matchCatalogImportPost(input, init);
    if (catalogImport) {
      const body = await readFetchJSON(input, init, signal);
      const candidate = body?.id || body?.catalog_id;
      const requestedId = typeof candidate === 'string' ? candidate.trim() : '';
      return Promise.resolve(baseFetch.call(thisArg, input, init)).then(async res => {
        if (res?.ok && !removed && enabled) {
          let importedId = requestedId;
          if (typeof res.clone === 'function') {
            try {
              const body = await res.clone().json();
              const resolved = body?.data?.provider?.id ?? body?.provider?.id;
              if (typeof resolved === 'string' && resolved.trim()) importedId = resolved.trim();
            } catch {}
          }
          if (importedId) {
            recordCatalogImport(catalogImport.origin, importedId);
            opening.forget(importedId);
            scan();
          }
        }
        return res;
      });
    }
    const providerPost = matchProviderPost(input, init);
    if (providerPost) {
      const pendingStore = readPendingStore();
      if (!pendingStore || pendingStore.size === 0) {
        return baseFetch.call(thisArg, input, init);
      }
      const payload = await readFetchJSON(input, init, signal);
      if (!payload || typeof payload !== 'object' || !Array.isArray(payload.models)) {
        return baseFetch.call(thisArg, input, init);
      }
      const { models, consumed } = mergePendingIntoModels(payload.models);
      if (!consumed.size || removed || !enabled || resolveOfficialBase()?.origin !== providerPost.origin) {
        return baseFetch.call(thisArg, input, init);
      }
      if (signal?.aborted) throw abortReason(signal);
      const body = JSON.stringify({ ...payload, models });
      const res = await baseFetch.call(thisArg, input, { ...init, body });
      if (res?.ok && !signal?.aborted) {
        const data = typeof res.clone === 'function' ? await res.clone().json().catch(() => null) : null;
        if (data?.code === 0 && !signal?.aborted) {
          consumePendingEntries(consumed.values());
          if (!removed && enabled) {
            dispatchOfficialConfigChanged();
            scan();
          }
        }
      }
      return res;
    }
    const matched = matchProviderPut(input, init);
    if (!matched) return baseFetch.call(thisArg, input, init);
    const payload = await readFetchJSON(input, init, signal);
    if (!payload || typeof payload !== 'object' || !Array.isArray(payload.models)) {
      return baseFetch.call(thisArg, input, init);
    }
    const preserveCatalogImport = !isEditForm(findForm()) && hasRecentCatalogImport(matched.origin, matched.providerId);
    return forwardMergedProviderPut(matched.providerId, matched.origin, payload, signal, { preserveCatalogImport });
  }

  function attachFetch() {
    if (wrappedFetch || typeof globalThis.fetch !== 'function') return;
    const baseFetch = globalThis.fetch;
    originalFetch = baseFetch;
    wrappedFetch = function ekdProviderEnhanceFetch(input, init) {
      if (!enabled || removed || wrappedFetch !== ekdProviderEnhanceFetch) {
        return baseFetch.call(this, input, init);
      }
      return handleFetch(baseFetch, this, input, init);
    };
    globalThis.fetch = wrappedFetch;
  }

  function detachFetch() {
    if (!wrappedFetch) return;
    if (globalThis.fetch === wrappedFetch) globalThis.fetch = originalFetch;
    wrappedFetch = null;
    originalFetch = null;
  }

  function isFormRelatedNode(node) {
    if (!node || node.nodeType !== 1) return false;
    if (typeof node.matches === 'function' && node.matches(FORM_SELECTOR)) return true;
    if (typeof node.querySelector === 'function' && node.querySelector(FORM_SELECTOR)) return true;
    return false;
  }

  function scheduleScan() {
    if (!enabled || removed || timer !== undefined) return;
    timer = setTimeout(() => {
      timer = undefined;
      if (!enabled || removed) return;
      opening.capture();
    }, 0);
  }

  function scan() {
    if (!enabled || removed) return;
    clearTimeout(timer);
    timer = undefined;
    opening.capture();
  }

  function invalidate() {
    if (selfDispatching || !enabled || removed) return;
    if (!opening.hasEditForm()) opening.clear();
    scan();
  }

  function onMutations(records) {
    if (!enabled || removed) return;
    if (Array.isArray(records) && records.length > 0) {
      const relevant = records.some(record => {
        const target = record?.target;
        if (record.type === 'attributes') {
          return Boolean(target && typeof target.closest === 'function' && target.closest(DIALOG_SELECTOR));
        }
        if (opening.isDetached()) return true;
        if (target && typeof target.closest === 'function' && target.closest(FORM_SELECTOR)) return true;
        const changed = [...(record.addedNodes || []), ...(record.removedNodes || [])];
        return changed.length === 0 || changed.some(isFormRelatedNode);
      });
      if (!relevant) return;
    }
    scheduleScan();
  }

  function observe() {
    if (typeof MutationObserver !== 'function' || typeof document === 'undefined' || !document.body) return;
    if (!observer) observer = new MutationObserver(onMutations);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'hidden'],
    });
  }

  function attachListeners() {
    if (listenersAttached || typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    window.addEventListener('ekd:config-saved', invalidate);
    window.addEventListener('ekd:official-config-changed', invalidate);
    listenersAttached = true;
  }

  function detachListeners() {
    if (!listenersAttached) return;
    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('ekd:config-saved', invalidate);
      window.removeEventListener('ekd:official-config-changed', invalidate);
    }
    listenersAttached = false;
  }

  function clearDecorations() {
    clearTimeout(timer);
    timer = undefined;
    opening.clear();
    recentCatalogImports.clear();
  }

  function activate() {
    observe();
    attachListeners();
    attachFetch();
    scan();
  }

  function deactivate() {
    observer?.disconnect();
    detachListeners();
    detachFetch();
    clearDecorations();
  }

  function setEnabled(next) {
    if (removed) return;
    const target = Boolean(next);
    if (enabled === target) return;
    enabled = target;
    if (!installed) return;
    if (enabled) activate();
    else deactivate();
  }

  function install(installOpts) {
    if (removed) return;
    if (installOpts?.excludeOrigins !== undefined) installExcludeOrigins = installOpts.excludeOrigins;
    if (installOpts?.readOfficialConfig !== undefined) installReadOfficialConfig = installOpts.readOfficialConfig;
    installed = true;
    enabled = installOpts?.enabled !== undefined ? Boolean(installOpts.enabled) : enabled;
    if (enabled) activate();
    else deactivate();
  }

  function remove() {
    if (removed) return;
    enabled = false;
    deactivate();
    observer = null;
    installed = false;
    installExcludeOrigins = null;
    installReadOfficialConfig = null;
    removed = true;
  }

  return { install, remove, clearDecorations, setEnabled, scan };
}
