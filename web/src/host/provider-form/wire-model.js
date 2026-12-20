export function cleanStringList(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.filter(value => typeof value === 'string').map(value => value.trim()).filter(Boolean);
}

export function ownField(obj, primary, fallback) {
  if (Object.hasOwn(obj, primary)) return obj[primary];
  return fallback && Object.hasOwn(obj, fallback) ? obj[fallback] : undefined;
}

export function wireCapabilitySnapshot(model = {}, recordMissingLimits = false) {
  const limit = (snake, camel) => {
    const raw = ownField(model, snake, camel);
    if (Number.isSafeInteger(raw)) return raw;
    return raw === null || (raw === undefined && recordMissingLimits) ? null : undefined;
  };
  const rawAdaptive = ownField(model, 'adaptive_thinking', 'adaptiveThinking');
  const rawDefault = ownField(model, 'default_effort', 'defaultEffort');
  const rawOff = ownField(model, 'off_effort', 'offEffort');
  return {
    capabilities: cleanStringList(ownField(model, 'capabilities')),
    support_efforts: cleanStringList(ownField(model, 'support_efforts', 'supportEfforts')),
    adaptive_thinking: typeof rawAdaptive === 'boolean' ? rawAdaptive : undefined,
    default_effort: typeof rawDefault === 'string' ? rawDefault.trim() : '',
    off_effort: typeof rawOff === 'string' ? rawOff.trim() : '',
    max_context_size: limit('max_context_size', 'maxContextSize'),
    max_output_size: limit('max_output_size', 'maxOutputSize'),
  };
}
