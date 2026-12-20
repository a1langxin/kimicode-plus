package desktop

import (
	"context"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"net"
	"net/http"
	"net/http/httptest"
	"net/url"
	"path/filepath"
	"strconv"
	"strings"
	"testing"
	"unicode/utf16"

	"github.com/coder/websocket"
)

func TestEncodeWindowsPowerShellCommandRoundTrip(t *testing.T) {
	script := "$ErrorActionPreference = 'Stop'\n" +
		"$procs = @(Get-CimInstance Win32_Process -Filter \"Name = 'Kimi Code.exe'\")\n" +
		"Write-Output '中文路径测试'"
	encoded := EncodeWindowsPowerShellCommand(script)
	raw, err := base64.StdEncoding.DecodeString(encoded)
	if err != nil {
		t.Fatalf("base64 decode failed: %v", err)
	}
	if len(raw)%2 != 0 {
		t.Fatalf("UTF-16LE payload must have even length, got %d", len(raw))
	}
	units := make([]uint16, len(raw)/2)
	for i := range units {
		units[i] = binary.LittleEndian.Uint16(raw[i*2:])
	}
	decoded := string(utf16.Decode(units))
	if decoded != script {
		t.Fatalf("decoded script mismatch:\ngot:  %q\nwant: %q", decoded, script)
	}
}

func TestWindowsNodeTargetMustMatchLoopbackPortAndNodeIdentity(t *testing.T) {
	const valid = "ws://127.0.0.1:12345/00000000-0000-4000-a000-000000000001"
	for _, test := range []struct {
		targets []WindowsCDPTarget
		want    bool
	}{
		{[]WindowsCDPTarget{{Type: "node", WebSocketDebuggerURL: valid}}, true},
		{[]WindowsCDPTarget{{Type: "page", WebSocketDebuggerURL: valid}}, false},
		{[]WindowsCDPTarget{{Type: "node", WebSocketDebuggerURL: valid + "?extra"}}, false},
		{[]WindowsCDPTarget{{Type: "node", WebSocketDebuggerURL: strings.Replace(valid, "12345", "12346", 1)}}, false},
		{[]WindowsCDPTarget{{Type: "node", WebSocketDebuggerURL: strings.Replace(valid, "127.0.0.1", "localhost", 1)}}, false},
		{[]WindowsCDPTarget{{Type: "node", WebSocketDebuggerURL: valid}, {Type: "page"}}, false},
	} {
		endpoint, err := windowsNodeTarget(test.targets, 12345)
		if (err == nil) != test.want || (test.want && endpoint != valid) {
			t.Errorf("targets %+v: got %q (%v)", test.targets, endpoint, err)
		}
	}
}

func TestParseUserAgentVersionsAndWindowsVersionForwarding(t *testing.T) {
	cases := []struct {
		ua           string
		wantApp      string
		wantElectron string
	}{
		{
			ua:           "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) kimi-code-app/1.3.2 Chrome/156.0.8078.49 Electron/45.1.0 Safari/537.36",
			wantApp:      "1.3.2",
			wantElectron: "45.1.0",
		},
		{
			ua:           "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) kimi-code-app/1.3.7 Chrome/156.0.8078.49 Electron/45.1.0 Safari/537.36",
			wantApp:      "1.3.7",
			wantElectron: "45.1.0",
		},
		{
			ua:           "Mozilla/5.0 KimiCode/1.3.7 Electron/45.1.0 Safari/537.36",
			wantApp:      "1.3.7",
			wantElectron: "45.1.0",
		},
		{
			ua:           "Mozilla/5.0 Kimi Code/1.9.9-beta.1 Electron/45.1.0 Safari/537.36",
			wantApp:      "1.9.9-beta.1",
			wantElectron: "45.1.0",
		},
	}
	for _, tc := range cases {
		gotApp, gotElec := ParseUserAgentVersions(tc.ua)
		if gotApp != tc.wantApp || gotElec != tc.wantElectron {
			t.Fatalf("ParseUserAgentVersions(%q) = (%q, %q), want (%q, %q)", tc.ua, gotApp, gotElec, tc.wantApp, tc.wantElectron)
		}
	}

	pairToken := strings.Repeat("p", 48)
	coreMux := http.NewServeMux()
	coreMux.HandleFunc("POST /enhance/v1/pair", func(w http.ResponseWriter, r *http.Request) {
		_ = json.NewEncoder(w).Encode(map[string]any{"sessionToken": "sess-token-123"})
	})
	coreMux.HandleFunc("POST /enhance/v1/desktop/bridge-session", func(w http.ResponseWriter, r *http.Request) {
		_ = json.NewEncoder(w).Encode(map[string]any{"bridgeKey": strings.Repeat("b", 48)})
	})
	coreSrv := httptest.NewServer(coreMux)
	defer coreSrv.Close()

	var cdpPort int
	var evaluatedExpr string
	cdpSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch r.URL.Path {
		case "/json/version":
			_ = json.NewEncoder(w).Encode(WindowsCDPVersion{
				Browser:   "Chrome/156.0.8078.49",
				UserAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) kimi-code-app/1.3.7 Chrome/156.0.8078.49 Electron/45.1.0 Safari/537.36",
			})
		case "/json/list":
			wsURL := "ws://127.0.0.1:" + strconv.Itoa(cdpPort) + "/devtools/page/main-1"
			_ = json.NewEncoder(w).Encode([]WindowsCDPTarget{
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
					ID     int             `json:"id"`
					Method string          `json:"method"`
					Params json.RawMessage `json:"params"`
				}
				if json.Unmarshal(raw, &msg) != nil {
					return
				}
				var resp any
				if msg.Method == "Runtime.evaluate" {
					var p struct {
						Expression string `json:"expression"`
					}
					_ = json.Unmarshal(msg.Params, &p)
					evaluatedExpr = p.Expression
					resp = map[string]any{
						"id": msg.ID,
						"result": map[string]any{
							"result": map[string]any{
								"value": map[string]any{
									"status":    "installed",
									"userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) kimi-code-app/1.3.7 Chrome/156.0.8078.49 Electron/45.1.0 Safari/537.36",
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

	res137, err := AttachWindowsCDP(context.Background(), WindowsCDPAttachOptions{
		DebugPort:    cdpPort,
		HostPID:      5001,
		CoreURL:      coreSrv.URL,
		PairingToken: pairToken,
		Profile:      `C:\Temp\iso-profile`,
	})
	if err != nil {
		t.Fatalf("AttachWindowsCDP 1.3.7 failed: %v", err)
	}
	if res137.AppVersion != "1.3.7" || res137.Electron != "45.1.0" || !res137.Verified || res137.VersionNote != "" {
		t.Fatalf("unexpected 1.3.7 result: %+v", res137)
	}
	if !strings.Contains(evaluatedExpr, `"appVersion":"1.3.7"`) || !strings.Contains(evaluatedExpr, `"electron":"45.1.0"`) {
		t.Fatalf("renderer config missing forwarded appVersion/electron")
	}

	res199, err := AttachWindowsCDP(context.Background(), WindowsCDPAttachOptions{
		DebugPort:          cdpPort,
		HostPID:            5002,
		CoreURL:            coreSrv.URL,
		PairingToken:       pairToken,
		Profile:            `C:\Temp\iso-profile`,
		AppVersionOverride: "1.9.9",
	})
	if err != nil {
		t.Fatalf("AttachWindowsCDP 1.9.9 override failed: %v", err)
	}
	if res199.AppVersion != "1.9.9" || res199.Verified || res199.VersionNote != UnverifiedVersionNote {
		t.Fatalf("unexpected 1.9.9 override result: %+v", res199)
	}
	if !strings.Contains(evaluatedExpr, `"appVersion":"1.9.9"`) {
		t.Fatalf("renderer config missing overridden appVersion 1.9.9")
	}
}

// The Windows main bridge injects through the host's own Electron webContents,
// so it is the only caller that sets windowsMainBridge. It must also hand over
// the runtime record: that is what lets the host renew a session instead of
// failing once the twelve hours are up.
func TestAttachWindowsMainCarriesRuntimePathAndMainBridgeFlag(t *testing.T) {
	listener := newLocalListener(t)
	port := listener.Addr().(*net.TCPAddr).Port
	var evaluatedExpr string
	var srv *httptest.Server
	srv = &httptest.Server{
		Listener: listener,
		Config: &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			switch r.URL.Path {
			case "/json/list":
				_ = json.NewEncoder(w).Encode([]WindowsCDPTarget{{Type: "node", WebSocketDebuggerURL: "ws://127.0.0.1:" + strconv.Itoa(port) + "/00000000-0000-4000-a000-000000000003"}})
				return
			case "/00000000-0000-4000-a000-000000000003":
				conn, err := websocket.Accept(w, r, nil)
				if err != nil {
					return
				}
				// The injected bootstrap source is larger than the library default.
				conn.SetReadLimit(32 << 20)
				defer conn.Close(websocket.StatusNormalClosure, "")
				for {
					_, raw, err := conn.Read(r.Context())
					if err != nil {
						return
					}
					var msg struct {
						ID     int             `json:"id"`
						Method string          `json:"method"`
						Params json.RawMessage `json:"params"`
					}
					if json.Unmarshal(raw, &msg) != nil {
						return
					}
					var resp any
					if msg.Method == "Runtime.evaluate" {
						var p struct {
							Expression string `json:"expression"`
						}
						_ = json.Unmarshal(msg.Params, &p)
						value := any(map[string]any{})
						switch {
						case strings.Contains(p.Expression, "clearTimeout(globalThis.__ekdDeadline)"):
							// The host closed its inspector: stop accepting so the
							// port really becomes unavailable, as a closed one is.
							value = true
							go srv.Listener.Close()
						case strings.Contains(p.Expression, "__ekdDeadline=setTimeout"):
							value = map[string]any{"pid": 6001, "type": "browser", "electron": "45.1.0"}
						case strings.Contains(p.Expression, "appVersion:app.getVersion()"):
							value = map[string]any{"appVersion": "1.3.7", "electron": "45.1.0", "ready": true}
						default:
							evaluatedExpr = p.Expression
							value = map[string]any{"status": "installed", "transport": "main-loopback-rpc", "protocol": 1}
						}
						resp = map[string]any{"id": msg.ID, "result": map[string]any{"result": map[string]any{"value": value}}}
					} else {
						resp = map[string]any{"id": msg.ID, "result": map[string]any{}}
					}
					out, _ := json.Marshal(resp)
					_ = conn.Write(r.Context(), websocket.MessageText, out)
				}
			}
		})},
	}
	srv.Start()
	defer srv.Close()

	dataDir := t.TempDir()
	attached, err := attachWindowsMain(context.Background(), WindowsCDPAttachOptions{
		HostPID: 6001, CoreURL: "http://127.0.0.1:9", PairingToken: strings.Repeat("p", 48), CoreVersion: "0.2.7",
	}, dataDir, port, func(context.Context) error { return nil })
	if err != nil {
		t.Fatalf("attachWindowsMain: %v", err)
	}
	if attached == nil || attached.Status != "installed" {
		t.Fatalf("unexpected attach result: %+v", attached)
	}
	wantRuntime, _ := filepath.Abs(filepath.Join(dataDir, "runtime.json"))
	wantRuntimeJSON, _ := json.Marshal(wantRuntime)
	if !strings.Contains(evaluatedExpr, `"runtimePath":`+string(wantRuntimeJSON)) {
		t.Fatalf("runtime.json path missing from the injected config: %s", evaluatedExpr)
	}
	if !strings.Contains(evaluatedExpr, `"windowsMainBridge":true`) {
		t.Fatalf("windowsMainBridge missing from the injected config: %s", evaluatedExpr)
	}
	if !strings.Contains(evaluatedExpr, `"coreVersion":"0.2.7"`) {
		t.Fatalf("coreVersion missing from the injected config: %s", evaluatedExpr)
	}
}

// A main-bridge attach that fails before its WebSocket handshake must close the
// temporary debugging port it opened. Otherwise 9229 stays listening on the
// client with nothing left to close it.
func TestAttachWindowsMainClosesPortWhenHandshakeFails(t *testing.T) {
	listener := newLocalListener(t)
	port := listener.Addr().(*net.TCPAddr).Port
	closed := make(chan struct{})
	srv := &httptest.Server{
		Listener: listener,
		Config: &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
			switch r.URL.Path {
			case "/json/list":
				// A node target whose WebSocket URL points at this same port, so
				// the dial succeeds only if the test server accepts the upgrade.
				_ = json.NewEncoder(w).Encode([]WindowsCDPTarget{{Type: "node", WebSocketDebuggerURL: "ws://127.0.0.1:" + strconv.Itoa(port) + "/00000000-0000-4000-a000-000000000002"}})
			case "/00000000-0000-4000-a000-000000000002":
				// Refuse the upgrade: the handshake is the step that fails here.
				http.Error(w, "no upgrade", http.StatusBadRequest)
			}
		})},
	}
	srv.Start()
	defer func() {
		srv.Close()
		select {
		case <-closed:
		default:
		}
	}()
	if err := ensureWindowsInspectorClosed(port, 6002, func(context.Context) error { return nil }); err == nil {
		t.Fatal("cleanup claimed success while a refusing endpoint still listened")
	}
	// The port is still open because the endpoint refused the handshake, which is
	// exactly the case that has to be reported rather than hidden.
	if windowsInspectorClosed(port) {
		t.Fatal("test server did not stay open")
	}
	close(closed)
}

// newLocalListener binds an ephemeral loopback port for a test server.
func newLocalListener(t *testing.T) net.Listener {
	t.Helper()
	listener, err := net.Listen("tcp4", "127.0.0.1:0")
	if err != nil {
		t.Fatal(err)
	}
	return listener
}
