package chat

import (
	"context"
	"encoding/json"
	"errors"
	"os"
	"os/exec"
	"path/filepath"
	"reflect"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"enhancedkimi/internal/provider"
)

// A thread remembers the plugin that created it, and stopping that plugin ends
// only its own in-flight work: built-in threads and other plugins keep streaming.
func TestStopPluginThreadsOnlyTouchesItsOwnWork(t *testing.T) {
	release := make(chan struct{})
	defer close(release)
	generator := plannerGeneratorFunc(func(ctx context.Context, model string, messages []provider.Message, tools []map[string]any, session string, emit func(provider.StreamEvent) error) error {
		if err := emit(provider.StreamEvent{Text: "开始"}); err != nil {
			return err
		}
		select {
		case <-ctx.Done():
			return ctx.Err()
		case <-release:
			return emit(provider.StreamEvent{Text: "结束", Finish: "stop"})
		}
	})
	planner, _, _ := newTestPlanner(t, generator)

	create := func(owner string) string {
		payload := map[string]any{"model": "synthetic", "options": PlannerOptions{}}
		if owner != "" {
			payload["pluginOwner"] = owner
		}
		value, err := planner.PlannerAction(context.Background(), "planner.create", []byte(mustPlannerJSON(payload)))
		if err != nil {
			t.Fatal(err)
		}
		return value.(PlannerThread).ID
	}
	pluginThread := create("kimicode-plus.probe")
	otherThread := create("kimicode-plus.other")
	builtinThread := create("")

	for _, id := range []string{pluginThread, otherThread, builtinThread} {
		sendPlanner(t, planner, id)
	}
	// "running" is set before the worker starts. Stop only once each
	// stream has actually produced the partial reply we expect to retain.
	for _, id := range []string{pluginThread, otherThread, builtinThread} {
		waitPlanner(t, planner, id, func(thread PlannerThread) bool {
			return thread.Status == "running" && len(thread.Messages) == 2 && thread.Messages[1].Text == "开始"
		})
	}

	stopped, err := planner.StopPluginThreads(context.Background(), "kimicode-plus.probe")
	if err != nil {
		t.Fatal(err)
	}
	if stopped != 1 {
		t.Fatalf("StopPluginThreads stopped %d threads, want 1", stopped)
	}
	thread := plannerThread(t, planner, pluginThread)
	if thread.Status != "stopped" || thread.PluginOwner != "kimicode-plus.probe" {
		t.Fatalf("plugin thread after stop = %+v", thread)
	}
	if thread.Error == "" {
		t.Fatal("a stopped thread kept no reason")
	}
	// History is kept: the partial reply is still there.
	if len(thread.Messages) != 2 || thread.Messages[1].Role != "assistant" || thread.Messages[1].Text != "开始" {
		t.Fatalf("stopping dropped the conversation: %+v", thread.Messages)
	}
	for _, id := range []string{otherThread, builtinThread} {
		if live := plannerThread(t, planner, id); live.Status != "running" {
			t.Fatalf("stopping one plugin stopped a thread it did not own (%s): %+v", id, live)
		}
	}
}

func TestStopPluginThreadsRejectsLateGenerator(t *testing.T) {
	for _, test := range []struct {
		name  string
		event provider.StreamEvent
	}{
		{"late_text", provider.StreamEvent{Text: "迟到的回复"}},
		{"late_finish", provider.StreamEvent{Finish: "length"}},
	} {
		t.Run(test.name, func(t *testing.T) {
			entered, release := make(chan struct{}), make(chan struct{})
			late := make(chan error, 1)
			planner, db, _ := newTestPlanner(t, plannerGeneratorFunc(func(_ context.Context, _ string, _ []provider.Message, _ []map[string]any, _ string, emit func(provider.StreamEvent) error) error {
				close(entered)
				<-release
				late <- emit(test.event)
				if test.event.Finish != "" {
					return nil
				}
				return &provider.StatusError{Status: 429}
			}))
			defer func() {
				select {
				case <-release:
				default:
					close(release)
				}
			}()
			value, err := planner.PlannerAction(t.Context(), "planner.create", []byte(`{"model":"synthetic","pluginOwner":"kimicode-plus.probe"}`))
			if err != nil {
				t.Fatal(err)
			}
			id := value.(PlannerThread).ID
			sendPlanner(t, planner, id)
			select {
			case <-entered:
			case <-time.After(5 * time.Second):
				t.Fatal("generator never started")
			}
			state, err := planner.state(t.Context(), id)
			if err != nil {
				t.Fatal(err)
			}
			state.mu.Lock()
			done := state.done
			state.mu.Unlock()
			ctx, cancel := context.WithTimeout(t.Context(), 7*time.Second)
			defer cancel()
			if n, err := planner.StopPluginThreads(ctx, "kimicode-plus.probe"); n != 1 || err != nil {
				t.Fatalf("stop = %d, %v", n, err)
			}
			stopped := plannerThread(t, planner, id)
			if stopped.Status != "stopped" || !stopped.CanContinue || stopped.Approval != nil || len(stopped.Messages) != 1 {
				t.Fatalf("stop did not settle the empty reply: %+v", stopped)
			}
			close(release)
			select {
			case <-done:
			case <-ctx.Done():
				t.Fatal(ctx.Err())
			}
			select {
			case err := <-late:
				if !errors.Is(err, context.Canceled) {
					t.Errorf("late callback returned %v", err)
				}
			default:
				t.Error("late callback did not return")
			}
			if got := plannerThread(t, planner, id); !reflect.DeepEqual(got, stopped) {
				t.Errorf("late generation replaced stopped state: %+v", got)
			}
			var raw []byte
			var persisted PlannerThread
			if err := db.QueryRow(`SELECT data FROM planner_threads WHERE id=?`, id).Scan(&raw); err != nil {
				t.Fatal(err)
			}
			if err := json.Unmarshal(raw, &persisted); err != nil || !reflect.DeepEqual(persisted, stopped) {
				t.Fatalf("persisted stop was replaced: %+v, %v", persisted, err)
			}
			if page := planner.bus.Poll(t.Context(), 0, []string{"planner:" + id}, 0); len(page.Events) != 1 || !reflect.DeepEqual(page.Events[0].Value, stopped) {
				t.Errorf("published stop was replaced: %+v", page)
			}
		})
	}
}

func TestStopPluginThreadsFailedSaveKeepsPriorRevision(t *testing.T) {
	canceled := make(chan struct{})
	planner, db, _ := newTestPlanner(t, plannerGeneratorFunc(func(ctx context.Context, _ string, _ []provider.Message, _ []map[string]any, _ string, emit func(provider.StreamEvent) error) error {
		if err := emit(provider.StreamEvent{Text: "原回复"}); err != nil {
			return err
		}
		<-ctx.Done()
		close(canceled)
		return nil
	}))
	value, err := planner.PlannerAction(t.Context(), "planner.create", []byte(`{"model":"synthetic","pluginOwner":"probe"}`))
	if err != nil {
		t.Fatal(err)
	}
	id := value.(PlannerThread).ID
	sendPlanner(t, planner, id)
	before := waitPlanner(t, planner, id, func(thread PlannerThread) bool {
		return len(thread.Messages) == 2 && thread.Messages[1].Text == "原回复"
	})
	if _, err := db.Exec(`CREATE TRIGGER refuse_stop BEFORE UPDATE ON planner_threads BEGIN SELECT RAISE(ABORT, 'unavailable'); END`); err != nil {
		t.Fatal(err)
	}
	if n, err := planner.StopPluginThreads(t.Context(), "probe"); n != 0 || err == nil {
		t.Fatalf("stop with a failing store = %d, %v", n, err)
	}
	select {
	case <-canceled:
	case <-time.After(time.Second):
		t.Fatal("storage failure left the generator running")
	}
	planner.wg.Wait()
	if got := plannerThread(t, planner, id); !reflect.DeepEqual(got, before) {
		t.Fatalf("failed save changed the thread: %+v", got)
	}
	if _, err := db.Exec(`DROP TRIGGER refuse_stop`); err != nil {
		t.Fatal(err)
	}
	if n, err := planner.StopPluginThreads(t.Context(), "probe"); n != 1 || err != nil {
		t.Fatalf("stop after store recovered = %d, %v", n, err)
	}
	if got := plannerThread(t, planner, id); got.Status != "stopped" || got.Revision != before.Revision+1 || len(got.Messages) != 2 || got.Messages[1].Text != "原回复" || !got.Messages[1].Failed {
		t.Fatalf("stop after store recovered changed saved history: %+v", got)
	}
}

// The owner field is what Disable acts on, so a plugin cannot claim another
// plugin's thread by naming its owner: the plugin layer overwrites the field.
func TestPlannerOwnerComesFromTheCallingPlugin(t *testing.T) {
	generator := plannerGeneratorFunc(func(ctx context.Context, model string, messages []provider.Message, tools []map[string]any, session string, emit func(provider.StreamEvent) error) error {
		return emit(provider.StreamEvent{Text: "ok", Finish: "stop"})
	})
	planner, _, _ := newTestPlanner(t, generator)
	value, err := planner.PlannerAction(context.Background(), "planner.create", []byte(`{"model":"synthetic","options":{},"pluginOwner":"kimicode-plus.claims"}`))
	if err != nil {
		t.Fatal(err)
	}
	if owner := value.(PlannerThread).PluginOwner; owner != "kimicode-plus.claims" {
		t.Fatalf("explicit owner was not stored: %q", owner)
	}
	if stopped, err := planner.StopPluginThreads(context.Background(), ""); err != nil || stopped != 0 {
		t.Fatalf("an empty owner stopped %d threads (%v)", stopped, err)
	}
}

func TestPlannerLengthCanContinueFromPartialReply(t *testing.T) {
	var requests atomic.Int32
	planner, _, _ := newTestPlanner(t, plannerGeneratorFunc(func(_ context.Context, _ string, messages []provider.Message, _ []map[string]any, _ string, emit func(provider.StreamEvent) error) error {
		if requests.Add(1) == 1 {
			return emit(provider.StreamEvent{Text: "前半段", Reasoning: "当前思考", Finish: "length"})
		}
		if len(messages) != 4 || messages[2].Content != "前半段" || messages[2].ReasoningContent != "" || !strings.Contains(messages[3].Content, "截断处继续") {
			t.Errorf("continuation request lost context or replayed reasoning: %+v", messages)
		}
		return emit(provider.StreamEvent{Text: "后半段", Finish: "stop"})
	}))
	id := createPlannerThread(t, planner, PlannerOptions{})
	sendPlanner(t, planner, id)
	cut := waitPlanner(t, planner, id, func(thread PlannerThread) bool { return thread.Status == "truncated" })
	if !cut.CanContinue || len(cut.Messages) != 2 || !cut.Messages[1].Truncated || cut.Messages[1].Reasoning != "当前思考" {
		t.Fatalf("truncated state lost content: %+v", cut)
	}
	if _, err := planner.PlannerAction(context.Background(), "planner.retry", []byte(mustPlannerJSON(map[string]any{"id": id, "revision": cut.Revision}))); err != nil {
		t.Fatal(err)
	}
	done := waitPlanner(t, planner, id, func(thread PlannerThread) bool { return thread.Status == "idle" })
	if done.CanContinue || len(done.Messages) != 3 || done.Messages[2].Text != "后半段" {
		t.Fatalf("continuation did not complete: %+v", done)
	}
}

func TestPlannerStopsAndPairsEveryPendingToolCall(t *testing.T) {
	var requests atomic.Int32
	planner, _, root := newTestPlanner(t, plannerGeneratorFunc(func(_ context.Context, _ string, messages []provider.Message, _ []map[string]any, _ string, emit func(provider.StreamEvent) error) error {
		if requests.Add(1) == 1 {
			first := plannerCall("write_file", `{"path":"first.txt","content":"never"}`)
			second := plannerCall("write_file", `{"path":"second.txt","content":"never"}`)
			index := 1
			second.Index, second.ID = &index, "call-2"
			return emit(provider.StreamEvent{ToolCalls: []provider.ToolCallDelta{first, second}, Finish: "tool_calls"})
		}
		if len(messages) != 5 || len(messages[2].ToolCalls) != 2 || messages[3].ToolCallID != "call-1" || messages[4].ToolCallID != "call-2" {
			t.Errorf("continued with unpaired messages: %+v", messages)
		}
		return emit(provider.StreamEvent{Text: "恢复完成", Finish: "stop"})
	}))
	id := createPlannerThread(t, planner, PlannerOptions{Tools: true})
	sendPlanner(t, planner, id)
	waitPlanner(t, planner, id, func(thread PlannerThread) bool { return thread.Approval != nil })
	value, err := planner.PlannerAction(context.Background(), "planner.stop", []byte(mustPlannerJSON(map[string]any{"id": id})))
	if err != nil {
		t.Fatal(err)
	}
	stopped := value.(PlannerThread)
	if !stopped.CanContinue || stopped.Approval != nil || len(stopped.Messages) != 4 || !strings.Contains(stopped.Messages[2].Text, "中断") || !strings.Contains(stopped.Messages[3].Text, "中断") {
		t.Fatalf("stop did not pair every tool call: %+v", stopped)
	}
	for _, name := range []string{"first.txt", "second.txt"} {
		if _, err := os.Stat(filepath.Join(root, name)); !os.IsNotExist(err) {
			t.Fatalf("canceled write %s exists", name)
		}
	}
	if _, err := planner.PlannerAction(context.Background(), "planner.retry", []byte(mustPlannerJSON(map[string]any{"id": id, "revision": stopped.Revision}))); err != nil {
		t.Fatal(err)
	}
	waitPlanner(t, planner, id, func(thread PlannerThread) bool { return thread.Status == "idle" && !thread.CanContinue })
}

func TestPlannerRetriesOrdinaryErrorsWithoutEmptyAssistant(t *testing.T) {
	var calls atomic.Int32
	planner, _, _ := newTestPlanner(t, plannerGeneratorFunc(func(_ context.Context, _ string, messages []provider.Message, _ []map[string]any, _ string, emit func(provider.StreamEvent) error) error {
		if calls.Add(1) == 1 {
			return &provider.StatusError{Status: 502}
		}
		if len(messages) != 2 || messages[1].Role != "user" {
			t.Errorf("retry duplicated messages: %+v", messages)
		}
		return emit(provider.StreamEvent{Text: "成功", Finish: "stop"})
	}))
	id := createPlannerThread(t, planner, PlannerOptions{})
	sendPlanner(t, planner, id)
	failed := waitPlanner(t, planner, id, func(thread PlannerThread) bool { return thread.Status == "error" })
	if !failed.CanContinue || len(failed.Messages) != 1 {
		t.Fatalf("failure left an empty reply: %+v", failed)
	}
	if _, err := planner.PlannerAction(context.Background(), "planner.retry", []byte(mustPlannerJSON(map[string]any{"id": id, "revision": failed.Revision}))); err != nil {
		t.Fatal(err)
	}
	waitPlanner(t, planner, id, func(thread PlannerThread) bool { return thread.Status == "idle" })
}

func TestPlannerGitStatusIsScopedAndReadOnly(t *testing.T) {
	if _, err := exec.LookPath("git"); err != nil {
		t.Skip("Git unavailable")
	}
	root := t.TempDir()
	git := func(args ...string) {
		t.Helper()
		cmd := exec.Command("git", args...)
		cmd.Dir = root
		if out, err := cmd.CombinedOutput(); err != nil {
			t.Fatalf("git %v: %v: %s", args, err, out)
		}
	}
	git("init", "--quiet")
	workspace := filepath.Join(root, "project")
	if err := os.Mkdir(workspace, 0700); err != nil {
		t.Fatal(err)
	}
	for _, name := range []string{"project/go.mod", "sibling.txt"} {
		if err := os.WriteFile(filepath.Join(root, name), []byte("new"), 0600); err != nil {
			t.Fatal(err)
		}
	}
	status, err := plannerGitStatus(context.Background(), workspace)
	if err != nil || !strings.Contains(status, "project/") || strings.Contains(status, "sibling.txt") {
		t.Fatalf("workspace status %q: %v", status, err)
	}
	git("config", "filter.planner-test.clean", "false")
	if _, err = plannerGitStatus(context.Background(), workspace); err == nil || !strings.Contains(err.Error(), "可执行 Git 过滤器") {
		t.Fatalf("unsafe Git configuration was accepted: %v", err)
	}
}
