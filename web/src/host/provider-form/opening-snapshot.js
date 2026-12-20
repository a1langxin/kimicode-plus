import { wireCapabilitySnapshot } from "./wire-model.js";

function isHiddenNode(node, stopAt = null) {
  let current = node;
  while (current && current !== stopAt) {
    if (current.hidden) return true;
    if (typeof current.getAttribute === 'function' && current.getAttribute('hidden') !== null) return true;
    if (current.style?.display === 'none') return true;
    const styleAttr = typeof current.getAttribute === 'function' ? current.getAttribute('style') : '';
    if (styleAttr && /(?:^|;)\s*display\s*:\s*none\b/i.test(styleAttr)) return true;
    if (typeof globalThis.getComputedStyle === 'function') {
      try {
        if (globalThis.getComputedStyle(current)?.display === 'none') return true;
      } catch {}
    }
    current = current.parentElement;
  }
  return false;
}

export function isEditForm(form) {
  if (!form || isHiddenNode(form, document.body)) return false;
  if (form.closest?.('.ap')) return false;
  return Boolean(form.querySelector('.pf-back, .pf-nav, .pf-head-sticky'));
}

export function findForm() {
  if (typeof document === 'undefined' || typeof document.querySelectorAll !== 'function') return null;
  const candidates = [...document.querySelectorAll('.settings-dialog .pf, .ui-dialog .pf, [role="dialog"] .pf')]
    .filter(form => !isHiddenNode(form, document.body));
  return candidates.find(isEditForm) || candidates[0] || null;
}

function resolveModelEntryIdentity(key, item) {
  if (!item || typeof item !== 'object') return { owner: '', modelId: '' };
  const explicitProvider = typeof item.provider === 'string' ? item.provider.trim() : '';
  const explicitModel = typeof item.model === 'string' ? item.model.trim() : '';
  const slash = key.indexOf('/');
  const hasSlash = slash > 0 && slash < key.length - 1;
  const keyOwner = hasSlash ? key.slice(0, slash) : '';
  const keyModel = hasSlash ? key.slice(slash + 1) : '';
  if (explicitProvider) {
    const modelId = keyOwner === explicitProvider && (!explicitModel || explicitModel === key)
      ? keyModel
      : explicitModel || key.trim();
    return { owner: explicitProvider, modelId };
  }
  if (hasSlash) return { owner: keyOwner, modelId: keyModel };
  return { owner: '', modelId: explicitModel || key.trim() };
}

function formTextInputs(form) {
  return [...form.querySelectorAll('.pf-field input.ui-input')]
    .filter(input => input.type !== 'password' && !input.closest('.pf-key-wrap'));
}

function providerModels(config, providerId) {
  const result = new Map();
  const models = config?.models || {};
  const chosenKeys = new Map();
  for (const [key, item] of Object.entries(models)) {
    const { owner, modelId } = resolveModelEntryIdentity(key, item);
    if (owner !== providerId || !modelId) continue;
    const qualified = `${providerId}/${modelId}`;
    const prevKey = chosenKeys.get(modelId);
    if (!prevKey || key === qualified || (prevKey !== qualified && key < prevKey)) {
      chosenKeys.set(modelId, key);
      result.set(modelId, item);
    }
  }
  return result;
}

function resolveProvider(form, config) {
  const providers = config.providers || {};
  const inputs = formTextInputs(form);
  const name = inputs[0]?.value.trim();
  const url = inputs.find(input => /^https?:\/\//i.test(input.value.trim()))?.value.trim();
  if (name && Object.hasOwn(providers, name)) {
    const stored = providers[name].base_url ?? providers[name].baseUrl;
    return !url || url === stored ? name : '';
  }
  if (url) {
    const matching = Object.entries(providers).filter(([, provider]) => (provider.base_url ?? provider.baseUrl) === url);
    return matching.length === 1 ? matching[0][0] : '';
  }
  const rows = [...form.querySelectorAll('.pmt-grid')];
  const ids = new Set(rows.map(row => {
    const input = [...row.children].find(child => child.tagName === 'INPUT') || row.querySelector('input.ui-input');
    return input?.value.trim();
  }).filter(Boolean));
  const matching = Object.keys(providers).filter(providerId => {
    const owned = providerModels(config, providerId);
    return [...ids].some(id => owned.has(id));
  });
  return matching.length === 1 ? matching[0] : '';
}

function hasModelsRecord(config) {
  return Boolean(config && typeof config === 'object' && config.models && typeof config.models === 'object' && !Array.isArray(config.models));
}

function cloneOpeningConfig(config) {
  if (!hasModelsRecord(config)) return null;
  const providers = {};
  if (config.providers && typeof config.providers === 'object' && !Array.isArray(config.providers)) {
    for (const [id, provider] of Object.entries(config.providers)) {
      if (!provider || typeof provider !== 'object') continue;
      providers[id] = {
        base_url: provider.base_url ?? provider.baseUrl,
        baseUrl: provider.baseUrl ?? provider.base_url,
      };
    }
  }
  const models = {};
  for (const [key, model] of Object.entries(config.models)) {
    if (!model || typeof model !== 'object') continue;
    const copy = { ...model };
    if (Array.isArray(model.capabilities)) copy.capabilities = [...model.capabilities];
    if (Array.isArray(model.support_efforts)) copy.support_efforts = [...model.support_efforts];
    if (Array.isArray(model.supportEfforts)) copy.supportEfforts = [...model.supportEfforts];
    models[key] = copy;
  }
  return { providers, models };
}

function buildNextOpening(payload, mergedModels) {
  const nextOpening = new Map();
  const mergedMap = mergedModels && typeof mergedModels === 'object' && !Array.isArray(mergedModels) ? mergedModels : null;
  for (const item of payload.models) {
    if (!item || typeof item !== 'object') continue;
    const modelId = String(item.model || '').trim();
    if (!modelId) continue;
    const mergedEntry = mergedMap && Object.hasOwn(mergedMap, modelId) ? mergedMap[modelId] : null;
    nextOpening.set(modelId, {
      raw: wireCapabilitySnapshot(item),
      merged: mergedEntry && typeof mergedEntry === 'object' ? wireCapabilitySnapshot(mergedEntry) : null,
    });
  }
  return nextOpening;
}

export function createOpeningSnapshot(resolveOfficialBase, getConfigReader) {
  const openingModels = new Map();
  let pendingFormOpen = null;

  function readOfficialConfigSnapshot() {
    try {
      const config = getConfigReader()?.();
      return hasModelsRecord(config) ? config : null;
    } catch {
      return null;
    }
  }

  function captureModelsFromConfig(config, providerId) {
    if (!providerId || providerId.startsWith('managed:')) return;
    if (!hasModelsRecord(config)) {
      openingModels.delete(providerId);
      return;
    }
    const models = new Map();
    for (const [modelId, model] of providerModels(config, providerId)) {
      models.set(modelId, { raw: wireCapabilitySnapshot(model, true), merged: null });
    }
    openingModels.set(providerId, models);
  }

  function captureOpeningModels(current, providerId) {
    if (!providerId || providerId.startsWith('managed:')) return;
    if (current.openingCaptured.has(providerId)) return;
    current.openingCaptured.add(providerId);
    if (!current.openingConfig) {
      openingModels.delete(providerId);
      return;
    }
    captureModelsFromConfig(current.openingConfig, providerId);
  }

  function capturePendingFormOpen() {
    const form = findForm();
    const table = form?.querySelector('.pmt');
    if (!form || !table || !isEditForm(form)) {
      if (pendingFormOpen) {
        pendingFormOpen = null;
        openingModels.clear();
      }
      return;
    }
    if (pendingFormOpen?.form === form && pendingFormOpen?.table === table) return;
    openingModels.clear();
    const openingOrigin = resolveOfficialBase()?.origin || '';
    const openingConfig = cloneOpeningConfig(readOfficialConfigSnapshot());
    pendingFormOpen = { form, table, openingConfig, openingOrigin, openingCaptured: new Set() };
    if (openingConfig) {
      const openProviderId = resolveProvider(form, openingConfig);
      if (openProviderId && !openProviderId.startsWith('managed:')) {
        captureOpeningModels(pendingFormOpen, openProviderId);
      }
    }
  }

  function ensureOpeningCapturedForProvider(providerId) {
    if (!providerId || providerId.startsWith('managed:')) return;
    if (!pendingFormOpen || !pendingFormOpen.form?.isConnected || !isEditForm(pendingFormOpen.form)) {
      capturePendingFormOpen();
    }
    if (pendingFormOpen) captureOpeningModels(pendingFormOpen, providerId);
  }

  function serializeOpeningModels(providerId) {
    const providerOpening = openingModels.get(providerId);
    if (!providerOpening || providerOpening.size === 0) return {};
    const out = {};
    for (const [modelId, entry] of providerOpening.entries()) {
      if (!entry || typeof entry !== 'object') continue;
      out[modelId] = { raw: entry.raw, merged: entry.merged || null };
    }
    return out;
  }

  function clear() {
    pendingFormOpen = null;
    openingModels.clear();
  }

  function storeAfterSave(providerId, nextProviderId, payload, mergedModels) {
    if (nextProviderId !== providerId) openingModels.delete(providerId);
    openingModels.set(nextProviderId, buildNextOpening(payload, mergedModels));
    if (pendingFormOpen) {
      pendingFormOpen.openingCaptured.delete(providerId);
      pendingFormOpen.openingCaptured.add(nextProviderId);
    }
  }

  return {
    capture: capturePendingFormOpen,
    ensure: ensureOpeningCapturedForProvider,
    serialize: serializeOpeningModels,
    forget: id => openingModels.delete(id),
    origin: () => pendingFormOpen?.form?.isConnected ? pendingFormOpen.openingOrigin : '',
    isDetached: () => Boolean(pendingFormOpen && !pendingFormOpen.form?.isConnected),
    hasEditForm: () => Boolean(pendingFormOpen?.form?.isConnected && isEditForm(pendingFormOpen.form)),
    storeAfterSave,
    clear,
  };
}
