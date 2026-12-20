import assert from "node:assert/strict";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

const { bucketsFromHistory } = await import(pathToFileURL("../plugins/monitor-src/src/model/history.js").href);
const { startDatasource } = await import(pathToFileURL("../plugins/monitor-src/src/datasource.js").href);

test("local hourly buckets and offset-bearing history align across midnight", () => {
  const midnight = new Date(2026, 11, 9, 0, 0).toISOString();
  const offsetOne = new Date(+new Date(2026, 11, 9, 1) + 3_600_000).toISOString().replace("Z", "+01:00");
  const result = bucketsFromHistory({ unit: "hour", points: [
    { bucket: "2026-12-08T23:00", totals: { inputOther: 11 } },
    { bucket: "2026-12-09T00:00", totals: { inputOther: 13 } },
    { bucket: midnight, totals: { inputOther: 17 } },
    { bucket: offsetOne, totals: { inputOther: 19 } },
    { bucket: "2026-02-30T00:00", totals: { inputOther: 100 } }
  ] });
  assert.equal(result.hourly["2026-12-08T23"].input, 11);
  assert.equal(result.hourly["2026-12-09T00"].input, 30);
  assert.equal(result.hourly["2026-12-09T01"].input, 19);
  assert.equal(result.daily["2026-12-09"].input, 49);
  assert.equal(result.daily["2026-12-08"].input, 11);
  assert.equal(Object.keys(result.daily).length, 2);
});

test("an unmarked legacy UTC hour and the corresponding desktop local hour agree", () => {
  const when = new Date(2026, 11, 9, 0, 0);
  const points = (bucket: string) => [{bucket, totals: {inputOther: 12}}];
  const legacy = bucketsFromHistory({ unit: "hour", points: points(when.toISOString().slice(0, 16)) }, true);
  const local = bucketsFromHistory({ unit: "hour", timeBasis: "local", points: points("2026-12-09T00:00") });
  assert.deepEqual(legacy, local);
  assert.equal(local.daily["2026-12-09"].input, 12);
});

for (const [label, version, timeBasis, utc] of [
  ["upstream UTC", "0.2.28", undefined, true],
  ["local.8 wall time", "0.2.28+local.8", undefined, false],
  ["marked local", "0.2.28+local.8", "local", false],
  ["marked UTC", "0.2.31", "utc", true],
] as const) {
  test(`${label} history publishes consecutive hours on either side of midnight`, async () => {
    const instants = [new Date(2026, 11, 8, 23), new Date(2026, 11, 9, 0)];
    const buckets = utc ? instants.map(value => value.toISOString().slice(0, 16))
      : ["2026-12-08T23:00", "2026-12-09T00:00"];
    let publish!: (value: unknown) => void;
    const published = new Promise(resolve => { publish = resolve; });
    const feed = startDatasource({
      host: { version },
      log() {},
      core: {
        request: async (_action: string, params?: { range?: string }) => params?.range === "24h" ? {
          range: "24h", unit: "hour", timeBasis,
          points: buckets.map((bucket, index) => ({ bucket, totals: { inputOther: 11 + index } })),
        } : null,
      },
    }, (packet: { type: string; hourly?: Record<string, unknown> }) => {
      if (packet.type === "usageDaily") publish(packet.hourly);
    }, () => "", () => false);
    try {
      await feed.refresh();
      assert.deepEqual(await published, {
        "2026-12-08T23": { input: 11, output: 0, cacheRead: 0 },
        "2026-12-09T00": { input: 12, output: 0, cacheRead: 0 },
      });
    } finally {
      feed.dispose();
    }
  });
}
