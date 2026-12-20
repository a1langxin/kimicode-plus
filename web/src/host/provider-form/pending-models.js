import { cleanStringList, ownField } from "./wire-model.js";

const PENDING_MODELS_KEY = Symbol.for('ekd.providerPendingModels');
const NEW_PROVIDER_SCOPE = '__new__';
const KNOWN_CAP_TOKENS = new Set(['image_in', 'video_in', 'tool_use']);
const THINKING_CAP_TOKENS = new Set(['thinking', 'always_thinking']);

function isMapLike(value) {
  return Boolean(value && typeof value.get === 'function' && typeof value.delete === 'function' && typeof value.entries === 'function');
}

export function readPendingStore() {
  const store = globalThis[PENDING_MODELS_KEY] ?? (typeof window !== 'undefined' ? window[PENDING_MODELS_KEY] : null);
  return isMapLike(store) ? store : null;
}

export function consumePendingEntries(consumed) {
  const store = readPendingStore();
  if (!store) return;
  for (const { scope, modelId, edit } of consumed) {
    const bucket = store.get(scope);
    if (bucket?.get(modelId) !== edit) continue;
    bucket.delete(modelId);
    if (!bucket.size) store.delete(scope);
  }
}

function applyPendingEditToWireModel(item, pending) {
  const next = { ...item };
  const existingCaps = cleanStringList(ownField(item, 'capabilities'));
  const hasPendingCaps = Array.isArray(pending.capabilities);
  const hasPendingThinking = typeof pending.thinking === 'string' && (pending.thinking === 'none' || pending.thinking === 'toggle' || pending.thinking === 'always');
  if (hasPendingCaps || hasPendingThinking) {
    const customCaps = existingCaps.filter(c => !KNOWN_CAP_TOKENS.has(c) && !THINKING_CAP_TOKENS.has(c));
    const baseKnown = hasPendingCaps
      ? cleanStringList(pending.capabilities).filter(c => KNOWN_CAP_TOKENS.has(c))
      : existingCaps.filter(c => KNOWN_CAP_TOKENS.has(c));
    const thinkingTokens = hasPendingThinking
      ? (pending.thinking === 'always' ? ['thinking', 'always_thinking'] : pending.thinking === 'toggle' ? ['thinking'] : [])
      : existingCaps.filter(c => THINKING_CAP_TOKENS.has(c));
    const mergedCaps = [...new Set([...baseKnown, ...thinkingTokens, ...customCaps])];
    if (mergedCaps.length > 0) next.capabilities = mergedCaps;
    else delete next.capabilities;
  }
  if (Array.isArray(pending.support_efforts)) {
    delete next.supportEfforts;
    const efforts = cleanStringList(pending.support_efforts);
    if (efforts.length > 0) next.support_efforts = efforts;
    else delete next.support_efforts;
  }
  if (typeof pending.adaptive_thinking === 'boolean') {
    delete next.adaptiveThinking;
    next.adaptive_thinking = pending.adaptive_thinking;
  }
  if (typeof pending.default_effort === 'string') {
    delete next.defaultEffort;
    const trimmed = pending.default_effort.trim();
    if (trimmed) next.default_effort = trimmed;
    else delete next.default_effort;
  }
  if (typeof pending.off_effort === 'string') {
    delete next.offEffort;
    const trimmed = pending.off_effort.trim();
    if (trimmed) next.off_effort = trimmed;
    else delete next.off_effort;
  }
  if (Number.isSafeInteger(pending.max_context_size) && pending.max_context_size > 0) {
    const curCtx = ownField(next, 'max_context_size', 'maxContextSize');
    if (!Number.isSafeInteger(curCtx) || curCtx <= 0) {
      delete next.maxContextSize;
      next.max_context_size = pending.max_context_size;
    }
  }
  if (Object.hasOwn(pending, 'max_output_size')) {
    delete next.maxOutputSize;
    if (Number.isSafeInteger(pending.max_output_size) && pending.max_output_size > 0) {
      next.max_output_size = pending.max_output_size;
    } else if (pending.max_output_size === null) {
      delete next.max_output_size;
    }
  }
  return next;
}

export function mergePendingIntoModels(models, providerId) {
  const scope = providerId || NEW_PROVIDER_SCOPE;
  const bucket = readPendingStore()?.get(scope);
  const consumed = new Map();
  if (!isMapLike(bucket) || !bucket.size) return { models, consumed };
  const nextModels = models.map(item => {
    const modelId = typeof item?.model === 'string' ? item.model.trim() : '';
    const edit = modelId && bucket.get(modelId);
    if (!edit || typeof edit !== 'object') return item;
    consumed.set(modelId, { scope, modelId, edit });
    return applyPendingEditToWireModel(item, edit);
  });
  return { models: consumed.size ? nextModels : models, consumed };
}

