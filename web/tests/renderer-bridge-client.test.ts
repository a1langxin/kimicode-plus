import assert from "node:assert/strict";
import { test } from "node:test";
import {
  createBridgeTransport,
  createInstallSession,
  loadHostModule,
} from "../src/host/bridge-client.js";

test("bridge-client pins native fetch/JSON against global tampering and encodes UTF-8 coreFetch payloads", async () => {
  const seenHeaders: Array<Record<string, string>> = [];
  let tamperCalls = 0;
  const originalFetch = async (_url: string, init: { headers?: Record<string, string>; body?: string }) => {
    seenHeaders.push(init.headers ?? {});
    const req = JSON.parse(init.body ?? "{}") as {
      id: string;
      action: string;
      payload?: { path?: string; method?: string; bodyBase64?: string };
    };
    if (req.action === "core.fetch") {
      const decoded = req.payload?.bodyBase64
        ? Buffer.from(req.payload.bodyBase64, "base64").toString("utf8")
        : "";
      if (req.payload?.path === "/enhance/v1/fail-cred") {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            protocol: 1,
            id: req.id,
            result: {
              status: 401,
              bodyBase64: Buffer.from(JSON.stringify({ error: { code: "TOKEN_EXPIRED", message: "bad" } })).toString("base64"),
            },
          }),
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          protocol: 1,
          id: req.id,
          result: {
            status: 200,
            bodyBase64: Buffer.from(JSON.stringify({ echoed: decoded ? JSON.parse(decoded) : null, note: "中文响应" })).toString("base64"),
          },
        }),
      };
    }
    return {
      ok: true,
      status: 200,
      json: async () => ({ protocol: 1, id: req.id, result: { ok: true } }),
    };
  };

  const win: Record<string, unknown> = { fetch: originalFetch };
  const client = createBridgeTransport(
    { endpoint: "http://bridge", bridgeKey: "secret-bridge-key", transport: "main-loopback-rpc" },
    { window: win as unknown as Window },
  );

  // Tamper with window.fetch after transport initialization; host calls must still use the pinned reference.
  win.fetch = async () => {
    tamperCalls += 1;
    throw new Error("tampered fetch must never be invoked");
  };

  const res = await client.corePost("/echo", { greeting: "你好 KimiCode+" });
  assert.deepEqual(res, { echoed: { greeting: "你好 KimiCode+" }, note: "中文响应" });
  assert.equal(tamperCalls, 0);
  assert.equal(seenHeaders[0]?.["X-EKD-Bridge"], "secret-bridge-key");

  await assert.rejects(
    () => client.coreGet("/fail-cred"),
    (err: unknown) => {
      const e = err as { code?: string; retryable?: boolean };
      return e?.code === "BRIDGE_SESSION_EXPIRED" && e?.retryable === true;
    },
  );
});

test("bridge-client install session handles generation preemption and loadHostModule revokes stale URLs", async () => {
  const win: Record<string, unknown> = {};
  const first = createInstallSession({ window: win as unknown as Window });
  let firstRemoved = 0;
  first.setActiveRemove(async () => {
    firstRemoved += 1;
  });
  assert.equal(first.isStale(), false);

  const second = createInstallSession({ window: win as unknown as Window });
  await second.teardownDone;
  assert.equal(first.isStale(), true);
  assert.equal(second.isStale(), false);
  assert.equal(firstRemoved, 1);

  const revoked: string[] = [];
  const dataUrl = "data:text/javascript,export%20const%20ok%20%3D%20true%3B";
  const loaded = await loadHostModule(
    "export const ok = true;",
    () => true,
    {
      URL: {
        createObjectURL: () => dataUrl,
        revokeObjectURL: (url: string) => { revoked.push(url); },
      } as unknown as typeof URL,
      Blob: class FakeBlob {
        constructor(readonly parts: BlobPart[]) {}
      } as unknown as typeof Blob,
    },
  );
  assert.equal(loaded, null);
  assert.deepEqual(revoked, [dataUrl]);
});
