import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("host sources route every created element through markSelfManaged", () => {
  for (const rel of [
    "src/host/slot-engine.ts",
    "src/host/official-settings-plugins.ts",
    "src/plugin-runtime/entries.ts",
    "src/host/plugin-host.ts",
    "src/host/index.ts",
    "src/host/sidebar-tidy.ts",
  ]) {
    for (const [index, line] of readFileSync(rel, "utf8").split("\n").entries()) {
      if (!/\.createElement\(|\.createElementNS\(|\.cloneNode\(/.test(line)) continue;
      assert.match(line, /markSelfManaged/, `${rel}:${index + 1} creates an element without markSelfManaged`);
    }
  }
});
