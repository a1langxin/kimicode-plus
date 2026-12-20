const FEATURE_NOTICE_ID = 'v0.2.30-browser-ext';
const FEATURE_NOTICE_MIN_VERSION = '0.2.30';
const FEATURE_NOTICE_DISMISS_KEY = 'ekd.featureNoticeDismissed';
const PENDING_PLUGIN_FOCUS_KEY = 'ekd.pendingPluginFocus';
const FEATURE_NOTICE_ICON = '<svg class="upd-pill-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"></path></svg>';
function compareSemver(a: string | undefined, b: string): number {
  const parse = (raw: string | undefined): [number, number, number] | null => {
    const clean = String(raw || '').trim().replace(/^v/i, '').split(/[-+]/)[0] || '';
    if (!clean) return null;
    const parts = clean.split('.');
    if (parts.length < 2) return null;
    const nums = parts.slice(0, 3).map(part => Number.parseInt(part, 10));
    if (nums.some(n => !Number.isFinite(n) || n < 0)) return null;
    return [nums[0] ?? 0, nums[1] ?? 0, nums[2] ?? 0];
  };
  const pa = parse(a);
  const pb = parse(b);
  if (!pa || !pb) return -1;
  for (let i = 0; i < 3; i += 1) {
    if (pa[i]! !== pb[i]!) return pa[i]! - pb[i]!;
  }
  return 0;
}

export interface FeatureNoticePopoverUi {
  el<T extends HTMLElement = HTMLElement>(tag: string): T;
  appendNotes(container: HTMLElement, text: string): void;
  appendAction(container: HTMLElement, label: string, className: string, onClick: () => void): void;
  closePopover(): void;
  syncPill(): void;
  openSettings(tab?: string): Promise<void>;
  popover: HTMLElement;
}

export interface FeatureNoticeController {
  visible(version?: string): boolean;
  renderPopover(version: string | undefined, ui: FeatureNoticePopoverUi): void;
  dispose(): void;
}

export function createFeatureNotice(deps: {
  isPluginUpdateVisible: () => boolean;
  onSeen: () => void;
  closePopoverIfIdle: () => void;
}): FeatureNoticeController {
  let featureNoticeDismissedLocal = false;

  function readFeatureNoticeDismissedSet(): Set<string> {
    try {
      const raw = window.localStorage.getItem(FEATURE_NOTICE_DISMISS_KEY);
      if (!raw) return new Set();
      if (raw === FEATURE_NOTICE_ID) return new Set([raw]);
      const parsed = JSON.parse(raw);
      return new Set(Array.isArray(parsed) ? parsed.filter((item: unknown): item is string => typeof item === 'string' && Boolean(item)) : []);
    } catch {
      return new Set();
    }
  }
  function featureNoticeDismissed(): boolean {
    if (featureNoticeDismissedLocal) return true;
    try {
      if (window.sessionStorage.getItem(FEATURE_NOTICE_DISMISS_KEY) === FEATURE_NOTICE_ID) return true;
    } catch {}
    return readFeatureNoticeDismissedSet().has(FEATURE_NOTICE_ID);
  }
  function writeFeatureNoticeDismissed(): void {
    featureNoticeDismissedLocal = true;
    try {
      const seen = readFeatureNoticeDismissedSet();
      seen.add(FEATURE_NOTICE_ID);
      window.localStorage.setItem(FEATURE_NOTICE_DISMISS_KEY, JSON.stringify([...seen]));
      window.sessionStorage.setItem(FEATURE_NOTICE_DISMISS_KEY, FEATURE_NOTICE_ID);
    } catch {}
    try {
      if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('ekd:feature-notice-seen'));
      }
    } catch {}
  }
  function featureNoticeVisible(version?: string): boolean {
    return compareSemver(version, FEATURE_NOTICE_MIN_VERSION) >= 0 && !featureNoticeDismissed();
  }
  const onFeatureNoticeSeen = () => {
    if (featureNoticeDismissedLocal) return;
    writeFeatureNoticeDismissed();
    if (!deps.isPluginUpdateVisible()) deps.closePopoverIfIdle();
    deps.onSeen();
  };
  if (typeof window.addEventListener === 'function') {
    window.addEventListener('ekd:feature-notice-seen', onFeatureNoticeSeen);
  }
  function renderPopover(version: string | undefined, ui: FeatureNoticePopoverUi): void {
    const dismiss = writeFeatureNoticeDismissed;
    const fh = ui.el('div');
    fh.className = 'ekd-upd-head';
    const fHeading = ui.el('div');
    fHeading.className = 'ekd-upd-heading';
    const fTitle = ui.el('strong');
    fTitle.className = 'ekd-upd-title';
    fTitle.textContent = '新功能：浏览器扩展桥接';
    const fMeta = ui.el('span');
    fMeta.className = 'ekd-upd-meta';
    fMeta.textContent = `KimiCode+ v${version || FEATURE_NOTICE_MIN_VERSION} · 仅本次更新提醒一次`;
    fHeading.append(fTitle, fMeta);
    const fClose = ui.el<HTMLButtonElement>('button');
    fClose.type = 'button';
    fClose.className = 'ekd-upd-close';
    fClose.setAttribute('aria-label', '关闭新功能提示');
    fClose.textContent = '×';
    fClose.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
      ui.closePopover();
      ui.syncPill();
    });
    fh.append(fHeading, fClose);

    const fBody = ui.el('div');
    fBody.className = 'ekd-upd-body';
    const fNotes = ui.el('div');
    fNotes.className = 'ekd-upd-notes';
    const fNotesBody = ui.el('div');
    fNotesBody.className = 'ekd-upd-notes-body';
    ui.appendNotes(fNotesBody, [
        '- 把 Kimi Code 已配置的全部模型（或按需勾选部分模型）接入 Chrome / Edge 官方 Kimi 浏览器扩展，零重复录 Key。',
        '- 网页划词默认保持官方，也可在开启弹窗里直接指定固定使用某个 Kimi Code 模型。',
        '- 独立端口与仅限 agent-gw.kimi.com 的本机证书，与 KimiWork+ 零冲突共存；稍后也可随时在「设置 → KimiCode+」或「插件 → KimiCode+」找到入口。',
      ].join('\n'),
    );
    fNotes.append(fNotesBody);
    fBody.append(fNotes);

    const fFoot = ui.el('div');
    fFoot.className = 'ekd-upd-foot';
    const fActions = ui.el('div');
    fActions.className = 'ekd-upd-actions';
    ui.appendAction(fActions, '知道了', 'ekd-upd-secondary', () => {
      dismiss();
      ui.closePopover();
      ui.syncPill();
    });
    ui.appendAction(fActions, '去开启接入', 'ekd-upd-primary', () => {
      dismiss();
      ui.closePopover();
      ui.syncPill();
      try {
        window.sessionStorage.setItem(PENDING_PLUGIN_FOCUS_KEY, 'kimicode-plus.browser-ext');
      } catch {}
      if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('ekd:focus-plugin', { detail: { id: 'kimicode-plus.browser-ext' } }));
      }
      void ui.openSettings('plugins-ekd');
    });
    fFoot.append(fActions);
    ui.popover.append(fh, fBody, fFoot);
    return;
  }

  return {
    visible: featureNoticeVisible,
    renderPopover,
    dispose() {
      if (typeof window.removeEventListener === 'function') {
        window.removeEventListener('ekd:feature-notice-seen', onFeatureNoticeSeen);
      }
    },
  };
}

export { FEATURE_NOTICE_ID, FEATURE_NOTICE_MIN_VERSION, PENDING_PLUGIN_FOCUS_KEY, FEATURE_NOTICE_ICON };