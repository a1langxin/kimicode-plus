package main

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"

	"enhancedkimi/internal/updater"
)

func TestUpdateRestartReadsLoopbackPort(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "update-restart.json")
	if got := updater.ReadRestartState(dir); got != (updater.RestartState{}) {
		t.Fatalf("missing restart marker produced state %+v", got)
	}
	for _, entry := range []struct {
		data string
		want updater.RestartState
	}{
		{`{"port":36239,"reattach":true,"reattachDaily":true}`, updater.RestartState{Port: 36239, Reattach: true, ReattachDaily: true}},
		{`{"port":65536,"reattach":true}`, updater.RestartState{}},
		{`{"port":-1}`, updater.RestartState{}},
		{`{"port":`, updater.RestartState{}},
	} {
		if err := os.WriteFile(path, []byte(entry.data), 0o600); err != nil {
			t.Fatal(err)
		}
		if got := updater.ReadRestartState(dir); got != entry.want {
			t.Errorf("restart marker %s = %+v, want %+v", entry.data, got, entry.want)
		}
	}
}

// A recorded, successful attach is replayed with the exact consent it was
// recorded with. A Windows launcher lease must not widen that consent.
func TestRestartStateReplaysRecordedAttach(t *testing.T) {
	dir := t.TempDir()
	payload, err := json.Marshal(map[string]any{"status": "installed", "daily": false})
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "attach-state.json"), payload, 0o600); err != nil {
		t.Fatal(err)
	}
	state := restartStateForCore(dir, 41234, "", false)
	if state.Port != 41234 || !state.Reattach || state.ReattachDaily {
		t.Fatalf("recorded attach was not replayed: %+v", state)
	}
	payload, err = json.Marshal(map[string]any{"status": "installed", "daily": true})
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "attach-state.json"), payload, 0o600); err != nil {
		t.Fatal(err)
	}
	state = restartStateForCore(dir, 41234, "", false)
	if !state.Reattach || !state.ReattachDaily {
		t.Fatalf("daily consent recorded by the user was dropped: %+v", state)
	}
}

// A failed reattach has to be visible: the old installed record would otherwise
// keep claiming the interface is attached after a restart.
func TestRestartStateIgnoresFailedAttachRecord(t *testing.T) {
	dir := t.TempDir()
	payload, err := json.Marshal(map[string]any{"status": "error", "error": "宿主已退出", "daily": true})
	if err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(dir, "attach-state.json"), payload, 0o600); err != nil {
		t.Fatal(err)
	}
	if state := restartStateForCore(dir, 41000, "", false); state.Reattach || state.ReattachDaily {
		t.Fatalf("a failed attach record asked for a reattach: %+v", state)
	}
}

func TestRestartStateIgnoresExpiredWindowsLease(t *testing.T) {
	dir := t.TempDir()
	if state := restartStateForCore(dir, 41000, "", true); state.Reattach || state.ReattachDaily {
		t.Fatalf("a missing lease asked for a reattach: %+v", state)
	}
}
