package tomlcfg

import (
	"bytes"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

func resetConfigTOMLRecoverySeams(t *testing.T) {
	t.Helper()
	recoveryReader := configTOMLRecoveryReader
	recoveryWriter := configTOMLRecoveryWriter
	t.Cleanup(func() {
		configTOMLRecoveryReader = recoveryReader
		configTOMLRecoveryWriter = recoveryWriter
	})
}

func configTOMLRecoveryFiles(t *testing.T, dir string) []string {
	t.Helper()
	entries, err := os.ReadDir(dir)
	if err != nil {
		t.Fatal(err)
	}
	var names []string
	for _, entry := range entries {
		if strings.HasPrefix(entry.Name(), configTOMLRecoveryPrefix) {
			names = append(names, entry.Name())
		}
	}
	return names
}

func configTOMLRecoveryBackupFiles(t *testing.T, dir string) []string {
	t.Helper()
	entries, err := os.ReadDir(dir)
	if err != nil {
		t.Fatal(err)
	}
	var names []string
	for _, entry := range entries {
		if strings.HasPrefix(entry.Name(), configTOMLRecoveryBackupPrefix) {
			names = append(names, entry.Name())
		}
	}
	return names
}

func setupConfigTOMLFile(t *testing.T, orig []byte) (string, string, *os.Root) {
	t.Helper()
	dir := t.TempDir()
	cfgPath := filepath.Join(dir, "config.toml")
	if err := os.WriteFile(cfgPath, orig, 0o600); err != nil {
		t.Fatal(err)
	}
	root, err := OpenSafeKimiHomeRoot(dir)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = root.Close() })
	return dir, cfgPath, root
}

func TestPendingRecoveryConfirmationReadFailureRetainsCopy(t *testing.T) {
	resetConfigTOMLTestHooks(t)
	resetConfigTOMLRecoverySeams(t)
	overwritten := []byte("default_model = 'overwritten'\n")
	pending := []byte("default_model = 'recovery'\n")
	_, _, root := setupConfigTOMLFile(t, overwritten)
	name, err := persistConfigTOMLRecovery(root, overwritten, pending)
	if err != nil {
		t.Fatal(err)
	}
	rereadErr := errors.New("injected recovery confirmation read failure")
	reads := 0
	configTOMLRecoveryReader = func(root *os.Root) ([]byte, error) {
		reads++
		if reads == 2 {
			return nil, rereadErr
		}
		return ReadSafeConfigTOML(root)
	}
	err = WriteSafeConfigTOMLAtomicIfUnchanged(root, overwritten, []byte("default_model = 'proposed'\n"))
	if !errors.Is(err, ErrConfigTOMLChangedConcurrently) || !errors.Is(err, rereadErr) {
		t.Fatalf("want conflict and wrapped confirmation error, got %v", err)
	}
	if got, err := ReadSafeConfigTOML(root); err != nil || !bytes.Equal(got, pending) {
		t.Fatalf("recovery was not published: readErr=%v got=%q", err, got)
	}
	if got, err := root.ReadFile(name); err != nil || !bytes.Equal(got, pending) {
		t.Fatalf("unverified recovery copy was not retained: readErr=%v got=%q", err, got)
	}
}

func TestPendingRecoveryFailurePreservesThirdPartyAndBlocksNextWrite(t *testing.T) {
	resetConfigTOMLTestHooks(t)
	resetConfigTOMLRecoverySeams(t)
	orig := []byte("default_model = \"main/primary\"\n")
	replacement := []byte("default_model = \"changed\"\n")
	thirdParty := append(append([]byte(nil), orig...), []byte("\n[providers.other]\ntype = \"openai\"\n")...)
	dir, cfgPath, root := setupConfigTOMLFile(t, replacement)
	if _, err := persistConfigTOMLRecovery(root, replacement, thirdParty); err != nil {
		t.Fatal(err)
	}
	restoreErr := errors.New("injected restore failure")
	originalWriter := configTOMLRecoveryWriter
	configTOMLRecoveryWriter = func(*os.Root, []byte, []byte) error {
		return restoreErr
	}

	err := WriteSafeConfigTOMLAtomicIfUnchanged(root, replacement, []byte("default_model = 'proposed'\n"))
	if !errors.Is(err, ErrConfigTOMLChangedConcurrently) || !errors.Is(err, restoreErr) {
		t.Fatalf("err = %v, want both conflict and restore failure", err)
	}
	live, readErr := os.ReadFile(cfgPath)
	if readErr != nil || !bytes.Equal(live, replacement) {
		t.Fatalf("failed restore left unexpected config: readErr=%v got=%q", readErr, live)
	}
	files := configTOMLRecoveryFiles(t, dir)
	if len(files) != 1 {
		t.Fatalf("recovery files = %v, want exactly one", files)
	}
	recovery, readErr := os.ReadFile(filepath.Join(dir, files[0]))
	if readErr != nil || !bytes.Equal(recovery, thirdParty) {
		t.Fatalf("recovery copy lost third-party bytes: readErr=%v got=%q", readErr, recovery)
	}

	configTOMLRecoveryWriter = originalWriter
	next := []byte("default_model = \"after-recovery\"\n")
	err = WriteSafeConfigTOMLAtomicIfUnchanged(root, thirdParty, next)
	if !errors.Is(err, ErrConfigTOMLChangedConcurrently) {
		t.Fatalf("first write after pending recovery err = %v, want conflict requiring re-read", err)
	}
	live, readErr = os.ReadFile(cfgPath)
	if readErr != nil || !bytes.Equal(live, thirdParty) {
		t.Fatalf("pending recovery did not restore third-party config: readErr=%v got=%q", readErr, live)
	}
	if files := configTOMLRecoveryFiles(t, dir); len(files) != 0 {
		t.Fatalf("recovery copy was not cleared after confirmation: %v", files)
	}

	if err := WriteSafeConfigTOMLAtomicIfUnchanged(root, thirdParty, next); err != nil {
		t.Fatalf("write after recovery confirmation failed: %v", err)
	}
	live, readErr = os.ReadFile(cfgPath)
	if readErr != nil || !bytes.Equal(live, next) {
		t.Fatalf("post-recovery write mismatch: readErr=%v got=%q", readErr, live)
	}
	assertNoConfigTOMLTempFiles(t, dir)
}

func TestPendingRecoveryReadFailurePreservesThirdPartyAndReturnsBoth(t *testing.T) {
	resetConfigTOMLTestHooks(t)
	resetConfigTOMLRecoverySeams(t)
	orig := []byte("default_model = \"main/primary\"\n")
	replacement := []byte("default_model = \"changed\"\n")
	thirdParty := append(append([]byte(nil), orig...), []byte("\n[providers.other]\ntype = \"openai\"\n")...)
	dir, cfgPath, root := setupConfigTOMLFile(t, replacement)
	if _, err := persistConfigTOMLRecovery(root, replacement, thirdParty); err != nil {
		t.Fatal(err)
	}
	readErr := errors.New("injected live config read failure")
	configTOMLRecoveryReader = func(*os.Root) ([]byte, error) {
		return nil, readErr
	}
	restoreCalled := false
	configTOMLRecoveryWriter = func(*os.Root, []byte, []byte) error {
		restoreCalled = true
		return nil
	}

	err := WriteSafeConfigTOMLAtomicIfUnchanged(root, replacement, []byte("default_model = 'proposed'\n"))
	if !errors.Is(err, ErrConfigTOMLChangedConcurrently) || !errors.Is(err, readErr) {
		t.Fatalf("err = %v, want both conflict and recovery read failure", err)
	}
	if restoreCalled {
		t.Fatal("restore overwrote config.toml without confirming current live content")
	}
	live, ioErr := os.ReadFile(cfgPath)
	if ioErr != nil || !bytes.Equal(live, replacement) {
		t.Fatalf("unexpected live config after failed read check: ioErr=%v got=%q", ioErr, live)
	}
	files := configTOMLRecoveryFiles(t, dir)
	if len(files) != 1 {
		t.Fatalf("recovery files = %v, want exactly one", files)
	}
	recovery, ioErr := os.ReadFile(filepath.Join(dir, files[0]))
	if ioErr != nil || !bytes.Equal(recovery, thirdParty) {
		t.Fatalf("recovery copy lost third-party bytes: ioErr=%v got=%q", ioErr, recovery)
	}
}

func TestStaleRecoveryArchiveDoesNotBlockOrOverwriteBackups(t *testing.T) {
	resetConfigTOMLTestHooks(t)
	resetConfigTOMLRecoverySeams(t)
	newer := []byte("default_model = \"main/newer\"\n")
	overwritten := []byte("default_model = \"main/stale-overwrite\"\n")
	thirdPartyA := []byte("default_model = \"main/newer\"\n\n[providers.first]\ntype = \"openai\"\n")
	thirdPartyB := []byte("default_model = \"main/newer\"\n\n[providers.second]\ntype = \"openai\"\n")
	next := []byte("default_model = \"main/after-archive\"\n")
	dir, cfgPath, root := setupConfigTOMLFile(t, newer)

	recoveryA, err := persistConfigTOMLRecovery(root, overwritten, thirdPartyA)
	if err != nil {
		t.Fatalf("persist first recovery copy: %v", err)
	}
	if _, err := persistConfigTOMLRecovery(root, overwritten, thirdPartyB); err != nil {
		t.Fatalf("persist second recovery copy: %v", err)
	}
	collisionName := configTOMLRecoveryBackupPrefix + strings.TrimPrefix(recoveryA, configTOMLRecoveryPrefix)
	sentinel := []byte("existing recovery backup must remain untouched\n")
	if err := os.WriteFile(filepath.Join(dir, collisionName), sentinel, 0o600); err != nil {
		t.Fatalf("create colliding backup: %v", err)
	}

	if err := WriteSafeConfigTOMLAtomicIfUnchanged(root, newer, next); err != nil {
		t.Fatalf("write blocked by stale recovery copies: %v", err)
	}
	live, err := os.ReadFile(cfgPath)
	if err != nil || !bytes.Equal(live, next) {
		t.Fatalf("stale recovery overwrote or blocked current write: err=%v got=%q", err, live)
	}
	if files := configTOMLRecoveryFiles(t, dir); len(files) != 0 {
		t.Fatalf("recovery copies were not cleared from blocking namespace: %v", files)
	}
	backups := configTOMLRecoveryBackupFiles(t, dir)
	if len(backups) != 3 {
		t.Fatalf("recovery backups = %v, want existing backup plus two archived copies", backups)
	}
	gotSentinel, err := os.ReadFile(filepath.Join(dir, collisionName))
	if err != nil || !bytes.Equal(gotSentinel, sentinel) {
		t.Fatalf("existing backup was overwritten: err=%v got=%q", err, gotSentinel)
	}
	foundA, foundB := false, false
	for _, name := range backups {
		if name == collisionName {
			continue
		}
		data, readErr := os.ReadFile(filepath.Join(dir, name))
		if readErr != nil {
			t.Fatalf("read recovered backup %s: %v", name, readErr)
		}
		switch {
		case bytes.Equal(data, thirdPartyA):
			foundA = true
		case bytes.Equal(data, thirdPartyB):
			foundB = true
		default:
			t.Fatalf("unexpected backup %s content %q", name, data)
		}
	}
	if !foundA || !foundB {
		t.Fatalf("archived third-party copies missing: foundA=%v foundB=%v backups=%v", foundA, foundB, backups)
	}
	assertNoConfigTOMLTempFiles(t, dir)
}

func TestRecoveryWriterRejectsConcurrentUpdateAfterLiveRead(t *testing.T) {
	resetConfigTOMLTestHooks(t)
	resetConfigTOMLRecoverySeams(t)
	overwritten := []byte("default_model = \"main/replacement\"\n")
	thirdParty := []byte("default_model = \"main/third-party\"\n")
	concurrent := []byte("default_model = \"main/concurrent-update\"\n")
	next := []byte("default_model = \"main/after-conflict\"\n")
	dir, cfgPath, root := setupConfigTOMLFile(t, overwritten)

	recoveryName, err := persistConfigTOMLRecovery(root, overwritten, thirdParty)
	if err != nil {
		t.Fatalf("persist recovery copy: %v", err)
	}
	originalWriter := configTOMLRecoveryWriter
	writerCalled := false
	configTOMLRecoveryWriter = func(root *os.Root, expected, data []byte) error {
		writerCalled = true
		if !bytes.Equal(expected, overwritten) || !bytes.Equal(data, thirdParty) {
			return fmt.Errorf("unexpected recovery write: expected=%q data=%q", expected, data)
		}
		if err := os.WriteFile(cfgPath, concurrent, 0o600); err != nil {
			return err
		}
		return writeCheckedConfigTOMLLocked(root, expected, data)
	}

	err = WriteSafeConfigTOMLAtomicIfUnchanged(root, overwritten, next)
	if !errors.Is(err, ErrConfigTOMLChangedConcurrently) {
		t.Fatalf("recovery race err = %v, want concurrent-change conflict", err)
	}
	if !writerCalled {
		t.Fatal("recovery writer was not attempted after matching live read")
	}
	live, readErr := os.ReadFile(cfgPath)
	if readErr != nil || !bytes.Equal(live, concurrent) {
		t.Fatalf("stale recovery overwrote concurrent update: readErr=%v got=%q", readErr, live)
	}
	if files := configTOMLRecoveryFiles(t, dir); len(files) != 1 || files[0] != recoveryName {
		t.Fatalf("failed recovery lost its recovery copy: files=%v want [%s]", files, recoveryName)
	}

	configTOMLRecoveryWriter = originalWriter
	if err := WriteSafeConfigTOMLAtomicIfUnchanged(root, concurrent, next); err != nil {
		t.Fatalf("write remained blocked after concurrent update made recovery stale: %v", err)
	}
	live, readErr = os.ReadFile(cfgPath)
	if readErr != nil || !bytes.Equal(live, next) {
		t.Fatalf("write after archiving stale recovery mismatch: readErr=%v got=%q", readErr, live)
	}
	if files := configTOMLRecoveryFiles(t, dir); len(files) != 0 {
		t.Fatalf("stale recovery copy was not archived: %v", files)
	}
	backups := configTOMLRecoveryBackupFiles(t, dir)
	if len(backups) != 1 {
		t.Fatalf("recovery backups = %v, want one archived third-party copy", backups)
	}
	archived, readErr := os.ReadFile(filepath.Join(dir, backups[0]))
	if readErr != nil || !bytes.Equal(archived, thirdParty) {
		t.Fatalf("archived backup mismatch: readErr=%v got=%q", readErr, archived)
	}
	assertNoConfigTOMLTempFiles(t, dir)
}
