export const BROWSER_EXT_NOTICE_ID = "v0.2.30-browser-ext";
export const FEATURE_NOTICE_DISMISS_KEY = "ekd.featureNoticeDismissed";

export function isBrowserExtSpotlightDismissed(
  storage: {
    localStorage?: Pick<Storage, "getItem"> | null;
    sessionStorage?: Pick<Storage, "getItem"> | null;
  } = typeof window !== "undefined" ? window : {},
): boolean {
  try {
    if (storage.sessionStorage?.getItem(FEATURE_NOTICE_DISMISS_KEY) === BROWSER_EXT_NOTICE_ID) {
      return true;
    }
  } catch {
    // ignore storage errors
  }
  try {
    const raw = storage.localStorage?.getItem(FEATURE_NOTICE_DISMISS_KEY);
    if (!raw) return false;
    if (raw === BROWSER_EXT_NOTICE_ID) return true;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.includes(BROWSER_EXT_NOTICE_ID);
  } catch {
    return false;
  }
}

export function markBrowserExtSpotlightDismissed(
  storage: {
    localStorage?: Pick<Storage, "getItem" | "setItem"> | null;
    sessionStorage?: Pick<Storage, "setItem"> | null;
  } = typeof window !== "undefined" ? window : {},
): void {
  try {
    const raw = storage.localStorage?.getItem(FEATURE_NOTICE_DISMISS_KEY);
    const seen = new Set<string>();
    if (raw === BROWSER_EXT_NOTICE_ID) {
      seen.add(raw);
    } else if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (typeof item === "string" && item) seen.add(item);
        }
      }
    }
    seen.add(BROWSER_EXT_NOTICE_ID);
    storage.localStorage?.setItem(FEATURE_NOTICE_DISMISS_KEY, JSON.stringify([...seen]));
  } catch {
    // ignore storage errors
  }
  try {
    storage.sessionStorage?.setItem(FEATURE_NOTICE_DISMISS_KEY, BROWSER_EXT_NOTICE_ID);
  } catch {
    // ignore storage errors
  }
  try {
    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
      window.dispatchEvent(new CustomEvent("ekd:feature-notice-seen"));
    }
  } catch {
    // ignore storage errors
  }
}
