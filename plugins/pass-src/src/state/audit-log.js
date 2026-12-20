import { MAX_AUDIT_ENTRIES } from "../services/guard-store.js";
import { utf8ByteLength } from "../model/text.js";

export function appendAuditRecord(records, entry) {
  const record = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    at: Date.now(),
    sessionId: entry.sessionId || "",
    sessionTitle: entry.sessionTitle || "",
    interactionId: entry.interactionId || "",
    outcome: entry.outcome || "blocked",
    toolName: entry.toolName || "",
    command: entry.command || "",
    targetCwd: entry.targetCwd || "",
    rule: entry.rule || "",
    code: entry.code || "",
    reason: entry.reason || "",
  };
  const auditLog = [record, ...records].slice(0, MAX_AUDIT_ENTRIES);
  while (utf8ByteLength(JSON.stringify(auditLog)) > 28 * 1024) auditLog.pop();
  return auditLog;
}
