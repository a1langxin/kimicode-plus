package desktop

import (
	"bufio"
	"bytes"
	"context"
	"encoding/json"
	"enhancedkimi/internal/storage"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"testing"
	"time"
)

// Opt-in test starts the installed desktop with a fresh home and user data directory.
func TestAgentsPoolEffortKAP(t *testing.T) {
	if os.Getenv("KIMIPP_TEST_EFFORT_KAP") != "1" {
		t.Skip("requires installed Kimi Code Desktop on Windows")
	}
	home := t.TempDir()
	if err := os.WriteFile(filepath.Join(home, "fixture-only"), []byte("isolated"), 0600); err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithTimeout(context.Background(), 60*time.Second)
	defer cancel()
	fixture, err := filepath.Abs("../../scripts/official-agent-effort.mjs")
	if err != nil {
		t.Fatal(err)
	}
	cmd := exec.CommandContext(ctx, "node", fixture)
	cmd.Dir = home
	cmd.Env = append(os.Environ(), "KIMI_CODE_HOME="+home)
	cmd.Stderr = os.Stderr
	in, err := cmd.StdinPipe()
	if err != nil {
		t.Fatal(err)
	}
	out, err := cmd.StdoutPipe()
	if err != nil {
		t.Fatal(err)
	}
	if err := cmd.Start(); err != nil {
		t.Fatal(err)
	}
	defer func() {
		in.Close()
		if err := cmd.Wait(); err != nil {
			t.Error(err)
		}
	}()
	lines := bufio.NewScanner(out)
	var savedRevision any
	for _, phase := range []string{"ready", "restarted"} {
		if !lines.Scan() || lines.Text() != phase {
			t.Fatalf("expected %s, got %q", phase, lines.Text())
		}
		db, err := storage.Open(filepath.Join(t.TempDir(), "test.db"))
		if err != nil {
			t.Fatal(err)
		}
		client := NewKAPClient(home)
		service, err := NewNativeService(db, client, t.TempDir(), func() bool { return false })
		if err != nil {
			t.Fatal(err)
		}
		defer db.Close()
		defer service.Close()
		snapshot := mustAction(t, service, "agents.pool.get", `{}`)
		t.Log(snapshot)
		save := func(state map[string]any, fixed map[string]string) map[string]any {
			return mustAction(t, service, "agents.pool.set", string(marshalJSONValue(map[string]any{"revision": state["revision"], "entries": state["entries"], "defaultModel": state["defaultModel"], "fixedEfforts": fixed, "effortMode": "model"})))
		}
		if phase == "ready" {
			saved := save(snapshot, map[string]string{"demo/deepseek-v4.1-flash": "high", "demo/second": "low", "demo/parent": "medium"})
			if saved["commonEffort"] != nil || saved["legacyModelIds"] != nil || !bytes.Equal(marshalJSONValue(saved["entries"]), marshalJSONValue(snapshot["entries"])) {
				t.Fatal(saved)
			}
			savedRevision = saved["revision"]
			if _, err := fmt.Fprintln(in, "restart"); err != nil {
				t.Fatal(err)
			}
			continue
		}
		if snapshot["revision"] != savedRevision {
			t.Fatal("configuration changed after restart")
		}
		var changed map[string]any
		checkEffortRequests(t, ctx, client, home, func() {
			changed = save(snapshot, map[string]string{"demo/deepseek-v4.1-flash": "max", "demo/second": "low", "demo/parent": "medium"})
			if changed["revision"] == savedRevision {
				t.Fatal("unchanged revision")
			}
		})
		restored := save(changed, map[string]string{})
		data, err := os.ReadFile(filepath.Join(home, "config.toml"))
		if err != nil {
			t.Fatal(err)
		}
		_, doc := effortFixture(t, string(data), nil)
		if restored["fixedEfforts"] != nil || restored["commonEffort"] != nil || len(doc["models"].(map[string]any)) != 3 || doc["thinking"].(map[string]any)["effort"] != "low" || bytes.Contains(data, []byte("@kp1-")) {
			t.Fatal("unexpected shared defaults or model list", restored)
		}
		if count, err := os.ReadFile(filepath.Join(home, "explore-count")); err != nil || string(count) != "3" {
			t.Fatal("expected three Explore results", string(count), err)
		}
		if _, err := fmt.Fprintln(in, "stop"); err != nil {
			t.Fatal(err)
		}
	}
}

func checkEffortRequests(t *testing.T, ctx context.Context, client *KAPClient, home string, change func()) {
	api := func(path string, body any) map[string]any {
		method := "POST"
		if body == nil {
			method = "GET"
		}
		raw, err := client.Request(ctx, method, path, body)
		if err != nil {
			t.Fatal(err)
		}
		var result map[string]any
		if err = json.Unmarshal(raw, &result); err != nil {
			t.Fatal(err)
		}
		return result
	}
	session := api("/sessions", map[string]any{"title": "fixture", "metadata": map[string]string{"cwd": filepath.Join(home, "work")}, "agent_config": map[string]string{"model": "demo/parent", "permission_mode": "manual"}})
	base := "/sessions/" + session["id"].(string)
	api(base+"/prompts", map[string]any{"content": []map[string]string{{"type": "text", "text": "dispatch"}}})
	path := filepath.Join(home, "requests.jsonl")
	for i := 0; i < 180; i++ {
		time.Sleep(100 * time.Millisecond)
		items, _ := api(base+"/interactions", nil)["items"].([]any)
		for _, item := range items {
			a := item.(map[string]any)
			if a["kind"] != "approval" || a["request"].(map[string]any)["tool_name"] != "Agent" {
				t.Fatal("unexpected interaction")
			}
			api(base+"/interactions/"+a["interaction_id"].(string), map[string]string{"kind": "approval", "decision": "approved"})
		}
		f, err := os.Open(path)
		if err != nil {
			continue
		}
		scan := bufio.NewScanner(f)
		var rows []struct {
			Name, Level string
			Concurrent  bool
		}
		for scan.Scan() {
			var row struct {
				Name, Level string
				Concurrent  bool
			}
			if json.Unmarshal(scan.Bytes(), &row) == nil {
				rows = append(rows, row)
			}
		}
		f.Close()
		if len(rows) < 5 {
			continue
		}
		t.Logf("captured requests: %+v", rows)
		expected := map[string]string{"parent": "low", "child": "medium", "deepseek-v4.1-flash": "high", "second": "low"}
		if len(rows) != 5 || rows[0].Name != "parent" || rows[4].Name != "parent" || !rows[2].Concurrent {
			t.Fatal("missing parallel child requests")
		}
		for _, r := range rows {
			if expected[r.Name] != r.Level || r.Level == "" {
				t.Fatal(r)
			}
			if r.Name != "parent" {
				delete(expected, r.Name)
			}
		}
		if len(expected) != 1 {
			t.Fatal("missing child", expected)
		}
		change()
		for _, step := range []struct{ flag, level string }{{"resume-next", "high"}, {"new-next", "max"}} {
			if err := os.WriteFile(filepath.Join(home, step.flag), nil, 0600); err != nil {
				t.Fatal(err)
			}
			if err := os.Truncate(path, 0); err != nil {
				t.Fatal(err)
			}
			api(base+"/prompts", map[string]any{"content": []map[string]string{{"type": "text", "text": step.flag}}})
			for j := 0; j < 100; j++ {
				time.Sleep(100 * time.Millisecond)
				for _, item := range api(base+"/interactions", nil)["items"].([]any) {
					a := item.(map[string]any)
					if a["kind"] != "approval" || a["request"].(map[string]any)["tool_name"] != "Agent" {
						t.Fatal("unexpected interaction")
					}
					api(base+"/interactions/"+a["interaction_id"].(string), map[string]string{"kind": "approval", "decision": "approved"})
				}
				data, err := os.ReadFile(path)
				if err != nil {
					t.Fatal(err)
				}
				if bytes.Count(data, []byte("\n")) < 3 && j < 99 {
					continue
				}
				t.Logf("%s: %s", step.flag, data)
				if !bytes.Contains(data, []byte(`"name":"deepseek-v4.1-flash","level":"`+step.level+`"`)) || bytes.Count(data, []byte(`"name":"parent","level":"low"`)) != 2 {
					t.Fatal("unexpected effort", step.flag)
				}
				break
			}
			time.Sleep(200 * time.Millisecond)
		}
		return
	}
	t.Fatal("no matching requests before deadline")
}
