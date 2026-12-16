package desktop

import (
	"encoding/json"
	"reflect"
	"testing"
)

func TestAgentsPoolEffortRoundTrip(t *testing.T) {
	const raw = `default_model = "a/flash"
[secondary_model]
default_model = "b/other"
default_effort = "medium"
[secondary_model.models]
"a/flash" = "Explore"
"b/other" = "Default"
[models."a/flash"]
provider = "a"
model = "flash"
capabilities = ["thinking"]
support_efforts = ["medium","high"]
default_effort = "medium"
[models."b/other"]
provider = "b"
model = "other"
capabilities = ["always_thinking"]
support_efforts = ["off","low","medium"]
`
	doc, err := parseTOMLDocument(raw)
	if err != nil {
		t.Fatal(err)
	}
	entries := []agentPoolEntry{{Key: "a/flash", Desc: "Explore"}, {Key: "b/other", Desc: "Default"}}
	config := func(doc map[string]any) map[string]json.RawMessage {
		return map[string]json.RawMessage{"models": marshalJSONValue(doc["models"]), "secondary_model": marshalJSONValue(doc["secondary_model"])}
	}
	state := readPoolEfforts(config(doc), entries)
	for _, bad := range []any{map[string]any{"a/flash": "low"}, map[string]any{"b/other": "off"}, map[string]any{"missing": "high"}, true, nil} {
		if _, _, err := state.bind(map[string]any{"fixedEfforts": bad}, entries, "b/other"); err == nil {
			t.Fatal("accepted invalid effort", bad)
		}
	}
	bound, def, err := state.bind(map[string]any{"fixedEfforts": map[string]any{"a/flash": "high"}}, entries, "b/other")
	if err != nil {
		t.Fatal(err)
	}
	rewrite := func(s agentEffortState, src string, items []agentPoolEntry, def string) (string, map[string]any) {
		before, err := parseTOMLDocument(src)
		if err != nil {
			t.Fatal(err)
		}
		data, err := rewriteAgentPoolConfigTOML([]byte(src), false, items, def)
		if err != nil {
			t.Fatal(err)
		}
		data, err = s.rewrite(data, items, before)
		if err != nil {
			t.Fatal(err)
		}
		result, err := parseTOMLDocument(string(data))
		if err != nil {
			t.Fatal(err)
		}
		return string(data), result
	}
	text, after := rewrite(state, raw, bound, def)
	active := readPoolEfforts(config(after), bound)
	if active.common != "" || active.Fixed["a/flash"] != "high" || len(active.Fixed) != 1 || active.Notice != "" {
		t.Fatal(active)
	}
	if effortValue(after["models"].(map[string]any)[def].(map[string]any)) != "medium" {
		t.Fatal("lost inherited level")
	}
	logical, logicalDefault := active.logical(bound, def)
	if !reflect.DeepEqual(logical, entries) || logicalDefault != "b/other" {
		t.Fatal(logical, logicalDefault)
	}
	reordered, _, err := active.bind(nil, []agentPoolEntry{entries[1], entries[0]}, logicalDefault)
	if err != nil || reordered[1].Key != bound[0].Key {
		t.Fatal(reordered, err)
	}
	reduced, _, err := active.bind(nil, entries[1:], logicalDefault)
	if err != nil || hasEffortAliases(reduced) {
		t.Fatal(reduced, err)
	}
	custom := after["models"].(map[string]any)[def].(map[string]any)
	custom["custom_headers"] = []any{"user-edit"}
	if _, err := active.rewrite([]byte(text), entries, after); err == nil {
		t.Fatal("would discard external alias settings")
	}
	_, restored := rewrite(active, text, entries, logicalDefault)
	if !reflect.DeepEqual(restored, doc) {
		t.Fatal("restored config differs", restored)
	}
}
