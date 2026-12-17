package desktop

import (
	"context"
	"encoding/json"
	"os"
	"path/filepath"
	"reflect"
	"slices"
	"strings"
	"testing"
	"time"
)

func effortFixture(t *testing.T, text string, entries []agentPoolEntry) (agentEffortState, map[string]any) {
	t.Helper()
	doc, err := parseTOMLDocument(text)
	if err != nil {
		t.Fatal(err)
	}
	config := map[string]json.RawMessage{}
	for _, key := range []string{"models", "secondary_model", "thinking"} {
		config[key] = marshalJSONValue(doc[key])
	}
	return readPoolEfforts(config, entries), doc
}

func applyEffortFixture(t *testing.T, text string, entries []agentPoolEntry, def string, fixed map[string]any) (string, effortChanges) {
	t.Helper()
	e, doc := effortFixture(t, text, entries)
	logical, key := e.logical(entries, def)
	changes, err := e.changes(map[string]any{"effortMode": "model", "fixedEfforts": fixed, "migrateLegacy": true}, logical)
	if err != nil {
		t.Fatal(err)
	}
	data, err := rewriteAgentPoolConfigTOML([]byte(text), false, normalizeAgentPoolEntries(logical), key)
	if err != nil {
		t.Fatal(err)
	}
	result, err := changes.rewrite(data, e, doc)
	if err != nil {
		t.Fatal(err)
	}
	after, _ := effortFixture(t, string(result), logical)
	if !changes.matches(e, after) {
		t.Fatal("readback mismatch", after)
	}
	return string(result), changes
}

func TestAgentsPoolEffortRoundTrip(t *testing.T) {
	const raw = `default_model = "a/flash"
[thinking]
effort = "xhigh"
[secondary_model]
default_model = "b/other"
default_effort = "medium" # common
[secondary_model.models]
"a/flash" = "Explore"
"b/other" = "Default"
[models."a/flash"]
provider = "a"
model = "flash"
support_efforts = ["medium","high"]
default_effort = "medium"
[models."b/other"]
provider = "b"
model = "other"
supportEfforts = ["max"]
[models."b/other".overrides]
support_efforts = ["off","low","medium","on","low","bad level"]
default_effort = "medium" # keep
`
	entries := []agentPoolEntry{{Key: "a/flash", Desc: "Explore"}, {Key: "b/other", Desc: "Default"}}
	e, doc := effortFixture(t, raw, entries)
	if !slices.Equal(e.Options["b/other"], []string{"low", "medium"}) {
		t.Fatal(e.Options)
	}
	for _, bad := range []any{map[string]any{"a/flash": "low"}, map[string]any{"b/other": "off"}, map[string]any{"missing": "high"}, true, nil} {
		if _, err := e.changes(map[string]any{"effortMode": "model", "fixedEfforts": bad}, entries); err == nil {
			t.Fatal("accepted invalid effort", bad)
		}
	}
	if _, err := e.changes(map[string]any{"fixedEfforts": map[string]any{}}, entries); err == nil {
		t.Fatal("allowed old client to clear overrides")
	}
	text, c := applyEffortFixture(t, raw, entries, "b/other", map[string]any{"a/flash": "high", "b/other": "low"})
	active, after := effortFixture(t, text, entries)
	if active.Common != "" || active.Fixed["a/flash"] != "high" || active.Fixed["b/other"] != "low" || !c.clearCommon || len(after["models"].(map[string]any)) != 2 || strings.Contains(text, "@kp1-") {
		t.Fatal(text)
	}
	if !strings.Contains(text, "# keep") || !strings.Contains(text, "# common") || !reflect.DeepEqual(doc["thinking"], after["thinking"]) || !reflect.DeepEqual(doc["secondary_model"].(map[string]any)["models"], after["secondary_model"].(map[string]any)["models"]) {
		t.Fatal(text)
	}
	for _, list := range [][]agentPoolEntry{{entries[1], entries[0]}, entries[1:], nil} {
		c, err := active.changes(nil, list)
		if err != nil || len(c.levels) != 0 || c.clearCommon {
			t.Fatal(c, err)
		}
	}
	cleared, _ := applyEffortFixture(t, text, entries, "b/other", map[string]any{})
	final, _ := effortFixture(t, cleared, entries)
	if len(final.Fixed) != 0 || final.Defaults["a/flash"] != "medium" || final.Common != "" {
		t.Fatal(cleared)
	}
	changed, _ := effortFixture(t, strings.Replace(raw, "flash\"\nsupport", "changed\"\nsupport", 1), entries)
	if e.revision("r") == changed.revision("r") {
		t.Fatal("model route omitted from revision")
	}
	if _, err := c.rewrite([]byte(raw), changed, doc); err == nil {
		t.Fatal("stale disk route accepted")
	}
}

func TestAgentsPoolEffortFormats(t *testing.T) {
	entries := []agentPoolEntry{{Key: "p/x", Desc: "use"}}
	for _, overrides := range []string{
		`overrides = { default_effort = 'low', display_name = "x,y" } # suffix`,
		`overrides.default_effort = "low" # suffix`,
		`[models."p/x".overrides]
default_effort = 'low' # suffix`,
	} {
		raw := strings.ReplaceAll(`[models."p/x"]
provider = "p"
model = "x"
support_efforts = ["low", "high"]
note = '''
default_effort = "fake"
'''
`+overrides+"\n", "\n", "\r\n")
		text, _ := applyEffortFixture(t, raw, entries, "p/x", map[string]any{"p/x": "high"})
		text, _ = applyEffortFixture(t, text, entries, "p/x", map[string]any{})
		if !strings.Contains(text, "# suffix") || !strings.Contains(text, "\r\n") || !strings.Contains(text, `default_effort = "fake"`) {
			t.Fatal(text)
		}
	}
}

func TestAgentsPoolEffortLegacy(t *testing.T) {
	const alias = "p/x@kp1-fixed-max-dbdd38fa1b"
	const raw = `[secondary_model]
default_model = "` + alias + `"
[secondary_model.models]
"p/x" = "原用途"
"` + alias + `" = "旧用途"
[models."p/x"]
provider = "p"
model = "x"
support_efforts = ["medium","high","max"]
[models."` + alias + `"]
provider = "p"
model = "x"
support_efforts = ["medium","high","max"]
display_name = "子代理 · p/x · high"
default_effort = "high"
`
	entries := []agentPoolEntry{{Key: "p/x", Desc: "原用途"}, {Key: alias, Desc: "旧用途"}}
	e, _ := effortFixture(t, raw, entries)
	logical, def := e.logical(entries, alias)
	if len(logical) != 1 || logical[0].Desc != "原用途；旧用途" || def != "p/x" || e.Fixed[def] != "high" {
		t.Fatal(logical, def, e)
	}
	if _, err := e.changes(map[string]any{"effortMode": "model", "fixedEfforts": map[string]any{}}, logical); err == nil {
		t.Fatal("missing confirmation")
	}
	if _, valid := decodeEffortAlias(alias + "0"); valid {
		t.Fatal("accepted unrelated model")
	}
	for i, src := range []string{raw, strings.Replace(raw, "子代理 · p/x · high", "自定义名称", 1), raw + "# note\n", `default_model = "` + alias + `"` + "\n" + raw, raw + "max_context_size = 4000\n"} {
		text, c := applyEffortFixture(t, src, entries, alias, map[string]any{"p/x": "medium"})
		if (len(c.removed) == 1) != (i == 0) || strings.Contains(text, alias) != (i != 0) {
			t.Fatal(i, text)
		}
		if i == 1 && !strings.Contains(text, "自定义名称") {
			t.Fatal(text)
		}
	}
	dir := t.TempDir()
	root, err := os.OpenRoot(dir)
	if err != nil {
		t.Fatal(err)
	}
	defer root.Close()
	name, err := backupAgentPoolMigration(root, []byte(raw))
	if err != nil {
		t.Fatal(err)
	}
	if b, err := os.ReadFile(filepath.Join(dir, name)); err != nil || string(b) != raw {
		t.Fatal("missing original backup", err)
	}
}

func TestAgentsPoolEffortMigrationTransaction(t *testing.T) {
	const alias = "p/b@kp1-follow-max-a1a3c28be2"
	const raw = `[secondary_model]
default_model = "` + alias + `"
[secondary_model.models]
"` + alias + `" = "use"
[models."p/b"]
provider = "p"
model = "b"
support_efforts = ["medium", "max"]
[models."` + alias + `"]
provider = "p"
model = "b"
support_efforts = ["medium", "max"]
display_name = "用户改名"
default_effort = "max"
`
	origTimeout := agentPoolReloadTimeout
	agentPoolReloadTimeout = 250 * time.Millisecond
	t.Cleanup(func() { agentPoolReloadTimeout = origTimeout })
	for _, fail := range []bool{false, true} {
		_, doc := effortFixture(t, raw, nil)
		store := newAgentConfigStore(doc)
		store.ignoreReload = true
		svc := newAgentPoolTestService(t, store)
		if err := os.WriteFile(store.configPath, []byte(raw), 0600); err != nil {
			t.Fatal(err)
		}
		store.onGetFn = func(n int) {
			if fail {
				return
			}
			data, err := os.ReadFile(store.configPath)
			if err != nil {
				t.Error(err)
				return
			}
			loaded, err := parseTOMLDocument(string(data))
			if err != nil {
				t.Error(err)
				return
			}
			store.mu.Lock()
			store.state = marshalJSONValue(loaded)
			store.mu.Unlock()
		}
		snap := mustAction(t, svc, "agents.pool.get", `{}`)
		if snap["fixedEfforts"].(map[string]any)["p/b"] != "max" {
			t.Fatal("lost previous follow value", snap)
		}
		input := map[string]any{"effortMode": "model", "fixedEfforts": map[string]string{"p/b": "medium"}, "revision": snap["revision"], "entries": snap["entries"], "defaultModel": snap["defaultModel"]}
		_, err := svc.Action(context.Background(), "agents.pool.set", marshalJSONValue(input))
		wantNativeFailure(t, err, "AGENT_CONFIG_INVALID", 400)
		input["migrateLegacy"] = true
		if fail {
			_, err = svc.Action(context.Background(), "agents.pool.set", marshalJSONValue(input))
			wantNativeFailure(t, err, "AGENT_CONFIG_CONFLICT", 409)
			if data, err := os.ReadFile(store.configPath); err != nil || string(data) != raw {
				t.Fatal("rollback lost original", err)
			}
			continue
		}
		saved := mustAction(t, svc, "agents.pool.set", string(marshalJSONValue(input)))
		if saved["legacyPoolIds"] != nil || saved["legacyRetained"] != float64(1) || saved["fixedEfforts"].(map[string]any)["p/b"] != "medium" || saved["defaultModel"] != "p/b" {
			t.Fatal(saved)
		}
		path := filepath.Join(filepath.Dir(store.configPath), saved["migrationBackup"].(string))
		if data, err := os.ReadFile(path); err != nil || string(data) != raw {
			t.Fatal("backup lost original", err)
		}
	}
}
