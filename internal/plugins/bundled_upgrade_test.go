package plugins

import (
	"context"
	"net/http"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"
)

func TestBundledUpgradeEnableFailureRestoresPrevious(t *testing.T) {
	ctx := t.Context()
	const id = "test.bundled-upgrade"
	m, root := testManager(t, nil)
	old := officialBundle(id, []string{CapStorage})
	publishOfficial(t, m, map[string]map[string][]byte{id: old})
	oldToken := enableOfficial(t, m, id)
	if code, body := callPlugin(t, m, oldToken, "storage.set", map[string]any{"key": "saved", "value": 42}); code != http.StatusOK {
		t.Fatalf("seed storage: %d, %v", code, body)
	}
	before := m.Get2(id)
	updated := officialBundle(id, []string{CapStorage, CapUISidebar})
	updated["plugin.json"] = []byte(strings.Replace(string(updated["plugin.json"]), "1.0.0", "1.0.1", 1))
	updated["renderer.js"] = []byte("export function activate(){ return 'new' }\n")
	manifest, err := ParseManifest(updated["plugin.json"])
	if err != nil {
		t.Fatal(err)
	}
	if _, err := m.db.Exec(`CREATE TRIGGER reject_new_enable BEFORE UPDATE ON plugin_installs
		WHEN NEW.version='1.0.1' AND NEW.desired=1 BEGIN SELECT RAISE(ABORT,'injected enable failure'); END`); err != nil {
		t.Fatal(err)
	}
	target := filepath.Join(m.pluginsDir(), id)
	var started []string
	m.UseOnPluginStart(func(_ context.Context, id string) { started = append(started, m.Get2(id).Version) })
	if err := m.upgradeBundled(ctx, id, target, manifest, updated); err == nil {
		t.Errorf("upgrade reported success after enabling the new version failed")
	}
	assertRestored := func(m *Manager) string {
		t.Helper()
		item := m.Get2(id)
		if item.Version != before.Version || item.Source != before.Source || item.State != StateEnabled || !item.Desired ||
			!item.Official || !slices.Equal(item.Capabilities, before.Capabilities) || !slices.Equal(item.Declared, before.Declared) {
			t.Errorf("previous install was not restored: %+v", item)
		}
		for name, want := range old {
			data, err := os.ReadFile(filepath.Join(target, name))
			if err != nil || string(data) != string(want) {
				t.Errorf("old %s not restored: %q, %v", name, data, err)
			}
		}
		token, err := m.Token(id)
		if err != nil || token == "" || token == oldToken || m.Verify(id, oldToken) || !m.Verify(id, token) {
			t.Errorf("invalid token state after rollback: %v", err)
		}
		code, body := callPlugin(t, m, token, "storage.get", map[string]any{"key": "saved"})
		value, _ := body["value"].(map[string]any)
		if code != http.StatusOK || value["value"] != "42" || value["found"] != true {
			t.Errorf("restored token cannot read original storage: %d, %v", code, body)
		}
		return token
	}
	restoredToken := assertRestored(m)
	if !slices.Equal(started, []string{"1.0.0"}) {
		t.Errorf("unexpected start callbacks: %v", started)
	}
	reopened := reopen(t, m, root, WithOfficial(m.officialDigests))
	if restartToken := assertRestored(reopened); restartToken == restoredToken || reopened.Verify(id, restoredToken) {
		t.Errorf("restart reused the previous instance token")
	}
}

func TestBundledUpgradeKeepsExpectedInactiveStates(t *testing.T) {
	ctx := t.Context()
	const id = "test.bundled-policy"
	for _, tc := range []struct {
		name, state string
	}{
		{"user disabled", StateDisabled},
		{"migration consent", StateBlocked},
		{"safe mode", StateBlocked},
		{"incompatible host", StateIncompat},
	} {
		t.Run(tc.name, func(t *testing.T) {
			safe := false
			m, root := testManager(t, func() bool { return safe })
			old := officialBundle(id, []string{CapStorage, CapUISidebar})
			publishOfficial(t, m, map[string]map[string][]byte{id: old})
			m.SetHostVersion("1.0.0")
			oldToken := enableOfficial(t, m, id)
			updated := officialBundle(id, []string{CapStorage, CapUIThinking})
			updated["plugin.json"] = []byte(strings.Replace(string(updated["plugin.json"]), "1.0.0", "1.0.1", 1))
			switch tc.name {
			case "user disabled":
				if err := m.Disable(ctx, id); err != nil {
					t.Fatal(err)
				}
				m.UseEnableGate(bundledTestGate{code: "UNEXPECTED_ENABLE", check: func() { t.Error("disabled plugin attempted to enable") }})
			case "migration consent":
				m.UseEnableGate(bundledTestGate{code: "PLUGIN_MIGRATION_REQUIRED", check: func() {}})
			case "safe mode":
				m.UseEnableGate(bundledTestGate{check: func() { safe = true }})
			case "incompatible host":
				updated["plugin.json"] = []byte(strings.Replace(string(updated["plugin.json"]), `"1.*"`, `"2.*"`, 1))
			}
			bundles := map[string]map[string][]byte{id: updated}
			publishOfficial(t, m, bundles)
			check := func(m *Manager) {
				t.Helper()
				item := m.Get2(id)
				if item.Version != "1.0.1" || item.Source != SourceBundled || item.State != tc.state || item.Enabled || item.Desired ||
					!slices.Equal(item.Capabilities, []string{CapStorage}) {
					t.Fatalf("expected updated version to remain inactive with only its old declared grant: %+v", item)
				}
				if token, err := m.Token(id); token != "" || err == nil || m.Verify(id, oldToken) {
					t.Fatalf("inactive plugin has token access: %v", err)
				}
			}
			check(m)
			reopened := reopen(t, m, root, WithOfficial(m.officialDigests), WithHostVersion("1.0.0"))
			if err := reopened.ReleaseBundled(ctx, bundles); err != nil {
				t.Fatal(err)
			}
			check(reopened)
		})
	}
}

type bundledTestGate struct {
	code  string
	check func()
}

func (g bundledTestGate) CheckEnable(context.Context, string) (string, string) {
	g.check()
	return g.code, g.code
}

func TestBundledUpgradeRestoresInterruptedRollbackOnRestart(t *testing.T) {
	ctx := t.Context()
	const id = "test.bundled-interrupted"
	m, root := testManager(t, nil)
	old := officialBundle(id, []string{CapStorage})
	publishOfficial(t, m, map[string]map[string][]byte{id: old})
	oldToken := enableOfficial(t, m, id)
	updated := officialBundle(id, []string{CapStorage, CapUIThinking})
	updated["plugin.json"] = []byte(strings.Replace(string(updated["plugin.json"]), "1.0.0", "1.0.1", 1))
	updated["renderer.js"] = []byte("export function activate(){ return 'upgrade' }\n")
	if _, err := m.db.Exec(`CREATE TRIGGER interrupt_rollback BEFORE UPDATE ON plugin_installs
		WHEN (NEW.version='1.0.1' AND NEW.desired=1) OR (OLD.version='1.0.1' AND NEW.version='1.0.0')
		BEGIN SELECT RAISE(ABORT,'injected enable and rollback persistence failures'); END`); err != nil {
		t.Fatal(err)
	}
	bundles := map[string]map[string][]byte{id: updated, "test.bundled-sibling": officialBundle("test.bundled-sibling", nil)}
	if err := m.ReleaseBundled(ctx, bundles); err == nil {
		t.Fatal("the bundled batch hid an upgrade error")
	}
	if _, ok := m.Get("test.bundled-sibling"); !ok {
		t.Fatal("one failed upgrade prevented an independent install")
	}
	item := m.Get2(id)
	if item.State != StateFaulted || item.Enabled || m.Verify(id, oldToken) || strings.Contains(item.Error, "已恢复原版本") {
		t.Fatalf("interrupted rollback exposed a live token or reported recovery: %+v", item)
	}
	target := filepath.Join(m.pluginsDir(), id)
	if _, err := os.Stat(updateTxPath(target)); err != nil {
		t.Fatalf("missing recovery journal: %v", err)
	}
	var upgrades int
	if err := m.db.QueryRow(`SELECT COUNT(*) FROM plugin_activity WHERE plugin_id=? AND kind=?`, id, ActivityUpgrade).Scan(&upgrades); err != nil || upgrades != 0 {
		t.Fatalf("failed update recorded a successful upgrade: %d, %v", upgrades, err)
	}
	if _, err := m.db.Exec(`DROP TRIGGER interrupt_rollback`); err != nil {
		t.Fatal(err)
	}
	m = reopen(t, m, root, WithOfficial(m.officialDigests))
	item = m.Get2(id)
	if item.Version != "1.0.0" || item.Source != SourceBundled || item.State != StateEnabled || !item.Desired || !item.Official ||
		!slices.Equal(item.Capabilities, []string{CapStorage}) {
		t.Fatalf("restart did not complete the interrupted rollback: %+v", item)
	}
	data, err := os.ReadFile(filepath.Join(target, "renderer.js"))
	if err != nil || string(data) != string(old["renderer.js"]) {
		t.Fatalf("wrong renderer after restart: %q, %v", data, err)
	}
	if _, err := os.Stat(updateTxPath(target)); !os.IsNotExist(err) {
		t.Fatalf("completed recovery left the transaction journal: %v", err)
	}
	if token, err := m.Token(id); err != nil || token == oldToken || !m.Verify(id, token) || m.Verify(id, oldToken) {
		t.Fatalf("previous installation did not receive a fresh token on restart: %v", err)
	}
}
