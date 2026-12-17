package desktop

import (
	"context"
	"encoding/json"
	"strings"
	"testing"
	"unicode/utf8"
)

func newApplyFrameTestService() *NativeService {
	return &NativeService{bus: NewEventBus(), cache: map[string]cachedSession{}}
}

func TestApplyFrameTaskOutputEmptyBoundaryAndMultibyteSplit(t *testing.T) {
	ctx := context.Background()
	t.Run("empty text still publishes", func(t *testing.T) {
		service := newApplyFrameTestService()
		defer service.bus.Close()
		service.applyFrame(NativeFrame{Type: "task.output", SessionID: "s1", AgentID: "main", TaskID: "t1", Offset: 9, Text: ""})
		page := service.bus.Poll(ctx, 0, []string{"session:s1"}, 0)
		if len(page.Events) != 1 {
			t.Fatalf("events = %d, want 1", len(page.Events))
		}
		ev := page.Events[0]
		m, ok := ev.Value.(map[string]any)
		if !ok || ev.Scope != "session:s1" || m["type"] != "task.output" || m["sessionId"] != "s1" || m["agentId"] != "main" || m["taskId"] != "t1" || m["offset"] != int64(9) || m["text"] != "" {
			t.Fatalf("empty task.output event = %#v", ev)
		}
	})
	t.Run("exact 65536 bytes stays one chunk", func(t *testing.T) {
		service := newApplyFrameTestService()
		defer service.bus.Close()
		text := strings.Repeat("A", 65536)
		service.applyFrame(NativeFrame{Type: "task.output", SessionID: "s1", TaskID: "t1", Offset: 12, Text: text})
		page := service.bus.Poll(ctx, 0, []string{"session:s1"}, 0)
		if len(page.Events) != 1 {
			t.Fatalf("events = %d, want 1", len(page.Events))
		}
		m := page.Events[0].Value.(map[string]any)
		if m["offset"] != int64(12) || m["text"] != text {
			t.Fatalf("exact boundary changed offset=%v len=%d", m["offset"], len(m["text"].(string)))
		}
	})
	t.Run("multibyte split keeps utf8 offsets and order", func(t *testing.T) {
		service := newApplyFrameTestService()
		defer service.bus.Close()
		text := "ab" + strings.Repeat("你", 30000)
		const startOffset = int64(100)
		service.applyFrame(NativeFrame{Type: "task.output", SessionID: "s1", AgentID: "main", TaskID: "t1", Offset: startOffset, Text: text})
		page := service.bus.Poll(ctx, 0, []string{"session:s1"}, 0)
		if len(page.Events) != 2 {
			t.Fatalf("events = %d, want two chunks", len(page.Events))
		}
		var rebuilt strings.Builder
		expectedOffset := startOffset
		var previousSequence int64
		for i, ev := range page.Events {
			m := ev.Value.(map[string]any)
			if m["type"] != "task.output" || m["sessionId"] != "s1" || m["agentId"] != "main" || m["taskId"] != "t1" {
				t.Fatalf("chunk %d metadata = %v %v %v %v", i, m["type"], m["sessionId"], m["agentId"], m["taskId"])
			}
			chunk := m["text"].(string)
			if ev.Scope != "session:s1" || ev.Sequence <= previousSequence || m["offset"] != expectedOffset || len(chunk) > 65536 || !utf8.ValidString(chunk) {
				t.Fatalf("chunk %d out of order or split rune: seq=%d offset=%v want=%d len=%d valid=%t", i, ev.Sequence, m["offset"], expectedOffset, len(chunk), utf8.ValidString(chunk))
			}
			if i == 0 && len(chunk) != 65534 {
				t.Fatalf("first chunk len = %d, want 65534 backed up before rune", len(chunk))
			}
			previousSequence = ev.Sequence
			expectedOffset += int64(len(chunk))
			rebuilt.WriteString(chunk)
		}
		if rebuilt.String() != text || expectedOffset != startOffset+int64(len(text)) {
			t.Fatalf("rebuilt len=%d offset=%d want len=%d offset=%d", rebuilt.Len(), expectedOffset, len(text), startOffset+int64(len(text)))
		}
	})
}

func TestApplyFrameLateSubagentTurnEndStillPublishesActivity(t *testing.T) {
	ctx := context.Background()
	for _, tc := range []struct {
		name      string
		turn      NativeTurn
		wantType  string
		wantState string
		wantError string
	}{
		{name: "completed", turn: NativeTurn{Status: "completed", Outcome: "completed"}, wantType: "subagent.completed", wantState: "completed"},
		{name: "failed", turn: NativeTurn{Error: &NativeTurnError{Code: "upstream_error"}}, wantType: "subagent.failed", wantState: "failed", wantError: "upstream_error"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			service := newApplyFrameTestService()
			defer service.bus.Close()
			service.ensureSessionCache("s1")
			service.applyFrame(NativeFrame{Type: "turn.started", SessionID: "s1", AgentID: "sub", TurnID: "new"})
			service.applyFrame(NativeFrame{Type: "task", SessionID: "s1", AgentID: "sub", TaskID: "shell", Detached: boolPtr(false), NativeInteraction: NativeInteraction{Status: "running"}})
			cursor := service.bus.Poll(ctx, 0, []string{"activity", "session:s1"}, 0).Next
			service.applyFrame(NativeFrame{Type: "turn.ended", SessionID: "s1", AgentID: "sub", TurnID: "old", Turn: tc.turn})
			service.mu.Lock()
			cache := service.cache["s1"]
			service.mu.Unlock()
			if task, ok := cache.tasks["shell"]; !ok || task.Status != "running" {
				t.Fatalf("late turn ended cleared current foreground task: %+v", cache.tasks)
			}
			if cache.subagentTurns["sub"] != "new" {
				t.Fatalf("late turn ended changed current subagent turn: %+v", cache.subagentTurns)
			}
			page := service.bus.Poll(ctx, cursor, []string{"activity", "session:s1"}, 0)
			if len(page.Events) != 1 || page.Events[0].Scope != "activity" {
				t.Fatalf("late turn ended events = %#v, want one activity event", page.Events)
			}
			event, ok := page.Events[0].Value.(*activityEvent)
			if !ok || event.Type != tc.wantType || event.AgentID != "sub" || event.TurnID != "old" || event.Payload["subagentId"] != "sub" || event.Payload["state"] != tc.wantState {
				t.Fatalf("late turn ended activity = %#v", page.Events[0].Value)
			}
			if tc.wantError != "" && event.Payload["errorCode"] != tc.wantError {
				t.Fatalf("late turn ended errorCode = %v, want %q", event.Payload["errorCode"], tc.wantError)
			}
		})
	}
}

func TestApplyFrameFiltersRemovedTurnsForMainAndSubagent(t *testing.T) {
	ctx := context.Background()
	service := newApplyFrameTestService()
	defer service.bus.Close()
	service.ensureSessionCache("s1")
	service.applyFrame(NativeFrame{Type: "turns", SessionID: "s1", Turns: []NativeTurn{{TurnID: "keep", Status: "completed"}, {TurnID: "gone", Status: "completed"}}})
	service.applyFrame(NativeFrame{Type: "turns.removed", SessionID: "s1", TurnIDs: []string{"gone"}})
	cursor := service.bus.Poll(ctx, 0, []string{"activity", "session:s1"}, 0).Next
	snapshot := func() cachedSession {
		service.mu.Lock()
		defer service.mu.Unlock()
		return service.cache["s1"]
	}
	before := snapshot()
	service.applyFrame(NativeFrame{Type: "turn.ended", SessionID: "s1", Turn: NativeTurn{TurnID: "gone", Status: "completed"}})
	service.applyFrame(NativeFrame{Type: "turn.started", SessionID: "s1", AgentID: "sub", TurnID: "gone"})
	service.applyFrame(NativeFrame{Type: "turn.ended", SessionID: "s1", AgentID: "sub", TurnID: "gone", Turn: NativeTurn{Outcome: "completed"}})
	after := snapshot()
	if len(after.turns) != 1 || after.turns[0].TurnID != "keep" || after.revision != before.revision || len(after.subagentTurns) != 0 {
		t.Fatalf("removed-turn frames mutated cache: turns=%+v revision=%d->%d subagentTurns=%+v", after.turns, before.revision, after.revision, after.subagentTurns)
	}
	if page := service.bus.Poll(ctx, cursor, []string{"activity", "session:s1"}, 0); len(page.Events) != 0 {
		t.Fatalf("removed-turn frames published events: %#v", page.Events)
	}
}

func TestApplyFrameStepChangesPreserveEarlierViews(t *testing.T) {
	service := newApplyFrameTestService()
	defer service.bus.Close()
	service.ensureSessionCache("s1")
	var cursor int64
	apply := func(frame NativeFrame) NativeTurnMeta {
		t.Helper()
		frame.SessionID, frame.TurnID = "s1", "t1"
		service.applyFrame(frame)
		page := service.bus.Poll(context.Background(), cursor, []string{"session:s1"}, 0)
		cursor = page.Next
		if len(page.Events) != 1 {
			t.Fatalf("%s published %d views, want one", frame.Type, len(page.Events))
		}
		view := page.Events[0].Value.(SessionView)
		if len(view.Turns) != 1 || view.Turns[0].TurnID != "t1" {
			t.Fatalf("%s turns = %+v", frame.Type, view.Turns)
		}
		return view.Turns[0]
	}
	started := apply(NativeFrame{Type: "turn.started", Turn: NativeTurn{
		Steps: []NativeTurnStep{{Index: 1, Outcome: "running"}}, Usage: &NativeTokenUsage{Output: 7},
	}})
	retry := json.RawMessage(`{"attempt":1}`)
	changed := apply(NativeFrame{Type: "turn.updated", Step: &NativeTurnStep{Index: 1, Outcome: "failed"}, Retry: retry})
	retry[len(retry)-2] = '2'
	appended := apply(NativeFrame{Type: "turn.updated", Step: &NativeTurnStep{Index: 2, Outcome: "completed"}, Retry: json.RawMessage(` null `)})
	retrying := apply(NativeFrame{Type: "turn.updated", Retry: json.RawMessage(`{"attempt":3}`)})
	ended := apply(NativeFrame{Type: "turn.ended"})
	if string(retrying.Retry) != `{"attempt":3}` || ended.Retry != nil {
		t.Fatalf("retry before and after turn end = %s, %s", retrying.Retry, ended.Retry)
	}
	if len(started.Steps) != 1 || started.Steps[0].Outcome != "running" || started.Status != "running" {
		t.Fatalf("start view changed: %+v", started)
	}
	if len(changed.Steps) != 1 || changed.Steps[0].Outcome != "failed" || string(changed.Retry) != `{"attempt":1}` {
		t.Fatalf("updated view changed: %+v", changed)
	}
	for _, view := range []NativeTurnMeta{appended, ended} {
		if len(view.Steps) != 2 || view.Steps[0].Outcome != "failed" || view.Steps[1].Index != 2 || view.Steps[1].Outcome != "completed" || view.Retry != nil || view.Usage == nil || view.Usage.Output != 7 {
			t.Fatalf("step history, retry or usage changed: %+v", view)
		}
	}
	if appended.Status != "running" || ended.Status != "ended" {
		t.Fatalf("status changed from %q to %q", appended.Status, ended.Status)
	}
}

func TestApplyFrameSessionRemovalFallsBackToRawIDs(t *testing.T) {
	for _, tc := range []struct {
		name      string
		frameType string
		sessionID string
		raw       string
		wantID    string
	}{
		{name: "session_id", frameType: "session.removed", raw: `{"session_id":"raw-session"}`, wantID: "raw-session"},
		{name: "id", frameType: "session.deleted", raw: `{"id":"raw-id"}`, wantID: "raw-id"},
		{name: "nested session id", frameType: "session.archived", raw: `{"session":{"id":"raw-nested"}}`, wantID: "raw-nested"},
		{name: "session_id wins", frameType: "session.removed", raw: `{"session_id":"first","id":"second","session":{"id":"third"}}`, wantID: "first"},
		{name: "explicit session id wins", frameType: "session.removed", sessionID: "explicit", raw: `{"session_id":"raw"}`, wantID: "explicit"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			service := newApplyFrameTestService()
			defer service.bus.Close()
			service.applyFrame(NativeFrame{Type: tc.frameType, SessionID: tc.sessionID, Raw: json.RawMessage(tc.raw)})
			service.mu.Lock()
			_, marked := service.archivedSessions[tc.wantID]
			count := len(service.archivedSessions)
			service.mu.Unlock()
			if !marked || count != 1 {
				t.Fatalf("marked %q? %t (count=%d), want only %q", tc.wantID, marked, count, tc.wantID)
			}
		})
	}
}
