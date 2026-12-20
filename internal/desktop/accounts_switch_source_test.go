package desktop

import (
	"bytes"
	"context"
	"errors"
	"net/http"
	"os"
	"strings"
	"sync/atomic"
	"testing"
	"time"
)

func TestAccountSwitchSharedSourceWithoutIdentity(t *testing.T) {
	for _, tc := range []struct {
		name       string
		status     int
		concurrent bool
		rollback   bool
	}{
		{name: "unauthorized stays unchanged", status: http.StatusUnauthorized},
		{name: "forbidden stays unchanged", status: http.StatusForbidden},
		{name: "missing stays missing"},
		{name: "unauthorized rolls back", status: http.StatusUnauthorized, rollback: true},
		{name: "missing rolls back", rollback: true},
		{name: "concurrent login after unauthorized", status: http.StatusUnauthorized, concurrent: true},
		{name: "concurrent login after forbidden", status: http.StatusForbidden, concurrent: true},
	} {
		t.Run(tc.name, func(t *testing.T) {
			ctx := context.Background()
			service, fake, vault := newAccountTestService(t)
			accA, accB := saveTwoTestAccounts(t, service, fake)
			beforeA := savedAccountSecret(t, ctx, service, vault, accA.ID)
			beforeB := savedAccountSecret(t, ctx, service, vault, accB.ID)
			path := fake.credPathFor(defaultManagedOAuthKey)
			const outgoing, incoming, concurrent = "tok-acc-a-secret-1", "tok-acc-b-secret-1", "tok-concurrent-login"
			if tc.status == 0 {
				if err := os.Remove(path); err != nil {
					t.Fatal(err)
				}
			}
			if tc.rollback {
				service.hostPIDProvider = func() int { return 9999 }
			}
			fake.mu.Lock()
			fake.tokens[concurrent] = AccountProfile{UserID: "uid-concurrent-login"}
			fake.mu.Unlock()
			var rejections atomic.Int32
			useSwitchTestKAP(t, service, func(w http.ResponseWriter, r *http.Request) {
				if r.URL.Path == NativeAPI+"/oauth/userinfo" && tc.status != 0 {
					data, err := os.ReadFile(path)
					if err != nil {
						t.Error(err)
						w.WriteHeader(http.StatusInternalServerError)
						return
					}
					fields, err := parseRawTokenFields(data)
					if err != nil {
						t.Error(err)
						w.WriteHeader(http.StatusInternalServerError)
						return
					}
					if fields.AccessToken == outgoing {
						rejections.Add(1)
						if tc.concurrent {
							if err := fake.writeDiskTokenFor(defaultManagedOAuthKey, concurrent, "ref-concurrent", time.Now().Add(time.Hour).Unix()); err != nil {
								t.Error(err)
								w.WriteHeader(http.StatusInternalServerError)
								return
							}
						}
						writeNativeTestEnvelope(w, map[string]any{"kind": "error", "status": tc.status, "message": "synthetic rejection"})
						return
					}
				}
				fake.handle(w, r)
			})
			result, err := service.executeAccountSwitch(ctx, accB.ID, false, false, 4242, 0)
			switch {
			case tc.concurrent:
				var native *NativeError
				if !errors.As(err, &native) || native.Code != "ACCOUNT_CREDENTIAL_CONFLICT" || result.Switched {
					t.Errorf("concurrent login: switched = %v, error = %v", result.Switched, err)
				}
				if got := fake.readDiskToken(t).AccessToken; got != concurrent {
					t.Errorf("concurrent credential was overwritten: %q", got)
				}
			case tc.rollback:
				if err == nil || !strings.Contains(err.Error(), "已自动恢复原账号") || result.Switched {
					t.Fatalf("rollback: switched = %v, error = %v", result.Switched, err)
				}
				if tc.status == 0 {
					if _, err := os.Stat(path); !errors.Is(err, os.ErrNotExist) {
						t.Errorf("rollback did not restore absence: %v", err)
					}
				} else if got := fake.readDiskToken(t).AccessToken; got != outgoing {
					t.Errorf("rollback did not restore the rejected credential: %q", got)
				}
			default:
				if err != nil || !result.Switched || result.Account == nil || result.Account.ID != accB.ID {
					t.Fatalf("switch: account = %v, error = %v", result.Account, err)
				}
				if got := fake.readDiskToken(t).AccessToken; got != incoming {
					t.Errorf("target credential not installed: %q", got)
				}
			}
			if tc.status != 0 && rejections.Load() != 1 {
				t.Errorf("source rejection count = %d, want 1", rejections.Load())
			}
			if _, err := os.Stat(path + ".ekd-bak"); !errors.Is(err, os.ErrNotExist) {
				t.Errorf("recovery backup remains: %v", err)
			}
			if !bytes.Equal(savedAccountSecret(t, ctx, service, vault, accA.ID), beforeA) {
				t.Error("outgoing vault credential changed without verification")
			}
			if (tc.concurrent || tc.rollback) && !bytes.Equal(savedAccountSecret(t, ctx, service, vault, accB.ID), beforeB) {
				t.Error("target vault credential changed without commit")
			}
		})
	}
}

func TestAccountSwitchSharedSourceSnapshotBeforeBackup(t *testing.T) {
	for _, tc := range []struct {
		name          string
		status        int
		initialAbsent bool
		replaceWith   string
		remove        bool
	}{
		{name: "missing to new login", initialAbsent: true, replaceWith: `{"access_token":"new-login"}`},
		{name: "missing to empty file", initialAbsent: true},
		{name: "unauthorized to new login", status: http.StatusUnauthorized, replaceWith: `{"access_token":"new-login"}`},
		{name: "forbidden to new login", status: http.StatusForbidden, replaceWith: `{"access_token":"new-login"}`},
		{name: "forbidden to missing", status: http.StatusForbidden, remove: true},
		{name: "valid to new login", status: http.StatusOK, replaceWith: `{"access_token":"new-login"}`},
	} {
		t.Run(tc.name, func(t *testing.T) {
			ctx := context.Background()
			service, fake, _ := newAccountTestService(t)
			if !tc.initialAbsent {
				fake.writeDiskToken(t, "test-source", "test-refresh", time.Now().Add(time.Hour).Unix())
			}
			fake.mu.Lock()
			fake.tokens["test-source"] = AccountProfile{UserID: "uid-source"}
			if tc.status != http.StatusOK {
				fake.failUser = tc.status
			}
			fake.mu.Unlock()
			profile, data, status, _, readErr := service.readSwitchCredentialIdentity(ctx, defaultManagedOAuthKey, func() error { return nil })
			if tc.initialAbsent {
				if !errors.Is(readErr, os.ErrNotExist) {
					t.Fatalf("source should be missing: %v", readErr)
				}
			} else if readErr != nil || status != tc.status || (profile != nil) != (tc.status == http.StatusOK) {
				t.Fatalf("unexpected source verification: profile = %v, status = %d, err = %v", profile, status, readErr)
			}

			path := fake.credPathFor(defaultManagedOAuthKey)
			if tc.remove {
				if err := os.Remove(path); err != nil {
					t.Fatal(err)
				}
			} else if err := writeFileAtomic0600(path, []byte(tc.replaceWith)); err != nil {
				t.Fatal(err)
			}
			tx := &accountSwitchTransaction{service: service, destination: switchProvider{oauthKey: defaultManagedOAuthKey}}
			err := tx.captureOriginalCredential(ctx, data, readErr == nil)
			var native *NativeError
			if !errors.As(err, &native) || native.Code != "ACCOUNT_CREDENTIAL_CONFLICT" || tx.hadOriginal || tx.original != nil {
				t.Errorf("concurrent state was accepted as original: exists = %v, error = %v", tx.hadOriginal, err)
			}
			got, err := os.ReadFile(path)
			if tc.remove {
				if !errors.Is(err, os.ErrNotExist) {
					t.Errorf("concurrent deletion was undone: %v", err)
				}
			} else if err != nil || string(got) != tc.replaceWith {
				t.Errorf("concurrent credential changed: %q, %v", got, err)
			}
		})
	}
}
