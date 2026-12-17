package plugins

import (
	"context"
	"encoding/json"
	"net/http"
	"reflect"
	"testing"
)

type v2WatchCall struct {
	action  string
	payload map[string]any
}

type v2WatchCore struct {
	calls   []v2WatchCall
	onWatch func(string)
}

func (c *v2WatchCore) Action(_ context.Context, action string, payload json.RawMessage) (any, error) {
	values := map[string]any{}
	if err := json.Unmarshal(payload, &values); err != nil {
		return nil, err
	}
	c.calls = append(c.calls, v2WatchCall{action: action, payload: values})
	if c.onWatch != nil {
		c.onWatch(action)
	}
	return map[string]any{"watching": action == "sessions.watch" || action == "tasks.watch"}, nil
}

func (c *v2WatchCore) Events() EventSource { return nil }

// Model the state change while the core is answering. Full Disable also drains
// subscriptions, which must wait for the in-flight transition to finish.
func v2WatchDisablePlugin(manager *Manager) {
	manager.mu.Lock()
	item := manager.entries["test.official"]
	item.state = StateDisabled
	item.enabled = false
	delete(manager.tokens, "test.official")
	manager.mu.Unlock()
}

func v2WatchRequireStaleError(t *testing.T, code int, value map[string]any) {
	t.Helper()
	failure, _ := value["error"].(map[string]any)
	if code != http.StatusConflict || failure["code"] != "PLUGIN_DISABLED" || failure["message"] != "插件未启用" {
		t.Fatalf("stale watch = %d %#v, want 409 PLUGIN_DISABLED 插件未启用", code, value)
	}
}

func v2WatchRequireCalls(t *testing.T, core *v2WatchCore, want ...v2WatchCall) {
	t.Helper()
	if !reflect.DeepEqual(core.calls, want) {
		t.Fatalf("core calls = %#v, want %#v", core.calls, want)
	}
}

func TestV2WatchSessionExpiresBeforeCoreReply(t *testing.T) {
	for _, tc := range []struct {
		action string
		undo   string
		input  map[string]any
		start  map[string]any
		stop   map[string]any
	}{
		{
			"sessions.watch", "sessions.unwatch",
			map[string]any{"id": "s1", "agentIds": []string{"sub", "sub"}},
			map[string]any{"id": "s1", "agentIds": []any{"sub"}},
			map[string]any{"id": "s1", "agentIds": []any{"sub"}},
		},
		{
			"tasks.watch", "tasks.unwatch",
			map[string]any{
				"id": "s1", "agent_id": "sub", "task_id": "t1",
				"sinceOffset": -1, "since_offset": 0, "tailBytes": 1.5, "tail_bytes": 15,
			},
			map[string]any{"id": "s1", "agentId": "sub", "taskId": "t1", "sinceOffset": float64(0), "tailBytes": float64(15)},
			map[string]any{"id": "s1", "agentId": "sub", "taskId": "t1"},
		},
	} {
		t.Run(tc.action, func(t *testing.T) {
			core := &v2WatchCore{}
			manager, token := officialManager(t, core, []string{CapSessionsRead})
			core.onWatch = func(action string) {
				if action == tc.action {
					manager.mu.Lock()
					delete(manager.tokens, "test.official")
					manager.mu.Unlock()
				}
			}
			code, value := callPlugin(t, manager, token, tc.action, tc.input)
			failure, _ := value["error"].(map[string]any)
			if code != http.StatusConflict || failure["code"] != "PLUGIN_DISABLED" || failure["message"] != "插件会话凭据已失效" {
				t.Fatalf("expired watch returned %d %#v", code, value)
			}
			v2WatchRequireCalls(t, core, v2WatchCall{tc.action, tc.start}, v2WatchCall{tc.undo, tc.stop})
			manager.mu.Lock()
			defer manager.mu.Unlock()
			if len(manager.sessionWatches["test.official"]) != 0 || len(manager.sessionAgentWatches["test.official"]) != 0 ||
				len(manager.taskWatches["test.official"]) != 0 {
				t.Fatal("expired request retained a local watch")
			}
		})
	}
}

func TestV2WatchSessionStaleAfterSuccessRollsBackOnlyForwardedTargets(t *testing.T) {
	for _, tc := range []struct {
		name       string
		setup      []map[string]any
		params     map[string]any
		wantCalls  []v2WatchCall
		wantMain   int
		wantAgents map[string]int
	}{
		{
			name:   "implicit main",
			params: map[string]any{"id": "s1"},
			wantCalls: []v2WatchCall{
				{action: "sessions.watch", payload: map[string]any{"id": "s1"}},
				{action: "sessions.unwatch", payload: map[string]any{"id": "s1"}},
			},
		},
		{
			name:   "explicit main",
			params: map[string]any{"id": "s1", "agentIds": []string{"main"}},
			wantCalls: []v2WatchCall{
				{action: "sessions.watch", payload: map[string]any{"id": "s1", "agentIds": []any{"main"}}},
				{action: "sessions.unwatch", payload: map[string]any{"id": "s1", "agentIds": []any{"main"}}},
			},
		},
		{
			name:   "mixed targets are sorted",
			params: map[string]any{"id": "s1", "agentIds": []string{"main", "sub-b", "sub-a"}},
			wantCalls: []v2WatchCall{
				{action: "sessions.watch", payload: map[string]any{"id": "s1", "agentIds": []any{"main", "sub-a", "sub-b"}}},
				{action: "sessions.unwatch", payload: map[string]any{"id": "s1", "agentIds": []any{"main", "sub-a", "sub-b"}}},
			},
		},
		{
			name: "existing local counts keep other subscriptions",
			setup: []map[string]any{
				{"id": "s1"},
				{"id": "s1", "agentIds": []string{"sub-a"}},
			},
			params: map[string]any{"id": "s1", "agentIds": []string{"main", "sub-a", "sub-b"}},
			wantCalls: []v2WatchCall{
				{action: "sessions.watch", payload: map[string]any{"id": "s1"}},
				{action: "sessions.watch", payload: map[string]any{"id": "s1", "agentIds": []any{"sub-a"}}},
				{action: "sessions.watch", payload: map[string]any{"id": "s1", "agentIds": []any{"sub-b"}}},
				{action: "sessions.unwatch", payload: map[string]any{"id": "s1", "agentIds": []any{"sub-b"}}},
			},
			wantMain:   1,
			wantAgents: map[string]int{"sub-a": 1},
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			core := &v2WatchCore{}
			manager, token := officialManager(t, core, []string{CapSessionsRead})
			for _, params := range tc.setup {
				if code, value := callPlugin(t, manager, token, "sessions.watch", params); code != http.StatusOK {
					t.Fatalf("setup sessions.watch %#v => %d %#v", params, code, value)
				}
			}
			core.onWatch = func(action string) {
				if action == "sessions.watch" {
					v2WatchDisablePlugin(manager)
				}
			}
			code, value := callPlugin(t, manager, token, "sessions.watch", tc.params)
			v2WatchRequireStaleError(t, code, value)
			v2WatchRequireCalls(t, core, tc.wantCalls...)
			manager.mu.Lock()
			gotMain := manager.sessionWatches["test.official"]["s1"]
			gotAgents := manager.sessionAgentWatches["test.official"]["s1"]
			manager.mu.Unlock()
			if gotMain != tc.wantMain || len(gotAgents) != len(tc.wantAgents) {
				t.Fatalf("session watch counts = main %d agents %#v, want main %d agents %#v", gotMain, gotAgents, tc.wantMain, tc.wantAgents)
			}
			for aid, want := range tc.wantAgents {
				if gotAgents[aid] != want {
					t.Fatalf("agent %q count = %d, want %d", aid, gotAgents[aid], want)
				}
			}
		})
	}
}

func TestV2WatchTaskStaleAfterSuccessRollsBackOnlyForwardedWatch(t *testing.T) {
	for _, tc := range []struct {
		name      string
		setup     []map[string]any
		action    string
		params    map[string]any
		stale     bool
		wantCalls []v2WatchCall
		wantTasks map[string]int
	}{
		{
			name:   "stale subscribe with offsets rolls back without offsets",
			action: "tasks.watch",
			params: map[string]any{"id": "s1", "taskId": "t1", "sinceOffset": 42, "tailBytes": 7},
			stale:  true,
			wantCalls: []v2WatchCall{
				{action: "tasks.watch", payload: map[string]any{"id": "s1", "agentId": "main", "taskId": "t1", "sinceOffset": float64(42), "tailBytes": float64(7)}},
				{action: "tasks.unwatch", payload: map[string]any{"id": "s1", "agentId": "main", "taskId": "t1"}},
			},
			wantTasks: map[string]int{},
		},
		{
			name:   "existing other task subscription stays",
			setup:  []map[string]any{{"id": "s1", "agentId": "sub", "taskId": "keep"}},
			action: "tasks.watch",
			params: map[string]any{"id": "s1", "agentId": "sub", "taskId": "new"},
			stale:  true,
			wantCalls: []v2WatchCall{
				{action: "tasks.watch", payload: map[string]any{"id": "s1", "agentId": "sub", "taskId": "keep"}},
				{action: "tasks.watch", payload: map[string]any{"id": "s1", "agentId": "sub", "taskId": "new"}},
				{action: "tasks.unwatch", payload: map[string]any{"id": "s1", "agentId": "sub", "taskId": "new"}},
			},
			wantTasks: map[string]int{"s1|sub|keep": 1},
		},
		{
			name:   "direct unwatch ignores offset parameters",
			setup:  []map[string]any{{"id": "s1", "taskId": "t1"}},
			action: "tasks.unwatch",
			params: map[string]any{"id": "s1", "taskId": "t1", "since_offset": 99, "tail_bytes": 99},
			wantCalls: []v2WatchCall{
				{action: "tasks.watch", payload: map[string]any{"id": "s1", "agentId": "main", "taskId": "t1"}},
				{action: "tasks.unwatch", payload: map[string]any{"id": "s1", "agentId": "main", "taskId": "t1"}},
			},
			wantTasks: map[string]int{},
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			core := &v2WatchCore{}
			manager, token := officialManager(t, core, []string{CapSessionsRead})
			for _, params := range tc.setup {
				if code, value := callPlugin(t, manager, token, "tasks.watch", params); code != http.StatusOK {
					t.Fatalf("setup tasks.watch %#v => %d %#v", params, code, value)
				}
			}
			if tc.stale {
				core.onWatch = func(action string) {
					if action == "tasks.watch" {
						v2WatchDisablePlugin(manager)
					}
				}
			}
			code, value := callPlugin(t, manager, token, tc.action, tc.params)
			if tc.stale {
				v2WatchRequireStaleError(t, code, value)
			} else if code != http.StatusOK {
				t.Fatalf("%s => %d %#v", tc.action, code, value)
			}
			v2WatchRequireCalls(t, core, tc.wantCalls...)
			manager.mu.Lock()
			gotTasks := map[string]int{}
			for key, count := range manager.taskWatches["test.official"] {
				gotTasks[key.sessionID+"|"+key.agentID+"|"+key.taskID] = count
			}
			manager.mu.Unlock()
			if !reflect.DeepEqual(gotTasks, tc.wantTasks) {
				t.Fatalf("task watch counts = %#v, want %#v", gotTasks, tc.wantTasks)
			}
		})
	}
}
