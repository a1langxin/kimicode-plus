import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { createElement, type ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { build } from "vite";

type Report = {
  host: { running?: boolean; attachState?: string; canReopen?: boolean; debugPort?: number; debugInstance?: boolean };
  windowsPortRecovery?: { state: string; port: number; process?: string; reason?: string };
  last?: { error: string };
};
type PanelProps = { status: Report; refresh: () => Promise<void> };

const bundle = await build({
  configFile: false,
  logLevel: "silent",
  esbuild: { jsx: "automatic" },
  build: {
    write: false,
    minify: false,
    lib: { entry: "src/components/WindowsAttachStatus.tsx", formats: ["cjs"] },
    rollupOptions: { external: /^react(?:\/.*)?$/ },
  },
});
const output = Array.isArray(bundle) ? bundle[0] : bundle;
assert.ok(output && "output" in output);
const chunk = output.output.find(item => item.type === "chunk");
assert.ok(chunk);
const require = createRequire(import.meta.url);
const evaluate = new Function("require", "exports", "window", chunk.code);

function loadPanel(requires = require as (name: string) => unknown, windowStub?: object) {
  const exports = {} as { WindowsAttachStatusPanel: ComponentType<PanelProps> };
  evaluate(requires, exports, windowStub);
  return exports.WindowsAttachStatusPanel;
}

const Panel = loadPanel();
const render = (status: Report) => renderToStaticMarkup(createElement(Panel, { status, refresh: async () => {} }));

test("attached uses the live host fields to distinguish normal and dynamic-port attach", () => {
  const attached = { running: true, attachState: "attached", canReopen: true };
  const oldCore = render({ host: attached });
  assert.match(oldCore, /运行中接入，独立插件界面可用/);
  assert.doesNotMatch(oldCore, /智能端口避让|上次冲突|立即重新打开/);
  assert.match(oldCore, /刷新接入状态/);
  assert.match(render({ host: { ...attached, debugPort: 49152 } }), /动态端口启动接入/);
  assert.match(render({ host: { ...attached, debugPort: 49152, debugInstance: true } }), /运行中接入/);
});

test("all recovery states describe the last conflict separately from the live attach mode", () => {
  const descriptions = {
    waiting: /等待端口释放或会话空闲，保留当前窗口/,
    busy: /会话正在运行或等待操作，保留当前窗口/,
    unknown: /无法确认重开条件，保留当前窗口/,
    reopening: /正在自动重新打开 Kimi Code.*尝试使用其他端口/,
    avoided: /已用动态端口避开冲突/,
    released: /原冲突端口已释放/,
    failed: /自动重开失败/,
    previous: /本次核心运行曾遇到冲突，与当前客户端无关/,
  };
  for (const [state, expected] of Object.entries(descriptions)) {
    const html = render({
      host: { running: true, attachState: "compatibility", canReopen: true },
      windowsPortRecovery: { state, port: 9229, process: state === "unknown" ? undefined : "DevTool.exe" },
    });
    const live = html.match(/<div role="status">(.*?)<\/div>/)?.[1];
    assert.ok(live, state);
    assert.equal(html.match(/role="status"/g)?.length, 1, state);
    assert.match(live, /兼容接入中/);
    assert.match(live, expected);
    assert.doesNotMatch(live, /上次冲突|请.*重新打开|动态端口启动接入/);
    assert.match(html, state === "unknown" ? /上次冲突：端口 9229 · 未识别占用程序/ : /上次冲突：端口 9229 · DevTool\.exe/);
    assert.match(html, /立即重新打开/);
    assert.equal(/<button[^>]*disabled[^>]*>.*?立即重新打开<\/button>/.test(html), state === "reopening");
    if (state === "failed") assert.doesNotMatch(html, /避开冲突|已恢复/);
  }
});

test("closed clients and older failures retain useful guidance and diagnostics", () => {
  assert.match(render({ host: { running: false } }), /请打开 Kimi Code/);
  const failure = render({ host: { running: true, attachState: "failed", canReopen: true }, last: { error: "attach failed" } });
  assert.match(failure, /运行中接入失败/);
  assert.match(failure, /立即重新打开/);
  assert.match(failure, /<summary>诊断详情<\/summary><p>attach failed<\/p>/);
  const recovery = render({
    host: { running: true, attachState: "failed" },
    windowsPortRecovery: { state: "failed", port: 9229, reason: "无法正常退出" },
    last: { error: "端口仍被占用" },
  });
  assert.match(recovery, /诊断详情.*无法正常退出/);
  assert.doesNotMatch(recovery, /端口仍被占用/);
  assert.match(render({ host: { running: false, attachState: "reopening" } }), /正在重新打开 Kimi Code/);
  const reopening = render({
    host: { running: false, attachState: "reopening" },
    windowsPortRecovery: { state: "reopening", port: 9229 },
  });
  assert.equal(reopening.match(/重新打开 Kimi Code/g)?.length, 1);
});

test("waiting and reopening only schedule the next poll after the current read and stop on cleanup", async () => {
  for (const [state, expectedDelay] of [["busy", 10000], ["reopening", 1800]] as const) {
    const effects: Array<() => (() => void) | undefined> = [];
    const timers = new Map<number, { callback: () => Promise<void>; delay: number }>();
    let nextTimer = 0;
    const windowStub = {
      setTimeout(callback: () => Promise<void>, delay: number) {
        timers.set(++nextTimer, { callback, delay });
        return nextTimer;
      },
      clearTimeout: (id: number) => timers.delete(id),
    };
    const PanelWithEffects = loadPanel(name => name === "react"
      ? { ...require(name), useEffect: (effect: () => (() => void) | undefined) => effects.push(effect) }
      : require(name), windowStub);
    let calls = 0;
    let finish!: () => void;
    const pending = new Promise<void>(resolve => { finish = resolve; });
    renderToStaticMarkup(createElement(PanelWithEffects, {
      status: { host: { running: true }, windowsPortRecovery: { state, port: 9229 } },
      refresh: () => { calls++; return pending; },
    }));
    const cleanups = effects.map(effect => effect());
    assert.equal(timers.size, 1);
    assert.equal(timers.get(1)?.delay, expectedDelay);
    const poll = timers.get(1)!.callback();
    timers.delete(1);
    assert.equal(calls, 1);
    assert.equal(timers.size, 0);
    finish();
    await poll;
    assert.equal(timers.size, 1);
    const pollAtCleanup = timers.get(2)!.callback();
    for (const clean of cleanups) clean?.();
    await pollAtCleanup;
    assert.equal(timers.size, 0);
    assert.equal(calls, 2);
  }
});
