package chat

import (
	"context"
	"testing"
	"time"

	"enhancedkimi/internal/provider"
)

func TestPlannerLatestThreadSnapshot(t *testing.T) {
	p, _, _ := newTestPlanner(t, plannerGeneratorFunc(func(_ context.Context, _ string, _ []provider.Message, _ []map[string]any, _ string, emit func(provider.StreamEvent) error) error {
		return emit(provider.StreamEvent{Text: "回复", Reasoning: "推理"})
	}))
	id := createPlannerThread(t, p, PlannerOptions{})
	sendPlanner(t, p, id)
	final := waitPlanner(t, p, id, func(thread PlannerThread) bool {
		return thread.Status == "idle" && len(thread.Messages) == 2
	})
	page := p.bus.Poll(context.Background(), 0, []string{"planner:" + id}, 0)
	if page.Reset || len(page.Events) != 1 {
		t.Fatalf("planner snapshots: %d, reset=%v", len(page.Events), page.Reset)
	}
	got := page.Events[0].Value.(PlannerThread)
	if got.Revision != final.Revision || got.Messages[1].Text != "回复" || got.Messages[1].Reasoning != "推理" {
		t.Fatalf("stale thread snapshot: %+v", got)
	}
}

func TestPlannerApprovalSnapshotPrecedesContinuation(t *testing.T) {
	resumed := make(chan struct{})
	release := make(chan struct{})
	defer close(release)
	var calls int
	p, _, _ := newTestPlanner(t, plannerGeneratorFunc(func(ctx context.Context, _ string, _ []provider.Message, _ []map[string]any, _ string, emit func(provider.StreamEvent) error) error {
		calls++
		if calls == 1 {
			return emit(provider.StreamEvent{Finish: "tool_calls", ToolCalls: []provider.ToolCallDelta{plannerCall("write_file", `{"path":"test.txt","content":"example"}`)}})
		}
		close(resumed)
		select {
		case <-release:
			return nil
		case <-ctx.Done():
			return ctx.Err()
		}
	}))
	id := createPlannerThread(t, p, PlannerOptions{Tools: true})
	sendPlanner(t, p, id)
	waitPlanner(t, p, id, func(thread PlannerThread) bool { return thread.Approval != nil })
	scopes := []string{"planner:" + id}
	pending := p.bus.Poll(t.Context(), 0, scopes, 0)
	if len(pending.Events) != 1 {
		t.Fatalf("pending page: %+v", pending)
	}
	request := pending.Events[0].Value.(PlannerThread)
	if request.Approval == nil {
		t.Fatal("pending approval not visible")
	}
	state, err := p.state(t.Context(), id)
	if err != nil {
		t.Fatal(err)
	}
	cleared, err := p.approveTool(state, request.Approval.ID, false)
	if err != nil || cleared.Approval != nil || cleared.Revision <= request.Revision {
		t.Fatalf("approval clear: %+v, %v", cleared, err)
	}
	select {
	case <-resumed:
	case <-time.After(time.Second):
		t.Fatal("planner did not resume after decision")
	}
	page := p.bus.Poll(t.Context(), pending.Next, scopes, 0)
	if page.Reset || len(page.Events) != 1 {
		t.Fatalf("resumed page: %+v", page)
	}
	got := page.Events[0].Value.(PlannerThread)
	if got.Revision <= cleared.Revision || got.Approval != nil {
		t.Fatalf("a delayed approval publication replaced the resumed revision: %+v", got)
	}
}

func TestPlannerQuotaReleasePublishesCommittedRevision(t *testing.T) {
	p, db, _ := newTestPlanner(t, plannerGeneratorFunc(func(_ context.Context, _ string, _ []provider.Message, _ []map[string]any, _ string, _ func(provider.StreamEvent) error) error {
		return &provider.StatusError{Status: 429}
	}))
	id := createPlannerThread(t, p, PlannerOptions{})
	sendPlanner(t, p, id)
	quota := waitPlanner(t, p, id, func(thread PlannerThread) bool { return thread.Status == "quota" })
	state, err := p.state(t.Context(), id)
	if err != nil {
		t.Fatal(err)
	}
	if _, err := db.Exec(`CREATE TRIGGER refuse_release BEFORE UPDATE ON planner_threads BEGIN SELECT RAISE(ABORT, 'unavailable'); END`); err != nil {
		t.Fatal(err)
	}
	if _, err := p.stop(t.Context(), state); err == nil || p.snapshot(state).Status != "quota" {
		t.Fatal("failed release should leave quota status intact")
	}
	if _, err := db.Exec(`DROP TRIGGER refuse_release`); err != nil {
		t.Fatal(err)
	}
	unblocked, err := p.stop(t.Context(), state)
	if err != nil || unblocked.Status != "idle" || unblocked.Revision != quota.Revision+1 || !unblocked.CanContinue {
		t.Fatalf("release: %+v, %v", unblocked, err)
	}
	page := p.bus.Poll(t.Context(), 0, []string{"planner:" + id}, 0)
	if page.Reset || len(page.Events) != 1 || page.Events[0].Value.(PlannerThread).Revision != unblocked.Revision {
		t.Fatalf("uncommitted or stale quota snapshot: %+v", page)
	}
}
