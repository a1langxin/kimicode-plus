package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"net/url"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/coder/websocket"
)

func coreHealthTestRecord(serverURL string, pid int) CoreRuntimeRecord {
	return CoreRuntimeRecord{
		URL:          serverURL,
		PairingToken: strings.Repeat("h", 48),
		PID:          pid,
		Version:      "0.2.32",
	}
}

func coreHealthTestListeners(pid int) func(context.Context, int) ([]WindowsPortListener, error) {
	return func(_ context.Context, port int) ([]WindowsPortListener, error) {
		return []WindowsPortListener{{PID: pid, LocalAddress: "127.0.0.1", LocalPort: port}}, nil
	}
}

func coreHealthTestPort(t *testing.T, rawURL string) int {
	t.Helper()
	parsed, err := url.Parse(rawURL)
	if err != nil {
		t.Fatal(err)
	}
	port, err := strconv.Atoi(parsed.Port())
	if err != nil {
		t.Fatal(err)
	}
	return port
}

func TestDefaultCheckCoreHealthUsesEnhanceEndpointAndProtocol(t *testing.T) {
	t.Run("accepts real enhance health response", func(t *testing.T) {
		var hits atomic.Int64
		var gotAuth atomic.Value
		rec := coreHealthTestRecord("", os.Getpid())
		server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			hits.Add(1)
			gotAuth.Store(r.Header.Get("Authorization"))
			if r.URL.Path != "/enhance/v1/health" {
				http.NotFound(w, r)
				return
			}
			w.Header().Set("Content-Type", "application/json")
			_, _ = w.Write([]byte(`{"status":"OK","version":"0.2.32"}`))
		}))
		t.Cleanup(server.Close)
		rec.URL = server.URL

		seenPort := 0
		healthy := defaultCheckCoreHealth(context.Background(), rec, func(_ context.Context, port int) ([]WindowsPortListener, error) {
			seenPort = port
			return coreHealthTestListeners(rec.PID)(context.Background(), port)
		})
		if !healthy {
			t.Fatal("valid /enhance/v1/health response was rejected")
		}
		if hits.Load() != 1 || gotAuth.Load() != "Bearer "+rec.PairingToken {
			t.Fatalf("health request hits=%d auth=%v", hits.Load(), gotAuth.Load())
		}
		if seenPort != coreHealthTestPort(t, server.URL) {
			t.Fatalf("listener check port=%d, want %d", seenPort, coreHealthTestPort(t, server.URL))
		}
	})

	t.Run("rejects legacy health page and non-JSON responses", func(t *testing.T) {
		var legacyHits atomic.Int64
		var healthHits atomic.Int64
		legacy := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			switch r.URL.Path {
			case "/health":
				legacyHits.Add(1)
				w.WriteHeader(http.StatusOK)
				_, _ = w.Write([]byte(`{"status":"OK"}`))
			case "/enhance/v1/health":
				healthHits.Add(1)
				http.NotFound(w, r)
			default:
				http.NotFound(w, r)
			}
		}))
		t.Cleanup(legacy.Close)
		rec := coreHealthTestRecord(legacy.URL, os.Getpid())
		if defaultCheckCoreHealth(context.Background(), rec, coreHealthTestListeners(rec.PID)) {
			t.Fatal("legacy /health response satisfied /enhance/v1/health")
		}
		if legacyHits.Load() != 0 || healthHits.Load() != 1 {
			t.Fatalf("health probe used wrong endpoint: /health hits=%d /enhance/v1/health hits=%d", legacyHits.Load(), healthHits.Load())
		}

		for name, body := range map[string]string{
			"html":          `<html><body>OK</body></html>`,
			"empty":         ``,
			"missing":       `{"version":"0.2.32"}`,
			"error status":  `{"status":"ERROR"}`,
			"trailing text": `{"status":"OK"} trailing`,
		} {
			t.Run(name, func(t *testing.T) {
				server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
					w.WriteHeader(http.StatusOK)
					_, _ = w.Write([]byte(body))
				}))
				t.Cleanup(server.Close)
				rec := coreHealthTestRecord(server.URL, os.Getpid())
				if defaultCheckCoreHealth(context.Background(), rec, coreHealthTestListeners(rec.PID)) {
					t.Fatalf("invalid health protocol %q was accepted", body)
				}
			})
		}
	})

	t.Run("does not follow redirects with credentials", func(t *testing.T) {
		var redirectedHits atomic.Int64
		target := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			redirectedHits.Add(1)
			w.Header().Set("Content-Type", "application/json")
			_, _ = w.Write([]byte(`{"status":"OK"}`))
		}))
		t.Cleanup(target.Close)
		redirector := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			http.Redirect(w, r, target.URL+"/enhance/v1/health", http.StatusTemporaryRedirect)
		}))
		t.Cleanup(redirector.Close)
		rec := coreHealthTestRecord(redirector.URL, os.Getpid())
		if defaultCheckCoreHealth(context.Background(), rec, coreHealthTestListeners(rec.PID)) {
			t.Fatal("redirected health response was accepted")
		}
		if redirectedHits.Load() != 0 {
			t.Fatalf("redirect target received %d request(s)", redirectedHits.Load())
		}
	})
}

func TestDefaultCheckCoreHealthValidatesPIDAndPortBeforeCredentials(t *testing.T) {
	newHealthServer := func(t *testing.T) (*httptest.Server, *atomic.Int64, *atomic.Value) {
		t.Helper()
		var hits atomic.Int64
		var gotAuth atomic.Value
		server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			hits.Add(1)
			gotAuth.Store(r.Header.Get("Authorization"))
			if r.URL.Path != "/enhance/v1/health" {
				http.NotFound(w, r)
				return
			}
			w.Header().Set("Content-Type", "application/json")
			_, _ = w.Write([]byte(`{"status":"OK"}`))
		}))
		t.Cleanup(server.Close)
		return server, &hits, &gotAuth
	}

	t.Run("missing zero or negative pid is rejected before credentials", func(t *testing.T) {
		server, hits, gotAuth := newHealthServer(t)
		previous := coreProcessAlive
		aliveCalls := 0
		coreProcessAlive = func(context.Context, int) bool {
			aliveCalls++
			return true
		}
		t.Cleanup(func() { coreProcessAlive = previous })
		missingPID := CoreRuntimeRecord{URL: server.URL, PairingToken: strings.Repeat("h", 48)}
		for name, rec := range map[string]CoreRuntimeRecord{
			"missing":  missingPID,
			"zero":     coreHealthTestRecord(server.URL, 0),
			"negative": coreHealthTestRecord(server.URL, -1),
		} {
			listCalls := 0
			healthy := defaultCheckCoreHealth(context.Background(), rec, func(context.Context, int) ([]WindowsPortListener, error) {
				listCalls++
				return nil, nil
			})
			if healthy || aliveCalls != 0 || listCalls != 0 || hits.Load() != 0 {
				t.Fatalf("%s PID healthy=%v aliveCalls=%d listCalls=%d hits=%d", name, healthy, aliveCalls, listCalls, hits.Load())
			}
		}
		if gotAuth.Load() != nil {
			t.Fatalf("missing PID sent Authorization header %v", gotAuth.Load())
		}
	})

	t.Run("dead pid is rejected before credentials", func(t *testing.T) {
		server, hits, _ := newHealthServer(t)
		rec := coreHealthTestRecord(server.URL, os.Getpid())
		previous := coreProcessAlive
		coreProcessAlive = func(context.Context, int) bool { return false }
		t.Cleanup(func() { coreProcessAlive = previous })
		listCalls := 0
		healthy := defaultCheckCoreHealth(context.Background(), rec, func(context.Context, int) ([]WindowsPortListener, error) {
			listCalls++
			return nil, nil
		})
		if healthy || listCalls != 0 || hits.Load() != 0 {
			t.Fatalf("dead PID healthy=%v listCalls=%d hits=%d", healthy, listCalls, hits.Load())
		}
	})

	t.Run("wrong port owner is rejected before credentials", func(t *testing.T) {
		server, hits, _ := newHealthServer(t)
		rec := coreHealthTestRecord(server.URL, os.Getpid())
		healthy := defaultCheckCoreHealth(context.Background(), rec, coreHealthTestListeners(rec.PID+1))
		if healthy || hits.Load() != 0 {
			t.Fatalf("foreign port owner healthy=%v hits=%d", healthy, hits.Load())
		}
	})

	t.Run("listener lookup failure is rejected before credentials", func(t *testing.T) {
		server, hits, _ := newHealthServer(t)
		rec := coreHealthTestRecord(server.URL, os.Getpid())
		healthy := defaultCheckCoreHealth(context.Background(), rec, func(context.Context, int) ([]WindowsPortListener, error) {
			return nil, errors.New("listener lookup failed")
		})
		if healthy || hits.Load() != 0 {
			t.Fatalf("listener lookup failure healthy=%v hits=%d", healthy, hits.Load())
		}
	})
}

func TestAttachWindowsCDPAndRunWindowsLauncherEndToEnd(t *testing.T) {
	// 1. Mock Core server handling /enhance/v1/health, /enhance/v1/pair, /enhance/v1/desktop/bridge-session.
	pairToken := strings.Repeat("p", 48)
	coreMux := http.NewServeMux()
	coreMux.HandleFunc("GET /enhance/v1/health", func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") != "Bearer "+pairToken {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		_, _ = w.Write([]byte(`{"status":"OK","version":"0.2.0"}`))
	})
	coreMux.HandleFunc("POST /enhance/v1/pair", func(w http.ResponseWriter, r *http.Request) {
		_ = json.NewEncoder(w).Encode(map[string]any{"sessionToken": "sess-token-123"})
	})
	coreMux.HandleFunc("POST /enhance/v1/desktop/bridge-session", func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") != "Bearer sess-token-123" {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		_ = json.NewEncoder(w).Encode(map[string]any{"bridgeKey": strings.Repeat("b", 48)})
	})
	coreSrv := httptest.NewServer(coreMux)
	defer coreSrv.Close()
	parsedCore, _ := url.Parse(coreSrv.URL)
	corePort, _ := strconv.Atoi(parsedCore.Port())

	// 2. Mock Chromium CDP server serving /json/version, /json/list, and page WS.
	var cdpPort int
	var gotMethods []string
	var cdpSrv *httptest.Server
	cdpSrv = httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/json/version":
			_ = json.NewEncoder(w).Encode(WindowsCDPVersion{
				Browser:   "Chrome/134.0.0.0",
				UserAgent: "Mozilla/5.0 KimiCode/1.3.7 Electron/45.1.0 Safari/537.36",
			})
		case "/json/list":
			wsURL := "ws://127.0.0.1:" + strconv.Itoa(cdpPort) + "/devtools/page/main-1"
			_ = json.NewEncoder(w).Encode([]WindowsCDPTarget{
				{ID: "overlay", Type: "page", URL: "app://renderer/browser-overlay", WebSocketDebuggerURL: "ws://127.0.0.1:" + strconv.Itoa(cdpPort) + "/devtools/page/ov"},
				{ID: "main-1", Type: "page", URL: "app://renderer/sessions/s1", WebSocketDebuggerURL: wsURL},
			})
		case "/devtools/page/main-1":
			if r.Header.Get("Origin") != "" {
				http.Error(w, "browser origin rejected", http.StatusForbidden)
				return
			}
			conn, err := websocket.Accept(w, r, nil)
			if err != nil {
				return
			}
			conn.SetReadLimit(32 << 20)
			defer conn.Close(websocket.StatusNormalClosure, "")
			for {
				_, raw, err := conn.Read(r.Context())
				if err != nil {
					return
				}
				var msg struct {
					ID     int    `json:"id"`
					Method string `json:"method"`
				}
				if json.Unmarshal(raw, &msg) != nil {
					return
				}
				gotMethods = append(gotMethods, msg.Method)
				var resp any
				if msg.Method == "Runtime.evaluate" {
					resp = map[string]any{
						"id": msg.ID,
						"result": map[string]any{
							"result": map[string]any{
								"value": map[string]any{
									"status":        "installed",
									"userAgent":     "Mozilla/5.0 KimiCode/1.3.7 Electron/45.1.0",
									"serverVersion": "1.3.7",
								},
							},
						},
					}
				} else {
					resp = map[string]any{"id": msg.ID, "result": map[string]any{}}
				}
				out, _ := json.Marshal(resp)
				_ = conn.Write(r.Context(), websocket.MessageText, out)
			}
		}
	}))
	defer cdpSrv.Close()
	parsedCDP, _ := url.Parse(cdpSrv.URL)
	cdpPort, _ = strconv.Atoi(parsedCDP.Port())

	// 3. Prepare dataDir with existing running core runtime.json so launcher reuses it!
	dataDir := t.TempDir()
	runtimeJSON, _ := json.Marshal(CoreRuntimeRecord{
		URL:          coreSrv.URL,
		PairingToken: pairToken,
		PID:          os.Getpid(),
		Version:      "0.2.0",
	})
	if err := os.WriteFile(filepath.Join(dataDir, "runtime.json"), runtimeJSON, 0o600); err != nil {
		t.Fatal(err)
	}

	sid := "S-1-5-21-1000-2000-1001"
	kimiExe := `C:\Users\Alice\AppData\Local\Programs\Kimi Code\Kimi Code.exe`
	started := time.Now().UTC().Format(time.RFC3339Nano)
	spawnedKimi := false

	res, err := RunWindowsLauncher(context.Background(), WindowsLaunchOptions{
		DataDir:            dataDir,
		KimiExecutable:     kimiExe,
		Executable:         `C:\Tools\enhanced-kimi.exe`,
		AllowDailyInstance: true,
	}, WindowsLauncherDeps{
		CurrentSID: func(context.Context) (string, error) { return sid, nil },
		VerifyBinary: func(string) (WindowsBinaryInfo, error) {
			return WindowsBinaryInfo{Arch: "amd64", ElectronPresent: true, FuseVersion: 1, FuseCount: 9, InspectorFuseOn: true}, nil
		},
		PickPort: func() (int, error) { return cdpPort, nil },
		SpawnDetached: func(exe string, args []string) (int, error) {
			if exe != kimiExe {
				t.Fatalf("core should be reused, not spawned: %s %v", exe, args)
			}
			spawnedKimi = true
			return 4444, nil
		},
		ListProcesses: func(context.Context) ([]WindowsProcessInfo, error) {
			if !spawnedKimi {
				return nil, nil
			}
			return []WindowsProcessInfo{{
				PID:         4444,
				OwnerSID:    sid,
				Executable:  kimiExe,
				CommandLine: `"` + kimiExe + `" --remote-debugging-port=` + strconv.Itoa(cdpPort) + ` --remote-debugging-address=127.0.0.1`,
				Started:     started,
			}}, nil
		},
		ListListeners: func(_ context.Context, port int) ([]WindowsPortListener, error) {
			if port == corePort {
				return []WindowsPortListener{{PID: os.Getpid(), LocalAddress: "127.0.0.1", LocalPort: port}}, nil
			}
			return []WindowsPortListener{{PID: 4444, LocalAddress: "127.0.0.1", LocalPort: cdpPort}}, nil
		},
		ListConnections: func(context.Context, int) ([]WindowsTCPConnection, error) {
			// Simulate one foreign debug client PID 9876 to prove diagnostics alert is populated.
			return []WindowsTCPConnection{
				{PID: 4444, LocalAddress: "127.0.0.1", LocalPort: cdpPort, RemoteAddress: "127.0.0.1", RemotePort: 61111, State: "Established"},
				{PID: 9876, LocalAddress: "127.0.0.1", LocalPort: 61111, RemoteAddress: "127.0.0.1", RemotePort: cdpPort, State: "Established"},
			}, nil
		},
		SelfPID:      func() int { return 1234 },
		PollInterval: 10 * time.Millisecond,
	})
	if err != nil {
		t.Fatalf("RunWindowsLauncher failed: %v", err)
	}
	if !res.CoreReused || res.KimiReused || res.KimiPID != 4444 || res.DebugPort != cdpPort {
		t.Fatalf("unexpected launcher result: %+v", res)
	}
	if res.Attach == nil || res.Attach.Status != "installed" || res.Attach.Transport != "windows-cdp-loopback" || !res.Attach.Verified {
		t.Fatalf("unexpected attach result: %+v", res.Attach)
	}
	if !strings.Contains(res.Attach.DebugPortWarning, "PID 9876") {
		t.Fatalf("expected foreign debug client alert, got %q", res.Attach.DebugPortWarning)
	}
	if lease := ReadWindowsLauncherState(dataDir); lease == nil || lease.PID != 4444 || lease.DebugPort != cdpPort {
		t.Fatalf("launcher lease was not saved: %+v", lease)
	}
	if state := ReadAttachState(dataDir); state == nil || state["debugPortWarning"] == "" {
		t.Fatalf("attach-state.json missing debugPortWarning: %+v", state)
	}
	wantMethods := "Runtime.enable,Page.enable,Runtime.evaluate,Page.addScriptToEvaluateOnNewDocument"
	if strings.Join(gotMethods, ",") != wantMethods {
		t.Fatalf("unexpected CDP call sequence: got %v, want %s", gotMethods, wantMethods)
	}
}
