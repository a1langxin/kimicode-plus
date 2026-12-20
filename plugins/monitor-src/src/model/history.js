import { num } from "./number.js";

function bucketFromTotals(totals) {
  return {
    input: (num(totals.inputOther) || 0) + (num(totals.inputCacheRead) || 0) + (num(totals.inputCacheCreation) || 0),
    output: num(totals.output) || 0,
    cacheRead: num(totals.inputCacheRead) || 0
  };
}

/** cache.history 的分桶 -> usageDaily 的 daily/hourly。
 *  键要与 metrics.usageHourKey / usageDayKey 同形（本地时间），图表才认得。 */
export function bucketsFromHistory(history, legacyUTC = false) {
  const daily = {};
  const hourly = {};
  const unit = history?.unit === "hour" ? "hour" : "day";
  const points = Array.isArray(history?.points) ? history.points : [];
  const addBucket = (current, bucket) => {
    current.input += bucket.input;
    current.output += bucket.output;
    current.cacheRead += bucket.cacheRead;
    if (bucket.sub) {
      const sub = current.sub || (current.sub = { input: 0, output: 0, cacheRead: 0 });
      sub.input += bucket.sub.input;
      sub.output += bucket.sub.output;
      sub.cacheRead += bucket.sub.cacheRead;
    }
  };
  const accumulate = (target, key, bucket) => {
    const current = target[key] || { input: 0, output: 0, cacheRead: 0 };
    addBucket(current, bucket);
    target[key] = current;
  };
  for (const point of points) {
    const totals = point?.totals;
    if (!totals) continue;
    // 桶口径与 metrics.addUsageToBucket 一致：input 记全部输入
    const bucket = bucketFromTotals(totals);
    if (point.sub) bucket.sub = bucketFromTotals(point.sub);
    const keys = historyBucketKeys(point.bucket, unit, legacyUTC);
    if (!keys) continue;
    const { day, hour } = keys;
    accumulate(daily, day, bucket);
    if (unit === "hour") accumulate(hourly, hour, bucket);
  }
  return { daily, hourly };
}

const pad = (value) => String(value).padStart(2, "0");
export const dayKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

function historyBucketKeys(bucket, unit, legacyUTC) {
  if (typeof bucket !== "string") return null;
  const local = /^(\d{4}-\d{2}-\d{2})(?:T(\d{2}):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?)?$/.exec(bucket);
  if (local && (unit === "hour") === Boolean(local[2])) {
    const calendar = new Date(`${local[1]}T00:00:00Z`);
    if (Number.isNaN(+calendar) || calendar.toISOString().slice(0, 10) !== local[1] || Number(local[2]) > 23) return null;
    if (unit !== "hour" || !legacyUTC) return { day: local[1], hour: `${local[1]}T${local[2]}` };
    bucket += "Z";
  }
  if (unit !== "hour" || !/(?:Z|[+-]\d{2}:?\d{2})$/.test(bucket)) return null;
  const date = new Date(bucket);
  if (Number.isNaN(+date)) return null;
  const day = dayKey(date);
  return { day, hour: `${day}T${pad(date.getHours())}` };
}

export function usesLegacyUTCHours(history, coreVersion) {
  if (history?.timeBasis) return history.timeBasis === "utc";
  return history?.range === "24h" && !/^v?0\.2\.28\+local\.8(?:[.-]|$)/.test(coreVersion || "");
}
