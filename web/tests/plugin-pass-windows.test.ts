import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import type { FakeElement } from "./helpers/fake-dom.js";
import { key, mount, pass, startStorage, type Value } from "./plugin-pass-fixture.js";

test("Windows lexer preserves backslashes, blocks escaped/UNC/drive-relative paths, and forwards intact Windows paths to passGuard", async t => {
  const winCwd = "C:\\workspace\\project";
  const winPass = { cwd: winCwd, presets: ["readonly"] };
  const winVerdict = (command: string) => pass.evaluateCommand(command, { pass: winPass, targetCwd: winCwd });

  const tokenized = pass.tokenizeCommand("cat C:\\Windows\\win.ini", { windows: true });
  assert.equal(tokenized.ok, true);
  assert.deepEqual(tokenized.tokens.map((item: { value: string }) => item.value), ["cat", "C:\\Windows\\win.ini"]);

  for (const command of [
    "cat C:\\Windows\\win.ini",
    "cat ..\\secret.txt",
    "rg foo \\\\evil-server\\share\\file",
    "cat \\Windows\\win.ini",
    "cat D:secret.txt",
  ]) {
    const res = winVerdict(command);
    assert.equal(res.allowed, false, command);
    assert.equal(res.code, "PATH_ESCAPE_BLOCKED", command);
  }
  for (const command of [
    'cat "C:\\workspace\\project\\a.txt"',
    "cat 'src\\a.txt'",
    "cat %USERPROFILE%\\secret.txt",
  ]) {
    const res = winVerdict(command);
    assert.equal(res.allowed, false, command);
    assert.equal(res.code, "SHELL_METACHAR_BLOCKED", command);
  }

  assert.equal(winVerdict("cat src\\app.ts").allowed, true);
  assert.equal(winVerdict("cat C:\\workspace\\project\\src\\app.ts").allowed, true);

  const shared = startStorage();
  const ui = await mount(t, shared.storage, [
    { id: "win-escape", toolName: "Shell", command: "cat C:\\Windows\\win.ini", cwd: winCwd },
    { id: "win-dotdot", toolName: "Shell", command: "cat ..\\secret.txt", cwd: winCwd },
    { id: "win-unc", toolName: "Shell", command: "rg foo \\\\evil-server\\share\\file", cwd: winCwd },
    { id: "win-safe", toolName: "Shell", command: "cat src\\app.ts", cwd: winCwd },
  ], undefined, pass, winCwd);
  await ui.issue();
  assert.deepEqual(ui.submitted.map(item => item.interactionId), ["win-safe"]);
  const guard = ui.submitted[0].passGuard as { paths: string[]; workingDir: string; allowedRoot: string };
  assert.equal(guard.allowedRoot, winCwd);
  assert.equal(guard.workingDir, winCwd);
  assert.ok(guard.paths.includes("src\\app.ts"), `expected raw backslash path in ${JSON.stringify(guard.paths)}`);
});

test("Windows custom prefixes keep backslashes through sanitizing, rule compilation, saving and reloading", async t => {
  const winCwd = "C:\\workspace\\project";
  const customText = "cat src\\app.ts\ncat C:\\workspace\\project\\src\\app.ts";
  const expectedRules = ["cat src\\app.ts", "cat C:\\workspace\\project\\src\\app.ts"];

  const sanitized = pass.sanitizeCustomPrefixes(customText, { windows: true });
  assert.deepEqual(sanitized.valid, expectedRules);
  assert.equal(sanitized.rejected.length, 0);
  assert.deepEqual(pass.sanitizeCustomPrefixes(customText).valid, expectedRules);
  const customPass = { cwd: winCwd, presets: [], customPrefixes: sanitized.valid };
  const verdict = (command: string) => pass.evaluateCommand(command, { pass: customPass, targetCwd: winCwd });
  assert.equal(verdict("cat src\\app.ts").allowed, true);
  assert.equal(verdict("cat C:\\workspace\\project\\src\\app.ts").allowed, true);
  for (const command of [
    "cat ..\\secret.txt",
    "cat C:\\Windows\\win.ini",
    "rg foo \\\\evil-server\\share\\file",
    "cat D:secret.txt",
  ]) {
    assert.equal(verdict(command).allowed, false, command);
    assert.equal(verdict(command).code, "PATH_ESCAPE_BLOCKED", command);
  }

  const bad = pass.sanitizeCustomPrefixes([
    'cat "src\\\\app.ts"',
    "cat src\\app.ts & whoami",
    "rg --file=src\\app.ts",
  ], { windows: true });
  assert.equal(bad.valid.length, 0);
  assert.equal(bad.rejected.length, 3);
  assert.match(bad.rejected[0].reason, /Windows Shell/);
  assert.match(bad.rejected[1].reason, /Shell/);
  assert.match(bad.rejected[2].reason, /外部程序|读取外部路径|手动确认/);

  const shared = startStorage();
  const approvals = [
    { id: "win-custom-rel", toolName: "Shell", command: "cat src\\app.ts", cwd: winCwd },
    { id: "win-custom-abs", toolName: "Shell", command: "cat C:\\workspace\\project\\src\\app.ts", cwd: winCwd },
    { id: "win-custom-escape", toolName: "Shell", command: "cat C:\\Windows\\win.ini", cwd: winCwd },
    { id: "win-custom-dotdot", toolName: "Shell", command: "cat ..\\secret.txt", cwd: winCwd },
    { id: "win-custom-unc", toolName: "Shell", command: "rg foo \\\\evil-server\\share\\file", cwd: winCwd },
  ];
  const ui = await mount(t, shared.storage, approvals, undefined, pass, winCwd);
  const input = ui.panel.querySelector("textarea") as FakeElement & { value: string };
  assert.ok(input);
  input.value = customText;
  input.dispatchEvent({ type: "input", target: input, preventDefault() {}, stopPropagation() {} });
  await new Promise(resolve => setTimeout(resolve, 300));
  await setImmediate();
  await ui.issue();

  const saved = shared.records.get(key) as Value;
  assert.deepEqual(saved.customPatterns, expectedRules);
  assert.deepEqual(ui.submitted.map(item => item.interactionId), ["win-custom-rel", "win-custom-abs"]);
  ui.instance.dispose();

  const restarted = await mount(t, shared.storage, approvals, undefined, pass, winCwd);
  await setImmediate();
  assert.deepEqual(restarted.submitted.map(item => item.interactionId), ["win-custom-rel", "win-custom-abs"]);
});
