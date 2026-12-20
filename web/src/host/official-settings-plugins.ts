import { markSelfManaged } from './dom-observer.js';
import type { DOMContractEvaluation, HostBundleModule, NativeHostHandle, OfficialSectionEntry, RendererState, SurfaceHandle } from './types.js';

export function placeOfficialSection(
  state: Pick<RendererState, 'officialSections'>,
  panel: Element,
  key: string,
  surface: string,
  placement: { kind: 'prepend' | 'append' | 'after'; anchor?: Element | null },
  mountFn: (element: HTMLElement, surfaceName: string, host: NativeHostHandle) => SurfaceHandle,
  makeHostFn: (close: () => void) => NativeHostHandle,
  doc: Pick<Document, 'createElement' | 'querySelectorAll'> = document,
): OfficialSectionEntry {
  let entry = state.officialSections.get(key);
  for (const extra of doc.querySelectorAll(`[data-ekd-official-section="${key}"]`)) {
    if (!entry || extra !== entry.hostEl) extra.remove();
  }
  if (!entry) {
    const hostEl = markSelfManaged(doc.createElement('div'));
    hostEl.className = 'ekd-official-section';
    hostEl.dataset.ekdOfficialSection = key;
    const handle = mountFn(hostEl, surface, makeHostFn(() => {}));
    entry = { key, surface, hostEl, handle };
    state.officialSections.set(key, entry);
  }
  const { hostEl } = entry;
  if (placement.kind === 'prepend') {
    if (hostEl.parentElement !== panel || panel.firstElementChild !== hostEl) {
      panel.insertBefore(hostEl, panel.firstChild);
    }
    return entry;
  }
  if (placement.kind === 'after' && placement.anchor && placement.anchor.parentElement && panel.contains(placement.anchor)) {
    const container = placement.anchor.parentElement;
    if (hostEl.parentElement !== container || placement.anchor.nextElementSibling !== hostEl) {
      placement.anchor.after(hostEl);
    }
    return entry;
  }
  if (hostEl.parentElement !== panel || panel.lastElementChild !== hostEl) {
    panel.append(hostEl);
  }
  return entry;
}

type OfficialSettingsPluginsDeps = {
  state: Pick<RendererState, 'officialSections' | 'officialPluginsPanel' | 'officialPluginsSeg'
    | 'officialPluginsTabBtn' | 'officialPluginsSegClick' | 'officialPluginsTabActive' | 'officialPluginsTabPending'
    | 'settingsDialog' | 'settingsActiveTab'>;
  module: Pick<HostBundleModule, 'findOfficialSettingsPanel' | 'hasActiveSettingsSubpage'>;
  mount(element: HTMLElement, surface: string, host: NativeHostHandle): SurfaceHandle;
  makeHost(close: () => void): NativeHostHandle;
  unmountHandle(handle: SurfaceHandle): void;
  ensure(urgent?: boolean): void;
};

export function createOfficialSettingsPlugins({ state, module, mount, makeHost, unmountHandle, ensure }: OfficialSettingsPluginsDeps) {
  function clearOfficialPluginsTab(resetActive = true): void {
    if (state.officialPluginsSeg && state.officialPluginsSegClick) {
      state.officialPluginsSeg.removeEventListener('click', state.officialPluginsSegClick, true);
    }
    if (state.officialPluginsSeg) {
      state.officialPluginsSeg.removeAttribute('data-ekd-plugins-active');
    }
    if (state.officialPluginsPanel) {
      state.officialPluginsPanel.classList.remove('ekd-plugins-active');
      state.officialPluginsPanel.removeAttribute('data-ekd-plugins-segmented');
    }
    state.officialPluginsTabBtn?.remove();
    state.officialPluginsPanel = null;
    state.officialPluginsSeg = null;
    state.officialPluginsTabBtn = null;
    state.officialPluginsSegClick = null;
    if (resetActive) state.officialPluginsTabActive = false;
  }
  function applyOfficialPluginsTabState(panelEl: Element | null, seg: Element | null, btn: HTMLElement | null): void {
    const active = state.officialPluginsTabActive === true;
    if (panelEl) {
      const htmlPanel = panelEl as HTMLElement;
      if (htmlPanel.dataset.ekdPluginsSegmented !== 'true') htmlPanel.dataset.ekdPluginsSegmented = 'true';
      if (panelEl.classList.contains('ekd-plugins-active') !== active) {
        panelEl.classList.toggle('ekd-plugins-active', active);
      }
    }
    if (seg) {
      const hasAttr = seg.getAttribute('data-ekd-plugins-active') === 'true';
      if (active && !hasAttr) seg.setAttribute('data-ekd-plugins-active', 'true');
      else if (!active && hasAttr) seg.removeAttribute('data-ekd-plugins-active');
    }
    if (btn) {
      if (btn.classList.contains('is-on') !== active) btn.classList.toggle('is-on', active);
      if (btn.getAttribute('aria-selected') !== String(active)) btn.setAttribute('aria-selected', String(active));
    }
  }
  function unmountOfficialSection(key: string): void {
    const entry = state.officialSections.get(key);
    if (!entry) return;
    state.officialSections.delete(key);
    unmountHandle(entry.handle);
    entry.hostEl.remove();
  }
  function unmountAllOfficialSections(): void {
    clearOfficialPluginsTab(true);
    for (const key of [...state.officialSections.keys()]) unmountOfficialSection(key);
    for (const stale of document.querySelectorAll('[data-ekd-official-section], [data-ekd-plugins-tab]')) stale.remove();
  }
  function placeSection(
    panelEl: Element,
    key: string,
    surface: string,
    placement: { kind: 'prepend' | 'append' | 'after'; anchor?: Element | null },
  ): OfficialSectionEntry {
    return placeOfficialSection(state, panelEl, key, surface, placement, mount, makeHost, document);
  }
  function syncOfficialSettingsSections(evaluation: DOMContractEvaluation): void {
    if (!state.settingsDialog || state.settingsActiveTab || evaluation.byId['dom.settings_dialog']?.status === 'disabled') {
      unmountAllOfficialSections();
      return;
    }
    const desired = new Set<string>();
    if (evaluation.byId['dom.settings_plugins']?.status !== 'disabled') {
      const pluginsPanel = module.findOfficialSettingsPanel(document, 'plugins');
      if (pluginsPanel) {
        const officialDetailOpen = Boolean(pluginsPanel.querySelector('.plugin-details')) || module.hasActiveSettingsSubpage(pluginsPanel);
        const seg = officialDetailOpen
          ? null
          : pluginsPanel.querySelector('.pp-toolbar [role="tablist"], .pp-toolbar .ui-seg');
        const officialBtn = seg
          ? seg.querySelector('button[role="tab"]:not([data-ekd-plugins-tab]), .ui-seg__item:not([data-ekd-plugins-tab])')
          : null;
        if (seg && officialBtn && state.officialPluginsTabPending) {
          state.officialPluginsTabActive = true;
          state.officialPluginsTabPending = false;
        }
        if (officialDetailOpen) {
          clearOfficialPluginsTab(true);
          const existingPlugins = state.officialSections.get('plugins');
          if (existingPlugins && existingPlugins.hostEl.isConnected) {
            desired.add('plugins');
            existingPlugins.hostEl.hidden = true;
            existingPlugins.hostEl.setAttribute('aria-hidden', 'true');
          }
        } else if (seg && officialBtn) {
          if (state.officialPluginsSeg !== seg || !state.officialPluginsTabBtn?.isConnected) {
            clearOfficialPluginsTab(false);
            const btn = markSelfManaged(officialBtn.cloneNode(false) as HTMLElement);
            btn.classList.remove('is-on');
            btn.removeAttribute('disabled');
            btn.dataset.ekdPluginsTab = 'true';
            btn.setAttribute('role', 'tab');
            btn.setAttribute('aria-selected', String(state.officialPluginsTabActive));
            btn.textContent = 'KimiCode+';
            btn.addEventListener('click', event => {
              event.preventDefault();
              event.stopPropagation();
              const wasActive = state.officialPluginsTabActive === true;
              state.officialPluginsTabActive = true;
              applyOfficialPluginsTabState(pluginsPanel, seg, btn);
              const existingPlugins = state.officialSections.get('plugins');
              if (existingPlugins) {
                existingPlugins.hostEl.hidden = false;
                existingPlugins.hostEl.removeAttribute('aria-hidden');
              }
              if (wasActive) {
                try {
                  window.dispatchEvent(new CustomEvent('ekd:plugins-tab-reselect'));
                } catch {}
              }
              ensure(true);
            });
            seg.append(btn);
            const onSegClick = (event: Event) => {
              const clicked = (event.target as Element | null)?.closest?.('button[role="tab"], .ui-seg__item');
              if (!clicked || clicked.hasAttribute('data-ekd-plugins-tab')) return;
              if (state.officialPluginsTabActive) {
                state.officialPluginsTabActive = false;
                applyOfficialPluginsTabState(pluginsPanel, seg, btn);
                const existingPlugins = state.officialSections.get('plugins');
                if (existingPlugins) {
                  existingPlugins.hostEl.hidden = true;
                  existingPlugins.hostEl.setAttribute('aria-hidden', 'true');
                }
                setTimeout(() => ensure(true), 20);
              }
            };
            seg.addEventListener('click', onSegClick, true);
            state.officialPluginsPanel = pluginsPanel;
            state.officialPluginsSeg = seg;
            state.officialPluginsTabBtn = btn;
            state.officialPluginsSegClick = onSegClick;
          }
          applyOfficialPluginsTabState(pluginsPanel, seg, state.officialPluginsTabBtn);
          if (state.officialPluginsTabActive) {
            desired.add('plugins');
            const entry = placeSection(pluginsPanel, 'plugins', 'settings-plugins', { kind: 'append' });
            entry.hostEl.hidden = false;
            entry.hostEl.removeAttribute('aria-hidden');
          } else {
            const existingPlugins = state.officialSections.get('plugins');
            if (existingPlugins && pluginsPanel.contains(existingPlugins.hostEl) && existingPlugins.hostEl.isConnected) {
              desired.add('plugins');
              existingPlugins.hostEl.hidden = true;
              existingPlugins.hostEl.setAttribute('aria-hidden', 'true');
            }
          }
        } else {
          clearOfficialPluginsTab(true);
          desired.add('plugins');
          const entry = placeSection(pluginsPanel, 'plugins', 'settings-plugins', { kind: 'append' });
          entry.hostEl.hidden = false;
          entry.hostEl.removeAttribute('aria-hidden');
        }
      } else {
        clearOfficialPluginsTab(true);
        const existingPlugins = state.officialSections.get('plugins');
        if (existingPlugins && existingPlugins.hostEl.isConnected) {
          desired.add('plugins');
          existingPlugins.hostEl.hidden = true;
          existingPlugins.hostEl.setAttribute('aria-hidden', 'true');
        }
      }
    } else {
      clearOfficialPluginsTab(true);
    }
    for (const key of [...state.officialSections.keys()]) {
      if (!desired.has(key)) unmountOfficialSection(key);
    }
    for (const stale of document.querySelectorAll('[data-ekd-official-section]')) {
      const key = (stale as HTMLElement).dataset.ekdOfficialSection;
      const active = key ? state.officialSections.get(key) : null;
      if (!active || active.hostEl !== stale) stale.remove();
    }
  }

  return { syncOfficialSettingsSections, unmountAllOfficialSections };
}
