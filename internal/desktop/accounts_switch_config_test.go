package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"maps"
	"net/http"
	"net/http/httptest"
	"os"
	"reflect"
	"strings"
	"sync"
	"testing"
)

func legacySwitchProvider() map[string]any {
	return map[string]any{
		"type":     "kimi",
		"base_url": "https://legacy.example/v1",
		"apiKey":   "",
		"keepTop":  "keep-top",
		"oauth": map[string]any{
			"storage":    "file",
			"key":        "oauth/kimi-code",
			"host":       "https://legacy-oauth.example",
			"oauth_host": "https://legacy-oauth.example",
			"keepOAuth":  "keep-oauth",
		},
	}
}

func expectedSwitchPatchProvider(targetKey string) map[string]any {
	return map[string]any{
		"type":    "kimi",
		"baseUrl": defaultManagedBaseURL,
		"apiKey":  "",
		"keepTop": "keep-top",
		"oauth": map[string]any{
			"storage":   "file",
			"key":       "oauth/" + targetKey,
			"keepOAuth": "keep-oauth",
		},
	}
}

func writeSwitchConfigEnvelope(w http.ResponseWriter, provider map[string]any) {
	writeNativeTestEnvelope(w, map[string]any{
		"providers": map[string]any{defaultManagedProviderID: provider},
		"models": map[string]any{
			"managed:kimi-code/k2.8": map[string]any{"provider": defaultManagedProviderID, "model": "k2.8"},
			"managed:kimi-code/k2.5": map[string]any{"provider": defaultManagedProviderID, "model": "k2.5"},
		},
		"default_model": "managed:kimi-code/k2.8",
	})
}

type switchConfigServer struct {
	mu                sync.Mutex
	initial           map[string]any
	latest            map[string]any
	posts             []map[string]any
	getsAfterPatch    int
	failure           string
	readFailureServed bool
}

func newSwitchConfigFixture(t *testing.T, failure string) (*NativeService, *fakeAccountKAP, AccountSummary, *switchConfigServer) {
	t.Helper()
	service, fake, vault := newAccountTestService(t)
	_, accB := saveTwoTestAccounts(t, service, fake)
	setTestAccountOAuthKey(t, service, vault, accB, "account-b")
	rec := &switchConfigServer{
		initial: legacySwitchProvider(),
		failure: failure,
	}
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if strings.TrimPrefix(r.URL.Path, NativeAPI) == "/config" {
			rec.serveConfig(w, r)
			return
		}
		fake.handle(w, r)
	}))
	t.Cleanup(srv.Close)
	service.kap.mu.Lock()
	service.kap.base = srv.URL
	service.kap.mu.Unlock()
	return service, fake, accB, rec
}

func (s *switchConfigServer) serveConfig(w http.ResponseWriter, r *http.Request) {
	s.mu.Lock()
	defer s.mu.Unlock()
	switch r.Method {
	case http.MethodGet:
		if len(s.posts) == 0 {
			writeSwitchConfigEnvelope(w, s.initial)
			return
		}
		s.getsAfterPatch++
		if s.failure == "before rollback" && s.getsAfterPatch >= 2 || s.failure == "after rollback" && len(s.posts) == 2 {
			s.readFailureServed = true
			w.WriteHeader(http.StatusInternalServerError)
			_ = json.NewEncoder(w).Encode(map[string]any{"code": 500, "msg": "config unavailable"})
			return
		}
		latest := s.latest
		if s.getsAfterPatch == 1 && s.failure != "concurrent baseUrl" {
			latest = maps.Clone(latest)
			latest["baseUrl"] = "https://readback-mismatch.example/v1"
		}
		writeSwitchConfigEnvelope(w, latest)
	case http.MethodPost:
		var patch map[string]any
		if err := json.NewDecoder(r.Body).Decode(&patch); err != nil {
			w.WriteHeader(http.StatusBadRequest)
			return
		}
		s.posts = append(s.posts, patch)
		providers, _ := patch["providers"].(map[string]any)
		provider, _ := providers[defaultManagedProviderID].(map[string]any)
		if len(s.posts) == 1 {
			oauth, ok := provider["oauth"].(map[string]any)
			if !ok {
				http.Error(w, "missing oauth", http.StatusBadRequest)
				return
			}
			// Simulate an unrelated writer without changing the captured request.
			s.latest = maps.Clone(provider)
			s.latest["concurrentTop"] = "keep-concurrent-top"
			if s.failure == "concurrent baseUrl" {
				s.latest["baseUrl"] = "https://concurrent.example/v1"
			}
			updated := maps.Clone(oauth)
			updated["concurrentOAuth"] = "keep-concurrent-oauth"
			s.latest["oauth"] = updated
		} else if s.failure != "rollback ignored" {
			s.latest = provider
		}
		writeNativeTestEnvelope(w, map[string]any{"ok": true})
	}
}

func (s *switchConfigServer) postedProviders(t *testing.T) []map[string]any {
	t.Helper()
	s.mu.Lock()
	defer s.mu.Unlock()
	if len(s.posts) != 2 {
		t.Fatalf("POST /config count = %d, want 2", len(s.posts))
	}
	out := make([]map[string]any, len(s.posts))
	for i, patch := range s.posts {
		providers, ok := patch["providers"].(map[string]any)
		if !ok || len(patch) != 1 || len(providers) != 1 {
			t.Fatalf("POST /config #%d body = %#v", i+1, patch)
		}
		provider, ok := providers[defaultManagedProviderID].(map[string]any)
		if !ok {
			t.Fatalf("POST /config #%d missing managed provider", i+1)
		}
		out[i] = provider
	}
	return out
}

func switchAccountForConfigTest(t *testing.T, service *NativeService, fake *fakeAccountKAP, accB AccountSummary) (string, error) {
	t.Helper()
	ctx := context.Background()
	targetKey := accountRowForTest(t, ctx, service, accB.UserID).OAuthKey
	payload, _ := json.Marshal(map[string]any{"id": accB.ID, "expectedPid": 4242})
	_, err := service.Action(ctx, "accounts.switch", payload)
	return targetKey, err
}

func assertSwitchRollbackFiles(t *testing.T, fake *fakeAccountKAP, targetKey string) {
	t.Helper()
	if _, err := os.Stat(fake.credPathFor(targetKey) + ".ekd-bak"); !errors.Is(err, os.ErrNotExist) {
		t.Fatalf("recovery backup remains after rollback: %v", err)
	}
	if _, err := os.Stat(fake.credPathFor(targetKey)); !errors.Is(err, os.ErrNotExist) {
		t.Fatalf("target credential remains after rollback: %v", err)
	}
	if got := fake.readDiskTokenFor(t, "kimi-code").AccessToken; got != "tok-acc-a-secret-1" {
		t.Fatal("current credential file changed after rollback")
	}
}

func TestAccountSwitchConfigReadbackMismatchRollsBackPreservingConcurrentFields(t *testing.T) {
	service, fake, accB, rec := newSwitchConfigFixture(t, "")
	targetKey, err := switchAccountForConfigTest(t, service, fake, accB)
	if err == nil || !strings.Contains(err.Error(), "官方供应商配置回读校验未通过") || !strings.Contains(err.Error(), "已自动恢复原账号") {
		t.Fatalf("switch error = %v", err)
	}
	posts := rec.postedProviders(t)
	if want := expectedSwitchPatchProvider(targetKey); !reflect.DeepEqual(posts[0], want) {
		t.Fatalf("first /config provider = %#v, want %#v", posts[0], want)
	}
	wantRollback := map[string]any{
		"type":          "kimi",
		"base_url":      "https://legacy.example/v1",
		"apiKey":        "",
		"keepTop":       "keep-top",
		"concurrentTop": "keep-concurrent-top",
		"oauth": map[string]any{
			"storage":         "file",
			"key":             "oauth/kimi-code",
			"keepOAuth":       "keep-oauth",
			"concurrentOAuth": "keep-concurrent-oauth",
			"host":            "https://legacy-oauth.example",
			"oauth_host":      "https://legacy-oauth.example",
		},
	}
	if !reflect.DeepEqual(posts[1], wantRollback) {
		t.Fatalf("rollback /config provider = %#v, want %#v", posts[1], wantRollback)
	}
	assertSwitchRollbackFiles(t, fake, targetKey)
}

func TestAccountSwitchConfigRollbackReportsConflictsAndReadbackFailures(t *testing.T) {
	for _, tc := range []struct {
		failure string
		message string
		posts   int
	}{
		{"before rollback", "回滚前读取失败", 1},
		{"after rollback", "回滚后回读失败", 2},
		{"rollback ignored", "回滚后回读不符", 2},
		{"concurrent baseUrl", "baseUrl 发生并发修改", 1},
	} {
		t.Run(tc.failure, func(t *testing.T) {
			service, fake, accB, rec := newSwitchConfigFixture(t, tc.failure)
			targetKey, err := switchAccountForConfigTest(t, service, fake, accB)
			if err == nil || !strings.Contains(err.Error(), "官方供应商配置回读校验未通过") ||
				!strings.Contains(err.Error(), tc.message) || strings.Contains(err.Error(), "已自动恢复原账号") {
				t.Fatalf("switch error = %v", err)
			}
			rec.mu.Lock()
			defer rec.mu.Unlock()
			if len(rec.posts) != tc.posts {
				t.Fatalf("POST /config count = %d, want %d", len(rec.posts), tc.posts)
			}
			firstPatch := rec.posts[0]["providers"].(map[string]any)[defaultManagedProviderID]
			if want := expectedSwitchPatchProvider(targetKey); !reflect.DeepEqual(firstPatch, want) {
				t.Fatalf("first /config provider = %#v, want %#v", firstPatch, want)
			}
			if strings.HasSuffix(tc.failure, " rollback") && !rec.readFailureServed {
				t.Fatal("rollback config read failure was not served")
			}
			if tc.failure == "concurrent baseUrl" && rec.latest["baseUrl"] != "https://concurrent.example/v1" {
				t.Fatalf("concurrent base URL was overwritten: %#v", rec.latest)
			}
			if _, err := os.Stat(fake.credPathFor(targetKey) + ".ekd-bak"); err != nil {
				t.Fatalf("recovery backup not preserved: %v", err)
			}
			if _, err := os.Stat(fake.credPathFor(targetKey)); !errors.Is(err, os.ErrNotExist) {
				t.Fatalf("target credential was not removed: %v", err)
			}
			if got := fake.readDiskTokenFor(t, "kimi-code").AccessToken; got != "tok-acc-a-secret-1" {
				t.Fatal("current credential file changed after rollback")
			}
		})
	}
}
