package desktop

import (
	"encoding/json"
	"fmt"
	"net/http"
	"reflect"
	"sync"
	"testing"
)

func TestSaveOfficialProviderFormReadsImportedModelAndKeepsFixedPoolEffort(t *testing.T) {
	var mu sync.Mutex
	const providerID = "relay"
	const existingID = "relay/zeta"
	const newID = "relay/vendor/alpha"
	models := map[string]modelConfig{
		existingID: {
			Provider: providerID, Model: "zeta", Capabilities: []string{"thinking"},
			MaxContextSize: 65536, SupportEfforts: []string{"low", "high"}, DefaultEffort: "low",
			Extra: map[string]any{"overrides": map[string]any{"default_effort": "high"}},
		},
	}
	service, _ := newAutomationTestService(t, http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		mu.Lock()
		defer mu.Unlock()
		switch {
		case r.Method == http.MethodGet && r.URL.Path == "/api/v1/config":
			writeNativeTestEnvelope(w, map[string]any{
				"providers":       map[string]providerConfig{providerID: {Type: "openai", BaseURL: "https://example.invalid/v1"}},
				"models":          models,
				"secondary_model": json.RawMessage(`{"models":{"relay/zeta":"固定档位"},"defaultModel":"relay/zeta"}`),
			})
		case r.Method == http.MethodPut && r.URL.Path == "/api/v1/providers/relay":
			var body struct{ Models []modelConfig }
			if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
				t.Error(err)
				http.Error(w, "invalid model", http.StatusBadRequest)
				return
			}
			models = make(map[string]modelConfig, len(body.Models))
			for _, model := range body.Models {
				model.Provider = providerID
				models[providerID+"/"+model.Model] = model
			}
			writeNativeTestEnvelope(w, map[string]string{"id": providerID})
		default:
			http.NotFound(w, r)
		}
	}))
	before := mustAction(t, service, "agents.pool.get", `{}`)
	if !reflect.DeepEqual(before["fixedEfforts"], map[string]any{existingID: "high"}) {
		t.Fatalf("initial fixed effort: %#v", before)
	}
	mustAction(t, service, "providers.saveOfficialForm", fmt.Sprintf(`{
		"providerId":"relay","expectedOrigin":%q,"payload":{"models":[
			{"model":"zeta","max_context_size":65536},
			{"model":"vendor/alpha","max_context_size":200000,"max_output_size":64000,"capabilities":["image_in","tool_use","thinking"],"support_efforts":["low","medium","high"],"adaptive_thinking":true,"default_effort":"medium"}
		]}}`, service.kap.base))
	catalog := mustAction(t, service, "models.list", `{}`)
	var imported map[string]any
	for _, item := range catalog["items"].([]any) {
		entry := item.(map[string]any)
		if entry["id"] == newID {
			imported = entry
		}
	}
	if imported["max_output_size"] != float64(64000) || imported["max_context_size"] != float64(200000) ||
		imported["adaptive_thinking"] != true || !reflect.DeepEqual(imported["capabilities"], []any{"image_in", "tool_use", "thinking"}) {
		t.Fatalf("imported model readback: %#v", imported)
	}
	after := mustAction(t, service, "agents.pool.get", `{}`)
	for _, field := range []string{"active", "entries", "defaultModel", "fixedEfforts"} {
		if !reflect.DeepEqual(after[field], before[field]) {
			t.Errorf("pool %s changed: before=%v after=%v", field, before[field], after[field])
		}
	}
	if !reflect.DeepEqual(after["effortOptions"].(map[string]any)[newID], []any{"low", "medium", "high"}) ||
		after["modelDefaults"].(map[string]any)[newID] != "medium" {
		t.Fatalf("new model's pool effort options/default missing: %#v", after)
	}
}
