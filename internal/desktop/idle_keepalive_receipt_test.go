package desktop

import (
	"context"
	"net/http"
	"testing"
	"time"

	"enhancedkimi/internal/storage"
)

// Only the completion under test may write to the lease. The full restart
// matrix also runs the scheduler, which can reserve a new probe independently.
func newIdleReceiptTestService(t *testing.T, current sessionKeepAliveRecord, intentID string) *NativeService {
	t.Helper()
	service, _ := newAutomationTestServiceWithHome(t, http.NotFoundHandler(), t.TempDir())
	service.cancel()
	service.wg.Wait()
	now := time.Now().UTC()
	if err := service.saveSessionKeepAlive(context.Background(), current, now); err != nil {
		t.Fatal(err)
	}
	stamp := storage.SortableTime(now)
	if _, err := service.db.Exec(`INSERT INTO automation_intents
		(id,kind,host_id,session_id,model_id,context_revision,state,created_at,updated_at,result)
		VALUES(?,'idle_keepalive','native',?,'','r1','sent',?,?,?)`, intentID, current.SessionID, stamp, stamp, `{}`); err != nil {
		t.Fatal(err)
	}
	return service
}

func readIdleCompletion(t *testing.T, service *NativeService, job idleKeepAliveJob, want sessionKeepAliveRecord, wantState string) automationIntentReceipt {
	t.Helper()
	after, err := service.loadSessionKeepAlive(context.Background(), job.sessionID)
	if err != nil {
		t.Fatal(err)
	}
	if after != want {
		t.Fatalf("completion record mismatch:\n got=%+v\nwant=%+v", after, want)
	}
	var intents int
	if err := service.db.QueryRow(`SELECT COUNT(*) FROM automation_intents WHERE kind='idle_keepalive' AND session_id=?`, job.sessionID).Scan(&intents); err != nil || intents != 1 {
		t.Fatalf("expected only the original intent, count=%d err=%v", intents, err)
	}
	var state, raw string
	if err := service.db.QueryRow(`SELECT state,result FROM automation_intents WHERE id=?`, job.intentID).Scan(&state, &raw); err != nil {
		t.Fatal(err)
	}
	receipt, ok := parseAutomationIntentReceipt(raw)
	if !ok || state != wantState || receipt.State != wantState || receipt.LeaseID != job.leaseID ||
		receipt.Origin != "keepalive_probe" || receipt.UserMessageID != job.userMessageID {
		t.Fatalf("intent %s state=%q receipt=%s", job.intentID, state, raw)
	}
	return receipt
}

func TestIdleKeepAliveStaleReceiptDoesNotOverwriteNewLease(t *testing.T) {
	for _, tc := range []struct {
		name, lease, prompt string
		used                int
	}{
		{"stale lease", "lease-old", "prompt-current", 1},
		{"stale prompt", "lease-current", "prompt-old", 2},
		{"both stale", "lease-old", "prompt-old", 0},
	} {
		t.Run(tc.name, func(t *testing.T) {
			current := sessionKeepAliveRecord{
				SessionID: "s1", Mode: IdleModeCount, TargetCount: 3, UsedCount: tc.used,
				AnchorAt: "anchor-current", AnchorSource: "client_submit", LastPrompt: "prompt-current",
				LastResult: keepAliveSent, LastNote: "pending", LeaseID: "lease-current",
				SpentTokens: int64(tc.used * 120), Misses: tc.used,
			}
			coverage := 0.9
			job := idleKeepAliveJob{
				intentID: "old-intent", leaseID: tc.lease, sessionID: current.SessionID,
				message: tc.prompt, userMessageID: "msg-old", before: current,
				settledUsage: &automationIntentUsage{
					InputOther: 100, InputCacheRead: 1900, Output: 1,
					Coverage: &coverage, Model: "kimi-code/kimi-for-coding",
				},
			}
			service := newIdleReceiptTestService(t, current, job.intentID)
			service.finishIdleKeepAlive(job, "turn-old", keepAliveUnknown, tc.name, "probe_429", false, false)
			receipt := readIdleCompletion(t, service, job, current, keepAliveUnknown)
			if receipt.TurnID != "turn-old" || receipt.Note != tc.name || !receipt.Anomaly || receipt.AnomalyReason != "probe_429" {
				t.Fatalf("old receipt = %+v", receipt)
			}
			usage := receipt.Usage
			if usage == nil || usage.InputOther != 100 || usage.InputCacheRead != 1900 || usage.Output != 1 ||
				usage.Coverage == nil || *usage.Coverage != coverage || usage.Model != "kimi-code/kimi-for-coding" {
				t.Fatalf("old receipt usage = %+v", usage)
			}
		})
	}
}

func TestIdleKeepAliveFinishScopesRecordToCurrentLeaseAndPrompt(t *testing.T) {
	before := sessionKeepAliveRecord{
		SessionID: "s1", Mode: IdleModeCount, TargetCount: 3, UsedCount: 1,
		AnchorAt: "anchor-current", LastPrompt: "prompt-current", LastResult: keepAliveSent,
		LastNote: "pending", LeaseID: "lease-current", SpentTokens: 100, Misses: 2,
	}
	job := idleKeepAliveJob{
		intentID: "current", leaseID: before.LeaseID, sessionID: before.SessionID,
		message: before.LastPrompt, userMessageID: "msg-current", before: before,
		estimate: 500, sentAt: time.Date(2026, 12, 16, 10, 0, 0, 0, time.UTC),
	}
	t.Run("new activity since send", func(t *testing.T) {
		current := before
		current.AnchorAt = "anchor-new"
		current.SpentTokens = 250
		service := newIdleReceiptTestService(t, current, job.intentID)
		service.finishIdleKeepAlive(job, "turn-current", keepAliveHit, "hit note", "", false, false)
		// The turn can still be attributed, but the new cycle owns usage and retry state.
		current.LastKeepAliveTurnID = "turn-current"
		receipt := readIdleCompletion(t, service, job, current, keepAliveHit)
		if receipt.TurnID != "turn-current" || receipt.Note != "hit note" || receipt.Anomaly {
			t.Fatalf("completion after new activity = %+v", receipt)
		}
	})

	service := newIdleReceiptTestService(t, before, job.intentID)
	service.finishIdleKeepAlive(job, "turn-current", keepAliveHit, "hit note", "", false, false)
	want := before
	want.LastKeepAliveTurnID = "turn-current"
	want.LastResult = keepAliveHit
	want.LastNote = "hit note"
	want.Misses = 0
	want.LastRequestAt = storage.SortableTime(job.sentAt)
	want.AnchorSource = "client_submit"
	want.SpentTokens = before.SpentTokens + 500
	receipt := readIdleCompletion(t, service, job, want, keepAliveHit)
	if receipt.TurnID != "turn-current" || receipt.Note != "hit note" || receipt.Anomaly {
		t.Fatalf("matching completion receipt = %+v", receipt)
	}
}
