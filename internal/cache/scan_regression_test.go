package cache

import (
	"os"
	"path/filepath"
	"testing"
	"time"
)

func TestScanReleasesParsedBatch(t *testing.T) {
	home := t.TempDir()
	now := time.Now().UTC()
	path := writeWire(t, home, "history", "main", modelSteps("step", "model", sampleUsage(30, 41, 13, 0), now, make([]time.Duration, 512)...)...)
	state := &fileState{parser: newParser("main")}
	steps, _, err := readIncremental(path, state)
	if err != nil || len(steps) != 512 || steps[511].Model != "model" {
		t.Fatalf("history: %d steps, %v", len(steps), err)
	}
	if cap(state.parser.steps) != 0 {
		t.Fatalf("idle reader retained capacity for %d steps", cap(state.parser.steps))
	}
}

func TestScanRetriesFailedWrite(t *testing.T) {
	home := t.TempDir()
	store := newTestStore(t, home)
	now := time.Now().UTC()
	writeWire(t, home, "session_retry", "main", modelSteps("step", "model", sampleUsage(15, 50, 10, 0), now, 0)...)
	if _, err := store.db.Exec(`CREATE TRIGGER fail_step BEFORE INSERT ON cache_steps BEGIN SELECT RAISE(ABORT,'write failed'); END`); err != nil {
		t.Fatal(err)
	}
	if _, err := store.Scan(t.Context(), now, false); err == nil {
		t.Fatal("missing storage error")
	}
	if _, err := store.db.Exec(`DROP TRIGGER fail_step`); err != nil {
		t.Fatal(err)
	}
	res, err := store.Scan(t.Context(), now.Add(time.Second), false)
	if err != nil || res.Skipped || countRows(t, store, "cache_steps", "session_retry") != 1 {
		t.Fatalf("retry lost step: %+v, %v", res, err)
	}
	if res, err := store.Scan(t.Context(), now.Add(2*time.Second), true); err != nil || res.Steps != 0 {
		t.Fatalf("duplicate scan: %+v, %v", res, err)
	}
}

func TestScanPreservesUnreadableSession(t *testing.T) {
	home := t.TempDir()
	store := newTestStore(t, home)
	now := time.Now().UTC()
	writeWire(t, home, "session_busy", "main", modelSteps("step", "model", sampleUsage(15, 50, 10, 0), now, 0)...)
	writeBareSession(t, home, "session_other")
	if _, err := store.Scan(t.Context(), now, true); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(home, "sessions", "wd_test", "session_busy", "state.json"), []byte(`{"id":`), 0600); err != nil {
		t.Fatal(err)
	}
	if _, err := store.Scan(t.Context(), now, true); err != nil {
		t.Fatal(err)
	}
	if countRows(t, store, "cache_steps", "session_busy") != 1 {
		t.Fatal("partial metadata caused deletion")
	}
}

func TestCacheMidnightSummary(t *testing.T) {
	store := newTestStore(t, t.TempDir())
	now := time.Date(2026, 12, 18, 0, 15, 0, 0, time.FixedZone("UTC+8", 8*3600))
	steps := []Step{
		{At: now.Add(-30 * time.Minute), StepUUID: "past", Model: "a", InputCacheRead: 12, Output: 100, DecodeMS: 500},
		{At: now, StepUUID: "today", Model: "a", InputOther: 32, Output: 20},
		{At: now, StepUUID: "unknown", Model: "b", InputOther: 100, Output: 5},
		{At: now.Add(time.Minute), StepUUID: "future", Model: "b", Output: 120},
	}
	if err := store.insertSteps(t.Context(), "session", steps); err != nil {
		t.Fatal(err)
	}
	s, err := store.Summary(t.Context(), now)
	if err != nil || s.Today.Steps != 2 || s.Hour.Steps != 3 || s.Hour.InputOther != 32 || s.Hour.InputCacheRead != 12 || s.Speed.Samples != 1 || len(s.Models) != 2 {
		t.Fatalf("summary: %+v, %v", s, err)
	}
	h, err := store.History(t.Context(), now, "24h")
	if err != nil || h.Totals.Steps != 3 || h.Points[len(h.Points)-1].Totals.Steps != 2 {
		t.Fatalf("history: %+v, %v", h.Totals, err)
	}
}

func TestScanIsolatesUnreadableWire(t *testing.T) {
	home := t.TempDir()
	store := newTestStore(t, home)
	now := time.Now().UTC()
	lines := modelSteps("step", "model", sampleUsage(15, 50, 10, 0), now, 0)
	writeWire(t, home, "session_good", "main", lines...)
	path := writeWire(t, home, "session_bad", "main", lines...)
	if err := os.Rename(path, path+".saved"); err != nil {
		t.Fatal(err)
	}
	if err := os.Mkdir(path, 0700); err != nil {
		t.Fatal(err)
	}
	if result, err := store.Scan(t.Context(), now, true); err != nil || result.Files != 1 || countRows(t, store, "cache_steps", "session_good") != 1 {
		t.Fatalf("expected only the healthy session to be read: %+v, %v", result, err)
	}
	if live, err := store.Live(t.Context(), "session_bad"); err != nil || !live.Blocked {
		t.Fatalf("unable to confirm idle state for unreadable log: %+v, %v", live, err)
	}
	if err := os.Remove(path); err != nil {
		t.Fatal(err)
	}
	if err := os.Rename(path+".saved", path); err != nil {
		t.Fatal(err)
	}
	if _, err := store.Scan(t.Context(), now, true); err != nil || countRows(t, store, "cache_steps", "session_bad") != 1 {
		t.Fatalf("recovered log did not resume: %v", err)
	}
	if live, err := store.Live(t.Context(), "session_bad"); err != nil || live.Blocked {
		t.Fatalf("recovered log still blocked: %+v, %v", live, err)
	}
}

func TestCacheLatestAndReadOnlyCompatibility(t *testing.T) {
	store := newTestStore(t, t.TempDir())
	now := time.Now().UTC()
	steps := []Step{
		{At: now, Agent: "main", StepUUID: "a", Model: "m", InputCacheRead: 15},
		{At: now, Agent: "main", StepUUID: "b", Model: "m", InputOther: 6},
		{At: now.Add(time.Second), Agent: "sub", StepUUID: "c", Model: "z", Output: 7},
	}
	if err := store.insertSteps(t.Context(), "s", steps); err != nil {
		t.Fatal(err)
	}
	if _, err := store.db.Exec(`DROP INDEX cache_steps_reported`); err != nil {
		t.Fatal(err)
	}
	reader := OpenMetrics(store.db)
	last, err := reader.LastMainSteps(t.Context())
	if err != nil || len(last) != 1 || last["s"].StepUUID != "b" {
		t.Fatalf("latest: %+v, %v", last, err)
	}
	summary, err := reader.Summary(t.Context(), now)
	if err != nil || summary.Hour.InputOther != 6 || summary.Hour.InputCacheRead != 15 {
		t.Fatalf("legacy metrics: %+v, %v", summary, err)
	}
}
