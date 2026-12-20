import assert from "node:assert/strict";
import { test } from "node:test";
import { bash, claim, ledger, view, type Command } from "./plugin-ledger-fixture.js";

test("ledger classifies Windows commands while preserving POSIX parsing and original commands", () => {
  for (const [command, category] of [
    ["C:\\Python311\\python.exe -m pytest", "test"],
    ['".\\gradlew.bat" test', "test"],
    [".\\gradlew.bat test", "test"],
    ["gradlew.bat build", "build"],
    ["mvnw.cmd test", "test"],
    ["npm.cmd test", "test"],
    [".\\scripts\\test.cmd", "test"],
    [".\\scripts\\lint.ps1", "lint"],
    [".\\scripts\\build.bat", "build"],
  ] as const) {
    const result = ledger.classifyCommand(command, { cwd: "C:\\work", repoRoot: "C:\\work" });
    assert.equal(result.primary, category, command);
    assert.ok(result.categories.includes(category), command);
    assert.equal(result.exitAttribution, "direct", command);
  }

  const cdCommand = "cd /d C:\\repo && npm.cmd test";
  const attribution = ledger.analyzeShellExitAttribution(cdCommand, { cwd: "C:\\work" });
  assert.equal(attribution.segments?.[0]?.cwd, "c:/repo");
  const classified = ledger.classifyCommand(cdCommand, { cwd: "C:\\work", repoRoot: "C:\\work" });
  assert.equal(classified.primary, "test");
  assert.equal(classified.scope, "targeted");
  assert.ok(classified.scopeTargets.includes("c:/repo"));
  const extracted = ledger.extractLedgerData({ view: view([bash("win", cdCommand, 0, "ok", "C:\\repo")], "C:\\repo", "win") });
  assert.equal(extracted.commands[0]!.command, cdCommand);
  assert.equal(extracted.commands[0]!.category, "test");

  for (const command of ["python3 -m pytest", "npm test", "./gradlew test"]) {
    assert.equal(ledger.classifyCommand(command, { cwd: "/repo", repoRoot: "/repo" }).primary, "test", command);
  }
  assert.equal(ledger.analyzeShellExitAttribution("echo a\\b\\c").segments?.[0]?.argv[1], "abc");
  assert.equal(ledger.analyzeShellExitAttribution("echo a\\ b").segments?.[0]?.argv[1], "a b");

  for (const command of [
    "C:\\Python311\\python.exe -m pytest",
    '".\\gradlew.bat" test',
    ".\\gradlew.bat test",
    ".\\gradlew test",
    "npm.cmd test",
    "cd /d C:\\repo && npm.cmd test",
    "cd /d .\\repo && npm test",
    ".\\scripts\\test.cmd",
    "powershell -NoProfile -Command \"Write-Host ok\"",
    "cmd /c npm test",
    "(cmd /c npm test)",
    "env FOO=1 cmd /c npm test",
    "if true; then cmd /c npm test; fi",
    "bash -c \"npm.cmd test\"",
    "C:\\Windows\\System32\\where.exe python",
  ]) {
    assert.equal(ledger.commandUsesWindowsNative(command), true, command);
  }
  for (const command of ["python3 -m pytest", "npm test", "./gradlew test", "go test ./...", "echo cmd", "echo powershell", "sh -c \"echo cmd\"", "echo a\\b\\c"]) {
    assert.equal(ledger.commandUsesWindowsNative(command), false, command);
  }
  assert.equal(ledger.commandUsesWindowsNative("npm test", { cwd: "C:\\repo" }), true);
  assert.equal(ledger.commandUsesWindowsNative("npm test", { cwd: "/repo" }), false);
});

test("ledger preserves Windows relative backslashes, cmd tails and cd /d relative targets without changing POSIX escapes", () => {
  const winCwd = "C:\\work";
  const classifyWin = (command: string) => ledger.classifyCommand(command, { cwd: winCwd, repoRoot: winCwd });

  for (const [command, argv] of [
    [String.raw`python scripts\test_foo.py`, ["python", String.raw`scripts\test_foo.py`]],
    [String.raw`node scripts\build.js`, ["node", String.raw`scripts\build.js`]],
    [String.raw`go test pkg\foo`, ["go", "test", String.raw`pkg\foo`]],
    [String.raw`cat docs\readme.md`, ["cat", String.raw`docs\readme.md`]],
  ] as const) {
    assert.deepEqual(ledger.analyzeShellExitAttribution(command, { cwd: winCwd }).segments?.[0]?.argv, argv, command);
  }
  assert.equal(classifyWin(String.raw`python scripts\test_foo.py`).primary, "test");
  assert.deepEqual(classifyWin(String.raw`python scripts\test_foo.py`).scopeTargets, [String.raw`scripts\test_foo.py`]);
  assert.equal(classifyWin(String.raw`node scripts\build.js`).primary, "build");
  assert.deepEqual(classifyWin(String.raw`go test pkg\foo`).scopeTargets, [String.raw`pkg\foo`]);

  for (const command of ["cmd /c npm test", "cmd /c npm.cmd test", "cmd /d /c npm test", 'cmd /c "npm test"']) {
    const classified = classifyWin(command);
    assert.equal(classified.primary, "test", command);
    assert.ok(classified.categories.includes("test"), command);
    assert.equal(classified.exitAttribution, "uncertain", command);
  }
  const nested = ledger.analyzeShellExitAttribution(String.raw`cmd /c python scripts\test_foo.py`, { cwd: winCwd });
  assert.deepEqual(nested.segments?.[0]?.argv, ["python", String.raw`scripts\test_foo.py`]);
  assert.equal(classifyWin(String.raw`cmd /c python scripts\test_foo.py`).primary, "test");

  for (const [command, expectedCwd] of [
    ["cd /d repo && npm test", "c:/work/repo"],
    ['cd /D "my dir" && npm test', "c:/work/my dir"],
    [String.raw`cd /d C:\work\repo && npm test`, "c:/work/repo"],
  ] as const) {
    const attribution = ledger.analyzeShellExitAttribution(command, { cwd: winCwd });
    assert.equal(attribution.segments?.[0]?.cwd, expectedCwd, command);
    const classified = classifyWin(command);
    assert.deepEqual(classified.scopeTargets, [expectedCwd], command);
    assert.equal(classified.segments?.[0]?.outsideRepo, false, command);
  }

  assert.equal(ledger.analyzeShellExitAttribution("echo a\\b\\c", { cwd: "/repo" }).segments?.[0]?.argv[1], "abc");
  assert.equal(ledger.analyzeShellExitAttribution("echo a\\b\\c", { cwd: "" }).segments?.[0]?.argv[1], "abc");
  assert.equal(
    ledger.analyzeShellExitAttribution("python scripts\\test_foo.py", { cwd: "/repo" }).segments?.[0]?.argv[1],
    "scriptstest_foo.py",
  );
});

test("ledger exports Windows commands and working directories as text review instead of shell scripts", () => {
  const commands: Command[] = [
    { id: "win-python", command: "C:\\Python311\\python.exe -m pytest", cwd: "C:\\repo", category: "test", verdict: "passed", exitCode: 0, exitAttribution: "direct" },
    { id: "win-relative", command: ".\\gradlew test", cwd: "C:\\repo", category: "test", verdict: "passed", exitCode: 0, exitAttribution: "direct" },
    { id: "posix", command: "go test ./...", cwd: "/repo", category: "test", verdict: "passed", exitCode: 0, exitAttribution: "direct" },
    { id: "posix-win-cwd", command: "npm test", cwd: "C:\\repo", category: "test", verdict: "passed", exitCode: 0, exitAttribution: "direct" },
  ];
  const posix = ledger.buildSelectedCommandsExport(commands, new Set(["posix"]), { sessionCwd: "/repo" });
  assert.equal(posix.extension, "sh");
  assert.equal(posix.kind, "posix-shell");
  assert.equal(posix.windowsNative, false);
  assert.match(posix.content, /^# 实测核对/);
  assert.match(posix.content, /go test \.\/\.\.\./);
  assert.equal(ledger.buildSelectedCommandsScript(commands, new Set(["posix"]), { sessionCwd: "/repo" }), posix.content);

  for (const [selected, sessionCwd] of [
    [new Set(["win-python"]), "C:\\repo"],
    [new Set(["win-relative"]), ""],
    [new Set(["posix-win-cwd"]), "/repo"],
    [new Set(["posix"]), "C:\\repo"],
  ] as const) {
    const plan = ledger.buildSelectedCommandsExport(commands, new Set(selected), { sessionCwd });
    assert.equal(plan.extension, "txt");
    assert.equal(plan.kind, "windows-text-review");
    assert.equal(plan.windowsNative, true);
    assert.match(plan.content, /纯文本复核/);
    assert.match(plan.content, /不会生成可执行 \.sh 脚本/);
    assert.match(plan.content, /不会自动运行任何命令/);
    assert.doesNotMatch(plan.content, /^#!/m);
  }
  const windows = ledger.buildSelectedCommandsExport(commands, new Set(["win-python", "posix"]), { sessionCwd: "/repo" });
  assert.equal(windows.extension, "txt");
  assert.match(windows.content, /C:\\Python311\\python\.exe -m pytest/);
  assert.match(windows.content, /go test \.\/\.\.\./);
  assert.equal(ledger.buildSelectedCommandsScript(commands, new Set(["win-python", "posix"]), { sessionCwd: "/repo" }), windows.content);
});
