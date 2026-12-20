export type Model = Record<string, unknown>;

export interface SaveOfficialFormCall {
  providerId: string;
  expectedOrigin: string;
  payload: { new_id?: string; models: Array<Record<string, unknown>>; [key: string]: unknown };
  opening: Record<string, { raw: Record<string, unknown>; merged?: Record<string, unknown> | null }>;
  mergedPayload?: { new_id?: string; models: Array<Record<string, unknown>>; [key: string]: unknown };
  preserveCatalogImport?: boolean;
}

function cleanWireList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((v): v is string => typeof v === "string").map(v => v.trim()).filter(Boolean);
}

function uniqueWireEfforts(raw: unknown): string[] {
  return [...new Set(cleanWireList(raw).filter(v => v.toLowerCase() !== "no"))];
}

function sameWireList(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

function wireSnapshotOf(model: Record<string, unknown> = {}) {
  const rawCaps = Object.hasOwn(model, "capabilities") ? model.capabilities : undefined;
  const rawEfforts = Object.hasOwn(model, "support_efforts")
    ? model.support_efforts
    : Object.hasOwn(model, "supportEfforts")
      ? model.supportEfforts
      : undefined;
  const rawAdaptive = Object.hasOwn(model, "adaptive_thinking")
    ? model.adaptive_thinking
    : Object.hasOwn(model, "adaptiveThinking")
      ? model.adaptiveThinking
      : undefined;
  const rawDefault = Object.hasOwn(model, "default_effort")
    ? model.default_effort
    : Object.hasOwn(model, "defaultEffort")
      ? model.defaultEffort
      : undefined;
  const rawOff = Object.hasOwn(model, "off_effort")
    ? model.off_effort
    : Object.hasOwn(model, "offEffort")
      ? model.offEffort
      : undefined;
  return {
    capabilities: cleanWireList(rawCaps),
    support_efforts: cleanWireList(rawEfforts),
    adaptive_thinking: typeof rawAdaptive === "boolean" ? rawAdaptive : undefined,
    default_effort: typeof rawDefault === "string" ? rawDefault.trim() : "",
    off_effort: typeof rawOff === "string" ? rawOff.trim() : "",
  };
}

function sameWireSnapshotField(field: string, left: unknown, right: unknown): boolean {
  if (field === "capabilities") return sameWireList(cleanWireList(left), cleanWireList(right));
  if (field === "support_efforts") {
    return sameWireList(cleanWireList(left), cleanWireList(right))
      || sameWireList(uniqueWireEfforts(left), uniqueWireEfforts(right));
  }
  if (field === "adaptive_thinking") return Boolean(left) === Boolean(right);
  return String(left ?? "") === String(right ?? "");
}

function hasWireKey(item: Record<string, unknown>, snake: string, camel?: string): boolean {
  return Object.hasOwn(item, snake) || Boolean(camel && Object.hasOwn(item, camel));
}

function isFieldUnchangedFromOpening(
  opening: { raw?: Record<string, unknown>; merged?: Record<string, unknown> | null } | undefined,
  field: string,
  itemValue: unknown,
): boolean {
  if (!opening?.raw) return true;
  const candidates = opening.merged ? [opening.raw, opening.merged] : [opening.raw];
  return candidates.some(candidate => sameWireSnapshotField(field, itemValue, candidate[field]));
}

export function applyTestModelEdit(base: Model, edit: Record<string, unknown>): Model {
  const next: Model = structuredClone(base);
  const existingCaps = Array.isArray(next.capabilities) ? (next.capabilities as string[]) : [];
  if (Array.isArray(edit.capabilities) || typeof edit.thinking === "string") {
    const known = new Set(["image_in", "video_in", "tool_use", "thinking", "always_thinking"]);
    const custom = existingCaps.filter(cap => !known.has(cap));
    const nonThinking = Array.isArray(edit.capabilities)
      ? (edit.capabilities as string[]).filter(cap => cap !== "thinking" && cap !== "always_thinking")
      : existingCaps.filter(cap => known.has(cap) && cap !== "thinking" && cap !== "always_thinking");
    const thinking = typeof edit.thinking === "string"
      ? edit.thinking
      : existingCaps.includes("always_thinking")
        ? "always"
        : existingCaps.includes("thinking")
          ? "toggle"
          : "none";
    const merged = [...nonThinking];
    if (thinking === "toggle") merged.push("thinking");
    if (thinking === "always") merged.push("always_thinking");
    merged.push(...custom);
    next.capabilities = merged;
  }
  if (edit.thinking === "always" || edit.thinking === "none") {
    delete next.adaptiveThinking;
    delete next.adaptive_thinking;
  } else if (typeof edit.adaptive_thinking === "boolean") {
    next.adaptiveThinking = edit.adaptive_thinking;
    delete next.adaptive_thinking;
  }
  if (edit.thinking === "none") {
    delete next.supportEfforts;
    delete next.support_efforts;
  } else if (Array.isArray(edit.support_efforts)) {
    next.supportEfforts = [...(edit.support_efforts as string[])];
    delete next.support_efforts;
  }
  if (typeof edit.max_context_size === "number") {
    next.maxContextSize = edit.max_context_size;
    delete next.max_context_size;
  }
  if (Object.hasOwn(edit, "max_output_size")) {
    delete next.max_output_size;
    if (edit.max_output_size === null) delete next.maxOutputSize;
    else next.maxOutputSize = edit.max_output_size;
  }
  return next;
}

export function applyOfficialPutToConfig(
  activeConfig: { providers: Record<string, Record<string, unknown>>; models: Record<string, Model> },
  providerId: string,
  body: { new_id?: string; models: Array<Record<string, unknown>> },
) {
  const targetId = typeof body.new_id === "string" && body.new_id.trim() ? body.new_id.trim() : providerId;
  if (targetId !== providerId) {
    activeConfig.providers[targetId] = activeConfig.providers[providerId] ?? { type: "openai", base_url: "https://example.com/v1" };
    delete activeConfig.providers[providerId];
  }
  for (const key of Object.keys(activeConfig.models)) {
    if (key.startsWith(`${providerId}/`) || key.startsWith(`${targetId}/`)) delete activeConfig.models[key];
  }
  for (const item of body.models) {
    const modelId = String(item.model);
    const next: Model = { maxContextSize: item.max_context_size };
    if (typeof item.display_name === "string" && item.display_name) next.displayName = item.display_name;
    if (typeof item.max_output_size === "number") next.maxOutputSize = item.max_output_size;
    if (Array.isArray(item.capabilities) && item.capabilities.length) next.capabilities = [...item.capabilities];
    if (Array.isArray(item.support_efforts) && item.support_efforts.length) next.supportEfforts = [...item.support_efforts];
    if (typeof item.adaptive_thinking === "boolean") next.adaptiveThinking = item.adaptive_thinking;
    if (typeof item.default_effort === "string" && item.default_effort) next.defaultEffort = item.default_effort;
    if (typeof item.off_effort === "string" && item.off_effort) next.offEffort = item.off_effort;
    activeConfig.models[`${targetId}/${modelId}`] = next;
  }
}

export function simulateBackendSaveOfficialForm(
  activeConfig: { providers: Record<string, Record<string, unknown>>; models: Record<string, Model> },
  providerId: string,
  payload: { new_id?: string; models: Array<Record<string, unknown>>; [key: string]: unknown },
  opening: Record<string, { raw?: Record<string, unknown>; merged?: Record<string, unknown> | null }> = {},
) {
  const merged = structuredClone(payload);
  const mergedModels: Record<string, ReturnType<typeof wireSnapshotOf>> = {};
  for (const item of merged.models) {
    if (!item || typeof item !== "object") continue;
    const modelId = String(item.model ?? "").trim();
    if (!modelId) continue;
    const qualified = `${providerId}/${modelId}`;
    const stored = Object.hasOwn(activeConfig.models, qualified)
      ? activeConfig.models[qualified]
      : (Object.hasOwn(activeConfig.models, modelId) ? activeConfig.models[modelId] : null);
    if (stored) {
      const storedWire = wireSnapshotOf(stored);
      const storedOutput = (stored.maxOutputSize ?? stored.max_output_size) as number | undefined;
      const nextContext = Number(item.max_context_size ?? item.maxContextSize);
      if (!hasWireKey(item, "max_output_size", "maxOutputSize")) {
        if (typeof storedOutput === "number" && Number.isSafeInteger(storedOutput) && storedOutput > 0
          && Number.isSafeInteger(nextContext) && storedOutput <= nextContext) {
          item.max_output_size = storedOutput;
        }
      }
      const rawSnap = wireSnapshotOf(item);
      const openEntry = Object.hasOwn(opening, modelId) ? opening[modelId] : undefined;
      if (!hasWireKey(item, "capabilities") || isFieldUnchangedFromOpening(openEntry, "capabilities", rawSnap.capabilities)) {
        if (storedWire.capabilities.length) item.capabilities = [...storedWire.capabilities];
        else delete item.capabilities;
      }
      if (!hasWireKey(item, "support_efforts", "supportEfforts") || isFieldUnchangedFromOpening(openEntry, "support_efforts", rawSnap.support_efforts)) {
        delete item.supportEfforts;
        if (storedWire.support_efforts.length) item.support_efforts = [...storedWire.support_efforts];
        else delete item.support_efforts;
      }
      if (!hasWireKey(item, "adaptive_thinking", "adaptiveThinking") || isFieldUnchangedFromOpening(openEntry, "adaptive_thinking", rawSnap.adaptive_thinking)) {
        delete item.adaptiveThinking;
        if (typeof storedWire.adaptive_thinking === "boolean") item.adaptive_thinking = storedWire.adaptive_thinking;
        else delete item.adaptive_thinking;
      }
      if (!hasWireKey(item, "default_effort", "defaultEffort") || isFieldUnchangedFromOpening(openEntry, "default_effort", rawSnap.default_effort)) {
        delete item.defaultEffort;
        if (storedWire.default_effort) item.default_effort = storedWire.default_effort;
        else delete item.default_effort;
      }
      if (!hasWireKey(item, "off_effort", "offEffort") || isFieldUnchangedFromOpening(openEntry, "off_effort", rawSnap.off_effort)) {
        delete item.offEffort;
        if (storedWire.off_effort) item.off_effort = storedWire.off_effort;
        else delete item.off_effort;
      }
    }
    mergedModels[modelId] = wireSnapshotOf(item);
  }
  applyOfficialPutToConfig(activeConfig, providerId, merged);
  return {
    merged,
    result: {
      data: { status: "ok", providerId: typeof merged.new_id === "string" && merged.new_id.trim() ? merged.new_id.trim() : providerId },
      mergedModels,
    },
  };
}

