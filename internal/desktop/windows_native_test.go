package desktop

import (
	"bytes"
	"encoding/binary"
	"encoding/json"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func syntheticWindowsPE(machine uint16, electron bool, fuses string) []byte {
	var buf bytes.Buffer
	header := make([]byte, 0x100)
	header[0] = 'M'
	header[1] = 'Z'
	binary.LittleEndian.PutUint32(header[0x3c:0x40], 0x80)
	copy(header[0x80:0x84], []byte("PE\x00\x00"))
	binary.LittleEndian.PutUint16(header[0x84:0x86], machine)
	buf.Write(header)
	if electron {
		buf.WriteString("Electron/45.1.0 Chromium/134.0.0.0")
	}
	if fuses != "" {
		buf.WriteString(fuseSentinelPrefix)
		buf.WriteString(fuseSentinelSuffix)
		buf.WriteByte(1)
		buf.WriteByte(byte(len(fuses)))
		buf.WriteString(fuses)
	}
	return buf.Bytes()
}

func TestResolveWindowsKimiExecutableCustomInstallAndUpdates(t *testing.T) {
	const sid = "S-1-5-21-1000-2000-1001"
	const customExe = `D:\Apps\Kimi Code\Kimi Code.exe`
	const movedExe = `E:\Programs\Kimi Code\Kimi Code.exe`
	const started = "2026-12-09T03:00:00.000000Z"
	running := WindowsProcessInfo{PID: 4321, OwnerSID: sid, Executable: customExe, CommandLine: `"` + customExe + `"`, Started: started}

	resolved, err := ResolveWindowsKimiExecutable(`C:\Users\Administrator\AppData\Local`, "", nil, WindowsExecutableDiscovery{SID: sid, Processes: []WindowsProcessInfo{running}})
	if err != nil || !WindowsPathEqual(resolved, customExe) {
		t.Fatalf("running custom installation must not fall back to the C drive: path=%q err=%v", resolved, err)
	}
	if resolved, err := ResolveWindowsKimiExecutable("", customExe, nil, WindowsExecutableDiscovery{}); err != nil || !WindowsPathEqual(resolved, customExe) {
		t.Fatalf("explicit custom path must remain supported: path=%q err=%v", resolved, err)
	}
	const uncExe = `\\NAS\Tools\Kimi Code\Kimi Code.exe`
	if resolved, err := ResolveWindowsKimiExecutable("", uncExe, nil, WindowsExecutableDiscovery{}); err != nil || !WindowsPathEqual(resolved, uncExe) {
		t.Fatalf("explicit UNC installation path must be accepted: path=%q err=%v", resolved, err)
	}
	if candidate := windowsInstallationCandidate(`\\NAS\Tools\Kimi Code\Kimi Code.exe,0`); !WindowsPathEqual(candidate, uncExe) {
		t.Fatalf("UNC icon path lost its installation: %q", candidate)
	}

	other := running
	other.PID = 4322
	other.Executable = movedExe
	other.CommandLine = `"` + movedExe + `"`
	if _, err := ResolveWindowsKimiExecutable("", "", nil, WindowsExecutableDiscovery{SID: sid, Processes: []WindowsProcessInfo{running, other}}); err == nil || !strings.Contains(err.Error(), "--kimi-exe") {
		t.Fatalf("two installations must require a disambiguating path: %v", err)
	}
	other = running
	other.PID = 4323
	if resolved, err := ResolveWindowsKimiExecutable("", "", nil, WindowsExecutableDiscovery{SID: sid, Processes: []WindowsProcessInfo{running, other}}); err != nil || !WindowsPathEqual(resolved, customExe) {
		t.Fatalf("multiple processes from one installation are not multiple install paths: path=%q err=%v", resolved, err)
	}

	dataDir := t.TempDir()
	cfg := &WindowsLauncherConfig{DataDir: dataDir, KimiHome: `D:\Data\.kimi-code`, AllowDailyInstance: true}
	encoded, err := json.Marshal(cfg)
	if err != nil {
		t.Fatal(err)
	}
	_, _, configPath, _ := WindowsLauncherPaths(dataDir)
	if err := os.MkdirAll(filepath.Dir(configPath), 0o700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(configPath, encoded, 0o600); err != nil {
		t.Fatal(err)
	}
	if err := RememberWindowsKimiExecutable(dataDir, customExe); err != nil {
		t.Fatal(err)
	}
	saved, err := ReadWindowsLauncherConfig(dataDir)
	if err != nil || saved == nil || !WindowsPathEqual(saved.KimiExecutable, customExe) || saved.KimiHome != cfg.KimiHome || !saved.AllowDailyInstance {
		t.Fatalf("verified path must survive an update without resetting launcher settings: %+v err=%v", saved, err)
	}
	if err := RememberWindowsKimiExecutable(dataDir, customExe); err != nil {
		t.Fatalf("unchanged path must be an idempotent update: %v", err)
	}
	if _, err := ResolveWindowsKimiExecutable(`C:\Users\Administrator\AppData\Local`, "", nil, WindowsExecutableDiscovery{}); err == nil || !strings.Contains(err.Error(), "--kimi-exe") {
		t.Fatalf("missing installation must show a custom-directory example instead of a C-drive open error: %v", err)
	}
}

func TestResolveWindowsKimiExecutableSavedAndInstalledPaths(t *testing.T) {
	// Real per-OS paths exercise the existing-file gate; Windows CI therefore
	// covers a genuine non-default absolute path on its own filesystem.
	for name, tc := range map[string]struct {
		saved        bool
		installed    bool
		localAppData bool
	}{
		"saved across upgrades":       {saved: true},
		"new installation record":     {installed: true},
		"local app data moved from C": {localAppData: true},
	} {
		t.Run(name, func(t *testing.T) {
			root := t.TempDir()
			executableDir := root
			localAppData := ""
			if tc.localAppData {
				localAppData = filepath.Join(root, "Local")
				executableDir = filepath.Join(localAppData, "Programs", "Kimi Code")
			}
			if err := os.MkdirAll(executableDir, 0o700); err != nil {
				t.Fatal(err)
			}
			customExe := filepath.Join(executableDir, WindowsKimiExecutableName)
			if err := os.WriteFile(customExe, []byte("synthetic"), 0o600); err != nil {
				t.Fatal(err)
			}
			var saved *WindowsLauncherConfig
			if tc.saved {
				saved = &WindowsLauncherConfig{KimiExecutable: customExe}
			}
			discovery := WindowsExecutableDiscovery{}
			if tc.installed {
				discovery.Installed = []string{customExe + ",0"}
			}
			resolved, err := ResolveWindowsKimiExecutable(localAppData, "", saved, discovery)
			if err != nil || !WindowsPathEqual(resolved, customExe) {
				t.Fatalf("custom absolute path = %q, want %q, err=%v", resolved, customExe, err)
			}
		})
	}
}

func TestWindowsInstallationCandidate(t *testing.T) {
	for input, expected := range map[string]string{
		`"D:\Apps\Kimi Code\Kimi Code.exe",0`: `D:\Apps\Kimi Code\Kimi Code.exe`,
		`D:\Apps\Kimi Code`:                   `D:\Apps\Kimi Code\Kimi Code.exe`,
		`not-an-installation`:                 "",
	} {
		if actual := windowsInstallationCandidate(input); !WindowsPathEqual(actual, expected) && (actual != "" || expected != "") {
			t.Errorf("windowsInstallationCandidate(%q) = %q, want %q", input, actual, expected)
		}
	}
}

func TestWindowsLauncherScriptDoesNotPinHistoricalHost(t *testing.T) {
	dir := t.TempDir()
	old, err := RenderWindowsLauncherVBS(`D:\Tools\enhanced-kimi.exe`, dir, `D:\Data\.kimi-code`, 0)
	if err != nil {
		t.Fatal(err)
	}
	for _, unwanted := range []string{"--kimi-exe", `D:\Old\Kimi Code`} {
		if strings.Contains(old, unwanted) {
			t.Fatalf("launcher script must not pin historical host %q:\n%s", unwanted, old)
		}
	}
	for _, wanted := range []string{`D:\Tools\enhanced-kimi.exe`, "--allow-daily-instance", `D:\Data\.kimi-code`} {
		if !strings.Contains(old, wanted) {
			t.Fatalf("launcher script lost %q:\n%s", wanted, old)
		}
	}
}

func TestRememberWindowsKimiExecutableRepairsInvalidConfig(t *testing.T) {
	dir := t.TempDir()
	_, _, configPath, _ := WindowsLauncherPaths(dir)
	if err := os.MkdirAll(filepath.Dir(configPath), 0o700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(configPath, []byte("{invalid json"), 0o600); err != nil {
		t.Fatal(err)
	}
	const exe = `D:\Moved\Kimi Code\Kimi Code.exe`
	if err := RememberWindowsKimiExecutable(dir, exe); err != nil {
		t.Fatalf("verified host must repair a damaged cache: %v", err)
	}
	cfg, err := ReadWindowsLauncherConfig(dir)
	if err != nil || cfg == nil || !WindowsPathEqual(cfg.KimiExecutable, exe) {
		t.Fatalf("repaired config = %+v, err=%v", cfg, err)
	}
}

func TestVerifyWindowsPEAndFuses(t *testing.T) {
	amd64Bin := syntheticWindowsPE(windowsPEMachineAMD64, true, "101100001")
	info, err := VerifyWindowsPEAndFuses(amd64Bin)
	if err != nil {
		t.Fatalf("valid x64 PE rejected: %v", err)
	}
	if info.Arch != "amd64" || !info.ElectronPresent || !info.InspectorFuseOn {
		t.Fatalf("unexpected PE info: %+v", info)
	}

	arm64Bin := syntheticWindowsPE(windowsPEMachineARM64, true, "101100001")
	info, err = VerifyWindowsPEAndFuses(arm64Bin)
	if err != nil || info.Arch != "arm64" {
		t.Fatalf("valid arm64 PE rejected: info=%+v err=%v", info, err)
	}

	if _, err := VerifyWindowsPEAndFuses(syntheticWindowsPE(0x014c, true, "101100001")); !errors.Is(err, ErrWindowsInvalidPE) {
		t.Fatalf("32-bit x86 PE should be rejected: %v", err)
	}
	if _, err := VerifyWindowsPEAndFuses(syntheticWindowsPE(windowsPEMachineAMD64, false, "101100001")); !errors.Is(err, ErrWindowsNotElectron) {
		t.Fatalf("non-Electron PE should be rejected: %v", err)
	}
	if _, err := VerifyWindowsPEAndFuses(syntheticWindowsPE(windowsPEMachineAMD64, true, "101000001")); !errors.Is(err, ErrInspectorDisabled) {
		t.Fatalf("disabled fuse should be rejected: %v", err)
	}

	// Verify streaming file scan matches in-memory check.
	exePath := filepath.Join(t.TempDir(), "Kimi Code.exe")
	if err := os.WriteFile(exePath, amd64Bin, 0o600); err != nil {
		t.Fatal(err)
	}
	fileInfo, err := VerifyWindowsBinaryFile(exePath)
	if err != nil || fileInfo.Arch != "amd64" || !fileInfo.InspectorFuseOn {
		t.Fatalf("streaming binary check failed: info=%+v err=%v", fileInfo, err)
	}
}

func TestWindowsFuseV1UsesKnownPositions(t *testing.T) {
	for _, tc := range []struct {
		bits          string
		inspect, live bool
	}{
		{"1011", true, true}, {"10110000101r", true, true}, {"00110000101", true, false},
		{"10100000101", false, false}, {"101", false, false},
	} {
		binary := syntheticWindowsPE(windowsPEMachineAMD64, true, tc.bits)
		inMemory, _ := VerifyWindowsPEAndFuses(binary)
		path := filepath.Join(t.TempDir(), WindowsKimiExecutableName)
		if err := os.WriteFile(path, binary, 0o600); err != nil {
			t.Fatal(err)
		}
		streamed, _ := VerifyWindowsBinaryFile(path)
		for _, info := range []WindowsBinaryInfo{inMemory, streamed} {
			if info.supportsInspector() != tc.inspect || info.supportsLiveAttach() != tc.live {
				t.Fatalf("fuses %q gave %+v", tc.bits, info)
			}
		}
	}
}

func TestSelectWindowsMainProcessesAndLauncherDebugExemption(t *testing.T) {
	sid := "S-1-5-21-1000-2000-1001"
	exe := `C:\Users\Alice\AppData\Local\Programs\Kimi Code\Kimi Code.exe`
	started := "2026-11-19T06:00:00.123456Z"
	procs := []WindowsProcessInfo{
		// Different user SID -> ignored
		{PID: 101, OwnerSID: "S-1-5-21-9999-1002", Executable: exe, CommandLine: `"` + exe + `"`, Started: started},
		// Renderer helper -> ignored
		{PID: 102, OwnerSID: sid, Executable: exe, CommandLine: `"` + exe + `" --type=renderer`, Started: started},
		// Internal helper script -> ignored
		{PID: 103, OwnerSID: sid, Executable: exe, CommandLine: `"` + exe + `" ./bin/kimi-datasource.mjs`, Started: started},
		// Real launcher-managed main process -> matched
		{PID: 104, OwnerSID: sid, Executable: exe, CommandLine: `"` + exe + `" --remote-debugging-port=54321 --remote-debugging-address=127.0.0.1`, Started: started},
	}

	selected, err := SelectWindowsMainProcesses(sid, procs, exe, "")
	if err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if len(selected) != 1 || selected[0].PID != 104 {
		t.Fatalf("expected only PID 104, got %+v", selected)
	}

	// Without a matching launcher lease, --remote-debugging-port is treated as a debug instance.
	if !IsWindowsDebugInstance(selected[0], nil) {
		t.Fatal("unleased --remote-debugging-port must be treated as debug instance")
	}

	// With a matching launcher lease (PID + start time + executable + port), it is a daily instance!
	lease := &WindowsLauncherState{
		PID:          104,
		DebugPort:    54321,
		OwnerSID:     sid,
		Executable:   exe,
		Started:      started,
		LaunchedByUs: true,
	}
	if IsWindowsDebugInstance(selected[0], lease) {
		t.Fatal("launcher-owned process with exact matching port must be treated as daily instance")
	}

	// Mismatched port, extra --inspect, or non-loopback address still counts as debug instance!
	for name, cmd := range map[string]string{
		"wrong port":        `"` + exe + `" --remote-debugging-port=9222`,
		"extra inspect":     `"` + exe + `" --remote-debugging-port=54321 --inspect=9229`,
		"all interfaces":    `"` + exe + `" --remote-debugging-port=54321 --remote-debugging-address=0.0.0.0`,
		"alternate profile": `"` + exe + `" --remote-debugging-port=54321 --user-data-dir=C:\tmp\alt`,
	} {
		p := selected[0]
		p.CommandLine = cmd
		if !IsWindowsDebugInstance(p, lease) {
			t.Fatalf("%s: must still be treated as debug instance", name)
		}
	}

	// PID reuse (different start time) invalidates the lease and identity check!
	reused := selected[0]
	reused.Started = "2026-11-19T07:00:00.000000Z"
	if !IsWindowsDebugInstance(reused, lease) {
		t.Fatal("PID reuse with different start time must invalidate launcher lease")
	}
	if err := VerifyWindowsProcessIdentity(selected[0], reused); err == nil {
		t.Fatal("VerifyWindowsProcessIdentity accepted changed start time")
	}
}

func TestWindowsDebugPortOwnerAndForeignClientDetection(t *testing.T) {
	// Reject 0.0.0.0 listener even if PID matches.
	err := VerifyWindowsDebugPortOwner([]WindowsPortListener{
		{PID: 500, LocalAddress: "0.0.0.0", LocalPort: 51234},
	}, 51234, 500)
	if !errors.Is(err, ErrWindowsPortNotLocal) {
		t.Fatalf("expected non-loopback rejection, got %v", err)
	}

	// Reject wrong PID on 127.0.0.1.
	err = VerifyWindowsDebugPortOwner([]WindowsPortListener{
		{PID: 999, LocalAddress: "127.0.0.1", LocalPort: 51234},
	}, 51234, 500)
	if !errors.Is(err, ErrWindowsPortNotOwned) {
		t.Fatalf("expected wrong PID rejection, got %v", err)
	}

	// Accept exact PID on 127.0.0.1.
	if err := VerifyWindowsDebugPortOwner([]WindowsPortListener{
		{PID: 500, LocalAddress: "127.0.0.1", LocalPort: 51234},
	}, 51234, 500); err != nil {
		t.Fatalf("valid loopback listener rejected: %v", err)
	}

	// Detect foreign local client connected to debugging port alongside our own PID.
	conns := []WindowsTCPConnection{
		// Our own connection (selfPID=700 <-> hostPID=500)
		{PID: 500, LocalAddress: "127.0.0.1", LocalPort: 51234, RemoteAddress: "127.0.0.1", RemotePort: 60001, State: "Established"},
		{PID: 700, LocalAddress: "127.0.0.1", LocalPort: 60001, RemoteAddress: "127.0.0.1", RemotePort: 51234, State: "Established"},
		// Foreign process (PID=888 <-> hostPID=500)
		{PID: 500, LocalAddress: "127.0.0.1", LocalPort: 51234, RemoteAddress: "127.0.0.1", RemotePort: 60002, State: "Established"},
		{PID: 888, LocalAddress: "127.0.0.1", LocalPort: 60002, RemoteAddress: "127.0.0.1", RemotePort: 51234, State: "Established"},
	}
	alerts := DetectForeignDebugClients(conns, 51234, 500, 700)
	if len(alerts) != 1 || alerts[0].PeerPID != 888 {
		t.Fatalf("expected 1 foreign alert for PID 888, got %+v", alerts)
	}
	if !strings.Contains(FormatDebugClientAlerts(alerts), "PID 888") {
		t.Fatalf("unexpected alert text: %s", FormatDebugClientAlerts(alerts))
	}
}
