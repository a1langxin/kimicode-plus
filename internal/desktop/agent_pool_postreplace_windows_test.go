package desktop

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"enhancedkimi/internal/desktop/tomlcfg"
)

func TestAgentsPoolPostReplaceFailure(t *testing.T) {
	for _, tc := range []struct {
		name       string
		readFail   bool
		reject     bool
		concurrent bool
	}{
		{name: "cleanup-failure-host-reloads"},
		{name: "backup-read-failure-host-reloads", readFail: true},
		{name: "cleanup-failure-host-rejects", reject: true},
		{name: "backup-read-failure-host-rejects", readFail: true, reject: true},
		{name: "cleanup-failure-keeps-concurrent-edit", concurrent: true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			origTimeout, origInterval := agentPoolReloadTimeout, agentPoolReloadInterval
			agentPoolReloadTimeout, agentPoolReloadInterval = 250*time.Millisecond, 10*time.Millisecond
			t.Cleanup(func() {
				agentPoolReloadTimeout, agentPoolReloadInterval = origTimeout, origInterval
				tomlcfg.TestReadDisplacedConfigHook = nil
				tomlcfg.TestRemoveDisplacedConfigHook = nil
				tomlcfg.TestBeforeConfigTOMLRenameHook = nil
			})
			store := newAgentConfigStoreState(`{
				"default_model":"main/primary",
				"secondary_model":{"default_model":"prov/a","models":{"prov/a":"Alpha","prov/b":"Beta"}}
			}`)
			svc := newAgentPoolTestService(t, store)
			snapshot := mustAction(t, svc, "agents.pool.get", `{}`)
			original, err := os.ReadFile(store.configPath)
			if err != nil {
				t.Fatal(err)
			}
			store.ignoreReload = tc.reject
			newer := append(bytes.Clone(original), []byte("\n# concurrent user edit\n")...)
			if tc.concurrent {
				tomlcfg.TestBeforeConfigTOMLRenameHook = func() {
					tomlcfg.TestBeforeConfigTOMLRenameHook = nil
					if err := os.WriteFile(store.configPath, newer, 0o600); err != nil {
						t.Fatal(err)
					}
				}
			}
			var kept string
			inject := func(_ *os.Root, name string) error {
				if kept != "" {
					return nil
				}
				kept = name
				return errors.New("injected backup I/O failure")
			}
			if tc.readFail {
				tomlcfg.TestReadDisplacedConfigHook = inject
			} else {
				tomlcfg.TestRemoveDisplacedConfigHook = inject
			}
			value, writeErr := svc.Action(context.Background(), "agents.pool.set", json.RawMessage(`{
				"revision":"`+snapshot["revision"].(string)+`",
				"entries":[{"key":"prov/b","desc":"Beta"}],"defaultModel":"prov/b"
			}`))
			if kept == "" {
				t.Fatal("post-replace backup injection did not fire")
			}
			backupBytes, err := os.ReadFile(filepath.Join(filepath.Dir(store.configPath), kept))
			if err != nil {
				t.Fatal(err)
			}
			if !tc.concurrent && !bytes.Equal(backupBytes, original) {
				t.Errorf("original backup = %q, want %q", backupBytes, original)
			}
			live, err := os.ReadFile(store.configPath)
			if err != nil {
				t.Fatal(err)
			}
			switch {
			case tc.concurrent:
				if !bytes.Equal(live, newer) || !bytes.Contains(backupBytes, []byte(`default_model = "prov/b"`)) || writeErr == nil || !strings.Contains(writeErr.Error(), kept) {
					t.Fatalf("expected concurrent edit and retained rollback backup: err=%v config=%q backup=%q", writeErr, live, backupBytes)
				}
			case !tc.reject:
				got, ok := value.(agentPoolSetResult)
				wantWarning := "backup-cleanup"
				if tc.readFail {
					wantWarning = "backup-unverified"
				}
				if writeErr != nil || !ok || !got.ReadbackMatched || got.ConfigWriteWarning != wantWarning || got.ConfigWriteBackup != kept || !bytes.Contains(live, []byte(`default_model = "prov/b"`)) {
					t.Fatalf("expected committed change verified by host: value=%#v err=%v config=%q", value, writeErr, live)
				}
			case !tc.readFail:
				if !bytes.Equal(live, original) || writeErr == nil || !strings.Contains(writeErr.Error(), "已恢复") {
					t.Fatalf("expected verified rollback: err=%v config=%q", writeErr, live)
				}
			default:
				if !bytes.Contains(live, []byte(`default_model = "prov/b"`)) || writeErr == nil || !strings.Contains(writeErr.Error(), "已替换") || store.getCount < 3 {
					t.Fatalf("expected unverified original retained and host re-read: err=%v config=%q getCount=%d", writeErr, live, store.getCount)
				}
			}
		})
	}
}
