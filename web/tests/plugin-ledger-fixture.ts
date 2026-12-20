import assert from "node:assert/strict";
import type { FakeElement } from "./helpers/fake-dom.js";

type Receipt = { id: string; role: string; text?: string; toolCalls?: Array<Record<string, unknown>>; turnId?: string };
type View = { session: { id: string; cwd: string; title: string }; messages: Receipt[] };
type Claim = { id: string; status: string; reason: string; evidenceCommandIds: string[] };
type Command = { id: string; command: string; verdict: string; exitCode: number | null; outputWarning?: boolean; exitAttribution: string; cwd?: string; category?: string; categories?: string[]; exitReason?: string };
type Counts = { commands: number; claims: number };
type Snapshot = {
  id: string; commands: Command[]; claims: Claim[]; markdown: string; selectedCount: number;
  stats: Record<string, number>; mode: string; truncated: boolean; markdownTruncated: boolean;
  originalCount: Counts; retainedCount: Counts;
};
type Ledger = { session: View["session"]; commands: Command[]; claims: Claim[]; stats: Record<string, number>; work: { parsedCommands: number; recomputedClaims: number } };
type LedgerInput = { view: View; historyPages?: Array<{ messages: Receipt[]; hasMore?: boolean }> };
type Storage = { get(key: string): Promise<unknown>; set(key: string, data: unknown): Promise<void>; delete(key: string): Promise<void>; compareAndSet?: (key: string, expected: unknown, value: unknown) => Promise<{ swapped: boolean }> };

const ledgerUrl = new URL("../../../../plugins/ledger/frame.js", import.meta.url).href;
const ledger = await import(ledgerUrl) as {
  analyzeShellExitAttribution(command: string, options?: { cwd?: string }): { exitAttribution: string; reason: string; segments?: Array<{ argv: string[]; cwd: string }> };
  classifyCommand(command: string, options?: { cwd?: string; repoRoot?: string }): { primary: string; categories: string[]; scope: string; scopeTargets: string[]; targets: string[]; exitAttribution: string; exitReason: string; segments?: Array<{ argv: string[]; cwd: string; outsideRepo?: boolean }> };
  commandUsesWindowsNative(command: string, options?: { cwd?: string }): boolean;
  extractLedgerData(input: LedgerInput): Ledger;
  mergeLedger(input: LedgerInput, prev?: Ledger): Ledger;
  buildExportReport(input: { ledger: Ledger; selectedCommandIds?: Set<string>; selectedClaimIds?: Set<string>; includeClaimAudit?: boolean }): { markdown: string; commands: Command[]; claims: Claim[]; stats: Record<string, number> };
  buildSelectedCommandsScript(commands: Command[], selected: Set<string>, options?: { sessionCwd?: string }): string;
  buildSelectedCommandsExport(commands: Command[], selected: Set<string>, options?: { sessionCwd?: string }): { content: string; extension: string; kind: string; windowsNative: boolean; commands: Command[] };
  fitSnapshotToBudget(snapshot: Record<string, unknown>): Snapshot;
  snapshotCountLabel(snapshot: Snapshot): string;
  createSnapshotService(storage: Storage): { save(snapshot: Record<string, unknown>): Promise<{ index: Snapshot[]; payload: Snapshot }>; load(): Promise<Snapshot[]>; read(id: string): Promise<Snapshot | undefined>; remove(id: string): Promise<Snapshot[]> };
  mount(ctx: unknown, root: FakeElement): () => void;
};

function bash(id: string, command: string, exitCode: number | null = 0, output: unknown = "ok", cwd = "/repo"): Receipt {
  return { id: `msg-${id}`, role: "assistant", toolCalls: [{ id, name: "Bash", input: { command, cwd }, status: "completed", exitCode, output }] };
}
function claim(id: string, text: string): Receipt {
  return { id, role: "assistant", text };
}
function view(messages: Receipt[], cwd = "/repo", id = "session"): View {
  return { session: { id, cwd, title: "Ledger sandbox" }, messages };
}
function check(command: string, text = "全部测试已通过。", exitCode: number | null = 0, output: unknown = "ok") {
  const result = ledger.extractLedgerData({ view: view([bash("command", command, exitCode, output), claim("claim", text)]) });
  assert.equal(result.claims.length, 1, text);
  return { claim: result.claims[0]!, command: result.commands[0]! };
}

export { bash, claim, check, ledger, view, type Command, type Storage };
