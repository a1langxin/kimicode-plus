package desktop

import (
	"encoding/json"
	"reflect"
	"testing"
)

func TestAgentsPoolReadbackMatchesFollowingGet(t *testing.T) {
	store := newAgentConfigStoreState(agentStateFixtureJSON)
	service := newAgentPoolTestService(t, store)
	current := mustAction(t, service, "agents.pool.get", `{}`)
	for _, change := range []string{
		`"timeoutMs":125678,"maxStepsPerTurn":73`,
		`"entries":[{"key":"p/mid"},{"key":"p/zeta"}],"defaultModel":"p/mid"`,
		`"clearTimeout":true,"clearMaxSteps":true`,
	} {
		payload := `{"revision":"` + current["revision"].(string) + `",` + change + `}`
		result := mustAction(t, service, "agents.pool.set", payload)
		if result["readbackMatched"] != true || result["revision"] == current["revision"] {
			t.Fatalf("missing readback or stale revision after %s: %#v", change, result)
		}
		delete(result, "readbackMatched")
		current = mustAction(t, service, "agents.pool.get", `{}`)
		if !reflect.DeepEqual(result, current) {
			t.Fatalf("after %s, set returned %#v, get returned %#v", change, result, current)
		}
	}
	if posts := store.recordedPosts(); len(posts) != 1 {
		t.Fatalf("expected only the initial runtime update to use POST, got %v", posts)
	}
}

func TestAgentsPoolRawAndDisplayedLimits(t *testing.T) {
	// A raw zero is present for rollback even though the UI treats it as unset.
	for _, tc := range []struct {
		input string
		raw   agentRawIntField
		shown int
	}{
		{`{}`, agentRawIntField{}, 0},
		{`{"timeout_ms":0}`, agentRawIntField{"timeout_ms", 0, true}, 0},
		{`{"timeout_ms":-1,"timeoutMs":5000}`, agentRawIntField{"timeout_ms", -1, true}, 0},
		{`{"timeout_ms":null,"timeoutMs":5000}`, agentRawIntField{"timeoutMs", 5000, true}, 0},
		{`{"timeout_ms":125678,"timeoutMs":5000}`, agentRawIntField{"timeout_ms", 125678, true}, 125678},
		{`{"timeoutMs":5000}`, agentRawIntField{"timeoutMs", 5000, true}, 5000},
	} {
		root := map[string]json.RawMessage{"subagent": json.RawMessage(tc.input)}
		raw := readAgentRawIntField(root, "subagent", "timeout_ms", "timeoutMs")
		shown := readAgentIntConfig(root, "subagent", "timeout_ms", "timeoutMs")
		if raw != tc.raw || shown != tc.shown {
			t.Errorf("%s: raw=%+v shown=%d, want %+v and %d", tc.input, raw, shown, tc.raw, tc.shown)
		}
	}
}

func TestAgentsPoolRealKAPDeepMergeCannotDeleteViaPost(t *testing.T) {
	store := newAgentConfigStoreState(`{
		"secondary_model": {
			"default_model": "prov/a",
			"models": {"prov/a": "Alpha", "prov/b": "Beta"}
		}
	}`)
	// Direct POST with null or subset must leave old keys and order intact,
	// matching real KAP 1.5.1 configPure.ts deepMerge.
	store.applyPatch([]byte(`{"secondary_model":null}`))
	if _, ok := store.snapshot()["secondary_model"]; !ok {
		t.Fatal("real KAP deepMerge must keep secondary_model on null patch")
	}
	store.applyPatch([]byte(`{"secondary_model":{"default_model":"prov/b","models":{"prov/b":"Beta"}}}`))
	root, err := agentConfigRoot(store.state)
	if err != nil {
		t.Fatal(err)
	}
	entries := decodeAgentSecondaryModel(root["secondary_model"]).entries()
	if len(entries) != 2 || entries[0].Key != "prov/a" || entries[1].Key != "prov/b" {
		t.Fatalf("real KAP deepMerge should preserve prov/a before prov/b, got %+v", entries)
	}
}
