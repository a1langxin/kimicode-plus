import assert from "node:assert/strict";
import { test } from "node:test";
import { relay } from "./helpers/relay-fixture.js";

test("handoff extracts Windows, UNC, Chinese and spaced paths while preserving relative and POSIX paths", () => {
  for (const outputText of [
    String.raw`修改了 C:\项目\src\app.js`,
    String.raw`输出在 C:\项目\工作 副本\说明.txt。`,
    String.raw`共享位置 \\server\共享 文件夹\报告.txt`,
    String.raw`相对路径 .\项目 工作\说明.txt`,
    String.raw`相对路径 ..\资料 备份\说明.txt`,
    String.raw`相对路径 src\项目\app.js`,
    "POSIX 路径 src/relay.go:23",
    "POSIX 路径 ./src/relay.go",
    "相对路径 ../docs/说明 文档.md",
    "相对路径 中文目录/功能 说明.md:23",
  ]) {
    assert.equal(relay.buildHandoffPackage({ outputText }).files, outputText, outputText);
  }
  for (const outputText of ["已确认 读取/写入 正常", "已确认读取/写入均正常"]) {
    assert.equal(relay.buildHandoffPackage({ outputText }).files, "未提及 / 待核对", outputText);
  }
});

test("long handoff prose remains responsive with and without incidental slashes", () => {
  const words = "word ".repeat(16_000);
  const start = performance.now();
  for (const outputText of [words, `${words} / ${words} 读取/写入`, `${words} 读/写 ${words} 其他/内容`]) {
    assert.equal(relay.buildHandoffPackage({ outputText }).files, "未提及 / 待核对");
  }
  assert.ok(performance.now() - start < 1_000, "path detection must not rescan every remaining word");
  assert.match(relay.buildHandoffPackage({ outputText: `${words}\n修改了 ../docs/说明 文档.md` }).files, /说明 文档\.md/);
});
