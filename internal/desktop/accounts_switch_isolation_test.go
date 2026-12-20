package desktop

import (
	"bytes"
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
	"time"
)

func useSwitchTestKAP(t *testing.T, service *NativeService, handler http.HandlerFunc) {
	t.Helper()
	srv := httptest.NewServer(handler)
	t.Cleanup(srv.Close)
	service.kap.mu.Lock()
	service.kap.base = srv.URL
	service.kap.mu.Unlock()
}

func TestAccountSwitchConfigRollbackRestoresAbsentFields(t *testing.T) {
	for _, withOAuth := range []bool{true, false} {
		name := "no OAuth object"
		if withOAuth {
			name = "missing OAuth fields"
		}
		t.Run(name, func(t *testing.T) {
			service, fake, vault := newAccountTestService(t)
			_, accB := saveTwoTestAccounts(t, service, fake)
			setTestAccountOAuthKey(t, service, vault, accB, "account-b")
			original := map[string]any{"type": "kimi", "custom": "old"}
			want := map[string]any{"type": "kimi", "custom": "concurrent"}
			if withOAuth {
				original["oauth"] = map[string]any{"custom": "old"}
				want["oauth"] = map[string]any{"custom": "concurrent"}
			}
			latest := original
			var mu sync.Mutex
			posts, readbacks := 0, 0
			useSwitchTestKAP(t, service, func(w http.ResponseWriter, r *http.Request) {
				if r.URL.Path != NativeAPI+"/config" {
					fake.handle(w, r)
					return
				}
				mu.Lock()
				defer mu.Unlock()
				if r.Method == http.MethodGet {
					if posts == 2 {
						readbacks++
					}
					writeSwitchConfigEnvelope(w, latest)
					return
				}
				var request struct{ Providers map[string]map[string]any }
				if err := json.NewDecoder(r.Body).Decode(&request); err != nil {
					http.Error(w, "bad test request", http.StatusBadRequest)
					return
				}
				posts++
				latest = request.Providers[defaultManagedProviderID]
				if posts == 1 {
					latest["custom"] = "concurrent"
					if withOAuth {
						latest["oauth"].(map[string]any)["custom"] = "concurrent"
					}
					http.Error(w, "injected error after applying switch config", http.StatusInternalServerError)
					return
				}
				writeNativeTestEnvelope(w, map[string]any{"ok": true})
			})
			key, err := switchAccountForConfigTest(t, service, fake, accB)
			if err == nil || !strings.Contains(err.Error(), "已自动恢复原账号") {
				t.Fatalf("switch error = %v", err)
			}
			mu.Lock()
			defer mu.Unlock()
			if posts != 2 || !reflect.DeepEqual(latest, want) || readbacks == 0 {
				t.Fatalf("rollback config = %#v, want %#v; POSTs = %d; readbacks = %d", latest, want, posts, readbacks)
			}
			assertSwitchRollbackFiles(t, fake, key)
		})
	}
}

func TestAccountSwitchConcurrentCredentialIsNeverMisbound(t *testing.T) {
	for _, stage := range []string{"before verification", "during verification", "after verification", "before commit", "unknown identity", "verified target refresh"} {
		t.Run(stage, func(t *testing.T) {
			ctx := context.Background()
			service, fake, vault := newAccountTestService(t)
			_, accB := saveTwoTestAccounts(t, service, fake)
			before := savedAccountSecret(t, ctx, service, vault, accB.ID)
			rowBefore := accountRowForTest(t, ctx, service, accB.UserID)
			const target, concurrent = "tok-acc-b-secret-1", "tok-concurrent"
			fake.mu.Lock()
			if stage == "verified target refresh" {
				fake.rotateNext[target] = concurrent
			} else if stage != "unknown identity" {
				fake.tokens[concurrent] = AccountProfile{UserID: "uid-third-party"}
			}
			fake.mu.Unlock()
			writeConcurrent := func() error {
				return fake.writeDiskTokenFor(defaultManagedOAuthKey, concurrent, "ref-concurrent", time.Now().Add(time.Hour).Unix())
			}
			var once sync.Once
			useSwitchTestKAP(t, service, func(w http.ResponseWriter, r *http.Request) {
				if r.URL.Path == NativeAPI+"/oauth/userinfo" {
					data, _ := os.ReadFile(fake.credPathFor(defaultManagedOAuthKey))
					fields, _ := parseRawTokenFields(data)
					if fields.AccessToken != target {
						fake.handle(w, r)
						return
					}
					if stage == "before verification" || stage == "unknown identity" {
						once.Do(func() {
							if err := writeConcurrent(); err != nil {
								t.Error(err)
							}
						})
					}
					if stage == "during verification" {
						response := httptest.NewRecorder()
						fake.handle(response, r)
						once.Do(func() {
							if err := writeConcurrent(); err != nil {
								t.Error(err)
							}
						})
						maps.Copy(w.Header(), response.Header())
						w.WriteHeader(response.Code)
						_, _ = w.Write(response.Body.Bytes())
						return
					}
				}
				fake.handle(w, r)
			})
			service.hostPIDProvider = func() int {
				if stage == "after verification" || stage == "before commit" {
					if err := writeConcurrent(); err != nil {
						t.Fatal(err)
					}
				}
				if stage == "before commit" {
					return 4242
				}
				return 9999
			}
			key, err := switchAccountForConfigTest(t, service, fake, accB)
			if err == nil {
				t.Fatal("expected failed switch")
			}
			after := savedAccountSecret(t, ctx, service, vault, accB.ID)
			access := fake.readDiskTokenFor(t, key).AccessToken
			_, backupErr := os.Stat(fake.credPathFor(key) + ".ekd-bak")
			if stage == "verified target refresh" {
				if access != "tok-acc-a-secret-1" || !bytes.Contains(after, []byte(concurrent)) || !errors.Is(backupErr, os.ErrNotExist) || !strings.Contains(err.Error(), "已自动恢复原账号") {
					t.Fatalf("verified refresh was lost: disk = %q, backup = %v, switch = %v", access, backupErr, err)
				}
				return
			}
			rowAfter := accountRowForTest(t, ctx, service, accB.UserID)
			if access != concurrent || !bytes.Equal(before, after) || rowBefore != rowAfter || backupErr != nil || !strings.Contains(err.Error(), "凭据") || strings.Contains(err.Error(), "已自动恢复原账号") {
				t.Fatalf("concurrent credential mishandled: disk = %q, vault unchanged = %v, row unchanged = %v, backup = %v, switch = %v", access, bytes.Equal(before, after), rowBefore == rowAfter, backupErr, err)
			}
		})
	}
}
