import type { ExtBridgeModel } from "../api";

export function cleanModelDisplayName(model: ExtBridgeModel): string {
  let name = String(model.displayName || model.id || "").trim();
  const slash = name.indexOf("/");
  if (slash > 0 && slash < name.length - 1 && !/\s/.test(name.slice(0, slash))) {
    name = name.slice(slash + 1).trim();
  }
  return name || String(model.id || "");
}
