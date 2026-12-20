import assert from "node:assert/strict";
import { setImmediate } from "node:timers/promises";
import { test } from "node:test";
import { control, draft, record, snapshot, stage, start, text, turn, until } from "./helpers/relay-fixture.js";

test("relay waits for the rate-limited session and resumes its current stage without resending", async t => {
  const h = await start(t, {
    storage: draft([stage(0), stage(1)]),
    outcomes: [{ rateLimited: true }, {}],
    recovery: { enabled: false, rateLimitedSessions: [{ sessionId: "session-1", turnId: "turn-1" }] },
  });
  control(h.root, "开始任务接力").click();
  await until(() => h.listeners.has("recovery") && text(h.root).includes("429 等待恢复/切号"));
  const initial = h.storage.get("relay:history:index:v1")[0];
  assert.equal(h.sends.length, 1);
  assert.equal(h.calls.filter(call => call.method === "recovery.get").length, 1);
  const onRecovery = h.listeners.get("recovery")!;
  const original = h.views.get("session-1")!;
  h.views.set("session-1", snapshot("session-1", [...original.turns, turn("unrelated-turn")], original.messages));
  const reads = h.calls.filter(call => call.method === "sessions.view").length;
  onRecovery({ type: "recovery.resumed", sessionId: "another-session", turnId: "unrelated-turn" });
  await setImmediate();
  assert.equal(h.listeners.get("recovery"), onRecovery);
  assert.equal(h.calls.filter(call => call.method === "sessions.view").length, reads);
  assert.match(text(h.root), /429 等待恢复\/切号/);
  assert.equal(record(h.storage, initial.id).currentStageIndex, 0);
  assert.equal(h.sends.length, 1);

  h.views.set("session-1", snapshot("session-1", [...original.turns, turn("resumed-turn")], [
    ...original.messages, { turnId: "resumed-turn", role: "assistant", text: "current stage recovered" },
  ]));
  onRecovery({ type: "recovery.resumed", sessionId: "session-1", turnId: "resumed-turn" });
  const completed = await h.waitStatus("completed");
  assert.equal(completed.id, initial.id);
  assert.equal(completed.stages[0].sessionId, "session-1");
  assert.equal(completed.stages[0].latestTurnId, "resumed-turn");
  assert.match(h.sends[1].text, /current stage recovered/);
  assert.deepEqual(h.sends.map(input => input.id), ["session-1", "session-2"]);
  assert.equal(h.listeners.has("recovery"), false);
});
