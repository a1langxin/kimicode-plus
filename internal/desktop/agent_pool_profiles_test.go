package desktop

import (
	"context"
	"os"
	"reflect"
	"strings"
	"testing"
)

func TestAgentsPoolProfileApplyAndRollbackKeepModelEfforts(t *testing.T) {
	const config = `[secondary_model]
default_model = "p/x"
[secondary_model.models]
"p/x" = "X"
[subagent]
timeout_ms = 1001
[models."p/x"]
provider = "p"
model = "x"
support_efforts = ["low", "max"]
[models."p/x".overrides]
default_effort = "max"
[models."p/y"]
provider = "p"
model = "y"
support_efforts = ["low", "max"]
[models."p/y".overrides]
default_effort = "low"
`
	doc, err := parseTOMLDocument(config)
	if err != nil {
		t.Fatal(err)
	}
	store := newAgentConfigStore(doc)
	store.ignoreReload = true
	service := newAgentPoolTestService(t, store)
	if err := os.WriteFile(store.configPath, []byte(config), 0600); err != nil {
		t.Fatal(err)
	}
	store.onGetFn = func(int) {
		data, err := os.ReadFile(store.configPath)
		if err != nil {
			t.Error(err)
			return
		}
		current, err := parseTOMLDocument(string(data))
		if err != nil {
			t.Error(err)
			return
		}
		store.mu.Lock()
		store.state = marshalJSONValue(current)
		store.mu.Unlock()
	}

	before := mustAction(t, service, "agents.pool.get", `{}`)
	applied := mustAction(t, service, "agents.pool.set", string(marshalJSONValue(map[string]any{
		"revision": before["revision"], "entries": []agentPoolEntry{{Key: "p/y", Desc: "Y"}},
		"defaultModel": "p/y", "timeoutMs": 1501,
	})))
	if applied["readbackMatched"] != true || applied["defaultModel"] != "p/y" || applied["timeoutMs"] != float64(1501) ||
		!reflect.DeepEqual(applied["fixedEfforts"], map[string]any{"p/y": "low"}) || !reflect.DeepEqual(applied["modelEfforts"], before["modelEfforts"]) {
		t.Fatalf("apply changed a model effort or missed the pool: %#v", applied)
	}
	restored := mustAction(t, service, "agents.pool.set", string(marshalJSONValue(map[string]any{
		"revision": applied["revision"], "entries": before["entries"],
		"defaultModel": before["defaultModel"], "timeoutMs": before["timeoutMs"],
	})))
	if restored["readbackMatched"] != true || !reflect.DeepEqual(mustAction(t, service, "agents.pool.get", `{}`), before) {
		t.Fatalf("rollback did not restore the original snapshot: %#v", restored)
	}
	data, err := os.ReadFile(store.configPath)
	modelTables := strings.Index(config, "[models.")
	if err != nil || !strings.HasSuffix(string(data), config[modelTables:]) {
		t.Fatalf("model tables changed on disk: %s (%v)", data, err)
	}
}

func TestAgentsPoolProfileRejectsStoredLegacyID(t *testing.T) {
	store := newAgentConfigStoreState(`{"secondary_model":{"models":{"p/x":"X"},"default_model":"p/x"}}`)
	service := newAgentPoolTestService(t, store)
	before := mustAction(t, service, "agents.pool.get", `{}`)
	const alias = "p/x@kp1-fixed-max-dbdd38fa1b"
	_, err := service.Action(context.Background(), "agents.pool.set", marshalJSONValue(map[string]any{
		"revision": before["revision"], "entries": []agentPoolEntry{{Key: alias}}, "defaultModel": alias,
	}))
	wantNativeFailure(t, err, "AGENT_CONFIG_INVALID", 400)
	if !strings.Contains(err.Error(), "原始模型") || len(store.recordedPosts()) != 0 ||
		!reflect.DeepEqual(mustAction(t, service, "agents.pool.get", `{}`), before) {
		t.Fatalf("legacy model was not rejected before a write: %v", err)
	}
}
