package desktop

import (
	"context"
	"encoding/binary"
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"path/filepath"
	"sync/atomic"
	"testing"
	"time"
)

func TestWindowsPortRecoveryLoopback(t *testing.T) {
	home := t.TempDir()
	if _, err := windowsLastInputTick(); err != nil {
		t.Fatalf("desktop input clock: %v", err)
	}
	var approved, active atomic.Bool
	var pages atomic.Int32
	srv := kapServer(t, func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet || r.URL.Query().Get("page_size") != "100" {
			t.Errorf("unexpected request: %s %s", r.Method, r.URL)
			http.Error(w, "unexpected request", http.StatusBadRequest)
			return
		}
		page := pages.Add(1)
		switch r.URL.Query().Get("page_token") {
		case "":
			activity := "idle"
			if active.Load() {
				activity = "running"
			}
			writeNativeTestEnvelope(w, map[string]any{"items": []any{map[string]any{"id": "one", "activity": activity}}, "has_more": true, "next_page_token": "more"})
		case "more":
			if page == 8 {
				active.Store(true)
				time.Sleep(1100 * time.Millisecond)
			}
			if page == 13 {
				active.Store(true)
				time.Sleep(100 * time.Millisecond)
			}
			pending := "approval"
			if approved.Load() {
				pending = "none"
			}
			writeNativeTestEnvelope(w, map[string]any{"items": []any{map[string]any{"id": "two", "activity": "idle", "pending_interaction": pending}}, "has_more": false})
		default:
			t.Errorf("unknown page: %s", r.URL)
		}
	})
	port := portOf(t, srv)
	pid := os.Getpid()
	owner, name, err := windowsInspectorOwner(t.Context(), port)
	if err != nil || owner.PID != pid || owner.Started == "" || name != filepath.Base(os.Args[0]) || pages.Load() != 0 {
		t.Fatalf("listener discovery: %+v %q %v requests=%d", owner, name, err, pages.Load())
	}
	writeInstance(t, home, "local.json", port, "test-only")
	instance, err := json.Marshal(kapInstance{PID: pid, Host: "127.0.0.1", Port: port, HeartbeatAt: time.Now().UnixMilli()})
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(home, "server", "instances", "local.json"), instance, 0600); err != nil {
		t.Fatal(err)
	}
	if _, err := confirmReopenIdle(t.Context(), home, pid+1, nil); err == nil || pages.Load() != 0 {
		t.Fatal("accepted an unrelated service")
	}
	if _, err := confirmReopenIdle(t.Context(), home, pid, nil); !errors.Is(err, errReopenSessionsBusy) || pages.Load() != 2 {
		t.Fatalf("expected second-page approval to block reopening, got %v after %d pages", err, pages.Load())
	}
	approved.Store(true)
	if _, err := confirmReopenIdle(t.Context(), home, pid, nil); err != nil || pages.Load() != 4 {
		t.Fatalf("expected all pages to be idle, got %v after %d pages", err, pages.Load())
	}
	cfg := AttachConfig{DataDir: t.TempDir(), KimiHome: home, Executable: "test-core.exe"}
	s := &NativeService{ctx: t.Context(), kap: NewKAPClient(home)}
	proc := WindowsProcessInfo{PID: pid, Started: owner.Started}
	quits := 0
	ops := windowsPortRecoveryOps{
		owner: func(context.Context, int) (windowsAttachTarget, string, error) {
			return windowsAttachTarget{PID: pid + 1, Started: "foreign"}, "test.exe", nil
		},
		lastInput: func() (uint32, error) { return 123, nil },
		idle:      confirmReopenIdle,
		validate:  func(context.Context, WindowsProcessInfo) error { return nil },
		quit:      func(WindowsProcessInfo) error { quits++; return errors.New("unexpected quit") },
	}
	for range 2 {
		s.resolvePortConflict(t.Context(), cfg, proc, ops)
	}
	if !active.Load() || pages.Load() != 8 || quits != 0 || s.portRecovery.State != "unknown" {
		t.Fatalf("stale first page: pages=%d quits=%d report=%+v", pages.Load(), quits, s.portRecovery)
	}
	s.resolvePortConflict(t.Context(), cfg, proc, ops)
	if pages.Load() != 9 || quits != 0 || s.portRecovery.State != "busy" {
		t.Fatalf("activity not observed on retry: %+v", s.portRecovery)
	}
	active.Store(false)
	s.resolvePortConflict(t.Context(), cfg, proc, ops)
	if !active.Load() || pages.Load() != 14 || quits != 0 || s.portRecovery.State != "busy" {
		t.Fatalf("new activity on the first page: pages=%d quits=%d report=%+v", pages.Load(), quits, s.portRecovery)
	}
	srv.Close()
	if _, _, err := windowsInspectorOwner(t.Context(), port); err == nil {
		t.Fatal("stale listener after release")
	}
}

func TestWindowsPortListenerTable(t *testing.T) {
	row := func(addr uint32, port uint16, pid uint32) []byte {
		b := make([]byte, 24)
		binary.BigEndian.PutUint32(b[4:], addr)
		binary.BigEndian.PutUint16(b[8:], port)
		binary.LittleEndian.PutUint32(b[20:], pid)
		return b
	}
	table := []byte{3, 0, 0, 0}
	table = append(table, row(0x7f000001, 9230, 7)...)
	table = append(table, row(0xc0000201, 9229, 8)...)
	table = append(table, row(0, 9229, 9)...)
	if pid, err := inspectorListenerPID(table, 9229); err != nil || pid != 9 {
		t.Fatalf("wildcard: %d %v", pid, err)
	}
	if pid, err := inspectorListenerPID(table, 9228); err != nil || pid != 0 {
		t.Fatalf("free port: %d %v", pid, err)
	}
	table[0]++
	if _, err := inspectorListenerPID(table, 9229); err == nil {
		t.Fatal("accepted truncated table")
	}
	table = append(table, row(0x7f000001, 9229, 10)...)
	if _, err := inspectorListenerPID(table, 9229); err == nil {
		t.Fatal("accepted ambiguous owners")
	}
}
