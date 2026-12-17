package desktop

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"reflect"
	"sync"
	"testing"
)

type actionSchedulerFake struct {
	calls   int
	owner   string
	action  string
	payload json.RawMessage
}

func (f *actionSchedulerFake) SchedulerAction(_ context.Context, pluginID, action string, payload json.RawMessage) (any, error) {
	f.calls++
	f.owner = pluginID
	f.action = action
	f.payload = append(json.RawMessage(nil), payload...)
	return map[string]any{"ok": true}, nil
}

type actionPlannerFake struct {
	actions  []string
	payloads []json.RawMessage
}

func (f *actionPlannerFake) PlannerThreads(context.Context) (any, error) { return []any{}, nil }

func (f *actionPlannerFake) PlannerAction(_ context.Context, action string, payload json.RawMessage) (any, error) {
	f.actions = append(f.actions, action)
	f.payloads = append(f.payloads, append(json.RawMessage(nil), payload...))
	return map[string]any{"action": action}, nil
}

func requireServiceActionError(t *testing.T, err error, want string) {
	t.Helper()
	if err == nil || err.Error() != want {
		t.Fatalf("error = %v, want %q", err, want)
	}
}

func TestServiceActionScheduleRequiresOwnerAndForwardsCleanedPayload(t *testing.T) {
	ctx := context.Background()
	disabled := &NativeService{}
	_, err := disabled.Action(ctx, "schedule.jobs.create", json.RawMessage(`{"pluginOwner":"plugin.alpha"}`))
	requireServiceActionError(t, err, "定时任务调度引擎尚未启用")

	scheduler := &actionSchedulerFake{}
	service := &NativeService{}
	service.UseScheduler(scheduler)
	for _, payload := range []json.RawMessage{nil, json.RawMessage(`{}`), json.RawMessage(`{"pluginOwner":"   "}`)} {
		_, err = service.Action(ctx, "schedule.jobs.create", payload)
		requireServiceActionError(t, err, "缺少插件身份标识")
	}
	if scheduler.calls != 0 {
		t.Fatalf("scheduler called without plugin owner: %d", scheduler.calls)
	}

	raw := json.RawMessage(`{"pluginOwner":"  plugin.alpha  ","jobId":"j1","retry":2,"nested":{"pluginOwner":"keep-me"}}`)
	value, err := service.Action(ctx, "schedule.jobs.create", raw)
	if err != nil {
		t.Fatalf("schedule action: %v", err)
	}
	if scheduler.calls != 1 || scheduler.owner != "plugin.alpha" || scheduler.action != "schedule.jobs.create" {
		t.Fatalf("scheduler call = %+v", scheduler)
	}
	if !reflect.DeepEqual(value, map[string]any{"ok": true}) {
		t.Fatalf("scheduler result = %#v", value)
	}
	var cleaned map[string]any
	if err := json.Unmarshal(scheduler.payload, &cleaned); err != nil {
		t.Fatalf("scheduler payload = %s: %v", scheduler.payload, err)
	}
	wantCleaned := map[string]any{
		"jobId":  "j1",
		"retry":  float64(2),
		"nested": map[string]any{"pluginOwner": "keep-me"},
	}
	if !reflect.DeepEqual(cleaned, wantCleaned) {
		t.Fatalf("scheduler payload = %#v, want %#v", cleaned, wantCleaned)
	}
}

func TestServiceActionPlannerServiceStripsPrefixAndPreservesPayload(t *testing.T) {
	ctx := context.Background()
	planner := &actionPlannerFake{}
	service := &NativeService{}
	service.UsePlanner(planner)
	for _, tc := range []struct {
		action     string
		payload    json.RawMessage
		wantAction string
	}{
		{action: "planner.service.planner.retry", payload: json.RawMessage(" { \"id\" : \"p1\" } "), wantAction: "planner.retry"},
		{action: "planner.service.planner.send", payload: json.RawMessage(`{"threadId":"t1","text":"hi"}`), wantAction: "planner.send"},
		{action: "planner.service.planner.service.echo", payload: json.RawMessage(`{"x":1}`), wantAction: "planner.service.echo"},
	} {
		before := len(planner.actions)
		value, err := service.Action(ctx, tc.action, tc.payload)
		if err != nil {
			t.Fatalf("%s: %v", tc.action, err)
		}
		if len(planner.actions) != before+1 {
			t.Fatalf("%s did not reach planner", tc.action)
		}
		if got := planner.actions[before]; got != tc.wantAction {
			t.Fatalf("%s forwarded action = %q, want %q", tc.action, got, tc.wantAction)
		}
		if got := string(planner.payloads[before]); got != string(tc.payload) {
			t.Fatalf("%s forwarded payload = %q, want %q", tc.action, got, tc.payload)
		}
		if !reflect.DeepEqual(value, map[string]any{"action": tc.wantAction}) {
			t.Fatalf("%s result = %#v", tc.action, value)
		}
	}
}

func TestServiceActionErrorPrecedence(t *testing.T) {
	ctx := context.Background()
	malformed := json.RawMessage(`{"pluginOwner":`)
	for _, tc := range []struct {
		name    string
		action  string
		payload json.RawMessage
		want    string
	}{
		{name: "malformed payload before schedule disabled", action: "schedule.jobs.create", payload: malformed, want: "动作参数必须是对象"},
		{name: "malformed payload before planner disabled", action: "planner.service.planner.retry", payload: malformed, want: "动作参数必须是对象"},
		{name: "malformed payload before unknown action", action: "scheduleX.jobs", payload: malformed, want: "动作参数必须是对象"},
		{name: "non-object schedule payload", action: "schedule.jobs.create", payload: json.RawMessage(`[]`), want: "动作参数必须是对象"},
		{name: "non-object planner payload", action: "planner.service.planner.retry", payload: json.RawMessage(`false`), want: "动作参数必须是对象"},
		{name: "non-object payload", action: "config.save", payload: json.RawMessage(`[]`), want: "动作参数必须是对象"},
		{name: "schedule disabled before owner check", action: "schedule.jobs.create", payload: json.RawMessage(`{}`), want: "定时任务调度引擎尚未启用"},
		{name: "planner disabled", action: "planner.service.planner.retry", payload: json.RawMessage(`{"id":"p1"}`), want: "规划模块尚未启用"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			service := &NativeService{}
			_, err := service.Action(ctx, tc.action, tc.payload)
			requireServiceActionError(t, err, tc.want)
		})
	}
}

func TestServiceActionRejectsUnknownActionsIncludingPrefixLookalikes(t *testing.T) {
	ctx := context.Background()
	service := &NativeService{}
	for _, action := range []string{
		"schedule",
		"scheduleX.jobs",
		"scheduler.jobs",
		"Schedule.jobs",
		"planner",
		"plannerX.service.retry",
		"planner_service.retry",
		"planner-service.retry",
		"Planner.service.retry",
		"config.saveX",
	} {
		t.Run(action, func(t *testing.T) {
			_, err := service.Action(ctx, action, nil)
			requireServiceActionError(t, err, "未知或未经允许的宿主动作："+action)
		})
	}
}

func TestServiceActionConfigSaveRejectsEmptyPatchAndInvalidExpectedModel(t *testing.T) {
	ctx := context.Background()
	service := &NativeService{}
	for _, tc := range []struct {
		name    string
		payload string
	}{
		{name: "missing patch", payload: `{}`},
		{name: "empty patch", payload: `{"patch":{}}`},
		{name: "null patch", payload: `{"patch":null}`},
		{name: "array patch", payload: `{"patch":[]}`},
		{name: "string patch", payload: `{"patch":"x"}`},
		{name: "numeric expected default model", payload: `{"patch":{"model":"x"},"expectedDefaultModel":123}`},
		{name: "bool expected default model", payload: `{"patch":{"model":"x"},"expectedDefaultModel":true}`},
		{name: "array expected default model", payload: `{"patch":{"model":"x"},"expectedDefaultModel":["x"]}`},
		{name: "object expected default model", payload: `{"patch":{"model":"x"},"expectedDefaultModel":{"model":"x"}}`},
		{name: "invalid expected default model with missing patch", payload: `{"expectedDefaultModel":123}`},
	} {
		t.Run(tc.name, func(t *testing.T) {
			_, err := service.Action(ctx, "config.save", json.RawMessage(tc.payload))
			requireServiceActionError(t, err, "需要非空配置补丁")
		})
	}
}

func TestServiceActionConfigDefaultModelSelection(t *testing.T) {
	for _, tc := range []struct {
		name         string
		current      string
		patch        string
		expected     string
		wantConflict bool
	}{
		{
			name:     "root default_model wins over defaultModel and model",
			current:  `{"default_model":"root-a","defaultModel":"root-b","model":"root-c","secondary_model":{"defaultModel":"sub-a"}}`,
			patch:    `{"default_model":"next"}`,
			expected: "root-a",
		},
		{
			name:     "root whitespace default_model falls back to defaultModel",
			current:  `{"default_model":"   ","defaultModel":"root-b","model":"root-c","secondary_model":{"defaultModel":"sub-a"}}`,
			patch:    `{"defaultModel":"next"}`,
			expected: "root-b",
		},
		{
			name:     "root whitespace defaultModel falls back to model",
			current:  `{"default_model":" ","defaultModel":"  ","model":"root-c","secondary_model":{"defaultModel":"sub-a"}}`,
			patch:    `{"model":"next"}`,
			expected: "root-c",
		},
		{
			name:     "secondary defaultModel wins when patch has no root key",
			current:  `{"default_model":"root-a","secondary_model":{"defaultModel":"sub-default","default_model":"sub-snake","model":"sub-model"}}`,
			patch:    `{"secondary_model":{"defaultModel":"sub-next"}}`,
			expected: "sub-default",
		},
		{
			name:     "secondary whitespace defaultModel falls back to default_model",
			current:  `{"default_model":"root-a","secondary_model":{"defaultModel":"  ","default_model":"sub-snake","model":"sub-model"}}`,
			patch:    `{"secondary_model":{"defaultModel":"sub-next"}}`,
			expected: "sub-snake",
		},
		{
			name:     "secondary whitespace default_model falls back to model",
			current:  `{"default_model":"root-a","secondary_model":{"defaultModel":" ","default_model":" ","model":"sub-model"}}`,
			patch:    `{"secondary_model":{"defaultModel":"sub-next"}}`,
			expected: "sub-model",
		},
		{
			name:     "null root default_model still selects root",
			current:  `{"default_model":"root-a","secondary_model":{"defaultModel":"sub-a"}}`,
			patch:    `{"default_model":null,"secondary_model":{"defaultModel":"sub-next"}}`,
			expected: "root-a",
		},
		{
			name:         "null root default_model conflict does not post",
			current:      `{"default_model":"root-a","secondary_model":{"defaultModel":"sub-a"}}`,
			patch:        `{"default_model":null,"secondary_model":{"defaultModel":"sub-next"}}`,
			expected:     "sub-a",
			wantConflict: true,
		},
		{
			name:     "successful save preserves original patch order",
			current:  `{"default_model":"root-a","secondary_model":{"defaultModel":"sub-a"}}`,
			patch:    `{"secondary_model":{"defaultModel":"sub-next","models":{"z/model":"first","a/model":"second"}},"default_model":"root-next"}`,
			expected: "root-a",
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			var mu sync.Mutex
			var posts []string
			handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				if r.URL.Path != "/api/v1/config" {
					writeNativeTestEnvelope(w, map[string]any{})
					return
				}
				switch r.Method {
				case http.MethodGet:
					writeNativeTestEnvelope(w, json.RawMessage(tc.current))
				case http.MethodPost:
					body, _ := io.ReadAll(r.Body)
					mu.Lock()
					posts = append(posts, string(body))
					mu.Unlock()
					writeNativeTestEnvelope(w, map[string]any{})
				default:
					writeNativeTestEnvelope(w, map[string]any{})
				}
			})
			service, _ := newAutomationTestService(t, handler)
			payload, err := json.Marshal(map[string]any{
				"patch":                json.RawMessage(tc.patch),
				"expectedDefaultModel": tc.expected,
			})
			if err != nil {
				t.Fatal(err)
			}
			_, err = service.Action(context.Background(), "config.save", payload)
			mu.Lock()
			gotPosts := append([]string(nil), posts...)
			mu.Unlock()
			if tc.wantConflict {
				nativeErr, ok := err.(*NativeError)
				if !ok || nativeErr.Code != "CONFIG_CONFLICT" || nativeErr.Status != http.StatusConflict {
					t.Fatalf("error = %v, want CONFIG_CONFLICT 409", err)
				}
				if len(gotPosts) != 0 {
					t.Fatalf("conflicting save posted %d times", len(gotPosts))
				}
				return
			}
			if err != nil {
				t.Fatalf("config.save: %v", err)
			}
			if len(gotPosts) != 1 {
				t.Fatalf("POST /config count = %d, want 1", len(gotPosts))
			}
			if gotPosts[0] != tc.patch {
				t.Fatalf("POST /config body = %s, want original ordered patch %s", gotPosts[0], tc.patch)
			}
		})
	}
}
