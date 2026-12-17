package desktop

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"sync"
	"testing"
	"time"
)

func streamService() *NativeService {
	s := probeSession(1, 20001, "string")
	s.ctx, s.cancel = context.WithCancel(context.Background())
	s.kap = &KAPClient{}
	s.watchRefs = map[string]int{"s": 1}
	s.bus.recoverViews = s.recoverViews
	return s
}
func sessionPage(s *NativeService, after int64, id string) EventPage {
	return s.bus.Poll(context.Background(), after, []string{"session:" + id}, 0)
}
func TestStreamBoundaries(t *testing.T) {
	for _, outcome := range []string{"completed", "cancelled", "failed"} {
		t.Run(outcome, func(t *testing.T) {
			s := streamService()
			defer s.Close()
			probeDelta(s)
			probeDelta(s)
			s.applyFrame(NativeFrame{Type: "interaction", SessionID: "s", TurnID: "turn", NativeInteraction: NativeInteraction{ID: "question", Kind: "approval", Status: "pending"}})
			p := sessionPage(s, 0, "s")
			if len(p.Events) != 3 {
				t.Fatalf("events %d", len(p.Events))
			}
			if v := p.Events[1].Value.(SessionView); v.Messages[1].Text != "abcdabcd" || len(v.Approvals) != 0 {
				t.Fatal("flush before approval")
			}
			if v := p.Events[2].Value.(SessionView); len(v.Approvals) != 1 {
				t.Fatal("approval absent")
			}
			probeDelta(s)
			probeDelta(s)
			s.applyFrame(NativeFrame{Type: "task.output", SessionID: "s", TaskID: "task", Text: "hello", Offset: 7})
			q := sessionPage(s, p.Next, "s")
			if len(q.Events) != 3 || q.Events[2].Value.(map[string]any)["offset"] != int64(7) {
				t.Fatal("output reordered")
			}
			probeDelta(s)
			probeDelta(s)
			turn := NativeTurn{TurnID: "turn", Status: "ended", Outcome: outcome}
			if outcome == "failed" {
				turn.Error = &NativeTurnError{Message: "failure"}
			}
			s.applyFrame(NativeFrame{Type: "turn.ended", SessionID: "s", Turn: turn})
			last := sessionPage(s, q.Next, "s")
			if len(last.Events) != 3 {
				t.Fatal("missing terminal")
			}
			v := last.Events[2].Value.(SessionView)
			if v.Turns[0].Outcome != outcome || v.Messages[1].Text != strings.Repeat("abcd", 6) || (outcome == "failed" && v.Messages[2].Text != "failure") {
				t.Fatal("terminal mismatch")
			}
			s.wg.Wait()
			if len(s.streams) != 0 || len(sessionPage(s, last.Next, "s").Events) != 0 {
				t.Fatal("late emission")
			}
		})
	}
}
func TestStreamImmutableRefresh(t *testing.T) {
	s := streamService()
	defer s.Close()
	c := s.cache["s"]
	c.turns[0].Items[1].ToolCalls = []NativeToolCall{{ID: "before"}}
	s.cache["s"] = c
	probeDelta(s)
	first := sessionPage(s, 0, "s").Events[0]
	before, _ := json.Marshal(first)
	apply := func(f NativeFrame) SessionView {
		f.SessionID = "s"
		f.TurnID = "turn"
		s.applyFrame(f)
		p := sessionPage(s, 0, "s")
		return p.Events[len(p.Events)-1].Value.(SessionView)
	}
	v := apply(NativeFrame{Type: "item.updated", ItemID: "live", Set: json.RawMessage(`{"text":"edited","tool_calls":[{"id":"after"}]}`)})
	if v.Messages[1].Text != "edited" || v.Messages[1].ToolCalls[0].ID != "after" {
		t.Fatal("edit")
	}
	v = apply(NativeFrame{Type: "item.updated", ItemID: "tool_0", Set: json.RawMessage(`{"output":"new"}`)})
	if v.Messages[0].Text != "new" || v.Messages[0].ToolCalls[0].Output != "new" {
		t.Fatal("tool edit")
	}
	v = apply(NativeFrame{Type: "item.removed", ItemID: "tool_0"})
	if len(v.Messages) != 1 || v.Messages[0].Text != "edited" {
		t.Fatal("delete")
	}
	probeDelta(s)
	probeDelta(s)
	s.invalidateConnection(1)
	v = apply(NativeFrame{Type: "turns", Turns: []NativeTurn{{TurnID: "turn", Items: []NativeItem{{ItemID: "live", Type: "assistant_message", Text: "replayed"}}}}, epoch: 2})
	if v.Messages[0].Text != "replayed" {
		t.Fatal("replay")
	}
	fixture, _ := newAutomationTestService(t, automationTestSessionHandler(t, nativeTestSession("s", 0, nil), nil, nil, nil, nil))
	s.db = fixture.db
	apply(NativeFrame{Type: "compaction.completed"})
	v = apply(NativeFrame{Type: "turns.removed", TurnIDs: []string{"turn"}})
	if len(v.Messages) != 0 {
		t.Fatal("compaction")
	}
	after, _ := json.Marshal(first)
	if string(before) != string(after) {
		t.Fatal("old snapshot changed")
	}
}
func TestStreamReadersAndEviction(t *testing.T) {
	s := streamService()
	defer s.Close()
	probeDelta(s)
	probeDelta(s)
	s.applyFrame(NativeFrame{Type: "task", SessionID: "s", TaskID: "task", Raw: json.RawMessage(`{"task_id":"task","status":"running"}`)})
	s.applyFrame(NativeFrame{Type: "task.output", SessionID: "s", TaskID: "task", Text: "chunk"})
	fast := sessionPage(s, 0, "s")
	if fast.Reset || fast.BootID == "" {
		t.Fatal("initial page")
	}
	data := strings.Repeat("z", 2<<20)
	for range 24 {
		s.bus.Publish("session:other", SessionView{Messages: []NativeMessage{{Text: data}}})
	}
	if s.bus.bytes[1] > historyBudget {
		t.Fatal("budget")
	}
	slow := sessionPage(s, 0, "s")
	if !slow.Reset || len(slow.Events) != 2 || slow.Events[0].Sequence >= slow.Events[1].Sequence || slow.BootID != fast.BootID {
		t.Fatal("slow reader lost task chunk or reset")
	}
	if slow.Events[1].Value.(map[string]any)["text"] != "chunk" {
		t.Fatal("missing chunk")
	}
	if p := sessionPage(s, fast.Next, "s"); p.Reset || len(p.Events) > 0 || p.Next != slow.Next {
		t.Fatal("fast reader disturbed")
	}
	for range 2300 {
		s.bus.Publish("activity", 1)
	}
	p := sessionPage(s, 0, "s")
	if !p.Reset || len(p.Events) != 1 || len(s.bus.events) > 2000 {
		t.Fatal("missing snapshot")
	}
	v := p.Events[0].Value.(SessionView)
	if len(v.Tasks) != 1 || v.Tasks[0].Status != "running" || v.Messages[1].Text != "abcdabcd" {
		t.Fatal("wrong final state")
	}
	if p := sessionPage(s, 0, "unaffected"); p.Reset || len(p.Events) > 0 {
		t.Fatal("unrelated reset")
	}
	if p := sessionPage(s, -1, "s"); p.Reset || len(p.Events) > 0 {
		t.Fatal("priming")
	}
	if p := sessionPage(s, 99999, "s"); !p.Reset || len(p.Events) != 1 {
		t.Fatal("restart recovery")
	}
	if NewEventBus().bootID == p.BootID {
		t.Fatal("boot reused")
	}
}
func TestStreamParallelRelease(t *testing.T) {
	s := streamService()
	var wg sync.WaitGroup
	for i := range 6 {
		id := fmt.Sprint(i)
		c := probeSession(1, 20001, "string").cache["s"]
		c.session.ID = id
		s.cache[id] = c
		s.watchRefs[id] = 1
		s.agentWatchRefs[id] = map[string]int{"main": 1}
	}
	for i := range 6 {
		id := fmt.Sprint(i)
		wg.Add(2)
		go func() {
			defer wg.Done()
			for j := range 240 {
				s.applyFrame(NativeFrame{Type: "item.delta", SessionID: id, TurnID: "turn", ItemID: "live", Field: "text", Delta: id, epoch: 1})
				if j%12 == 0 {
					time.Sleep(3 * time.Millisecond)
				}
			}
			s.UnwatchSession(id)
		}()
		go func() {
			defer wg.Done()
			var cursor int64
			for range 40 {
				p := sessionPage(s, cursor, id)
				cursor = p.Next
				for _, e := range p.Events {
					v := e.Value.(SessionView)
					if v.Session.ID != id || strings.Trim(v.Messages[1].Text, id) != "" {
						t.Error("session mix")
					}
					_, _ = json.Marshal(v)
				}
				time.Sleep(time.Millisecond)
			}
		}()
	}
	wg.Wait()
	s.wg.Wait()
	for i := range 6 {
		id := fmt.Sprint(i)
		p := sessionPage(s, 0, id)
		if len(p.Events) < 2 || len(p.Events) >= 240 || p.Events[len(p.Events)-1].Value.(SessionView).Messages[1].Text != strings.Repeat(id, 240) {
			t.Fatal("bad tail")
		}
	}
	if len(s.streams) != 0 || len(s.cache) != 1 {
		t.Fatal("released state left behind")
	}
	probeDelta(s)
	probeDelta(s)
	s.Close()
	if len(s.streams) != 0 {
		t.Fatal("timer left after close")
	}
}

func TestStreamRefreshAndReferences(t *testing.T) {
	s := streamService()
	defer s.Close()
	s.watchRefs["s"] = 2
	s.agentWatchRefs["s"]["main"] = 2
	probeDelta(s)
	probeDelta(s)
	s.UnwatchSession("s")
	s.mu.Lock()
	previous := s.cache["s"]
	if previous.turns[0].Items[1].Text != "abcdabcd" {
		s.mu.Unlock()
		t.Fatal("first unwatch lost cache")
	}
	loaded := probeSession(1, 12, "string").cache["s"]
	s.mergeColdSession(&loaded, previous, true)
	s.cache["s"] = loaded
	s.mu.Unlock()
	probeDelta(s)
	p := sessionPage(s, 0, "s")
	if len(p.Events) != 3 {
		t.Fatal("refresh boundary")
	}
	v := p.Events[2].Value.(SessionView)
	if v.Messages[0].Text != strings.Repeat("A", 12) || v.Messages[1].Text != "abcd" {
		t.Fatal("stale projection after cold read")
	}
	s.UnwatchSession("s")
	s.wg.Wait()
	if len(s.streams) != 0 || len(s.cache) != 0 {
		t.Fatal("last unwatch failed")
	}
}

func TestStreamLongPollAndTaskOutput(t *testing.T) {
	s := streamService()
	defer s.Close()
	probeDelta(s)
	p := sessionPage(s, 0, "s")
	probeDelta(s)
	tail := s.bus.Poll(context.Background(), p.Next, []string{"session:s"}, time.Second)
	if len(tail.Events) != 1 || tail.Events[0].Value.(SessionView).Messages[1].Text != "abcdabcd" {
		t.Fatal("tail did not wake reader")
	}
	text := strings.Repeat("工具结果", 18000)
	s.applyFrame(NativeFrame{Type: "task.output", SessionID: "s", TaskID: "id", Text: text, Offset: 11})
	var b strings.Builder
	for _, e := range sessionPage(s, tail.Next, "s").Events {
		chunk := e.Value.(map[string]any)
		if chunk["offset"] != int64(11+b.Len()) {
			t.Fatal("out-of-order task output")
		}
		b.WriteString(chunk["text"].(string))
	}
	if b.String() != text {
		t.Fatal("incomplete task output")
	}
}

func TestStreamManyScopes(t *testing.T) {
	s := streamService()
	defer s.Close()
	probeDelta(s)
	for i := range 4200 {
		s.bus.Publish(fmt.Sprintf("session:other-%d", i), i)
	}
	if len(s.bus.lost) > historyCount || len(s.bus.events) > historyCount {
		t.Fatal("unbounded history")
	}
	if p := sessionPage(s, 0, "s"); !p.Reset || len(p.Events) != 1 || p.Events[0].Value.(SessionView).Messages[1].Text != "abcd" {
		t.Fatal("snapshot lost during scope churn")
	}
	if p := sessionPage(s, 0, "unaffected"); p.Reset || len(p.Events) != 0 {
		t.Fatal("reset unrelated session")
	}
}
