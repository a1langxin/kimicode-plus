package desktop

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"enhancedkimi/internal/desktop/tomlcfg"
)

func TestAgentsPoolRestoresPendingConfigBeforeAcceptingRetry(t *testing.T) {
	store := newAgentConfigStoreState(`{
		"default_model": "main/primary",
		"secondary_model": {"default_model": "prov/a", "models": {"prov/a": "Alpha", "prov/b": "Beta"}}
	}`)
	svc := newAgentPoolTestService(t, store)
	snapshot := mustAction(t, svc, "agents.pool.get", `{}`)
	original, err := os.ReadFile(store.configPath)
	if err != nil {
		t.Fatal(err)
	}
	restored := append(bytes.Clone(original), []byte("\n# concurrent user edit\n")...)
	name := fmt.Sprintf(".config.toml.ekd-recovery-%x-%x", sha256.Sum256(original), sha256.Sum256(restored))
	pending := filepath.Join(filepath.Dir(store.configPath), name)
	if err := os.WriteFile(pending, restored, 0o600); err != nil {
		t.Fatal(err)
	}
	payload := func(snapshot map[string]any) string {
		return fmt.Sprintf(`{"revision":%q,"entries":[{"key":"prov/b","desc":"Beta"}],"defaultModel":"prov/b"}`, snapshot["revision"])
	}
	_, err = svc.Action(context.Background(), "agents.pool.set", json.RawMessage(payload(snapshot)))
	wantNativeFailure(t, err, "AGENT_CONFIG_CONFLICT", http.StatusConflict)
	if got, err := os.ReadFile(store.configPath); err != nil || !bytes.Equal(got, restored) {
		t.Fatalf("恢复后的配置不一致: %v, %q", err, got)
	}
	if _, err := os.Stat(pending); !errors.Is(err, fs.ErrNotExist) {
		t.Fatalf("恢复副本未清理: %v", err)
	}
	snapshot = mustAction(t, svc, "agents.pool.get", `{}`)
	mustAction(t, svc, "agents.pool.set", payload(snapshot))
	if got, err := os.ReadFile(store.configPath); err != nil || !bytes.Contains(got, []byte("# concurrent user edit")) || !bytes.Contains(got, []byte(`default_model = "prov/b"`)) {
		t.Fatalf("重试未保留并发修改或应用新模型池: %v, %q", err, got)
	}
}

func TestAgentsPoolAtomicSwapProtectsConcurrentWriteBeforeRename(t *testing.T) {
	origTimeout, origInterval := agentPoolReloadTimeout, agentPoolReloadInterval
	agentPoolReloadTimeout = 400 * time.Millisecond
	agentPoolReloadInterval = 20 * time.Millisecond
	t.Cleanup(func() {
		agentPoolReloadTimeout = origTimeout
		agentPoolReloadInterval = origInterval
		tomlcfg.TestBeforeAtomicSwapHook = nil
	})

	concurrentAppend := "\n[providers.other]\ntype = \"anthropic\"\nbase_url = \"https://api.example.com\"\n"

	// Subtest 1: Save path, third party appends [providers.other] in-place after the
	// pre-check passes and right before Rename/Swap -> must fail with conflict and
	// preserve [providers.other] intact.
	t.Run("save/in-place-append-before-swap", func(t *testing.T) {
		store := newAgentConfigStoreState(`{
			"default_model": "main/primary",
			"secondary_model": {
				"default_model": "prov/a",
				"models": {"prov/a": "Alpha", "prov/b": "Beta"}
			}
		}`)
		svc := newAgentPoolTestService(t, store)
		snap := mustAction(t, svc, "agents.pool.get", `{}`)
		fired := false
		tomlcfg.TestBeforeAtomicSwapHook = func() {
			if !fired {
				fired = true
				cur, rErr := os.ReadFile(store.configPath)
				if rErr == nil {
					_ = os.WriteFile(store.configPath, append(cur, []byte(concurrentAppend)...), 0o600)
				}
			}
		}
		defer func() { tomlcfg.TestBeforeAtomicSwapHook = nil }()

		_, err := svc.Action(context.Background(), "agents.pool.set", json.RawMessage(`{
			"revision": "`+snap["revision"].(string)+`",
			"entries": [{"key":"prov/b","desc":"Beta"}],
			"defaultModel": "prov/b"
		}`))
		wantNativeFailure(t, err, "AGENT_CONFIG_CONFLICT", http.StatusConflict)
		if !fired {
			t.Fatal("expected tomlcfg.TestBeforeAtomicSwapHook to fire")
		}
		got, err := os.ReadFile(store.configPath)
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(string(got), "[providers.other]") || !strings.Contains(string(got), "https://api.example.com") {
			t.Fatalf("concurrent in-place append lost during save swap:\n%s", got)
		}
		if !strings.Contains(string(got), `"prov/a"`) {
			t.Fatalf("original secondary_model lost after save conflict:\n%s", got)
		}
	})

	// Subtest 2: Save path, third party atomically replaces config.toml via os.Rename
	// (like real KAP atomicDocumentStore) after the pre-check passes and right before Swap.
	t.Run("save/atomic-rename-before-swap", func(t *testing.T) {
		store := newAgentConfigStoreState(`{
			"default_model": "main/primary",
			"secondary_model": {
				"default_model": "prov/a",
				"models": {"prov/a": "Alpha", "prov/b": "Beta"}
			}
		}`)
		svc := newAgentPoolTestService(t, store)
		snap := mustAction(t, svc, "agents.pool.get", `{}`)
		fired := false
		var renameErr error
		tomlcfg.TestBeforeAtomicSwapHook = func() {
			if !fired {
				fired = true
				cur, rErr := os.ReadFile(store.configPath)
				if rErr == nil {
					otherTmp := store.configPath + ".thirdparty.tmp"
					if wErr := os.WriteFile(otherTmp, append(cur, []byte(concurrentAppend)...), 0o600); wErr == nil {
						if otherRoot, oErr := os.OpenRoot(filepath.Dir(store.configPath)); oErr == nil {
							renameErr = otherRoot.Rename(filepath.Base(otherTmp), filepath.Base(store.configPath))
							_ = otherRoot.Close()
						} else {
							renameErr = os.Rename(otherTmp, store.configPath)
						}
						if renameErr != nil {
							_ = os.Remove(otherTmp)
						}
					}
				}
			}
		}
		defer func() { tomlcfg.TestBeforeAtomicSwapHook = nil }()

		_, err := svc.Action(context.Background(), "agents.pool.set", json.RawMessage(`{
			"revision": "`+snap["revision"].(string)+`",
			"entries": [{"key":"prov/b","desc":"Beta"}],
			"defaultModel": "prov/b"
		}`))
		if renameErr != nil {
			t.Skipf("OS refused concurrent atomic rename while config.toml handle is open (target already protected): %v", renameErr)
		}
		wantNativeFailure(t, err, "AGENT_CONFIG_CONFLICT", http.StatusConflict)
		got, err := os.ReadFile(store.configPath)
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(string(got), "[providers.other]") || !strings.Contains(string(got), "https://api.example.com") {
			t.Fatalf("concurrent atomic-rename write lost during save swap:\n%s", got)
		}
	})

	// Subtest 3: Rollback path, third party appends [providers.other] right before
	// rollback's Rename/Swap -> rollback catches the concurrent write, retries merge,
	// preserves [providers.other], AND restores the original pool & runtime params.
	t.Run("rollback/concurrent-append-before-swap", func(t *testing.T) {
		store := newAgentConfigStoreState(`{
			"default_model": "main/primary",
			"secondary_model": {
				"default_model": "prov/a",
				"models": {"prov/a": "Alpha", "prov/b": "Beta"}
			},
			"subagent": {"timeout_ms": 60000}
		}`)
		svc := newAgentPoolTestService(t, store)
		snap := mustAction(t, svc, "agents.pool.get", `{}`)
		ctx, cancel := context.WithCancel(context.Background())
		swapCount := 0
		tomlcfg.TestBeforeAtomicSwapHook = func() {
			swapCount++
			if swapCount == 2 {
				// Second swap is the first rollback attempt: inject concurrent third-party write.
				cur, rErr := os.ReadFile(store.configPath)
				if rErr == nil {
					_ = os.WriteFile(store.configPath, append(cur, []byte(concurrentAppend)...), 0o600)
				}
			}
		}
		defer func() { tomlcfg.TestBeforeAtomicSwapHook = nil }()

		cancelled := false
		store.onGetFn = func(gc int) {
			if gc == 3 && !cancelled {
				cancelled = true
				store.mu.Lock()
				store.syncFromDiskLocked()
				store.mu.Unlock()
				cancel()
			}
		}
		store.failGetFn = func(gc int) bool { return gc == 3 }

		_, err := svc.Action(ctx, "agents.pool.set", json.RawMessage(`{
			"revision": "`+snap["revision"].(string)+`",
			"entries": [{"key":"prov/b","desc":"Beta"}],
			"defaultModel": "prov/b",
			"timeoutMinutes": 30
		}`))
		if err == nil {
			t.Fatal("expected cancellation error")
		}
		if swapCount < 3 {
			t.Fatalf("expected rollback retry after swap conflict (swapCount=%d, want >=3)", swapCount)
		}
		got, err := os.ReadFile(store.configPath)
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(string(got), "[providers.other]") || !strings.Contains(string(got), "https://api.example.com") {
			t.Fatalf("concurrent append lost during rollback swap:\n%s", got)
		}
		hostSnap := store.snapshot()
		if hostSnap["secondary_model"].(map[string]any)["default_model"] != "prov/a" ||
			hostSnap["subagent"].(map[string]any)["timeout_ms"] != float64(60000) {
			t.Fatalf("rollback failed to restore managed sections after retry: %#v", hostSnap)
		}
	})
}

func TestAgentsPoolRollbackPreservesEmptySectionAndCoexistingAliases(t *testing.T) {
	origTimeout, origInterval := agentPoolReloadTimeout, agentPoolReloadInterval
	agentPoolReloadTimeout = 400 * time.Millisecond
	agentPoolReloadInterval = 20 * time.Millisecond
	t.Cleanup(func() {
		agentPoolReloadTimeout = origTimeout
		agentPoolReloadInterval = origInterval
	})

	concurrentAppend := "\n[providers.other]\ntype = \"anthropic\"\nbase_url = \"https://api.example.com\"\n"

	// Subtest 1 (GPT #2): Original config has explicit empty [subagent] table.
	// Real KAP treats explicit empty [subagent] as {} (no timeoutMs), whereas a
	// missing [subagent] table gets defaultValue { timeoutMs: 7200000 }.
	// Merged rollback must delete the newly added timeout_ms while keeping [subagent].
	t.Run("preserve-original-empty-subagent-table", func(t *testing.T) {
		store := newAgentConfigStoreState(`{
			"default_model": "main/primary",
			"secondary_model": {
				"default_model": "prov/a",
				"models": {"prov/a": "Alpha", "prov/b": "Beta"}
			},
			"subagent": {}
		}`)
		store.kapSubagentDefault = true
		svc := newAgentPoolTestService(t, store)

		// Write an explicit empty [subagent] table to config.toml.
		initialTOML := "default_model = \"main/primary\"\n\n[secondary_model]\ndefault_model = \"prov/a\"\n\n[secondary_model.models]\n\"prov/a\" = \"Alpha\"\n\"prov/b\" = \"Beta\"\n\n[subagent]\n\n[providers.demo]\ntype = \"openai\"\n"
		if err := os.WriteFile(store.configPath, []byte(initialTOML), 0o600); err != nil {
			t.Fatal(err)
		}
		store.mu.Lock()
		store.lastTOML = []byte(initialTOML)
		store.mu.Unlock()

		snap := mustAction(t, svc, "agents.pool.get", `{}`)
		ctx, cancel := context.WithCancel(context.Background())
		injected := false
		store.onGetFn = func(gc int) {
			if gc == 3 && !injected {
				injected = true
				store.mu.Lock()
				store.syncFromDiskLocked()
				store.mu.Unlock()
				if cur, rErr := os.ReadFile(store.configPath); rErr == nil {
					_ = os.WriteFile(store.configPath, append(cur, []byte(concurrentAppend)...), 0o600)
				}
				cancel()
			}
		}
		store.failGetFn = func(gc int) bool { return gc == 3 }

		_, err := svc.Action(ctx, "agents.pool.set", json.RawMessage(`{
			"revision": "`+snap["revision"].(string)+`",
			"entries": [{"key":"prov/b","desc":"Beta"}],
			"defaultModel": "prov/b",
			"timeoutMinutes": 30
		}`))
		if !errors.Is(err, context.Canceled) {
			t.Fatalf("expected clean context.Canceled rollback error (not verification failure), got: %v", err)
		}
		got, err := os.ReadFile(store.configPath)
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(string(got), "[subagent]") {
			t.Fatalf("merged rollback dropped original empty [subagent] table:\n%s", got)
		}
		if strings.Contains(string(got), "timeout_ms") {
			t.Fatalf("merged rollback left added timeout_ms behind:\n%s", got)
		}
		if !strings.Contains(string(got), "[providers.other]") {
			t.Fatalf("merged rollback lost concurrent [providers.other]:\n%s", got)
		}
		subAfter := store.snapshot()["subagent"].(map[string]any)
		if len(subAfter) != 0 {
			t.Fatalf("host subagent should remain empty {} (not default 7200000), got %#v", subAfter)
		}
	})

	// Subtest 2 (GPT #3): Canonical key timeout_ms=60000 and legacy alias
	// timeoutMs=90000 coexist in [subagent]. Real KAP transformPlainObject applies
	// keys in text order so effective timeoutMs is 90000. Merged rollback must
	// restore BOTH keys in original order so effective value stays 90000.
	t.Run("preserve-coexisting-canonical-and-alias-order", func(t *testing.T) {
		store := newAgentConfigStoreState(`{
			"default_model": "main/primary",
			"secondary_model": {
				"default_model": "prov/a",
				"models": {"prov/a": "Alpha", "prov/b": "Beta"}
			},
			"subagent": {"timeout_ms": 90000}
		}`)
		svc := newAgentPoolTestService(t, store)

		initialTOML := "default_model = \"main/primary\"\n\n[secondary_model]\ndefault_model = \"prov/a\"\n\n[secondary_model.models]\n\"prov/a\" = \"Alpha\"\n\"prov/b\" = \"Beta\"\n\n[subagent]\ntimeout_ms = 60000\ntimeoutMs = 90000\n\n[providers.demo]\ntype = \"openai\"\n"
		if err := os.WriteFile(store.configPath, []byte(initialTOML), 0o600); err != nil {
			t.Fatal(err)
		}
		store.mu.Lock()
		store.lastTOML = []byte(initialTOML)
		store.mu.Unlock()

		snap := mustAction(t, svc, "agents.pool.get", `{}`)
		ctx, cancel := context.WithCancel(context.Background())
		injected := false
		store.onGetFn = func(gc int) {
			if gc == 3 && !injected {
				injected = true
				store.mu.Lock()
				store.syncFromDiskLocked()
				store.mu.Unlock()
				if cur, rErr := os.ReadFile(store.configPath); rErr == nil {
					_ = os.WriteFile(store.configPath, append(cur, []byte(concurrentAppend)...), 0o600)
				}
				cancel()
			}
		}
		store.failGetFn = func(gc int) bool { return gc == 3 }

		_, err := svc.Action(ctx, "agents.pool.set", json.RawMessage(`{
			"revision": "`+snap["revision"].(string)+`",
			"entries": [{"key":"prov/b","desc":"Beta"}],
			"defaultModel": "prov/b",
			"timeoutMinutes": 30
		}`))
		if !errors.Is(err, context.Canceled) {
			t.Fatalf("expected clean context.Canceled rollback error, got: %v", err)
		}
		got, err := os.ReadFile(store.configPath)
		if err != nil {
			t.Fatal(err)
		}
		gotStr := string(got)
		idxSnake := strings.Index(gotStr, "timeout_ms = 60000")
		idxCamel := strings.Index(gotStr, "timeoutMs = 90000")
		if idxSnake < 0 || idxCamel < 0 || idxSnake >= idxCamel {
			t.Fatalf("merged rollback did not preserve timeout_ms=60000 followed by timeoutMs=90000:\n%s", gotStr)
		}
		if !strings.Contains(gotStr, "[providers.other]") {
			t.Fatalf("merged rollback lost concurrent [providers.other]:\n%s", gotStr)
		}
		if gotTimeout := store.snapshot()["subagent"].(map[string]any)["timeout_ms"]; gotTimeout != float64(90000) {
			t.Fatalf("effective host timeout_ms after rollback = %#v, want 90000", gotTimeout)
		}
	})
}
