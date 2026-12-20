package desktop

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"testing"
	"unicode/utf8"
)

func TestSnapshotLiveTurnWindow(t *testing.T) {
	s := &NativeService{bus: NewEventBus(), cache: map[string]cachedSession{"s": {session: NativeSession{ID: "s"}}}}
	defer s.bus.Close()
	for i := range 66 {
		id := fmt.Sprint(i)
		s.applyFrame(NativeFrame{Type: "turn.started", SessionID: "s", Turn: NativeTurn{TurnID: id}})
		if i == 0 {
			continue
		}
		s.applyFrame(NativeFrame{Type: "turn.ended", SessionID: "s", TurnID: id})
	}
	c := s.cache["s"]
	if len(c.turns) != 51 || len(c.projections) != 51 || c.turns[0].TurnID != "0" || c.turns[1].TurnID != "16" || c.turns[50].TurnID != "65" {
		t.Fatalf("live window: %d turns, %d projections", len(c.turns), len(c.projections))
	}
	s.applyFrame(NativeFrame{Type: "turn.ended", SessionID: "s", TurnID: "0"})
	if c := s.cache["s"]; len(c.turns) != 50 || c.turns[0].TurnID != "16" {
		t.Fatalf("older turn was retained after ending: %d turns", len(c.turns))
	}
}

func TestSnapshotBoundedDeltaAndRetry(t *testing.T) {
	chunk := strings.Repeat("你a", 256)
	for _, field := range []string{"text", "reasoning", "input_text", "output"} {
		item := NativeItem{Type: "assistant_message"}
		for range 100 {
			item.appendDelta(field, chunk, nil)
		}
		value := firstNonEmpty(item.Text, item.Reasoning, item.InputText)
		if out, ok := item.Output.(string); ok {
			value = out
		}
		if len(value) <= 20000 || len(value) > 20008 || !utf8.ValidString(value) || !strings.HasPrefix(strings.Repeat(chunk, 100), value) {
			t.Errorf("%s: invalid retained prefix of %d bytes", field, len(value))
		}
	}
	prompt := strings.Repeat("完整输入", 7000)
	for _, kind := range []string{"user", "user_message"} {
		for _, field := range []string{"text", "input_text"} {
			item := NativeItem{Type: kind}
			item.appendDelta(field, prompt, nil)
			compactCachedItem(&item, true)
			snap := snapshotFromCache(cachedSession{turns: []NativeTurn{{Items: []NativeItem{item}, Error: &NativeTurnError{StatusCode: 429}}}})
			if snap.quotaUserText != prompt {
				t.Errorf("%s.%s retained %d of %d bytes", kind, field, len(snap.quotaUserText), len(prompt))
			}
		}
	}
}

func TestSnapshotTerminalToolReleasesApproval(t *testing.T) {
	s := streamService()
	defer s.Close()
	prompt := strings.Repeat("输入", 7000)
	s.applyFrame(NativeFrame{Type: "turn.started", SessionID: "s", Turn: NativeTurn{TurnID: "new", Items: []NativeItem{{
		ItemID: "approval", Type: "tool_call", Stage: "awaiting_approval", InteractionID: "approval", Input: prompt, InputText: prompt,
		Display: json.RawMessage(`{"kind":"plan_review","plan":"steps","review":{"state":"pending"}}`),
		Output:  map[string]any{"blob": prompt},
	}}}})
	prior := s.cache["s"]
	item := prior.turns[1].Items[0]
	if item.Input != prompt || item.InputText != prompt || len(item.Display) == 0 {
		t.Fatal("pending approval lost original data")
	}
	s.applyFrame(NativeFrame{Type: "turn.ended", SessionID: "s", TurnID: "new"})
	ended := s.cache["s"].turns[1].Items[0]
	if ended.Display != nil || len(ended.Input.(string)) > 20008 || len(ended.InputText) > 20008 {
		t.Error("terminal approval retained original payload")
	}
	if output, ok := ended.Output.(string); !ok || len(output) > 20008 || !utf8.ValidString(output) {
		t.Error("terminal structured output retained oversized payload")
	}
	if prior.turns[1].Items[0].Input != prompt || len(prior.turns[1].Items[0].Display) == 0 {
		t.Error("terminal frame changed preceding cached turn")
	}
}

func TestSnapshotLongToolInputSurvivesApprovalTransition(t *testing.T) {
	chunk := strings.Repeat("输入a", 3100)
	input := chunk + chunk + "原文尾部"
	for _, source := range []string{"delta", "readback"} {
		t.Run(source, func(t *testing.T) {
			session := nativeTestSession("s1", 0, nil)
			delete(session, "pending_interaction")
			item := NativeItem{ItemID: "tool", Type: "tool_call", Name: "Inspect", Status: "running", Stage: "input"}
			turn := NativeTurn{TurnID: "turn", Status: "running", Items: []NativeItem{item}}
			var turns []NativeTurn
			if source == "readback" {
				turn.Items[0].InputText = input
				turns = []NativeTurn{turn}
			}
			s, _ := newAutomationTestService(t, automationTestSessionHandler(t, session, turns, nil, nil, nil))
			if _, err := s.Action(t.Context(), "sessions.view", json.RawMessage(`{"id":"s1"}`)); err != nil {
				t.Fatal(err)
			}
			if source == "delta" {
				s.applyFrame(NativeFrame{Type: "turn.started", SessionID: "s1", Turn: turn})
				for _, delta := range []string{chunk, chunk, "原文尾部"} {
					s.applyFrame(NativeFrame{Type: "item.delta", SessionID: "s1", TurnID: "turn", ItemID: "tool", Field: "input_text", Delta: delta})
				}
			}
			s.applyFrame(NativeFrame{Type: "item.updated", SessionID: "s1", TurnID: "turn", ItemID: "tool", Set: json.RawMessage(`{"interaction_id":"ix"}`)})
			if events := sessionPage(s, 0, "s1").Events; len(events) == 0 || len(events[len(events)-1].Value.(SessionView).Approvals) != 0 {
				t.Fatal("input phase produced a premature approval")
			}
			s.applyFrame(NativeFrame{Type: "item.updated", SessionID: "s1", TurnID: "turn", ItemID: "tool", Set: json.RawMessage(`{"stage":"awaiting_approval"}`)})
			s.mu.Lock()
			pending := s.cache["s1"]
			s.mu.Unlock()
			if got := pending.turns[0].Items[0].InputText; got != input {
				t.Fatalf("approval retained %d of %d input bytes", len(got), len(input))
			}
			view := sessionViewFromCache(pending)
			if len(view.Approvals) != 1 || view.Approvals[0].ID != "ix" || view.Approvals[0].Detail != input {
				t.Fatalf("approval did not show full input: %d approvals", len(view.Approvals))
			}
			if got := view.Messages[0].ToolCalls[0].Input.(string); len(got) >= len(input) || !utf8.ValidString(got) {
				t.Fatalf("ordinary tool preview was not bounded: %d bytes", len(got))
			}
			if source == "delta" {
				s.applyFrame(NativeFrame{Type: "item.updated", SessionID: "s1", TurnID: "turn", ItemID: "tool", Set: json.RawMessage(`{"status":"completed"}`)})
			} else {
				s.applyFrame(NativeFrame{Type: "turn.ended", SessionID: "s1", TurnID: "turn"})
			}
			s.mu.Lock()
			_, bufferedAtEnd := s.streams["s1"]
			s.mu.Unlock()
			s.applyFrame(NativeFrame{Type: "item.delta", SessionID: "s1", TurnID: "turn", ItemID: "tool", Field: "input_text", Delta: chunk})
			s.mu.Lock()
			ended := s.cache["s1"]
			stream := s.streams["s1"]
			bufferedLate := stream != nil && stream.text.Len() != 0
			s.mu.Unlock()
			got := ended.turns[0].Items[0].InputText
			if len(got) > 20008 || !utf8.ValidString(got) || !strings.HasPrefix(input, got) || len(ended.approvals) != 0 || bufferedAtEnd || bufferedLate {
				t.Fatalf("terminal item retained approval data: input=%d approvals=%d end buffer=%t late buffer=%t", len(got), len(ended.approvals), bufferedAtEnd, bufferedLate)
			}
			if pending.turns[0].Items[0].InputText != input {
				t.Fatal("terminal frame modified the earlier approval")
			}
		})
	}
}

func TestSnapshotOversizedSetsScopedReset(t *testing.T) {
	bus := NewEventBus()
	defer bus.Close()
	bus.Publish("other", "keep")
	large := strings.Repeat("x", historyBudget+1)
	seq := bus.Publish("session:s", SessionView{Notices: []NativeNotice{{Detail: large}}})
	page := bus.Poll(context.Background(), 0, []string{"session:s"}, 0)
	if bus.bytes[1] > historyBudget || !page.Reset || len(page.Events) != 0 || page.Next != seq {
		t.Errorf("oversized event: bytes=%d reset=%v count=%d next=%d", bus.bytes[1], page.Reset, len(page.Events), page.Next)
	}
	if p := bus.Poll(context.Background(), 0, []string{"other"}, 0); p.Reset || len(p.Events) != 1 {
		t.Error("oversized event displaced unrelated event")
	}
}

func TestSnapshotSupersedesOnlySameScopeAndDomain(t *testing.T) {
	bus := NewEventBus()
	defer bus.Close()
	first := bus.PublishSnapshot("session:s", "first")
	other := bus.PublishSnapshot("session:other", "other")
	chunk := bus.Publish("session:s", "ordered chunk")
	preview := bus.publish("session:s", "preview", streamSnapshot)
	latest := bus.PublishSnapshot("session:s", "latest")
	lastPreview := bus.publish("session:s", "preview 2", streamSnapshot)
	boundary := bus.publish("session:s", "approval", boundarySnapshot)
	newPreview := bus.publish("session:s", "new stream", streamSnapshot)
	for _, after := range []int64{0, first} {
		page := bus.Poll(t.Context(), after, []string{"session:s", "session:other"}, 0)
		want := []int64{other, chunk, latest, lastPreview, boundary, newPreview}
		if page.Reset || page.Next != newPreview || len(page.Events) != len(want) {
			t.Fatalf("after %d: %+v", after, page)
		}
		for i, event := range page.Events {
			if event.Sequence != want[i] {
				t.Fatalf("after %d: event %d has sequence %d, want %d", after, i, event.Sequence, want[i])
			}
		}
	}
	for _, seq := range []int64{first, preview} {
		if replaced := bus.events[seq%historyCount]; replaced.Value != nil || replaced.weight != 0 {
			t.Errorf("snapshot %d still retains payload", seq)
		}
	}
}

func TestSnapshotLiveReplayAndHistoryLeaveEarlierOpenTurn(t *testing.T) {
	s, _ := historyService(t)
	older := int64(1)
	s.mu.Lock()
	s.cache["s1"] = cachedSession{session: NativeSession{ID: "s1"}, turns: []NativeTurn{{TurnID: "open", Ordinal: &older, Status: "running"}}}
	s.mu.Unlock()
	turns := make([]NativeTurn, 50)
	for i := range turns {
		ordinal := int64(i + 10)
		turns[i] = NativeTurn{TurnID: fmt.Sprint(ordinal), Ordinal: &ordinal, Status: "ended"}
	}
	s.applyFrame(NativeFrame{Type: "turns", SessionID: "s1", Turns: turns})
	page, err := s.Action(t.Context(), "sessions.history", json.RawMessage(`{"id":"s1","before":40,"size":20}`))
	if err != nil || page.(map[string]any)["hasMore"] != true {
		t.Fatalf("history page: %v, error: %v", page, err)
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	live := s.cache["s1"].turns
	if len(live) != 51 || live[0].TurnID != "open" || live[50].TurnID != "59" {
		t.Fatalf("history altered the live window: %d turns", len(live))
	}
}

func TestSnapshotNoticeWindowClearsDiscardedReference(t *testing.T) {
	s := streamService()
	defer s.Close()
	for i := range 21 {
		s.applyFrame(NativeFrame{Type: "notice", SessionID: "s", Title: fmt.Sprint(i), Detail: fmt.Sprintf("payload-%d", i)})
	}
	notices := s.cache["s"].notices
	if len(notices) != 20 || notices[0].Title != "1" || notices[19].Title != "20" {
		t.Fatalf("notice order: %+v", notices)
	}
	if cap(notices) != len(notices) {
		t.Fatal("notice window retained unused backing storage")
	}
}

func TestSnapshotStreamBufferKeepsUTF8PrefixAndEarlierText(t *testing.T) {
	var buffer strings.Builder
	item := NativeItem{Type: "assistant_message"}
	item.appendDelta("text", "开头", &buffer)
	before := item.Text
	prefix := "开头" + strings.Repeat("中", 6667)
	item.appendDelta("text", strings.Repeat("中", 6667)+"工具", &buffer)
	item.appendDelta("text", "!", &buffer)
	if before != "开头" || item.Text != prefix || !utf8.ValidString(item.Text) {
		t.Fatalf("stream prefix changed: earlier=%q, length=%d", before, len(item.Text))
	}
}
