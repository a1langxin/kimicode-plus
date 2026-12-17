package desktop

import (
	"context"
	"errors"
	"net/http"
	"strings"
	"testing"
	"time"
)

type rawKeepAliveState struct {
	mode, leaseID, stoppedReason, updatedAt string
	count                                   int
}

func newStoppedIdleStoreService(t *testing.T) *NativeService {
	t.Helper()
	service, _ := newAutomationTestServiceWithHome(t, http.NotFoundHandler(), t.TempDir())
	service.cancel()
	service.wg.Wait()
	return service
}

func readRawKeepAliveState(t *testing.T, service *NativeService, id string) rawKeepAliveState {
	t.Helper()
	var state rawKeepAliveState
	if err := service.db.QueryRow(`SELECT mode,target_count,lease_id,stopped_reason,updated_at FROM session_keepalive_state WHERE session_id=?`, id).
		Scan(&state.mode, &state.count, &state.leaseID, &state.stoppedReason, &state.updatedAt); err != nil {
		t.Fatal(err)
	}
	return state
}

func TestIdleKeepAliveStoreLoadsAndPrefetches(t *testing.T) {
	ctx := context.Background()
	service := newStoppedIdleStoreService(t)
	now := time.Date(2026, 12, 16, 10, 0, 0, 0, time.UTC)

	full := sessionKeepAliveRecord{
		SessionID: "full", Mode: IdleModeCount, TargetCount: 7, UntilAt: "2030-01-02T03:04:05Z", UsedCount: 3,
		AnchorAt: "2026-12-16T10:00:00Z", AnchorSource: "client_submit", LastRequestAt: "2026-12-16T10:01:00Z",
		LastKeepAliveAt: "2026-12-16T10:02:00Z", LastKeepAliveTurnID: "turn-full", LastPrompt: "prompt-full", LastResult: keepAliveHit,
		LastNote: "note-full", StoppedReason: "coverage_low", StoppedDetail: "detail-full",
		RetryAt: "2026-12-16T10:03:00Z", SpentTokens: 98765, Misses: 4, LeaseID: "lease-full",
		BindingJSON: `{"leaseSource":"manual","pinned":true}`,
	}
	legacy := sessionKeepAliveRecord{SessionID: "legacy", Mode: "until", TargetCount: 5, LeaseID: "lease-legacy", UntilAt: "2030-01-01T00:00:00Z", LastPrompt: "legacy-prompt"}
	low := sessionKeepAliveRecord{SessionID: "low", Mode: IdleModeCount, TargetCount: 0, LeaseID: "lease-low"}
	high := sessionKeepAliveRecord{SessionID: "high", Mode: IdleModeCount, TargetCount: 21, LeaseID: "lease-high"}
	unknown := sessionKeepAliveRecord{SessionID: "unknown", Mode: "mystery", TargetCount: 3, LeaseID: "lease-unknown", StoppedReason: "custom-stop", StoppedDetail: "custom-detail"}
	seeded := []sessionKeepAliveRecord{full, legacy, low, high, unknown}
	for _, record := range seeded {
		if err := service.saveSessionKeepAlive(ctx, record, now); err != nil {
			t.Fatal(err)
		}
	}
	before := map[string]rawKeepAliveState{}
	for _, record := range seeded {
		before[record.SessionID] = readRawKeepAliveState(t, service, record.SessionID)
	}

	legacyWant := legacy
	legacyWant.Mode, legacyWant.LeaseID, legacyWant.StoppedReason = IdleModeOff, "", "legacy_until_removed"
	legacyWant.StoppedDetail = "旧版截止时刻保活已停用，请重新选择保活次数"
	lowWant, highWant := low, high
	lowWant.TargetCount, highWant.TargetCount = 2, 2
	unknownWant := unknown
	unknownWant.Mode = IdleModeDefault
	checks := []struct {
		id   string
		want sessionKeepAliveRecord
	}{{"full", full}, {"legacy", legacyWant}, {"low", lowWant}, {"high", highWant}, {"unknown", unknownWant}}

	all, err := service.loadAllSessionKeepAlives(ctx)
	if err != nil {
		t.Fatal(err)
	}
	prefetch := service.prefetchAutomationTick(ctx, now)
	for _, tc := range checks {
		t.Run(tc.id, func(t *testing.T) {
			got, err := service.loadSessionKeepAlive(ctx, tc.id)
			if err != nil || got != tc.want {
				t.Fatalf("load(%s) = %+v, %v; want %+v", tc.id, got, err, tc.want)
			}
			if all[tc.id] != tc.want || prefetch.records[tc.id] != tc.want {
				t.Fatalf("batch/prefetch mismatch for %s: all=%+v prefetch=%+v want=%+v", tc.id, all[tc.id], prefetch.records[tc.id], tc.want)
			}
			got, err = prefetch.recordFor(ctx, service, tc.id)
			if err != nil || got != tc.want {
				t.Fatalf("recordFor(%s) = %+v, %v; want %+v", tc.id, got, err, tc.want)
			}
		})
	}

	missingWant := sessionKeepAliveRecord{SessionID: "missing", Mode: IdleModeDefault, TargetCount: 2}
	if got, err := service.loadSessionKeepAlive(ctx, "missing"); err != nil || got != missingWant {
		t.Fatalf("load(missing) = %+v, %v; want %+v", got, err, missingWant)
	}
	if _, exists := all["missing"]; exists {
		t.Fatalf("batch unexpectedly included missing: %+v", all["missing"])
	}
	if got, err := prefetch.recordFor(ctx, service, "missing"); err != nil || got != missingWant {
		t.Fatalf("recordFor(missing) = %+v, %v; want %+v", got, err, missingWant)
	}

	for id, want := range before {
		if after := readRawKeepAliveState(t, service, id); after != want {
			t.Fatalf("read mutated stored row %s: got=%+v want=%+v", id, after, want)
		}
	}
	var missingRows int
	if err := service.db.QueryRow(`SELECT COUNT(*) FROM session_keepalive_state WHERE session_id='missing'`).Scan(&missingRows); err != nil || missingRows != 0 {
		t.Fatalf("missing session row count = %d, err = %v", missingRows, err)
	}
}

func TestIdleKeepAliveStoreReadFailures(t *testing.T) {
	ctx := context.Background()
	service := newStoppedIdleStoreService(t)
	now := time.Date(2026, 12, 16, 12, 0, 0, 0, time.UTC)
	// Seed raw columns independently of the writer. Scan can return a partially populated record.
	_, err := service.db.Exec(`INSERT INTO session_keepalive_state
		(session_id,mode,target_count,until_at,used_count,lease_id) VALUES
		('bad','count',7,'bad-time','broken','unread'),
		('good','count',9,'good-time',4,'kept')`)
	if err != nil {
		t.Fatal(err)
	}
	partial := sessionKeepAliveRecord{SessionID: "bad", Mode: IdleModeCount, TargetCount: 7, UntilAt: "bad-time"}
	got, err := service.loadSessionKeepAlive(ctx, "bad")
	if err == nil || !strings.Contains(err.Error(), `column index 3, name "used_count"`) || got != partial {
		t.Fatalf("malformed single row = %+v, %v, want partial row %+v and used_count error", got, err, partial)
	}
	good := sessionKeepAliveRecord{SessionID: "good", Mode: IdleModeCount, TargetCount: 9, UntilAt: "good-time", UsedCount: 4, LeaseID: "kept"}
	all, err := service.loadAllSessionKeepAlives(ctx)
	if err != nil || len(all) != 1 || all["good"] != good {
		t.Fatalf("batch must skip only malformed row, got %+v, %v", all, err)
	}
	canceled, cancel := context.WithCancel(ctx)
	cancel()
	prefetch := service.prefetchAutomationTick(canceled, now)
	if prefetch.records != nil || prefetch.activeAutoIDs != nil {
		t.Fatal("failed batch must leave the lookup uncached")
	}
	if got, err := prefetch.recordFor(ctx, service, "good"); err != nil || got != good {
		t.Fatalf("uncached lookup = %+v, %v, want %+v", got, err, good)
	}
	if _, err := prefetch.recordFor(canceled, service, "good"); !errors.Is(err, context.Canceled) {
		t.Fatalf("canceled lookup = %v", err)
	}
}

func TestIdleKeepAliveActiveAutoLeaseSelection(t *testing.T) {
	ctx := context.Background()
	service := newStoppedIdleStoreService(t)
	now := time.Date(2026, 12, 16, 12, 0, 0, 0, time.UTC)
	atNow := now.Format(time.RFC3339Nano)
	after, before := now.Add(time.Second).Format(time.RFC3339Nano), now.Add(-time.Second).Format(time.RFC3339Nano)
	type record = sessionKeepAliveRecord
	cases := []struct {
		name                     string
		change                   func(*record)
		wantDirect, wantPrefetch bool
	}{
		{"normal-auto", nil, true, true},
		{"empty-lease", func(r *record) { r.LeaseID = "" }, false, false},
		// The direct query checks raw strings and counts. Prefetch trims both strings and repairs invalid counts.
		{"blank-lease", func(r *record) { r.LeaseID = "   " }, true, false},
		{"blank-stopped-reason", func(r *record) { r.StoppedReason = "   " }, false, true},
		{"stopped-reason", func(r *record) { r.StoppedReason = "probe_429" }, false, false},
		{"exhausted-count", func(r *record) { r.UsedCount = 2 }, false, false},
		{"invalid-count-low-used-two", func(r *record) { r.TargetCount, r.UsedCount = 0, 2 }, true, false},
		{"invalid-count-high-used-two", func(r *record) { r.TargetCount, r.UsedCount = 21, 2 }, true, false},
		{"expired", func(r *record) { r.UntilAt = before }, false, false},
		{"expiry-boundary", func(r *record) { r.UntilAt = atNow }, false, false},
		{"malformed-time", func(r *record) { r.UntilAt = "not-a-time" }, true, true},
		{"empty-time", func(r *record) { r.UntilAt = "" }, true, true},
		{"invalid-binding", func(r *record) { r.BindingJSON = `{"leaseSource":` }, false, false},
		{"empty-binding", func(r *record) { r.BindingJSON = "" }, false, false},
		{"pinned-auto-excluded", func(r *record) { r.BindingJSON = `{"leaseSource":"pinned_auto","pinned":true}` }, false, false},
		{"manual-excluded", func(r *record) { r.BindingJSON = `{"leaseSource":"manual"}` }, false, false},
		{"off-excluded", func(r *record) { r.Mode = IdleModeOff }, false, false},
	}
	for _, tc := range cases {
		r := record{SessionID: tc.name, Mode: IdleModeCount, TargetCount: 2, UsedCount: 1,
			UntilAt: after, LeaseID: "lease", BindingJSON: `{"leaseSource":"auto_bounded"}`}
		if tc.change != nil {
			tc.change(&r)
		}
		if err := service.saveSessionKeepAlive(ctx, r, now); err != nil {
			t.Fatal(err)
		}
	}
	direct := service.activeAutoKeepAliveLeaseIDs(ctx, now)
	prefetch := service.prefetchAutomationTick(ctx, now)
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			if got := direct[tc.name]; got != tc.wantDirect {
				t.Fatalf("activeAutoKeepAliveLeaseIDs[%s] = %v, want %v", tc.name, got, tc.wantDirect)
			}
			if got := prefetch.activeAutoIDs[tc.name]; got != tc.wantPrefetch {
				t.Fatalf("prefetch.activeAutoIDs[%s] = %v, want %v", tc.name, got, tc.wantPrefetch)
			}
		})
	}
}
