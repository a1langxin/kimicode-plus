package desktop

import (
	"context"
	"os"
	"path/filepath"
	"reflect"
	"slices"
	"strings"
	"testing"
)

const orphanModelID = "p/x@kp1-fixed-max-dbdd38fa1b"
const orphanModelConfig = `[secondary_model]
default_model = "q/y"
default_effort = "medium"
[models."q/y"]
provider = "q"
model = "y"
capabilities = ["thinking"]
[models."q/y".overrides]
capabilities = ["thinking", "image_in"]
support_efforts = ["low", "medium", "xhigh"]
default_effort = "medium"
[models."` + orphanModelID + `"] # model header
provider = "p"
model = "x"
display_name = "子代理 · p/x · max" # generated
max_context_size = 300000
default_effort = "max"
support_efforts = ["high", "max"]
[models."` + orphanModelID + `".overrides] # user settings
capabilities = ["image_in", "thinking"]
support_efforts = ["high", "xhigh", "max"]
display_name = "保留新名称"
`

func TestAgentsPoolCatalogEffectiveFields(t *testing.T) {
	store := newAgentConfigStoreState(`{"models":{"q/y":{"model":"y","provider":"q","displayName":"old","max_context_size":1024,"adaptiveThinking":true,"capabilities":["tool_use"],"supportEfforts":["low"],"overrides":{"display_name":"New","maxContextSize":8192,"adaptive_thinking":false,"capabilities":["thinking","image_in"],"support_efforts":["medium","max"]}},"p/z":{"capabilities":["image_in"],"support_efforts":["high"],"overrides":{"capabilities":[],"supportEfforts":[]}}}}`)
	svc := newAgentPoolTestService(t, store)
	models, err := svc.kap.Models(context.Background())
	if err != nil || len(models) != 2 {
		t.Fatal(models, err)
	}
	for _, item := range models {
		switch item.ID {
		case "q/y":
			if item.Name != "New" || !slices.Equal(item.Capabilities, []string{"thinking", "image_in"}) || !slices.Equal(item.SupportEfforts, []string{"medium", "max"}) || item.AdaptiveThinking || item.MaxContextSize != 8192 {
				t.Errorf("picker ignored overrides: %+v", item)
			}
		case "p/z":
			if len(item.Capabilities)+len(item.SupportEfforts) > 0 {
				t.Errorf("explicit empty list ignored: %+v", item)
			}
		default:
			t.Fatal(item)
		}
	}
}

func TestAgentsPoolOrphanOutsidePool(t *testing.T) {
	_, doc := effortFixture(t, orphanModelConfig, nil)
	store := newAgentConfigStore(doc)
	store.ignoreReload = true
	svc := newAgentPoolTestService(t, store)
	if err := os.WriteFile(store.configPath, []byte(orphanModelConfig), 0600); err != nil {
		t.Fatal(err)
	}
	store.onGetFn = func(int) {
		raw, err := os.ReadFile(store.configPath)
		if err != nil {
			t.Error(err)
			return
		}
		loaded, err := parseTOMLDocument(string(raw))
		if err != nil {
			t.Error(err)
			return
		}
		store.mu.Lock()
		defer store.mu.Unlock()
		store.state = marshalJSONValue(loaded)
	}
	snap := mustAction(t, svc, "agents.pool.get", `{}`)
	if !reflect.DeepEqual(snap["recoverableModelIds"], map[string]any{orphanModelID: "p/x"}) || snap["legacyPoolIds"] != nil || !reflect.DeepEqual(snap["effortOptions"].(map[string]any)["p/x"], []any{"high", "xhigh", "max"}) {
		t.Fatal("orphan missing from available models", snap)
	}
	if !reflect.DeepEqual(snap["entries"], []any{map[string]any{"key": "q/y", "desc": ""}}) {
		t.Fatal("default-only pool", snap)
	}
	input := map[string]any{"revision": snap["revision"], "entries": []agentPoolEntry{{Key: "p/x", Desc: "fast"}, {Key: "q/y", Desc: "default"}}, "defaultModel": "q/y", "effortMode": "model", "fixedEfforts": map[string]string{"p/x": "xhigh", "q/y": "medium"}}
	_, err := svc.Action(context.Background(), "agents.pool.set", marshalJSONValue(input))
	wantNativeFailure(t, err, "AGENT_CONFIG_INVALID", 400)
	if raw, err := os.ReadFile(store.configPath); err != nil || string(raw) != orphanModelConfig {
		t.Fatal("modified before confirmation", err)
	}
	input["migrateLegacy"] = true
	saved := mustAction(t, svc, "agents.pool.set", string(marshalJSONValue(input)))
	if saved["commonEffort"] != nil || saved["recoverableModelIds"] != nil || saved["legacyModelIds"] != nil || saved["fixedEfforts"].(map[string]any)["p/x"] != "xhigh" {
		t.Fatal(saved)
	}
	backup, err := os.ReadFile(filepath.Join(filepath.Dir(store.configPath), saved["migrationBackup"].(string)))
	if err != nil || string(backup) != orphanModelConfig {
		t.Fatal("backup mismatch", err)
	}
	raw, err := os.ReadFile(store.configPath)
	if err != nil {
		t.Fatal(err)
	}
	text := string(raw)
	for _, keep := range []string{"# model header", "# user settings", "# generated", "保留新名称", "300000", "image_in"} {
		if !strings.Contains(text, keep) {
			t.Fatal("lost", keep, text)
		}
	}
	_, result := effortFixture(t, text, nil)
	if len(result["models"].(map[string]any)) != 2 || strings.Contains(text, "@kp1-") || strings.Contains(text, "子代理 ·") {
		t.Fatal(text)
	}
}

func TestAgentsPoolOrphanAlreadyInPool(t *testing.T) {
	entries := []agentPoolEntry{{Key: orphanModelID, Desc: "fast"}, {Key: "p/x", Desc: "other"}}
	raw := strings.Replace(orphanModelConfig, `default_model = "q/y"`, `default_model = "`+orphanModelID+`"`, 1) + `[secondary_model.models]
"` + orphanModelID + `" = "fast"
"p/x" = "other"
`
	e, doc := effortFixture(t, raw, entries)
	if !slices.Contains(e.Options["p/x"], "max") || e.Fixed["p/x"] != "max" {
		t.Fatal(e)
	}
	logical, def := e.logical(entries, orphanModelID)
	if def != "p/x" || len(logical) != 1 || logical[0].Desc != "fast；other" {
		t.Fatal(logical, def)
	}
	changes, err := e.changes(map[string]any{"effortMode": "model", "fixedEfforts": map[string]any{"p/x": "max"}, "migrateLegacy": true}, logical)
	if err != nil {
		t.Fatal(err)
	}
	next, err := rewriteAgentPoolConfigTOML([]byte(raw), false, logical, def)
	if err != nil {
		t.Fatal(err)
	}
	for _, conflict := range []string{`default_model = "` + orphanModelID + `"` + "\n" + string(next), string(next) + "\n[models.\"p/x\"]\nmodel=\"another\"\n", strings.Replace(string(next), `provider = "p"`, `provider = "other"`, 1)} {
		if _, err := changes.rewrite([]byte(conflict), e, doc); err == nil {
			t.Fatal("unsafe rename", conflict)
		}
	}
	text, _ := applyEffortFixture(t, raw, entries, orphanModelID, map[string]any{"p/x": "max"})
	if !strings.Contains(text, "fast；other") || strings.Contains(text, "@kp1-") {
		t.Fatal(text)
	}
}

func TestAgentsPoolOrphanBoundaries(t *testing.T) {
	e, _ := effortFixture(t, orphanModelConfig, nil)
	changes, err := e.changes(nil, []agentPoolEntry{{Key: "q/y"}})
	if err != nil || changes.migrate || len(changes.restore) > 0 {
		t.Fatal("unselected model would migrate", changes, err)
	}
	for _, raw := range []string{
		orphanModelConfig + `[models."p/x@kp1-fixed-high-51d40dbdd8"]
provider = "p"
model = "x"`,
		strings.Replace(orphanModelConfig, `provider = "p"`, `provider = "q"`, 1),
	} {
		e, _ := effortFixture(t, raw, nil)
		if e.Notice == "" || len(e.Recoverable) != 0 || e.Options["p/x"] != nil {
			t.Fatal("unsafe candidate", e)
		}
	}
	raw := strings.Replace(orphanModelConfig, `default_model = "q/y"`, `default_model = "`+orphanModelID+`"`, 1)
	raw = strings.Replace(raw, `子代理 · p/x · max`, `子代理 · p/x · 自定`, 1)
	raw = strings.Replace(raw, `support_efforts = ["high", "xhigh", "max"]`, `support_efforts = []`, 1)
	for _, models := range []string{"", `,"models":{}`} {
		s := decodeAgentSecondaryModel([]byte(`{"default_model":"` + orphanModelID + `"` + models + `}`))
		entries := s.entries()
		if len(entries) != 1 || entries[0].Key != orphanModelID {
			t.Fatal(entries)
		}
		e, _ := effortFixture(t, raw, entries)
		if len(e.Options["p/x"]) != 0 || e.Fixed["p/x"] != "max" {
			t.Fatal(e)
		}
		text, c := applyEffortFixture(t, raw, entries, s.DefaultModel, map[string]any{})
		if !strings.Contains(text, "子代理 · p/x · 自定") || strings.Contains(text, "@kp1-") || !c.migrate || c.matches(e, e) {
			t.Fatal("unconfirmed readback or lost custom label", text)
		}
	}
}
