package plugins

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"reflect"
	"strings"
	"testing"
)

func localRow(t *testing.T, m *Manager, dirs ...string) localUpdate {
	t.Helper()
	list := m.checkLocalUpdates(context.Background(), dirs)
	if len(list.Items) != 1 || len(list.Warnings) > 0 {
		t.Fatalf("local list: %+v", list)
	}
	return list.Items[0]
}

func localRequest(t *testing.T, row localUpdate) localUpdateRequest {
	t.Helper()
	if !row.Changed || row.Preview == nil || row.Problem != "" {
		t.Fatalf("expected update: %+v", row)
	}
	return localUpdateRequest{ID: row.ID, Revision: row.Revision, InstallRequest: InstallRequest{Root: row.Root, PackageDigest: row.Preview.PackageDigest}}
}

func TestLocalUpdateReopenAndHotReload(t *testing.T) {
	ctx := context.Background()
	m, root := testManager(t, nil)
	src := writePluginDir(t, t.TempDir(), testManifest, nil)
	grants := []string{CapStorage}
	if _, err := m.Install(ctx, InstallRequest{Root: src, PackageDigest: previewDigest(t, m, src), Capabilities: &grants}); err != nil {
		t.Fatal(err)
	}
	m = reopen(t, m, root)
	if row := localRow(t, m); row.Root != src || row.Changed || row.Problem != "" {
		t.Fatalf("lost source: %+v", row)
	}
	old, err := m.Enable(ctx, "test.sample")
	if err != nil {
		t.Fatal(err)
	}
	writePluginDir(t, src, testManifest, map[string]string{"renderer.js": "new code"})
	row := localRow(t, m)
	if row.Review || row.Version != row.Preview.Version {
		t.Fatalf("same-version refresh should be direct: %+v", row)
	}
	req := localRequest(t, row)
	plugin, err := m.applyLocalUpdate(ctx, req)
	if err != nil || !plugin.Enabled || plugin.Token != "" || plugin.Revision <= old.Revision || !reflect.DeepEqual(plugin.Capabilities, grants) {
		t.Fatalf("hot reload: %+v %v", plugin, err)
	}
	if _, ok := m.TokenOwner(old.Token); ok || localRow(t, m).Changed {
		t.Fatal("old token or stale digest")
	}
	official := stagedPackage{manifest: Manifest{ID: row.ID}}
	var conflict *Error
	if _, err := m.commitOfficialUpdate(ctx, official, nil, false); !errors.As(err, &conflict) || conflict.Code != "PLUGIN_LOCAL_UPDATE_UNSUPPORTED" || !strings.Contains(conflict.Message, "本地更新") {
		t.Fatal("expected local update guidance", err)
	}
	if _, err := m.applyLocalUpdate(ctx, req); err == nil {
		t.Fatal("accepted stale install revision")
	}
	if err := m.Uninstall(ctx, row.ID); err != nil {
		t.Fatal(err)
	}
	if source, err := m.localSource(ctx, row.ID); err != nil || source.root != "" || len(m.checkLocalUpdates(ctx, nil).Items) != 0 {
		t.Fatalf("uninstalled source survived: %v %v", source, err)
	}
	if _, err := m.applyLocalUpdate(ctx, req); err == nil {
		t.Fatal("resurrected tombstone")
	}
}

func TestLocalUpdateSuiteAndBundledConsent(t *testing.T) {
	ctx := context.Background()
	edition := filepath.Join(t.TempDir(), "Kimi code+修改版")
	dirs := suitePluginDirs(filepath.Join(edition, "发行", "app.exe"))
	if len(dirs) != 2 || !reflect.DeepEqual(dirs, suitePluginDirs(filepath.Join(edition, "源码", "work", "bin", "app.exe"))) {
		t.Fatal(dirs)
	}
	const id = "kimicode-plus.agent-config"
	manifest := manifestFor(id, 2, []string{CapModelsWrite, CapUISettingsSlot})
	src := writePluginDir(t, filepath.Join(dirs[0], "agent-config"), manifest, map[string]string{"AGENTS.md": "notes", "RELEASE_NOTES.md": "version"})
	files := map[string][]byte{"plugin.json": []byte(manifest), "renderer.js": []byte("export function activate(){}\n"), "LICENSE": []byte("MIT\n")}
	bundles := map[string]map[string][]byte{id: files}
	root := t.TempDir()
	allow := WithOfficial(func() (map[string]string, error) { return map[string]string{id: ContentDigest(files)}, nil })
	m, err := newManagerAt(t, root, allow)
	if err != nil {
		t.Fatal(err)
	}
	if err := m.ReleaseBundled(ctx, bundles); err != nil {
		t.Fatal(err)
	}
	if p, err := m.Enable(ctx, id); err != nil || !p.Official {
		t.Fatal(p, err)
	}
	if row := localRow(t, m, dirs...); row.Root != src || row.Changed || row.Problem != "" {
		t.Fatalf("non-runtime files triggered update: %+v", row)
	}
	writePluginDir(t, src, manifest, map[string]string{"renderer.js": "changed"})
	row := localRow(t, m, dirs...)
	if !row.Bundled || !row.Review || len(row.Granted) != 0 {
		t.Fatalf("bundled grant leak: %+v", row)
	}
	req := localRequest(t, row)
	if _, err := m.applyLocalUpdate(ctx, req); err == nil {
		t.Fatal("accepted unreviewed bundle")
	}
	req.Capabilities = confirmAll(t, src)
	if _, err := m.applyLocalUpdate(ctx, req); err == nil || !m.Get2(id).Official {
		t.Fatal("missing high privilege confirmation")
	}
	req.ConfirmPrivileged = true
	if p, err := m.applyLocalUpdate(ctx, req); err != nil || p.Source != SourceLocal || p.Official || !p.Enabled || !contains(p.Capabilities, CapModelsWrite) {
		t.Fatal(p, err)
	}
	m = reopen(t, m, root, allow)
	files["plugin.json"] = []byte(strings.Replace(manifest, `"version":"1.0.0"`, `"version":"1.0.1"`, 1))
	if err := m.ReleaseBundled(ctx, bundles); err != nil {
		t.Fatal(err)
	}
	if p := m.Get2(id); p.Official || !p.Enabled || p.Source != SourceLocal || p.Version != row.Version || localRow(t, m).Changed {
		t.Fatal(p)
	}
	writePluginDir(t, src, manifest, map[string]string{"renderer.js": "next"})
	if row := localRow(t, m); row.Review || !row.Changed {
		t.Fatalf("reviewed root forgotten: %+v", row)
	}
}

func TestLocalUpdateBindingAndStaleInput(t *testing.T) {
	ctx := context.Background()
	safe := false
	m, _ := testManager(t, func() bool { return safe })
	src := writePluginDir(t, t.TempDir(), testManifest, nil)
	old, err := m.Install(ctx, InstallRequest{Root: src, PackageDigest: previewDigest(t, m, src), Capabilities: confirmAll(t, src)})
	if err != nil {
		t.Fatal(err)
	}
	if _, err := m.db.Exec(`DELETE FROM plugin_local_sources`); err != nil {
		t.Fatal(err)
	}
	suite := filepath.Join(t.TempDir(), "kimi++增强插件")
	first := writePluginDir(t, filepath.Join(suite, "模型管理"), testManifest, nil)
	if row := localRow(t, m, suite); row.Root != first || row.Changed {
		t.Fatal(row)
	}
	second := writePluginDir(t, filepath.Join(suite, "复制"), testManifest, nil)
	if row := localRow(t, m, suite); row.Problem == "" || row.Root != "" {
		t.Fatal("ambiguous source picked", row)
	}
	wrong := strings.Replace(testManifest, old.ID, "other.plugin", 1)
	writePluginDir(t, second, wrong, nil)
	if err := m.bindLocalSource(ctx, old.ID, old.Revision, second); err == nil {
		t.Fatal("wrong ID accepted")
	}
	if err := m.bindLocalSource(ctx, old.ID, old.Revision, first); err != nil {
		t.Fatal(err)
	}
	writePluginDir(t, first, strings.Replace(testManifest, "1.0.0", "1.0.1", 1), nil)
	req := localRequest(t, localRow(t, m))
	safe = true
	if _, err := m.applyLocalUpdate(ctx, req); err == nil {
		t.Fatal("safe mode bypassed")
	}
	safe = false
	writePluginDir(t, first, wrong, nil)
	if _, err := m.applyLocalUpdate(ctx, req); err == nil || localRow(t, m).Problem == "" {
		t.Fatal("source changed to different ID")
	}
	writePluginDir(t, first, strings.Replace(testManifest, "1.0.0", "0.9.9", 1), nil)
	if row := localRow(t, m); row.Problem == "" || row.Changed {
		t.Fatalf("downgrade: %+v", row)
	}
	writePluginDir(t, first, manifestFor(old.ID, 2, []string{CapModelsWrite}), nil)
	if _, err := m.applyLocalUpdate(ctx, req); err == nil || !strings.Contains(err.Error(), "PLUGIN_PACKAGE_CHANGED") {
		t.Fatal("stale digest", err)
	}
	row := localRow(t, m)
	if !row.Review || len(row.Granted) != 0 {
		t.Fatal("new capabilities", row)
	}
	req = localRequest(t, row)
	if _, err := m.applyLocalUpdate(ctx, req); err == nil {
		t.Fatal("new capability not reviewed")
	}
	req.Capabilities = &[]string{}
	if p, err := m.applyLocalUpdate(ctx, req); err != nil || p.Enabled || len(p.Capabilities) > 0 {
		t.Fatal(p, err)
	}
	if err := os.RemoveAll(first); err != nil {
		t.Fatal(err)
	}
	if row := localRow(t, m, suite); row.Problem == "" || row.Root != first {
		t.Fatal("missing source silently replaced")
	}
}

func TestLocalUpdateZipAndAtomicFailure(t *testing.T) {
	ctx := context.Background()
	m, root := testManager(t, nil)
	src := filepath.Join(t.TempDir(), "package.zip")
	writeZip := func(code string) {
		data := makePluginZip(t, map[string][]byte{"plugin.json": []byte(testManifest), "renderer.js": []byte(code), "LICENSE": []byte("MIT")})
		if err := os.WriteFile(src, data, 0600); err != nil {
			t.Fatal(err)
		}
	}
	writeZip("old")
	old, err := m.Install(ctx, InstallRequest{Root: src, PackageDigest: previewDigest(t, m, src), Capabilities: &[]string{CapStorage}})
	if err != nil {
		t.Fatal(err)
	}
	if _, err := m.Enable(ctx, old.ID); err != nil {
		t.Fatal(err)
	}
	writeZip("new")
	req := localRequest(t, localRow(t, m))
	if _, err := m.db.Exec(`CREATE TRIGGER fail_source BEFORE UPDATE ON plugin_local_sources BEGIN SELECT RAISE(ABORT,'test'); END`); err != nil {
		t.Fatal(err)
	}
	var apiErr *Error
	if _, err := m.applyLocalUpdate(ctx, req); !errors.As(err, &apiErr) || apiErr.Code != "PLUGIN_STATE_UNAVAILABLE" {
		t.Fatal(err)
	}
	data, err := os.ReadFile(filepath.Join(root, "plugins", old.ID, "renderer.js"))
	if err != nil || string(data) != "old" || !m.Get2(old.ID).Enabled {
		t.Fatalf("rollback: %s %v", data, err)
	}
	if _, err := m.db.Exec(`DROP TRIGGER fail_source`); err != nil {
		t.Fatal(err)
	}
	if _, err := m.applyLocalUpdate(ctx, localRequest(t, localRow(t, m))); err != nil || localRow(t, m).Changed {
		t.Fatal("zip install", err)
	}
}
