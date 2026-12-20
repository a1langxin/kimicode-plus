import { FakeDocument, FakeElement } from "./fake-dom.js";

export interface MockOfficialDOM {
  doc: FakeDocument;
  tabs: Record<string, FakeElement>;
  panels: Record<string, FakeElement>;
  settingsTabList: FakeElement;
  settingsBody: FakeElement;
  agentDefaultsSec: FakeElement;
  subagentSec: FakeElement;
  composerToolbar: FakeElement;
  userMenu: FakeElement;
  sessionInfoAside: FakeElement;
  providerForm: FakeElement;
  selectOfficialTab(key: string): void;
  switchActiveSession(id: string): void;
  authRefreshCounts: { resetAuth: number; checkAuth: number; probeMembership: number; loadConfig: number };
}

export function buildOfficialHostDOM(): MockOfficialDOM {
  const doc = new FakeDocument();

  const authRefreshCounts = { resetAuth: 0, checkAuth: 0, probeMembership: 0, loadConfig: 0 };
  const sessionSubscribers = new Set<() => void>();
  const sessionStore = {
    activeSessionId: "sess-1",
    $subscribe(cb: () => void) {
      sessionSubscribers.add(cb);
      return () => sessionSubscribers.delete(cb);
    },
  };
  const authStore = {
    resetAuth() { authRefreshCounts.resetAuth += 1; },
    async checkAuth() { authRefreshCounts.checkAuth += 1; },
    async probeMembership() { authRefreshCounts.probeMembership += 1; },
  };
  const configStore = {
    config: { model: "k2" },
    async loadConfig() { authRefreshCounts.loadConfig += 1; },
    $subscribe() { return () => {}; },
  };
  const piniaMap = new Map<string, unknown>([
    ["kimi.sessions", sessionStore],
    ["kimi.auth", authStore],
    ["kimi.config", configStore],
  ]);

  const appRoot = doc.createElement("div");
  appRoot.id = "app";
  (appRoot as unknown as Record<string, unknown>).__vue_app__ = {
    config: { globalProperties: { $pinia: { _s: piniaMap } } },
  };
  doc.body.append(appRoot);

  // Sidebar + account trigger + user menu
  const sideColumn = doc.createElement("div");
  sideColumn.className = "side";
  const sideFooter = doc.createElement("div");
  sideFooter.className = "side-footer";
  const accountTrigger = doc.createElement("button");
  accountTrigger.className = "user-menu-trigger side-footer-account";
  const settingsBtn = doc.createElement("button");
  settingsBtn.className = "side-footer-settings";
  sideFooter.append(accountTrigger, settingsBtn);
  sideColumn.append(sideFooter);
  doc.body.append(sideColumn);

  const userMenu = doc.createElement("div");
  userMenu.className = "user-menu";
  const menuSep = doc.createElement("div");
  menuSep.className = "ui-menu-sep";
  userMenu.append(menuSep);
  doc.body.append(userMenu);

  // Session info aside + composer toolbar + right panel
  const sessionInfoAside = doc.createElement("aside");
  sessionInfoAside.className = "session-info";
  const siFolders = doc.createElement("div");
  siFolders.className = "si-folders";
  const sit = doc.createElement("div");
  sit.className = "sit";
  sessionInfoAside.append(siFolders, sit);
  doc.body.append(sessionInfoAside);

  const chatMain = doc.createElement("div");
  chatMain.className = "chat-main";
  const composer = doc.createElement("div");
  composer.className = "composer";
  const composerToolbar = doc.createElement("div");
  composerToolbar.className = "composer-toolbar";
  composer.append(composerToolbar);
  chatMain.append(composer);
  doc.body.append(chatMain);

  const ptShell = doc.createElement("div");
  ptShell.className = "pt-shell";
  const ptBody = doc.createElement("div");
  ptBody.className = "pt-body";
  ptShell.append(ptBody);
  doc.body.append(ptShell);

  // Settings dialog with official tabs and panels
  const dialog = doc.createElement("div");
  dialog.className = "settings-dialog";
  dialog.setAttribute("role", "dialog");
  const settingsTabList = doc.createElement("div");
  settingsTabList.className = "settings-tab-list";
  settingsTabList.setAttribute("role", "tablist");

  const tabSpecs: Array<[string, string]> = [
    ["general", "通用"],
    ["account", "账户"],
    ["agent", "智能体与会话"],
    ["providers", "模型供应商"],
    ["plugins", "插件"],
    ["lab", "实验室"],
    ["archived", "已归档的会话"],
  ];
  const tabs: Record<string, FakeElement> = {};
  for (const [key, label] of tabSpecs) {
    const tab = doc.createElement("button");
    tab.className = "tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-selected", "false");
    const svg = doc.createElement("svg");
    const span = doc.createElement("span");
    span.textContent = label;
    tab.append(svg, span);
    settingsTabList.append(tab);
    tabs[key] = tab;
  }

  const settingsRegion = doc.createElement("section");
  settingsRegion.className = "settings-region";
  const settingsBody = doc.createElement("div");
  settingsBody.className = "body";

  const generalPanel = doc.createElement("section");
  generalPanel.className = "panel";
  generalPanel.setAttribute("data-panel", "general");
  generalPanel.setAttribute("style", "display: none;");

  const accountPanel = doc.createElement("section");
  accountPanel.className = "panel";
  accountPanel.setAttribute("data-panel", "account");
  accountPanel.setAttribute("style", "display: none;");

  const agentPanel = doc.createElement("section");
  agentPanel.className = "panel";
  agentPanel.setAttribute("data-panel", "agent");
  agentPanel.setAttribute("style", "display: none;");
  const agentDefaultsSec = doc.createElement("section");
  agentDefaultsSec.className = "sec";
  const defaultsTitle = doc.createElement("h3");
  defaultsTitle.className = "sec-title";
  defaultsTitle.textContent = "Agent 默认值";
  agentDefaultsSec.append(defaultsTitle);
  const subagentSec = doc.createElement("section");
  subagentSec.className = "sec";
  const subagentTitle = doc.createElement("h3");
  subagentTitle.className = "sec-title";
  subagentTitle.textContent = "子智能体";
  subagentSec.append(subagentTitle);
  agentPanel.append(agentDefaultsSec, subagentSec);

  const providersPanel = doc.createElement("section");
  providersPanel.className = "panel";
  providersPanel.setAttribute("data-panel", "providers");
  providersPanel.setAttribute("style", "display: none;");
  const providerForm = doc.createElement("div");
  providerForm.className = "pf";
  const pmt = doc.createElement("div");
  pmt.className = "pmt";
  providerForm.append(pmt);
  providersPanel.append(providerForm);

  const panels: Record<string, FakeElement> = {
    general: generalPanel,
    account: accountPanel,
    agent: agentPanel,
    providers: providersPanel,
  };
  settingsBody.append(generalPanel, accountPanel, agentPanel, providersPanel);
  settingsRegion.append(settingsBody);
  dialog.append(settingsTabList, settingsRegion);
  doc.body.append(dialog);

  const selectOfficialTab = (key: string) => {
    for (const [k, btn] of Object.entries(tabs)) {
      const on = k === key;
      btn.classList.toggle("on", on);
      btn.setAttribute("aria-selected", String(on));
    }
    for (const [k, panel] of Object.entries(panels)) {
      if (k === key) panel.removeAttribute("style");
      else panel.setAttribute("style", "display: none;");
    }
  };
  selectOfficialTab("account");

  return {
    doc,
    tabs,
    panels,
    settingsTabList,
    settingsBody,
    agentDefaultsSec,
    subagentSec,
    composerToolbar,
    userMenu,
    sessionInfoAside,
    providerForm,
    selectOfficialTab,
    switchActiveSession(id: string) {
      sessionStore.activeSessionId = id;
      for (const cb of sessionSubscribers) cb();
    },
    authRefreshCounts,
  };
}
