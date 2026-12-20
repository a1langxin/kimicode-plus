package desktop

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
	"time"

	"enhancedkimi/internal/credentials"
)

func setTestAccountOAuthKey(t *testing.T, s *NativeService, vault *credentials.Vault, acc AccountSummary, key string) {
	t.Helper()
	ctx := context.Background()
	row := accountRowForTest(t, ctx, s, acc.UserID)
	var secret storedKimiAccountSecret
	if err := json.Unmarshal(savedAccountSecret(t, ctx, s, vault, acc.ID), &secret); err != nil {
		t.Fatal(err)
	}
	secret.OAuthKey = key
	data, err := json.Marshal(secret)
	if err != nil {
		t.Fatal(err)
	}
	if err := vault.KimiAccountStore().Put(ctx, accountVaultRefForVersion(row.ID, row.CredentialVersion), data); err != nil {
		t.Fatal(err)
	}
	if _, err := s.db.ExecContext(ctx, `UPDATE kimi_accounts SET oauth_key=? WHERE id=?`, key, row.ID); err != nil {
		t.Fatal(err)
	}
}

func TestAccountOAuthCanonicalKey(t *testing.T) {
	for _, tc := range []struct{ key, host, base, want string }{
		{"", "https://auth.kimi.com/", "https://api.kimi.com/coding/v1/", "kimi-code"},
		{"", "https://auth.kimi.ai/", "https://api.kimi.ai/coding/v1/", "kimi-code-env-0e4f99c69cc27850"},
		{"oauth/kimi-code-acc_deadbeef", "https://auth.kimi.ai/", "https://api.kimi.ai/coding/v1/", "kimi-code-env-0e4f99c69cc27850"},
		{"oauth/account-a", "https://auth.kimi.ai", "https://api.kimi.ai/coding/v1", "account-a"},
		{"kimi-code", "https://auth.kimi.ai", "https://api.kimi.ai/coding/v1", "kimi-code"},
		{"kimi-code-env-existing", "", "", "kimi-code-env-existing"},
	} {
		if got := resolveManagedRuntimeOAuthKey(tc.key, tc.host, tc.base); got != tc.want {
			t.Errorf("runtime key for %q %q %q = %q, want %q", tc.key, tc.host, tc.base, got, tc.want)
		}
	}
}

func TestAccountOAuthCanonicalSaving(t *testing.T) {
	ctx := context.Background()
	s, f, _ := newAccountTestService(t)
	a, b := saveTwoTestAccounts(t, s, f)
	for _, id := range []string{a.ID, b.ID} {
		row, err := s.loadAccountRow(ctx, id)
		if err != nil || row.OAuthKey != defaultManagedOAuthKey {
			t.Errorf("saved account %s key = %q, err = %v", id, row.OAuthKey, err)
		}
	}
}

func TestAccountSwitchKimiCode170Migration(t *testing.T) {
	ctx := context.Background()
	s, fake, vault := newAccountTestService(t)
	a, b := saveTwoTestAccounts(t, s, fake)
	for _, acc := range []AccountSummary{a, b} {
		setTestAccountOAuthKey(t, s, vault, acc, "kimi-code-"+acc.ID)
	}
	fake.mu.Lock()
	fake.oauthKey = "kimi-code-" + a.ID
	fake.mu.Unlock()
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != NativeAPI+"/oauth/userinfo" {
			fake.handle(w, r)
			return
		}
		data, _ := os.ReadFile(fake.credPathFor(defaultManagedOAuthKey))
		fields, _ := parseRawTokenFields(data)
		fake.mu.Lock()
		profile, ok := fake.tokens[fields.AccessToken]
		fake.mu.Unlock()
		if !ok {
			writeNativeTestEnvelope(w, map[string]any{"kind": "error", "status": 401})
			return
		}
		writeNativeTestEnvelope(w, map[string]any{"kind": "ok", "userInfo": map[string]any{"userId": profile.UserID}})
	}))
	defer srv.Close()
	s.kap.mu.Lock()
	s.kap.base = srv.URL
	s.kap.mu.Unlock()

	if cred, ok := s.resolveCodeUsageCredential(ctx); !ok || cred.Secret != "tok-acc-a-secret-1" {
		t.Fatal("usage could not find the 1.7.0 runtime credential")
	}
	if _, err := s.accountsSaveCurrent(ctx, nil); err != nil {
		t.Fatal(err)
	}
	for _, acc := range []AccountSummary{b, a} {
		sw, err := s.accountsSwitch(ctx, map[string]any{"id": acc.ID})
		if err != nil || !sw.Switched || sw.Account.UserID != acc.UserID {
			t.Fatalf("switch to %s: %+v, %v", acc.UserID, sw, err)
		}
	}
	key, _, _, _, err := s.readManagedProviderConfig(ctx)
	if err != nil || key != defaultManagedOAuthKey {
		t.Fatalf("config was not healed: %q, %v", key, err)
	}
	for _, acc := range []AccountSummary{a, b} {
		if row := accountRowForTest(t, ctx, s, acc.UserID); row.OAuthKey != defaultManagedOAuthKey {
			t.Errorf("saved key was not migrated for %s: %q", acc.UserID, row.OAuthKey)
		}
	}
}

func TestAccountSaveOAuthLockFailsClosed(t *testing.T) {
	s, f, _ := newAccountTestService(t)
	f.tokens["lock-test"] = AccountProfile{UserID: "locked"}
	f.writeDiskToken(t, "lock-test", "refresh-test", time.Now().Add(time.Hour).Unix())
	lock := s.kimiOAuthLockDir(defaultManagedOAuthKey)
	if err := os.MkdirAll(lock, 0o700); err != nil {
		t.Fatal(err)
	}
	ctx, cancel := context.WithTimeout(context.Background(), time.Second)
	defer cancel()
	if _, err := s.accountsSaveCurrent(ctx, nil); !errors.Is(err, context.DeadlineExceeded) {
		t.Errorf("saved despite refresh lock: %v", err)
	}
	if release, err := s.acquireOAuthRefreshLock(context.Background(), defaultManagedOAuthKey); err == nil {
		release()
		t.Fatal("fresh lock was overwritten")
	} else {
		var native *NativeError
		if !errors.As(err, &native) || native.Code != "OAUTH_LOCK_BUSY" {
			t.Fatalf("expected OAUTH_LOCK_BUSY, got %v", err)
		}
	}
	stale := time.Now().Add(-10 * time.Second)
	if err := os.Chtimes(lock, stale, stale); err != nil {
		t.Fatal(err)
	}
	if _, err := s.accountsSaveCurrent(context.Background(), nil); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(lock); !errors.Is(err, os.ErrNotExist) {
		t.Errorf("stale refresh lock left behind: %v", err)
	}
}

func TestAccountSwitchSharedKeyFailedWriteKeepsBothPrincipals(t *testing.T) {
	ctx := context.Background()
	s, f, v := newAccountTestService(t)
	a, b := saveTwoTestAccounts(t, s, f)
	row := accountRowForTest(t, ctx, s, b.UserID)
	var secret storedKimiAccountSecret
	if err := json.Unmarshal(savedAccountSecret(t, ctx, s, v, b.ID), &secret); err != nil {
		t.Fatal(err)
	}
	secret.OAuthKey = defaultManagedOAuthKey
	before, err := json.Marshal(secret)
	if err != nil {
		t.Fatal(err)
	}
	if err := v.KimiAccountStore().Put(ctx, accountVaultRefForVersion(b.ID, row.CredentialVersion), before); err != nil {
		t.Fatal(err)
	}
	if _, err := s.db.ExecContext(ctx, `UPDATE kimi_accounts SET oauth_key=? WHERE id=?`, secret.OAuthKey, b.ID); err != nil {
		t.Fatal(err)
	}
	s.writeAccountFileHook = func(_ string, _ []byte) error { return errors.New("injected write failure") }
	if _, err := s.accountsSwitch(ctx, map[string]any{"id": b.ID}); err == nil || !strings.Contains(err.Error(), "injected write failure") {
		t.Fatalf("switch did not reach the credential write: %v", err)
	}
	if after := savedAccountSecret(t, ctx, s, v, b.ID); !bytes.Equal(before, after) {
		t.Fatal("failed switch attributed the outgoing credential to the target")
	}
	if profile, _, _ := s.readOfficialUserInfo(ctx); profile == nil || profile.UserID != a.UserID {
		t.Fatal("failed switch did not restore the outgoing principal")
	}
	if _, err := os.Stat(f.credPathFor(defaultManagedOAuthKey) + ".ekd-bak"); !errors.Is(err, os.ErrNotExist) {
		t.Fatalf("backup remains after complete rollback: %v", err)
	}
}

func TestKAPEndpointSkipsWrongInstanceAndReusedPID(t *testing.T) {
	if runtime.GOOS != "windows" {
		t.Skip("Windows live process creation time")
	}
	home := t.TempDir()
	pid := os.Getpid()
	dir := filepath.Join(home, "server", "instances")
	if err := os.MkdirAll(dir, 0o700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(home, "server.token"), []byte("test-token"), 0o600); err != nil {
		t.Fatal(err)
	}
	write := func(port, recordedPID int, host string, heartbeat int64) {
		t.Helper()
		data, _ := json.Marshal(map[string]any{"pid": recordedPID, "host": host, "port": port, "heartbeat_at": heartbeat})
		if err := os.WriteFile(filepath.Join(dir, fmt.Sprint(port)+".json"), data, 0o600); err != nil {
			t.Fatal(err)
		}
	}
	write(8001, pid, "127.0.0.1", time.Now().Add(-time.Hour).Unix())
	write(8002, pid+1, "127.0.0.1", time.Now().Unix())
	write(8003, pid, "192.0.2.1", time.Now().Unix())
	if endpoint, _, err := readKAPEndpoint(home, pid); err == nil {
		t.Errorf("selected foreign or stale instance: %q", endpoint)
	}
	write(8004, pid, "127.0.0.1", time.Now().Unix())
	if endpoint, _, err := readKAPEndpoint(home, pid); err != nil || endpoint != "http://127.0.0.1:8004" {
		t.Errorf("did not select matching live instance: %q, %v", endpoint, err)
	}
	if endpoint, _, err := readKAPEndpointForOrigin(home, "http://127.0.0.1:8001"); err == nil {
		t.Errorf("pinned request accepted stale PID/port record: %q", endpoint)
	}
}
