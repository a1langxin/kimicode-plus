package plugins

import (
	"context"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"
)

func TestPluginLifecycleCallbacks(t *testing.T) {
	ctx := context.Background()
	const id = "test.lifecycle"
	for _, tc := range []struct {
		reason StopReason
		stop   func(*Manager, *bool) error
	}{
		{StopReasonDisable, func(m *Manager, _ *bool) error { return m.Disable(ctx, id) }},
		{StopReasonUninstall, func(m *Manager, _ *bool) error { return m.Uninstall(ctx, id) }},
		{StopReasonSafeMode, func(m *Manager, safe *bool) error { *safe = true; m.EnforceSafeMode(); return nil }},
		{StopReasonShutdown, func(m *Manager, _ *bool) error { return m.Close() }},
		{StopReasonFailure, func(m *Manager, _ *bool) error {
			m.fail(ctx, id, StateFaulted, "synthetic failure", ActivityError, m.now())
			return nil
		}},
	} {
		t.Run(string(tc.reason), func(t *testing.T) {
			safe := false
			m, _ := testManager(t, func() bool { return safe })
			publishOfficial(t, m, map[string]map[string][]byte{id: officialBundle(id, []string{CapStorage})})
			var events []StopReason
			starts := 0
			m.UseOnPluginStart(func(ctx context.Context, pluginID string) {
				starts++
				stored, err := m.persistedInstall(ctx, pluginID)
				if err != nil || stored == nil || !stored.desired || stored.state != StateEnabled {
					t.Errorf("start before persistence: %#v %v", stored, err)
				}
			})
			token := enableOfficial(t, m, id)
			if _, err := m.Enable(ctx, id); err != nil || starts != 1 {
				t.Fatalf("repeat enable started again: %d %v", starts, err)
			}
			m.UseOnPluginStop(func(_ context.Context, pluginID string, reason StopReason) error {
				events = append(events, reason)
				if pluginID != id || m.Verify(pluginID, token) {
					t.Errorf("stop fired with the wrong owner or a valid old token: %s", pluginID)
				}
				return nil
			})
			if err := tc.stop(m, &safe); err != nil {
				t.Fatal(err)
			}
			if !slices.Equal(events, []StopReason{tc.reason}) {
				t.Fatalf("stop reasons = %v; want %s", events, tc.reason)
			}
		})
	}
}

func TestBundledSwapFailureResumesOriginalPlugin(t *testing.T) {
	ctx := context.Background()
	const id = "test.swap"
	m, _ := testManager(t, func() bool { return false })
	old := officialBundle(id, []string{CapStorage})
	publishOfficial(t, m, map[string]map[string][]byte{id: old})
	oldToken := enableOfficial(t, m, id)
	updated := officialBundle(id, []string{CapStorage})
	updated["plugin.json"] = []byte(strings.Replace(string(old["plugin.json"]), "1.0.0", "1.0.1", 1))
	manifest, err := ParseManifest(updated["plugin.json"])
	if err != nil {
		t.Fatal(err)
	}
	target := filepath.Join(m.pluginsDir(), id)
	var events []string
	m.UseOnPluginStop(func(_ context.Context, pluginID string, reason StopReason) error {
		if reason == StopReasonUpdate {
			events = append(events, string(reason))
			// Remove the staged directory after the old plugin has stopped.
			return os.RemoveAll(target + ".upgrade")
		}
		return nil
	})
	m.UseOnPluginStart(func(_ context.Context, pluginID string) { events = append(events, "start") })
	if err := m.upgradeBundled(ctx, id, target, manifest, updated); err == nil {
		t.Fatal("swapping a missing staged directory succeeded")
	}
	if item := m.Get2(id); item.Version != "1.0.0" || !item.Enabled || !item.Desired {
		t.Fatalf("old plugin did not resume: %#v", item)
	}
	newToken, err := m.Token(id)
	if err != nil || newToken == "" || newToken == oldToken || m.Verify(id, oldToken) {
		t.Fatalf("rollback did not replace the revoked token: %v", err)
	}
	data, err := os.ReadFile(filepath.Join(target, "plugin.json"))
	if err != nil || string(data) != string(old["plugin.json"]) || !slices.Equal(events, []string{"update", "start"}) {
		t.Fatalf("rollback files/events: %v %v", err, events)
	}
}
