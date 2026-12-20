const PENDING_MODELS_KEY = Symbol.for("ekd.providerPendingModels");
const owners = new WeakMap();

export function pendingScopeFor(providerId) {
  return String(providerId ?? "").trim() || "__new__";
}

export function setPendingModel(form, scope, id, edit) {
  if (!id || !Object.keys(edit).length) return;
  const store = globalThis[PENDING_MODELS_KEY] ??= new Map();
  if (!store.has(scope)) store.set(scope, new Map());
  const draft = { ...edit };
  owners.set(draft, form);
  store.get(scope).set(id, draft);
}

export function getPendingModel(form, scope, id) {
  const draft = globalThis[PENDING_MODELS_KEY]?.get(scope)?.get(id);
  return draft && owners.get(draft) === form ? draft : null;
}

export function discardPendingModels(form, keep = () => false) {
  const store = globalThis[PENDING_MODELS_KEY];
  if (!store) return;
  for (const [scope, models] of store) {
    for (const [id, draft] of models) {
      if (owners.get(draft) === form && !keep(scope, id)) models.delete(id);
    }
    if (!models.size) store.delete(scope);
  }
}
