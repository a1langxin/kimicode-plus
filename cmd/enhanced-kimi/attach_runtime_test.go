package main

import (
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"sync/atomic"
	"testing"
)

func TestResolveAttachCredentialsPrefersLiveRuntime(t *testing.T) {
	ctx := context.Background()
	staleToken := strings.Repeat("a", 48)
	liveToken := strings.Repeat("b", 48)
	staleURL := "http://127.0.0.1:1"

	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/enhance/v1/health" && r.Header.Get("Authorization") == "Bearer "+liveToken {
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusOK)
			_, _ = w.Write([]byte(`{"status":"OK"}`))
			return
		}
		w.WriteHeader(http.StatusUnauthorized)
	}))
	defer server.Close()

	dir := t.TempDir()
	if gotURL, gotToken := resolveAttachCredentials(ctx, dir, staleURL, staleToken); gotURL != staleURL || gotToken != staleToken {
		t.Fatalf("missing runtime.json did not fall back: %s %s", gotURL, gotToken)
	}

	writeRuntime := func(rawURL, token, version string) {
		t.Helper()
		payload, err := json.Marshal(map[string]any{
			"url": rawURL, "pairingToken": token, "version": version, "pid": os.Getpid(),
		})
		if err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(filepath.Join(dir, "runtime.json"), payload, 0o600); err != nil {
			t.Fatal(err)
		}
	}

	writeRuntime(server.URL, liveToken, "0.2.7")
	if gotURL, gotToken, gotVersion := resolveAttachRuntime(ctx, dir, staleURL, staleToken); gotURL != server.URL || gotToken != liveToken || gotVersion != "0.2.7" {
		t.Fatalf("live runtime.json was not preferred: got (%s, %s, %s), want (%s, %s, 0.2.7)", gotURL, gotToken, gotVersion, server.URL, liveToken)
	}

	writeRuntime("https://remote.example", liveToken, "0.2.7")
	if gotURL, gotToken := resolveAttachCredentials(ctx, dir, staleURL, staleToken); gotURL != staleURL || gotToken != staleToken {
		t.Fatalf("non-loopback runtime.json was accepted: %s", gotURL)
	}

	writeRuntime(server.URL, strings.Repeat("x", 48), "0.2.7")
	if gotURL, gotToken := resolveAttachCredentials(ctx, dir, staleURL, staleToken); gotURL != staleURL || gotToken != staleToken {
		t.Fatalf("unauthorized runtime.json did not fall back: %s", gotURL)
	}
}

func TestResolveAttachRuntimeAlwaysProbesHealthEvenWhenFallbackMatches(t *testing.T) {
	ctx := context.Background()
	token := strings.Repeat("z", 48)

	var healthHits atomic.Int64
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/enhance/v1/health" && r.Header.Get("Authorization") == "Bearer "+token {
			healthHits.Add(1)
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusOK)
			_, _ = w.Write([]byte(`{"status":"OK"}`))
			return
		}
		w.WriteHeader(http.StatusUnauthorized)
	}))
	dir := t.TempDir()
	payload, err := json.Marshal(map[string]any{
		"url":          srv.URL,
		"pairingToken": token,
		"version":      "0.2.10",
		"pid":          os.Getpid(),
	})
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "runtime.json"), payload, 0o600); err != nil {
		t.Fatal(err)
	}

	// Even when CLI fallback matches runtime.json exactly, /enhance/v1/health must be probed.
	gotURL, gotToken, gotVersion := resolveAttachRuntime(ctx, dir, srv.URL, token)
	if gotURL != srv.URL || gotToken != token || gotVersion != "0.2.10" {
		t.Fatalf("live matching runtime.json failed: got (%s, %s, %s)", gotURL, gotToken, gotVersion)
	}
	if healthHits.Load() != 1 {
		t.Fatalf("resolveAttachRuntime skipped /enhance/v1/health probe when fallback matched: hits=%d", healthHits.Load())
	}

	// Once the core exits (server closed) leaving stale runtime.json on disk, matching CLI flags must NOT adopt it.
	srv.Close()
	gotURL, gotToken, gotVersion = resolveAttachRuntime(ctx, dir, srv.URL, token)
	if gotURL != srv.URL || gotToken != token || gotVersion != "" {
		t.Fatalf("dead core stale runtime.json was wrongly adopted: got (%s, %s, %q)", gotURL, gotToken, gotVersion)
	}
}

func TestResolveAttachRuntimeRejectsInvalidHealthProtocol(t *testing.T) {
	ctx := context.Background()
	token := strings.Repeat("h", 48)
	staleURL, staleToken := "http://127.0.0.1:1", strings.Repeat("s", 48)

	for name, body := range map[string]string{
		"empty":         "",
		"html":          `<html><body>OK</body></html>`,
		"missing":       `{"version":"0.2.7"}`,
		"error status":  `{"status":"ERROR"}`,
		"trailing text": `{"status":"OK"} trailing`,
	} {
		t.Run(name, func(t *testing.T) {
			server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
				w.WriteHeader(http.StatusOK)
				_, _ = w.Write([]byte(body))
			}))
			t.Cleanup(server.Close)
			dir := t.TempDir()
			payload, _ := json.Marshal(map[string]any{
				"url": server.URL, "pairingToken": token, "version": "0.2.7", "pid": os.Getpid(),
			})
			if err := os.WriteFile(filepath.Join(dir, "runtime.json"), payload, 0o600); err != nil {
				t.Fatal(err)
			}
			gotURL, gotToken, gotVersion := resolveAttachRuntime(ctx, dir, staleURL, staleToken)
			if gotURL != staleURL || gotToken != staleToken || gotVersion != "" {
				t.Fatalf("invalid health %q was adopted: (%s, %s, %q)", body, gotURL, gotToken, gotVersion)
			}
		})
	}
}

func TestResolveAttachRuntimeValidatesPIDAndPortBeforeCredentials(t *testing.T) {
	ctx := context.Background()
	token := strings.Repeat("p", 48)
	staleURL, staleToken := "http://127.0.0.1:1", strings.Repeat("s", 48)

	t.Run("missing zero and negative pid", func(t *testing.T) {
		var hits atomic.Int64
		server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			hits.Add(1)
			w.Header().Set("Content-Type", "application/json")
			_, _ = w.Write([]byte(`{"status":"OK"}`))
		}))
		t.Cleanup(server.Close)

		for name, pid := range map[string]any{"missing": nil, "zero": 0, "negative": -1} {
			t.Run(name, func(t *testing.T) {
				dir := t.TempDir()
				payload := map[string]any{"url": server.URL, "pairingToken": token, "version": "0.2.7"}
				if pid != nil {
					payload["pid"] = pid
				}
				raw, _ := json.Marshal(payload)
				if err := os.WriteFile(filepath.Join(dir, "runtime.json"), raw, 0o600); err != nil {
					t.Fatal(err)
				}
				gotURL, gotToken, gotVersion := resolveAttachRuntime(ctx, dir, staleURL, staleToken)
				if gotURL != staleURL || gotToken != staleToken || gotVersion != "" {
					t.Fatalf("invalid PID %v was adopted: (%s, %s, %q)", pid, gotURL, gotToken, gotVersion)
				}
			})
		}
		if hits.Load() != 0 {
			t.Fatalf("invalid PID sent %d health request(s) with credentials", hits.Load())
		}
	})

	t.Run("dead pid", func(t *testing.T) {
		var hits atomic.Int64
		server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			hits.Add(1)
			_, _ = w.Write([]byte(`{"status":"OK"}`))
		}))
		t.Cleanup(server.Close)
		if runtime.GOOS != "windows" {
			t.Skip("native PID checks are specific to Windows attach")
		}
		const deadPID = 2147483647
		dir := t.TempDir()
		raw, _ := json.Marshal(map[string]any{
			"url": server.URL, "pairingToken": token, "version": "0.2.7", "pid": deadPID,
		})
		if err := os.WriteFile(filepath.Join(dir, "runtime.json"), raw, 0o600); err != nil {
			t.Fatal(err)
		}
		gotURL, gotToken, gotVersion := resolveAttachRuntime(ctx, dir, staleURL, staleToken)
		if gotURL != staleURL || gotToken != staleToken || gotVersion != "" {
			t.Fatalf("dead PID was adopted: (%s, %s, %q)", gotURL, gotToken, gotVersion)
		}
		if hits.Load() != 0 {
			t.Fatalf("dead PID sent %d health request(s) with credentials", hits.Load())
		}
	})

	t.Run("foreign port owner", func(t *testing.T) {
		if runtime.GOOS != "windows" {
			t.Skip("native port owner checks are specific to Windows attach")
		}
		var hits atomic.Int64
		server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			hits.Add(1)
			_, _ = w.Write([]byte(`{"status":"OK"}`))
		}))
		t.Cleanup(server.Close)

		dir := t.TempDir()
		raw, _ := json.Marshal(map[string]any{
			"url": server.URL, "pairingToken": token, "version": "0.2.7", "pid": os.Getppid(),
		})
		if err := os.WriteFile(filepath.Join(dir, "runtime.json"), raw, 0o600); err != nil {
			t.Fatal(err)
		}
		gotURL, gotToken, gotVersion := resolveAttachRuntime(ctx, dir, staleURL, staleToken)
		if gotURL != staleURL || gotToken != staleToken || gotVersion != "" {
			t.Fatalf("foreign port owner was adopted: (%s, %s, %q)", gotURL, gotToken, gotVersion)
		}
		if hits.Load() != 0 {
			t.Fatalf("foreign port owner received %d health request(s)", hits.Load())
		}
	})

	t.Run("redirect is not followed", func(t *testing.T) {
		var targetHits atomic.Int64
		target := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			targetHits.Add(1)
			_, _ = w.Write([]byte(`{"status":"OK"}`))
		}))
		t.Cleanup(target.Close)
		redirector := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			http.Redirect(w, r, target.URL+"/enhance/v1/health", http.StatusTemporaryRedirect)
		}))
		t.Cleanup(redirector.Close)

		dir := t.TempDir()
		raw, _ := json.Marshal(map[string]any{
			"url": redirector.URL, "pairingToken": token, "version": "0.2.7", "pid": os.Getpid(),
		})
		if err := os.WriteFile(filepath.Join(dir, "runtime.json"), raw, 0o600); err != nil {
			t.Fatal(err)
		}
		gotURL, gotToken, gotVersion := resolveAttachRuntime(ctx, dir, staleURL, staleToken)
		if gotURL != staleURL || gotToken != staleToken || gotVersion != "" {
			t.Fatalf("redirected health response was adopted: (%s, %s, %q)", gotURL, gotToken, gotVersion)
		}
		if targetHits.Load() != 0 {
			t.Fatalf("redirect target received %d request(s)", targetHits.Load())
		}
	})
}
