import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

const browserRunner = pathToFileURL(resolve("../../scripts/panel_browser.mjs")).href;

test("embedded settings check core updates only when clicked", async t => {
  const { runPanel } = await import(browserRunner);
  const bundle = readFileSync("../internal/webassets/dist/host/enhancement.js", "utf8");
  const stylesheet = readFileSync("../internal/webassets/dist/host/enhancement.css", "utf8");
  await runPanel(t, "host-update-settings", bundle, `
    export default async function (_, { mountSurface }) {
      const mount = document.querySelector('#app');
      const calls = [];
      const status = { state: 'idle', currentVersion: '0.2.32', updateAvailable: false, canApply: false, autoCheck: true };
      const host = {
        subscribe() { return () => {}; },
        async request(action) {
          calls.push(action);
          if (action === 'update.status') return status;
          if (action === 'update.check') return { ...status, state: 'available', latestVersion: '0.2.33', publishedAt: '2026-12-24T08:00:00Z', releaseUrl: 'https://cnb.cool/wssz527/kimicode-plus/-/releases/tag/v0.2.33', releaseNotes: '修复顶栏更新提示与发布说明展示', updateAvailable: true, canApply: true };
          if (action === 'core.fetch') return { status: 200, bodyBase64: 'e30=' };
          return null;
        },
      };
      const surface = mountSurface(mount, 'settings', { host, stylesheetText: ${JSON.stringify(stylesheet)} });
      const card = () => mount.shadowRoot.querySelector('[aria-label="版本更新"]');
      const button = text => Array.from(card().querySelectorAll('button')).find(node => node.textContent.trim() === text);
      const until = async (condition, label) => {
        for (let i = 0; i < 100; i++) {
          if (condition()) return;
          await new Promise(r => setTimeout(r, 30));
        }
        throw Error(label);
      };
      try {
        await until(() => card()?.textContent.includes('尚未检查更新'), '设置未显示当前版本状态');
        if (calls.filter(action => action.startsWith('update.')).join() !== 'update.status') throw Error('打开设置触发了核心检查');
        if (card().textContent.includes('自动检查更新')) throw Error('自动检查开关仍存在');
        button('检查更新').click();
        await until(() => card().textContent.includes('0.2.33') && button('下载并更新'), '手动检查结果或更新按钮未显示');
        if (!card().textContent.includes('发布于')) throw Error('未显示发布日期');
        if (!card().querySelector('a.ekds-update-link')?.getAttribute('href')?.includes('0.2.33')) throw Error('未显示发布页链接');
        const notes = card().querySelector('details.ekds-update-notes');
        if (!notes || !notes.textContent.includes('更新说明')) throw Error('未显示更新说明折叠区');
        notes.querySelector('summary').click();
        if (!card().textContent.includes('修复顶栏更新提示与发布说明展示')) throw Error('更新说明内容未展示');
        if (calls.filter(action => action === 'update.check').length !== 1) throw Error('点击没有恰好发起一次手动检查');
        if (document.querySelector('[data-ekd-update-pill],[data-ekd-update-popover],.upd-pill')) throw Error('设置页出现了顶栏胶囊');
      } finally {
        surface.unmount();
      }
    }
  `);
});
