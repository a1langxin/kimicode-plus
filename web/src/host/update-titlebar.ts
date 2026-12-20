export const UPDATE_SURFACE_STYLES = `
    [data-ekd-update-pill].upd-pill{display:inline-flex;align-items:center;gap:4px;flex:none;height:24px;padding:0 9px;border:0;border-radius:9999px;font:500 11.5px/1 var(--font-ui,system-ui);white-space:nowrap;cursor:pointer;background:var(--color-warning,#d9822b);color:var(--color-text-on-accent,#fff);transition:filter 120ms ease;-webkit-app-region:no-drag}
    [data-ekd-update-pill].upd-pill:hover{filter:brightness(1.08)}
    [data-ekd-update-pill].upd-pill:focus-visible{outline:none;box-shadow:var(--p-focus-ring,0 0 0 2px color-mix(in srgb,var(--color-accent,#5b8def) 55%,transparent))}
    [data-ekd-update-pill].upd-pill[data-state="downloading"]{background:var(--color-accent,#5b8def);color:var(--color-text-on-accent,#fff)}
    [data-ekd-update-pill].upd-pill .upd-pill-icon-wrap{display:inline-flex;flex:none;align-items:center;justify-content:center}
    [data-ekd-update-pill].upd-pill .upd-pill-icon{flex:none;color:currentColor}
    [data-ekd-update-pill].upd-pill .upd-pill-text{font-variant-numeric:tabular-nums}
    .custom-titlebar-safe>[data-ekd-update-pill].upd-pill{margin-left:auto;margin-right:8px}
    .side.macos-desktop.history-nav .ch-tail:has(>[data-ekd-update-pill]){max-width:100%}
    .side.macos-desktop .ch-tail [data-ekd-update-pill].upd-pill{width:24px;height:24px;padding:0;justify-content:center;gap:0}
    .side.macos-desktop .ch-tail [data-ekd-update-pill].upd-pill .upd-pill-text{display:none}
    @container sidebar-header (max-width: 210px){.ch-tail [data-ekd-update-pill].upd-pill{width:24px;height:24px;padding:0;justify-content:center;gap:0}.ch-tail [data-ekd-update-pill].upd-pill .upd-pill-text{display:none}}
    @container (max-width: 520px){header.chat-header>[data-ekd-update-pill].upd-pill{width:24px;height:24px;padding:0;justify-content:center;gap:0}header.chat-header>[data-ekd-update-pill].upd-pill .upd-pill-text{display:none}}
    .ekd-upd-pop{position:fixed;z-index:var(--ekdp-z-widget,9300);box-sizing:border-box;max-height:calc(100vh - 24px);overflow-y:auto;padding:16px;border:1px solid var(--color-line,rgba(128,128,128,.24));border-radius:14px;background:var(--color-surface-raised,var(--color-surface,var(--color-bg,light-dark(#fff,#222))));color:var(--color-text,light-dark(#1a1c20,#eee));font:12.5px/1.5 var(--font-ui,system-ui);box-shadow:0 16px 44px light-dark(rgba(15,23,42,.14),rgba(0,0,0,.42))}
    .ekd-upd-head{display:flex;align-items:flex-start;gap:10px}
    .ekd-upd-heading{display:flex;flex:1;min-width:0;flex-direction:column;gap:2px}
    .ekd-upd-title{font-size:13.5px;font-weight:600;color:var(--color-text,light-dark(#1a1c20,#eee))}
    .ekd-upd-meta{font-size:11.5px;color:var(--color-text-faint,light-dark(#6b7280,#8e8e93))}
    .ekd-upd-close{flex:none;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--color-text-muted,var(--color-text-secondary,light-dark(#5c6370,#aaa)));font:16px/1 var(--font-ui,system-ui);cursor:pointer}
    .ekd-upd-close:hover{background:var(--color-hover,rgba(128,128,128,.16));color:var(--color-text,light-dark(#1a1c20,#eee))}
    .ekd-upd-body{display:flex;flex-direction:column;gap:10px;margin-top:10px}
    .ekd-upd-message{margin:0;font-size:12px;color:var(--color-text-muted,var(--color-text-secondary,light-dark(#5c6370,#aaa)));word-break:break-word}
    .ekd-upd-message.is-error{color:var(--color-danger,#c64b52)}
    .ekd-upd-notes{margin:0;padding-top:10px;border-top:1px solid var(--color-line,rgba(128,128,128,.24))}
    .ekd-upd-notes-body{margin:0;max-height:min(280px,38vh);overflow-y:auto;font:12px/1.6 var(--font-ui,system-ui);color:var(--color-text,light-dark(#1a1c20,#eee));scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--color-text-faint,#888) 38%,transparent) transparent}
    .ekd-upd-notes-body::-webkit-scrollbar{width:6px}
    .ekd-upd-notes-body::-webkit-scrollbar-track{background:transparent}
    .ekd-upd-notes-body::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--color-text-faint,#888) 34%,transparent);border-radius:9999px}
    .ekd-upd-list{margin:0;padding-left:16px;display:flex;flex-direction:column;gap:4px}
    .ekd-upd-list li{margin:0}
    .ekd-upd-h{margin:8px 0 4px;font-size:12px;font-weight:600;color:var(--color-text,light-dark(#1a1c20,#eee))}
    .ekd-upd-h:first-child{margin-top:0}
    .ekd-upd-p{margin:0 0 6px}
    .ekd-upd-p:last-child{margin-bottom:0}
    .ekd-upd-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid var(--color-line,rgba(128,128,128,.2))}
    .ekd-upd-links{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .ekd-upd-actions{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;max-width:100%;margin-left:auto}
    .ekd-upd-secondary{height:30px;padding:0 10px;border:1px solid var(--color-line,rgba(128,128,128,.28));border-radius:8px;background:transparent;color:var(--color-text,light-dark(#1a1c20,#eee));font:500 12px/1 var(--font-ui,system-ui);cursor:pointer;white-space:nowrap}
    .ekd-upd-secondary:hover{background:var(--color-hover,rgba(128,128,128,.12))}
    .ekd-upd-primary{height:30px;padding:0 12px;border:0;border-radius:8px;background:var(--color-accent,#2563eb);color:var(--color-text-on-accent,#fff);font:500 12px/1 var(--font-ui,system-ui);cursor:pointer;white-space:nowrap}
    .ekd-upd-primary:hover{filter:brightness(1.08)}
    .ekd-upd-primary:disabled{opacity:.6;cursor:default}
    .ekd-upd-link{padding:0;border:0;background:transparent;color:var(--color-text-muted,var(--color-text-secondary,light-dark(#5c6370,#aaa)));font:11.5px/1.4 var(--font-ui,system-ui);cursor:pointer}
    .ekd-upd-link:hover{color:var(--color-text,light-dark(#1a1c20,#eee));text-decoration:underline}
    .ekd-upd-plugin-box{display:flex;flex-direction:column;gap:6px;padding-top:10px;border-top:1px solid var(--color-line,rgba(128,128,128,.24))}
    .ekd-upd-plugin-box:first-child{padding-top:0;border-top:0}
    .ekd-upd-plugin-list{display:flex;flex-direction:column;gap:6px;max-height:200px;overflow-y:auto}
    .ekd-upd-plugin-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 8px;border:1px solid var(--color-line,rgba(128,128,128,.2));border-radius:8px;background:var(--color-hover,rgba(128,128,128,.06))}
    .ekd-upd-plugin-permissions{font-size:11px;overflow-wrap:anywhere}
    .ekd-upd-plugin-risk{display:flex;align-items:flex-start;gap:6px;font-size:11.5px}
    .ekd-upd-plugin-copy{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1 1 auto}
    .ekd-upd-plugin-name{font-size:12px;font-weight:600;color:var(--color-text,light-dark(#1a1c20,#eee));overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    .ekd-upd-plugin-ver{font-size:11px;color:var(--color-text-faint,light-dark(#6b7280,#8e8e93));font-variant-numeric:tabular-nums}
    .ekd-upd-plugin-tag{flex:none;font-size:10.5px;font-weight:500;padding:2px 6px;border-radius:999px;background:color-mix(in srgb,var(--color-accent,#2563eb) 14%,transparent);color:var(--color-accent,#2563eb);white-space:nowrap}
    .ekd-upd-plugin-tag.is-blocked{background:color-mix(in srgb,var(--color-warning,#b4761f) 15%,transparent);color:var(--color-warning,#b4761f)}
`;

export function updatePillReference(target: Element): Element | null {
  if (!target.classList.contains('chat-header')) return null;
  const direct = (selector: string) => Array.from(target.children).find(child => child.matches(selector));
  const spacer = direct('.ch-spacer');
  return spacer ? spacer.nextElementSibling : direct('.ch-session-info') ?? direct('.ch-toggles') ?? null;
}

export function placeUpdatePill(target: Element & { moveBefore?(node: Node, child: Node | null): void }, pill: HTMLButtonElement, before: Element | null): void {
  if (before === pill || (pill.parentElement === target && pill.nextElementSibling === before)) return;
  if (typeof target.moveBefore === 'function' && target.isConnected && pill.isConnected) {
    target.moveBefore(pill, before);
  } else if (before) {
    target.insertBefore(pill, before);
  } else {
    target.append(pill);
  }
}
