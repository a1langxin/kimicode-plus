//go:build linux || darwin

package desktop

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"os"
	"testing"
	"time"

	"enhancedkimi/internal/desktop/tomlcfg"
)

func TestAgentsPoolUnsupportedSwapKeepsConcurrentEdit(t *testing.T) {
	for _, tc := range []struct {
		name     string
		rollback bool
	}{{"save", false}, {"rollback", true}} {
		t.Run(tc.name, func(t *testing.T) {
			oldSwap, oldHook := tomlcfg.AtomicSwapFn, tomlcfg.TestBeforeConfigTOMLRenameHook
			oldTimeout, oldInterval := agentPoolReloadTimeout, agentPoolReloadInterval
			agentPoolReloadTimeout, agentPoolReloadInterval = 250*time.Millisecond, 10*time.Millisecond
			t.Cleanup(func() {
				tomlcfg.AtomicSwapFn, tomlcfg.TestBeforeConfigTOMLRenameHook = oldSwap, oldHook
				agentPoolReloadTimeout, agentPoolReloadInterval = oldTimeout, oldInterval
			})
			store := newAgentConfigStoreState(`{
				"default_model":"main/primary",
				"secondary_model":{"default_model":"prov/a","models":{"prov/a":"Alpha","prov/b":"Beta"}}
			}`)
			svc := newAgentPoolTestService(t, store)
			snapshot := mustAction(t, svc, "agents.pool.get", `{}`)
			store.ignoreReload = tc.rollback
			swaps := 0
			tomlcfg.AtomicSwapFn = func(dir, a, b string) error {
				swaps++
				if tc.rollback && swaps == 1 {
					return tomlcfg.AtomicSwapInDir(dir, a, b)
				}
				return tomlcfg.ErrAtomicSwapUnsupported
			}
			var newer []byte
			tomlcfg.TestBeforeConfigTOMLRenameHook = func() {
				if tc.rollback && swaps == 0 {
					return
				}
				tomlcfg.TestBeforeConfigTOMLRenameHook = nil
				live, err := os.ReadFile(store.configPath)
				if err != nil {
					t.Fatal(err)
				}
				newer = append(live, []byte("\n# concurrent user replacement\n")...)
				replacement := store.configPath + ".external"
				if err := os.WriteFile(replacement, newer, 0o600); err != nil {
					t.Fatal(err)
				}
				if err := os.Rename(replacement, store.configPath); err != nil {
					t.Fatal(err)
				}
			}
			_, actionErr := svc.Action(context.Background(), "agents.pool.set", json.RawMessage(`{
				"revision":"`+snapshot["revision"].(string)+`",
				"entries":[{"key":"prov/b","desc":"Beta"}],"defaultModel":"prov/b"
			}`))
			live, err := os.ReadFile(store.configPath)
			wantSwaps := 1
			if tc.rollback {
				wantSwaps = 2
			}
			if err != nil || newer == nil || !bytes.Equal(live, newer) || !errors.Is(actionErr, tomlcfg.ErrAtomicSwapUnsupported) || swaps != wantSwaps {
				t.Fatalf("concurrent replacement lost or action falsely succeeded: err=%v read=%v swaps=%d live=%q want=%q", actionErr, err, swaps, live, newer)
			}
		})
	}
}
