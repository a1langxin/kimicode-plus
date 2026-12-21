package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"testing"
	"time"

	"github.com/coder/websocket"
)

func TestWindowsPortRecoveryLaunchFailure(t *testing.T) {
	if len(os.Args) >= 3 && os.Args[len(os.Args)-3] == "--test-port-child" {
		serveRecoveryInspector(t, os.Args[len(os.Args)-2], os.Args[len(os.Args)-1])
		return
	}
	dir := t.TempDir()
	rec, err := json.Marshal(CoreRuntimeRecord{PID: os.Getpid(), URL: "http://127.0.0.1:1234", PairingToken: strings.Repeat("t", 48)})
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "runtime.json"), rec, 0600); err != nil {
		t.Fatal(err)
	}
	inspector, err := PickFreeLoopbackPort()
	if err != nil {
		t.Fatal(err)
	}
	opts := WindowsLaunchOptions{DataDir: dir, KimiHome: dir, KimiExecutable: `C:\Kimi\Kimi Code.exe`, AllowDailyInstance: true, DebugPort: 1234}
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	var child *os.Process
	deps := WindowsLauncherDeps{
		CurrentSID:    func(context.Context) (string, error) { return "test", nil },
		ListProcesses: func(context.Context) ([]WindowsProcessInfo, error) { return nil, nil },
		ListListeners: windowsListListeners,
		VerifyBinary: func(string) (WindowsBinaryInfo, error) {
			return WindowsBinaryInfo{FuseVersion: 1, FuseCount: 9, InspectorFuseOn: true}, nil
		},
		CheckCoreHealth: func(context.Context, CoreRuntimeRecord) bool { return true },
		PickPort:        func() (int, error) { return inspector, nil },
		SpawnDetached:   func(string, []string) (int, error) { t.Fatal("unexpected compatibility launch"); return 0, nil },
		SpawnInspectable: func(_ string, args []string) (*os.Process, error) {
			if !strings.Contains(strings.Join(args, " "), "--inspect=127.0.0.1:"+strconv.Itoa(inspector)) {
				t.Fatal(args)
			}
			p, err := windowsSpawnInspectable(os.Args[0], []string{"-test.run=^TestWindowsPortRecoveryLaunchFailure$", "--", "--test-port-child", dir, strconv.Itoa(inspector)}, dir)
			if err != nil {
				t.Fatal(err)
			}
			child, err = os.FindProcess(p.Pid)
			if err != nil {
				t.Fatal(err)
			}
			cancel()
			return p, nil
		},
	}
	_, err = runWindowsLauncher(ctx, opts, deps, closeRecoveryInspector)
	if !errors.Is(err, context.Canceled) || child == nil {
		t.Fatalf("launch did not reach cancellation: %v", err)
	}
	state, waitErr := child.Wait()
	if waitErr != nil || !state.Success() {
		t.Fatalf("new window did not finish normally: %v %v; launch=%v", state, waitErr, err)
	}
	if _, err := os.Stat(filepath.Join(dir, "closed")); err != nil {
		t.Fatal(err)
	}
}

func serveRecoveryInspector(t *testing.T, dir, port string) {
	listener, err := net.Listen("tcp4", "127.0.0.1:"+port)
	if err != nil {
		t.Fatal(err)
	}
	const path = "/00000000-0000-4000-a000-000000000003"
	closed := make(chan struct{})
	srv := &httptest.Server{Listener: listener, Config: &http.Server{Handler: http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/json/list" {
			_ = json.NewEncoder(w).Encode([]WindowsCDPTarget{{Type: "node", WebSocketDebuggerURL: "ws://127.0.0.1:" + port + path}})
			return
		}
		if r.URL.Path != path {
			http.NotFound(w, r)
			return
		}
		conn, err := websocket.Accept(w, r, nil)
		if err != nil {
			t.Error(err)
			return
		}
		defer conn.CloseNow()
		var msg struct {
			ID     int `json:"id"`
			Params struct {
				Expression string `json:"expression"`
			} `json:"params"`
		}
		_, raw, err := conn.Read(r.Context())
		if err != nil || json.Unmarshal(raw, &msg) != nil || msg.Params.Expression != closeInspectorExpression(os.Getpid()) {
			t.Error("unexpected cleanup request")
			return
		}
		_ = conn.Write(r.Context(), websocket.MessageText, []byte(`{"id":`+strconv.Itoa(msg.ID)+`,"result":{"result":{"value":true}}}`))
		close(closed)
	})}}
	srv.Start()
	defer srv.Close()
	select {
	case <-closed:
		if err := os.WriteFile(filepath.Join(dir, "closed"), nil, 0600); err != nil {
			t.Fatal(err)
		}
	case <-time.After(17 * time.Second):
		t.Fatal("no cleanup received")
	}
}
