import cssText from "../styles/browser-ext.css";

const STYLE_ID = "kcp-browser-ext-styles";

export function ensureStyles(el) {
  const root = el?.getRootNode?.();
  const target = root && typeof root.querySelector === "function" && root !== document
    ? root
    : document.head;
  if (!target || target.querySelector(`#${STYLE_ID}`)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = cssText;
  target.appendChild(style);
}
