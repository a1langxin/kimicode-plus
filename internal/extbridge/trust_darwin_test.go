//go:build darwin

package extbridge

import (
	"context"
	"errors"
	"path/filepath"
	"strings"
	"testing"
)

func TestDarwinTrustHelpers(t *testing.T) {
	if got := parseDarwinKeychainPath("    \"/Users/demo/Library/Keychains/login.keychain-db\"\n"); got != "/Users/demo/Library/Keychains/login.keychain-db" {
		t.Fatalf("parseDarwinKeychainPath = %q", got)
	}
	if got := parseDarwinKeychainPath("\"/Library/Keychains/System.keychain\"\n"); got != "" {
		t.Fatalf("expected System.keychain to be ignored, got %q", got)
	}
	if !isDarwinSecurityCancel("SecTrustSettingsSetTrustSettings: The authorization was canceled by the user.") {
		t.Fatalf("expected macOS user cancel text to be classified as cancel")
	}
	if !isDarwinSecurityCancel("execution error: User canceled. (-128)") {
		t.Fatalf("expected -128 cancel to be classified as cancel")
	}
	if isDarwinSecurityCancel("SecTrustSettingsSetTrustSettings: The authorization was denied since no user interaction was possible.") {
		t.Fatalf("expected -60007 interaction denied NOT to be classified as user cancel")
	}
	if !isDarwinSecurityNotFound("SecTrustSettingsRemoveTrustSettings: The specified Trust Settings Record was not found.") {
		t.Fatalf("expected missing trust record to be classified as not found")
	}
	if !isDarwinSecurityNotFound("SecTrustSettingsRemoveTrustSettings: No Trust Settings were found.") {
		t.Fatalf("expected macOS -25263 'No Trust Settings were found.' to be classified as not found")
	}
}

func TestDarwinInstallCATrustAndApplySystemProxyPreflightAndRollback(t *testing.T) {
	profile := KimiCodeProfile()
	pacURL := "http://127.0.0.1:28767" + profile.CanonicalPACPath
	services := []string{"Wi-Fi"}

	makeCertFile := func(t *testing.T) string {
		t.Helper()
		dir := t.TempDir()
		ca := newCAStore(dir, profile)
		if _, _, _, err := ca.ensureCA(); err != nil {
			t.Fatalf("ensureCA: %v", err)
		}
		return ca.certPath()
	}

	t.Run("preflight failure skips CA install", func(t *testing.T) {
		certPath := makeCertFile(t)
		world := newFakeDarwinProxy(services, map[string]darwinServiceSetting{
			"Wi-Fi": {url: "", enabled: false},
		})
		world.readErrs["Wi-Fi"] = errors.New("networksetup failed")
		dir := t.TempDir()
		installCalls := 0
		uninstallCalls := 0
		conflict, err := installCATrustAndApplySystemProxyAt(
			context.Background(),
			profile,
			certPath,
			filepath.Join(dir, "state"),
			pacURL,
			filepath.Join(dir, "lease.json"),
			world.runtime(),
			func(context.Context, string) error {
				installCalls++
				return nil
			},
			func(context.Context, string, string) error {
				uninstallCalls++
				return nil
			},
		)
		if conflict || err == nil || err.Error() != "sysproxy_read_failed" {
			t.Fatalf("got conflict=%v err=%v, want conflict=false err=sysproxy_read_failed", conflict, err)
		}
		if installCalls != 0 || uninstallCalls != 0 {
			t.Fatalf("installCalls=%d uninstallCalls=%d, want 0/0", installCalls, uninstallCalls)
		}
	})

	t.Run("third-party PAC conflict installs CA and reports conflict", func(t *testing.T) {
		certPath := makeCertFile(t)
		world := newFakeDarwinProxy(services, map[string]darwinServiceSetting{
			"Wi-Fi": {url: "https://corp.example/office.pac", enabled: true},
		})
		dir := t.TempDir()
		installCalls := 0
		uninstallCalls := 0
		conflict, err := installCATrustAndApplySystemProxyAt(
			context.Background(),
			profile,
			certPath,
			filepath.Join(dir, "state"),
			pacURL,
			filepath.Join(dir, "lease.json"),
			world.runtime(),
			func(context.Context, string) error {
				installCalls++
				return nil
			},
			func(context.Context, string, string) error {
				uninstallCalls++
				return nil
			},
		)
		if !conflict || err != nil {
			t.Fatalf("got conflict=%v err=%v, want conflict=true err=nil", conflict, err)
		}
		if installCalls != 1 || uninstallCalls != 0 {
			t.Fatalf("installCalls=%d uninstallCalls=%d, want 1/0", installCalls, uninstallCalls)
		}
	})

	t.Run("PAC apply failure rolls back newly installed CA", func(t *testing.T) {
		certPath := makeCertFile(t)
		wantSHA1 := darwinCertSHA1Hex(certPath)
		if !hex40.MatchString(wantSHA1) {
			t.Fatalf("darwinCertSHA1Hex = %q, want 40-char hex", wantSHA1)
		}
		world := newFakeDarwinProxy(services, map[string]darwinServiceSetting{
			"Wi-Fi": {url: "", enabled: false},
		})
		world.failCommand = "/usr/sbin/networksetup -setautoproxystate " + shellQuote("Wi-Fi") + " on"
		dir := t.TempDir()
		installCalls := 0
		var rollbackPath, rollbackSHA1 string
		conflict, err := installCATrustAndApplySystemProxyAt(
			context.Background(),
			profile,
			certPath,
			filepath.Join(dir, "state"),
			pacURL,
			filepath.Join(dir, "lease.json"),
			world.runtime(),
			func(context.Context, string) error {
				installCalls++
				return nil
			},
			func(_ context.Context, path, sha1Hex string) error {
				rollbackPath = path
				rollbackSHA1 = sha1Hex
				return nil
			},
		)
		if conflict || err == nil || !strings.Contains(err.Error(), "sysproxy_apply_failed") {
			t.Fatalf("got conflict=%v err=%v, want sysproxy_apply_failed", conflict, err)
		}
		if installCalls != 1 {
			t.Fatalf("installCalls = %d, want 1", installCalls)
		}
		if rollbackPath != certPath || rollbackSHA1 != wantSHA1 {
			t.Fatalf("rollback = (%q, %q), want (%q, %q)", rollbackPath, rollbackSHA1, certPath, wantSHA1)
		}
	})
}

func cloneDarwinState(in map[string]darwinServiceSetting) map[string]darwinServiceSetting {
	out := make(map[string]darwinServiceSetting, len(in))
	for service, setting := range in {
		out[service] = setting
	}
	return out
}
