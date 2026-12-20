export function isElementHidden(element: Element, stopAt?: Element | null): boolean {
  let current: Element | null = element;
  while (current && current !== stopAt) {
    if ((current as HTMLElement).hidden || current.hasAttribute("hidden")) return true;
    const inlineDisplay = (current as HTMLElement).style?.display;
    if (inlineDisplay === "none") return true;
    const styleAttr = current.getAttribute("style");
    if (styleAttr && /(?:^|;)\s*display\s*:\s*none\b/i.test(styleAttr)) return true;
    const view = current.ownerDocument?.defaultView;
    if (view && typeof view.getComputedStyle === "function") {
      try {
        if (view.getComputedStyle(current).display === "none") return true;
      } catch {
        // ignore synthetic document errors
      }
    }
    current = current.parentElement;
  }
  return false;
}

const HEADER_TARGETS = [
  'header.chat-header .ch-tail',
  'header.chat-header',
  '.custom-titlebar .custom-titlebar-safe',
  '.ch .ch-tail',
  '.ch-tail',
];

export function findChatHeaderTail(document: Document): Element | null {
  for (const selector of HEADER_TARGETS) {
    for (const candidate of document.querySelectorAll(selector)) {
      if (!isElementHidden(candidate)) return candidate;
    }
  }
  return null;
}
