package plugins

import (
	"context"
	"errors"
	"os"
	"path/filepath"
	"testing"

	"enhancedkimi/internal/storage"
)

// Two builds can share a manifest version. An older database can lack the
// install digest, even though the files on disk are an exact known build.
func TestBundledSameVersionRecovery(t *testing.T) {
	const id = "test.legacy-bundle"
	files := func(text string) map[string][]byte {
		return map[string][]byte{
			"plugin.json": []byte(manifestFor(id, 2, []string{CapUIRightPanel})),
			"renderer.js": []byte(text),
			"LICENSE":     []byte("MIT\n"),
		}
	}
	previous := files("export function activate() {}\n")
	current := files("export function activate() { return undefined }\n")
	oldDigest, newDigest := ContentDigest(previous), ContentDigest(current)
	for _, scenario := range []string{"installed", "backup", "transaction", "wrong-version", "pinned", "unknown", "no-record", "unlisted-directory"} {
		t.Run(scenario, func(t *testing.T) {
			ctx := context.Background()
			root := t.TempDir()
			db, err := storage.Open(filepath.Join(root, "plugins.db"))
			if err != nil {
				t.Fatal(err)
			}
			defer db.Close()
			open := func() *Manager {
				t.Helper()
				m, err := New(db, func() bool { return false }, WithDataDir(root),
					WithOfficialCatalog(func() []OfficialCatalogEntry {
						return []OfficialCatalogEntry{{ID: id, Version: "1.0.0", DefaultInstalled: true}}
					}),
					WithBundled(func() (map[string]map[string][]byte, error) {
						return map[string]map[string][]byte{id: current}, nil
					}),
					WithOfficialSets(func() (map[string]map[string][]string, error) {
						versions := map[string][]string{"1.0.0": {newDigest, oldDigest}}
						if scenario == "wrong-version" {
							versions = map[string][]string{"1.0.0": {newDigest}, "0.9.0": {oldDigest}}
						}
						return map[string]map[string][]string{id: versions}, nil
					}))
				if err != nil {
					t.Fatal(err)
				}
				return m
			}
			m := open()
			dir := filepath.Join(m.pluginsDir(), id)
			if scenario == "no-record" || scenario == "unlisted-directory" {
				defer m.Close()
				known := scenario == "no-record"
				sample := previous
				if !known {
					sample = files("unknown")
				}
				if err := writeBundle(dir, sample); err != nil {
					t.Fatal(err)
				}
				if err := m.ReleaseBundledOnStartup(ctx); err != nil {
					t.Fatal(err)
				}
				item, ok := m.Get(id)
				if !ok || item.Official != known || item.Enabled != known || item.Desired != known {
					t.Fatalf("unexpected directory adoption: official %v, enabled %v, desired %v", item.Official, item.Enabled, item.Desired)
				}
				want := ""
				if known {
					want = oldDigest
				}
				stored, err := m.persistedInstall(ctx, id)
				if err != nil || stored == nil || stored.installDigest != want || stored.desired != known {
					t.Fatalf("incorrect adoption record, expected digest %q and desired %v: %v", want, known, err)
				}
				return
			}
			if err := m.ReleaseBundled(ctx, map[string]map[string][]byte{id: previous}); err != nil {
				t.Fatal(err)
			}
			if err := m.Close(); err != nil {
				t.Fatal(err)
			}
			pin := ""
			if scenario == "pinned" {
				pin = newDigest
			}
			if _, err := db.Exec(`UPDATE plugin_installs SET install_digest=? WHERE id=?`, pin, id); err != nil {
				t.Fatal(err)
			}
			if scenario != "installed" {
				if err := os.Rename(dir, dir+".previous"); err != nil {
					t.Fatal(err)
				}
			}
			if scenario == "transaction" {
				tx := updateTransaction{PluginID: id, Phase: "swapped", OldManifest: previous["plugin.json"], OldSource: SourceBundled, OldVersion: "1.0.0", NewVersion: "1.0.1"}
				if err := writeUpdateTx(dir, tx); err != nil {
					t.Fatal(err)
				}
			}
			if scenario == "unknown" {
				if err := os.WriteFile(filepath.Join(dir+".previous", "renderer.js"), []byte("unknown"), 0600); err != nil {
					t.Fatal(err)
				}
			}
			m = open()
			defer m.Close()
			item, ok := m.Get(id)
			if !ok {
				t.Fatal("lost install record")
			}
			if scenario == "pinned" || scenario == "unknown" || scenario == "wrong-version" {
				if _, err := os.Stat(dir); !os.IsNotExist(err) || item.State != StateCorrupt {
					t.Fatalf("unexpected restore: state %s, stat %v", item.State, err)
				}
				return
			}
			if got, err := DirDigest(dir); err != nil || got != oldDigest || !item.Official {
				t.Fatalf("old build not retained: state %s, digest %s, error %v", item.State, got, err)
			}
			m.mu.Lock()
			installed := *m.entries[id]
			m.mu.Unlock()
			if got := m.trustedPluginDigest(installed); got != oldDigest {
				t.Fatalf("future rollback would use %s instead of %s", got, oldDigest)
			}
			if scenario == "installed" {
				t.Run("activation-failed", func(t *testing.T) {
					backup := dir + ".previous"
					if err := os.Rename(dir, backup); err != nil {
						t.Fatal(err)
					}
					if err := writeBundle(dir, current); err != nil {
						t.Fatal(err)
					}
					m.installMu.Lock()
					defer m.installMu.Unlock()
					_, restored, rollbackErr := m.rollbackOfficialUpdate(ctx, id, dir, backup, installed, previous["plugin.json"], installed.manifest, newDigest, errors.New("activation failed"))
					if got, err := DirDigest(dir); !restored || err != nil || got != oldDigest {
						t.Fatalf("rollback did not restore old bytes: %s, %v, %v", got, err, rollbackErr)
					}
					stored, err := m.persistedInstall(ctx, id)
					if err != nil || stored == nil || stored.installDigest != oldDigest {
						t.Fatalf("rollback did not persist the old digest: %v", err)
					}
				})
			}
		})
	}
}
