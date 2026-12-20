package plugins

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"enhancedkimi/internal/storage"
)

func TestFailedLocalInstallRestorePreservesBackupAndRecoversOnRestart(t *testing.T) {
	ctx := context.Background()
	const id = "test.local-install-lock"
	root := t.TempDir()
	dbPath := filepath.Join(root, "state.db")
	db, err := storage.Open(dbPath)
	if err != nil {
		t.Fatal(err)
	}
	manager, err := New(db, func() bool { return false }, WithDataDir(root), WithHostVersion("1.5.1"))
	if err != nil {
		t.Fatal(err)
	}

	writeSource := func(version, content string) string {
		t.Helper()
		dir := t.TempDir()
		manifest := []byte(`{"id":"` + id + `","name":"Local Lock","version":"` + version + `","apiVersion":2,"hostVersions":["1.*"],"entry":{"renderer":"renderer.js"},"capabilities":["ui:thinking"]}`)
		if err := os.WriteFile(filepath.Join(dir, "plugin.json"), manifest, 0o600); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(filepath.Join(dir, "renderer.js"), []byte(content), 0o600); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(filepath.Join(dir, "LICENSE"), []byte("MIT\n"), 0o600); err != nil {
			t.Fatal(err)
		}
		return dir
	}

	sourceV1 := writeSource("1.0.0", "export function activate() { return 'v1-clean'; }\n")
	if err := os.WriteFile(filepath.Join(sourceV1, "AGENTS.md"), []byte("local package metadata\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	caps := []string{"ui:thinking"}
	if _, err := manager.Install(ctx, InstallRequest{
		Root:          sourceV1,
		PackageDigest: previewDigest(t, manager, sourceV1),
		Capabilities:  &caps,
	}); err != nil {
		t.Fatal(err)
	}
	sourceV2 := writeSource("2.0.0", "export function activate() { return 'v2'; }\n")
	pkg, err := manager.preparePackage(sourceV2)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = removePluginDir(pkg.dir) })
	pkg.digest, err = localDirectoryDigest(pkg.pluginDir())
	if err != nil {
		t.Fatal(err)
	}
	if err := pkg.validate(); err != nil {
		t.Fatal(err)
	}
	grants, err := manager.resolveGrants(pkg.manifest, caps)
	if err != nil {
		t.Fatal(err)
	}
	if err := db.Close(); err != nil {
		t.Fatal(err)
	}

	target := filepath.Join(root, "plugins", id)
	backup := target + ".previous"
	originalRemoveAll, originalRename := pluginRemoveAllPath, pluginRenamePath
	t.Cleanup(func() {
		pluginRemoveAllPath = originalRemoveAll
		pluginRenamePath = originalRename
	})
	pluginRemoveAllPath = func(path string) error {
		if path == target {
			return errors.New("simulated persistent sharing violation while restoring local install")
		}
		return originalRemoveAll(path)
	}
	if _, _, err := manager.commitLocalInstall(ctx, pkg, grants); err == nil {
		t.Fatal("local install commit must fail when both DB save and old-version restore fail")
	}
	if _, statErr := os.Stat(backup); statErr != nil {
		t.Fatalf("local install backup disappeared after failed restore: %v", statErr)
	}
	pluginRemoveAllPath = originalRemoveAll
	_ = manager.Close()

	db2, err := storage.Open(dbPath)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = db2.Close() })
	reopened, err := New(db2, func() bool { return false }, WithDataDir(root), WithHostVersion("1.5.1"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = reopened.Close() })
	recovered := reopened.Get2(id)
	if recovered.Version != "1.0.0" || recovered.Source != SourceLocal {
		t.Fatalf("restart recovery = %+v, want old local version 1.0.0", recovered)
	}
	if source, err := reopened.localSource(ctx, id); err != nil || source.root != sourceV1 || !source.reviewed {
		t.Fatalf("restart recovery lost the original local source: %+v, %v", source, err)
	}
	if _, err := os.Stat(filepath.Join(target, "AGENTS.md")); err != nil {
		t.Fatalf("restart recovery lost a local package file: %v", err)
	}
	renderer, readErr := os.ReadFile(filepath.Join(target, "renderer.js"))
	if readErr != nil || !strings.Contains(string(renderer), "v1-clean") {
		t.Fatalf("restart recovery did not restore local v1 files: %v", readErr)
	}
	if _, statErr := os.Stat(backup); !os.IsNotExist(statErr) {
		t.Fatalf("local install backup survived restart recovery: %v", statErr)
	}
}

func TestFailedLocalInstallKeepsVerifiedRunningPlugin(t *testing.T) {
	m, root := testManager(t, func() bool { return false })
	ctx := t.Context()
	source := filepath.Join(root, "source")
	install := func(version string) error {
		writePluginDir(t, source, devWatchManifest(version), nil)
		_, err := m.Install(ctx, InstallRequest{Root: source, PackageDigest: previewDigest(t, m, source), Capabilities: &[]string{"ui:sidebar"}})
		return err
	}
	if err := install("1.0.0"); err != nil {
		t.Fatal(err)
	}
	if _, err := m.Enable(ctx, "test.devwatch"); err != nil {
		t.Fatal(err)
	}
	original := pluginRenamePath
	t.Cleanup(func() { pluginRenamePath = original })
	locked := false
	pluginRenamePath = func(src, dst string) error {
		if dst == src+".previous" {
			locked = true
			return os.ErrPermission
		}
		return original(src, dst)
	}
	if err := install("1.0.1"); err == nil || !locked {
		t.Fatalf("expected failed rename: %v", err)
	}
	pluginRenamePath = original
	current, ok := m.Get("test.devwatch")
	if !ok || !current.Enabled || current.Version != "1.0.0" {
		t.Fatalf("did not resume intact original: %+v", current)
	}
	if _, err := m.Token("test.devwatch"); err != nil {
		t.Fatal(err)
	}
}
