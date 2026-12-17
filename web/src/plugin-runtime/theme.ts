import type { PluginTheme, PluginThemeTokens } from "./context.js";

const UI_FONT_FALLBACK =
  '-apple-system, BlinkMacSystemFont, "Segoe UI Variable Text", "Segoe UI", system-ui, "Ubuntu Sans", Ubuntu, "Adwaita Sans", Cantarell, "Noto Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif';
const MONO_FONT_FALLBACK = 'ui-monospace, "SF Mono", Menlo, Consolas, monospace';

export const LIGHT_THEME_TOKENS: Readonly<PluginThemeTokens> = Object.freeze({
  "--color-bg": "#ffffff",
  "--color-bg-secondary": "#f5f5f5",
  "--color-surface": "#ffffff",
  "--color-surface-elevated": "#ffffff",
  "--color-text": "rgba(0, 0, 0, 0.9)",
  "--color-text-secondary": "#626262",
  "--color-text-muted": "#686868",
  "--color-line": "rgba(0, 0, 0, 0.12)",
  "--color-border": "rgba(0, 0, 0, 0.16)",
  "--color-hover": "rgba(0, 0, 0, 0.05)",
  "--color-active": "rgba(0, 0, 0, 0.09)",
  "--blue": "#1783ff",
  "--color-accent": "#1783ff",
  "--color-success": "#27865a",
  "--color-warning": "#b4761f",
  "--color-danger": "#c64b52",
  "--radius-sm": "6px",
  "--radius-md": "8px",
  "--radius-lg": "12px",
  "--shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.06)",
  "--shadow-md": "0 8px 24px rgba(0, 0, 0, 0.12)",
  "--font-ui": UI_FONT_FALLBACK,
  "--font-mono": MONO_FONT_FALLBACK,
  "--text-xs": "11px",
  "--text-sm": "12.5px",
  "--text-md": "14px",
  "--space-1": "4px",
  "--space-2": "8px",
  "--space-3": "12px",
  "--space-4": "16px",
  "--space-5": "20px",
  "--space-6": "24px",
});

export const DARK_THEME_TOKENS: Readonly<PluginThemeTokens> = Object.freeze({
  "--color-bg": "#121212",
  "--color-bg-secondary": "#1a1a1a",
  "--color-surface": "#1b1b1b",
  "--color-surface-elevated": "#242424",
  "--color-text": "rgba(255, 255, 255, 0.88)",
  "--color-text-secondary": "#b4b4b4",
  "--color-text-muted": "#8f8f8f",
  "--color-line": "rgba(255, 255, 255, 0.12)",
  "--color-border": "rgba(255, 255, 255, 0.16)",
  "--color-hover": "rgba(255, 255, 255, 0.06)",
  "--color-active": "rgba(255, 255, 255, 0.11)",
  "--blue": "#1a88ff",
  "--color-accent": "#1a88ff",
  "--color-success": "#67ca8c",
  "--color-warning": "#e3b654",
  "--color-danger": "#ff8a8c",
  "--radius-sm": "6px",
  "--radius-md": "8px",
  "--radius-lg": "12px",
  "--shadow-sm": "0 1px 2px rgba(0, 0, 0, 0.28)",
  "--shadow-md": "0 12px 32px rgba(0, 0, 0, 0.45)",
  "--font-ui": UI_FONT_FALLBACK,
  "--font-mono": MONO_FONT_FALLBACK,
  "--text-xs": "11px",
  "--text-sm": "12.5px",
  "--text-md": "14px",
  "--space-1": "4px",
  "--space-2": "8px",
  "--space-3": "12px",
  "--space-4": "16px",
  "--space-5": "20px",
  "--space-6": "24px",
});

const TOKEN_ALIASES: Partial<Record<keyof PluginThemeTokens, readonly string[]>> = {
  "--color-bg-secondary": ["--panel", "--panel2", "--surface-sunken"],
  "--color-surface": ["--panel", "--surface"],
  "--color-surface-elevated": ["--panel2", "--surface-raised", "--panel"],
  "--color-text-muted": ["--color-text-faint", "--color-text-secondary"],
  "--color-border": ["--color-line", "--line"],
  "--color-accent": ["--blue", "--accent"],
  "--font-mono": ["--mono"],
};

export function defaultTheme(): PluginTheme {
  const doc = typeof document === "undefined" ? null : document.documentElement;
  const configured = doc?.dataset?.colorScheme ?? doc?.dataset?.theme;
  const media = globalThis.matchMedia?.("(prefers-color-scheme: dark)");
  const scheme = configured === "light" || (configured !== "dark" && media?.matches === false) ? "light" : "dark";
  const style = doc && typeof getComputedStyle === "function" ? getComputedStyle(doc) : null;
  const fallback = scheme === "light" ? LIGHT_THEME_TOKENS : DARK_THEME_TOKENS;
  const tokens: PluginThemeTokens = { ...fallback };
  const readVar = (name: string): string => style?.getPropertyValue(name)?.trim() ?? "";

  for (const name of Object.keys(fallback) as Array<keyof PluginThemeTokens>) {
    const direct = readVar(String(name));
    if (direct) {
      tokens[name] = direct;
      continue;
    }
    const aliases = TOKEN_ALIASES[name];
    if (aliases) {
      for (const alias of aliases) {
        const value = readVar(alias);
        if (value) {
          tokens[name] = value;
          break;
        }
      }
    }
  }
  return { scheme, tokens };
}
