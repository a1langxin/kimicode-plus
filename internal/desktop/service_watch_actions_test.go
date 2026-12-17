package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"reflect"
	"testing"
)

// A disconnected KAP client records the next replay without opening a socket.
// Inspect that record as well as the response visible to the caller.
func TestServiceActionTaskWatchAliases(t *testing.T) {
	for _, tc := range []struct {
		name, payload, agent, task string
		offset, tail               int64 // -1 means the field must be absent.
	}{
		{"prefer camel case", `{"id":" s ","agentId":" a ","agent_id":"b","taskId":" t ","task_id":"u","sinceOffset":0,"since_offset":7,"tailBytes":2,"tail_bytes":9}`, "a", "t", 0, 2},
		{"invalid values fall back", `{"id":"s","agentId":"  ","agent_id":" b ","taskId":false,"task_id":" u ","sinceOffset":-1,"since_offset":0,"tailBytes":0,"tail_bytes":9}`, "b", "u", 0, 9},
		{"no offsets and default agent", `{"id":"s","task_id":"t","sinceOffset":"0","since_offset":-1,"tailBytes":false,"tail_bytes":0}`, "main", "t", -1, -1},
		{"truncate numeric input", `{"id":"s","taskId":"t","sinceOffset":2.8,"tailBytes":1.2}`, "main", "t", 2, 1},
	} {
		t.Run(tc.name, func(t *testing.T) {
			s := &NativeService{kap: &KAPClient{}, cache: map[string]cachedSession{}}
			input := json.RawMessage(tc.payload)
			value, err := s.Action(context.Background(), "tasks.watch", input)
			want := map[string]any{"watching": true, "sessionId": "s", "agentId": tc.agent, "taskId": tc.task}
			if err != nil || !reflect.DeepEqual(value, want) {
				t.Fatalf("watch = %#v, %v, want %#v", value, err, want)
			}
			key := watchedTaskKey{sessionID: "s", agentID: tc.agent, taskID: tc.task}
			spec, ok := s.kap.watchedTasks[key]
			if !ok || s.taskWatchRefs[key] != 1 {
				t.Fatalf("task not held for replay: %#v", key)
			}
			check := func(name string, got *int64, expected int64) {
				t.Helper()
				if got == nil {
					if expected >= 0 {
						t.Fatalf("%s missing, want %d", name, expected)
					}
				} else if expected < 0 || *got != expected {
					t.Fatalf("%s = %d, want %d (-1 means absent)", name, *got, expected)
				}
			}
			check("since_offset", spec.sinceOffset, tc.offset)
			check("tail_bytes", spec.tailBytes, tc.tail)
			value, err = s.Action(context.Background(), "tasks.unwatch", input)
			want["watching"] = false
			if err != nil || !reflect.DeepEqual(value, want) || len(s.taskWatchRefs) != 0 || len(s.kap.watchedTasks) != 0 {
				t.Fatalf("unwatch = %#v, %v, refs = %v, replay = %v", value, err, s.taskWatchRefs, s.kap.watchedTasks)
			}
		})
	}
}

func TestServiceActionSessionWatchAliases(t *testing.T) {
	for _, tc := range []struct {
		name, payload string
		agents        []string
		held          string
	}{
		{"prefer filtered list", `{"id":"s","agentIds":[" a ",false,"a"],"agent_ids":["b"]}`, []string{"a", "a"}, "a"},
		{"empty after filtering", `{"id":"s","agentIds":[null," "],"agent_ids":[" b "]}`, []string{"b"}, "b"},
		{"omit implicit main", `{"id":"s","agentIds":"a"}`, nil, "main"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			s := &NativeService{kap: &KAPClient{}, cache: map[string]cachedSession{}}
			input := json.RawMessage(tc.payload)
			value, err := s.Action(context.Background(), "sessions.watch", input)
			want := map[string]any{"watching": true, "sessionId": "s"}
			if tc.agents != nil {
				want["agentIds"] = tc.agents
			}
			if err != nil || !reflect.DeepEqual(value, want) || s.agentWatchRefs["s"][tc.held] != 1 || s.watchRefs["s"] != 1 {
				t.Fatalf("watch = %#v, %v, refs = %v", value, err, s.agentWatchRefs)
			}
			value, err = s.Action(context.Background(), "sessions.unwatch", input)
			if err != nil || !reflect.DeepEqual(value, map[string]any{"watching": false, "sessionId": "s"}) || len(s.agentWatchRefs) != 0 || len(s.watchRefs) != 0 {
				t.Fatalf("unwatch = %#v, %v, refs = %v", value, err, s.agentWatchRefs)
			}
		})
	}
	t.Run("subscription error is returned directly", func(t *testing.T) {
		refused := errors.New("subscription refused")
		s := &NativeService{kap: &KAPClient{watchHook: func(string) error { return refused }}, cache: map[string]cachedSession{}}
		value, err := s.Action(context.Background(), "sessions.watch", json.RawMessage(`{"id":"s"}`))
		if value != nil || !errors.Is(err, refused) || len(s.agentWatchRefs) != 0 || len(s.watchRefs) != 0 {
			t.Fatalf("watch = %#v, %v, refs = %v", value, err, s.agentWatchRefs)
		}
	})
}
