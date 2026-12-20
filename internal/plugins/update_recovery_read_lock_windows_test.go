//go:build windows

package plugins

import (
	"context"
	"database/sql"
	"errors"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"enhancedkimi/internal/storage"
	"golang.org/x/sys/windows"
)

func openWindowsReadExclusive(t *testing.T, path string) *windowsExclusiveHandle {
	t.Helper()
	pathPtr, err := windows.UTF16PtrFromString(path)
	if err != nil {
		t.Fatal(err)
	}
	handle, err := windows.CreateFile(pathPtr, windows.GENERIC_READ, 0, nil, windows.OPEN_EXISTING, windows.FILE_ATTRIBUTE_NORMAL, 0)
	if err != nil {
		t.Fatalf("open %q exclusively: %v", path, err)
	}
	wrapped := &windowsExclusiveHandle{handle: handle}
	t.Cleanup(wrapped.close)
	return wrapped
}

func writeReadLockRecoveryFixture(t *testing.T) (root, backup, txPath, dbPath string) {
	t.Helper()
	const id = "kimicode-plus.read-lock"
	root = t.TempDir()
	target := filepath.Join(root, "plugins", id)
	backup = target + ".previous"
	txPath = updateTxPath(target)
	dbPath = filepath.Join(root, "state.db")
	v1 := recoveryTestPluginFiles(id, "1.0.0", "v1")
	v2 := recoveryTestPluginFiles(id, "2.0.0", "v2")
	writeRecoveryTestFiles(t, target, v2)
	writeRecoveryTestFiles(t, backup, v1)
	db, err := storage.Open(dbPath)
	if err != nil {
		t.Fatal(err)
	}
	ctx := context.Background()
	if err := migrate(db); err != nil {
		t.Fatal(err)
	}
	if err := saveRecord(ctx, db, record{
		id: id, name: "Recovery", version: "2.0.0", manifest: v2["plugin.json"],
		capabilities: []string{"ui:thinking"}, source: SourceBundled, installDigest: ContentDigest(v2),
		desired: true, state: StateEnabled,
	}); err != nil {
		t.Fatal(err)
	}
	if err := writeUpdateTx(target, updateTransaction{
		PluginID: id, Phase: "rolling_back", OldVersion: "1.0.0", OldName: "Recovery",
		OldManifest: v1["plugin.json"], OldCapabilities: []string{"ui:thinking"}, OldSource: SourceBundled,
		OldInstallDigest: ContentDigest(v1), OldDesired: true, NewVersion: "2.0.0", NewDigest: ContentDigest(v2),
	}); err != nil {
		t.Fatal(err)
	}
	if err := db.Close(); err != nil {
		t.Fatal(err)
	}
	return root, backup, txPath, dbPath
}

func openReadLockManager(t *testing.T, root, dbPath string) (*Manager, *sql.DB) {
	t.Helper()
	db, err := storage.Open(dbPath)
	if err != nil {
		t.Fatal(err)
	}
	manager, err := New(db, func() bool { return false },
		WithDataDir(root), WithHostVersion("1.5.1"),
		WithOfficial(func() (map[string]string, error) {
			files := recoveryTestPluginFiles("kimicode-plus.read-lock", "2.0.0", "v2")
			return map[string]string{"kimicode-plus.read-lock": ContentDigest(files)}, nil
		}),
	)
	if err != nil {
		_ = db.Close()
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = manager.Close(); _ = db.Close() })
	return manager, db
}

func TestStartupRetainsRecoveryWhenTransactionIsUnreadable(t *testing.T) {
	root, backup, txPath, dbPath := writeReadLockRecoveryFixture(t)
	handle := openWindowsReadExclusive(t, txPath)
	manager, _ := openReadLockManager(t, root, dbPath)
	got := manager.Get2("kimicode-plus.read-lock")
	if got.State != StateFaulted || got.Enabled || !got.Desired {
		t.Fatalf("unreadable transaction state = %+v, want faulted and disabled while preserving intent", got)
	}
	var pluginErr *Error
	if _, err := manager.Enable(context.Background(), got.ID); !errors.As(err, &pluginErr) || pluginErr.Code != "PLUGIN_INSTALL_RECOVERY_PENDING" {
		t.Fatalf("enable with unreadable transaction = %v, want PLUGIN_INSTALL_RECOVERY_PENDING", err)
	}
	if _, err := os.Stat(backup); err != nil {
		t.Fatalf("backup was removed while transaction was unreadable: %v", err)
	}
	if _, err := os.Stat(txPath); err != nil {
		t.Fatalf("transaction was removed while unreadable: %v", err)
	}
	if err := manager.Disable(context.Background(), got.ID); err == nil {
		t.Fatal("Disable unexpectedly succeeded while the recovery transaction was unreadable")
	}
	if _, err := os.Stat(backup); err != nil {
		t.Fatalf("failed Disable removed backup: %v", err)
	}
	if _, err := os.Stat(txPath); err != nil {
		t.Fatalf("failed Disable removed transaction: %v", err)
	}
	handle.close()
	manager.Close()
	manager, db := openReadLockManager(t, root, dbPath)
	defer manager.Close()
	defer db.Close()
	got = manager.Get2("kimicode-plus.read-lock")
	if got.Version != "1.0.0" || got.Source != SourceBundled || got.State != StateEnabled || !got.Enabled || !got.Desired {
		t.Fatalf("unlocked restart = %+v, want enabled bundled v1", got)
	}
	if _, err := os.Stat(backup); !os.IsNotExist(err) {
		t.Fatalf("backup survived recovered rollback: %v", err)
	}
}

func TestStartupRetainsRecoveryWhenBackupIsUnreadable(t *testing.T) {
	root, backup, txPath, dbPath := writeReadLockRecoveryFixture(t)
	handle := openWindowsReadExclusive(t, filepath.Join(backup, "renderer.js"))
	manager, _ := openReadLockManager(t, root, dbPath)
	got := manager.Get2("kimicode-plus.read-lock")
	if got.State != StateFaulted || got.Enabled || !got.Desired {
		t.Fatalf("unreadable backup state = %+v, want faulted and disabled while preserving intent", got)
	}
	var pluginErr *Error
	if _, err := manager.Enable(context.Background(), got.ID); !errors.As(err, &pluginErr) || pluginErr.Code != "PLUGIN_INSTALL_RECOVERY_PENDING" {
		t.Fatalf("enable with unreadable backup = %v, want PLUGIN_INSTALL_RECOVERY_PENDING", err)
	}
	if _, err := os.Stat(backup); err != nil {
		t.Fatalf("backup was removed while unreadable: %v", err)
	}
	if _, err := os.Stat(txPath); err != nil {
		t.Fatalf("transaction was removed while backup was unreadable: %v", err)
	}
	handle.close()
	manager.Close()
	manager, db := openReadLockManager(t, root, dbPath)
	defer manager.Close()
	defer db.Close()
	got = manager.Get2("kimicode-plus.read-lock")
	if got.Version != "1.0.0" || got.Source != SourceBundled || got.State != StateEnabled || !got.Enabled || !got.Desired {
		t.Fatalf("unlocked restart = %+v, want enabled bundled v1", got)
	}
	if _, err := os.Stat(backup); !os.IsNotExist(err) {
		t.Fatalf("backup survived recovered rollback: %v", err)
	}
}

func TestDisableAfterRecoveryUnlockPreservesRollbackUntilRestart(t *testing.T) {
	root, backup, txPath, dbPath := writeReadLockRecoveryFixture(t)
	handle := openWindowsReadExclusive(t, filepath.Join(backup, "renderer.js"))
	manager, _ := openReadLockManager(t, root, dbPath)
	handle.close()
	assertDisablePreservesRollback(t, manager, txPath)
	if _, err := os.Stat(backup); err != nil {
		t.Fatalf("Disable removed the only rollback backup: %v", err)
	}
	manager.Close()

	manager, db := openReadLockManager(t, root, dbPath)
	defer manager.Close()
	defer db.Close()
	got := manager.Get2("kimicode-plus.read-lock")
	if got.Version != "1.0.0" || got.Source != SourceBundled || got.State != StateDisabled || got.Enabled || got.Desired {
		t.Fatalf("restart after Disable = %+v, want disabled bundled v1", got)
	}
	if _, err := os.Stat(backup); !os.IsNotExist(err) {
		t.Fatalf("backup survived completed disabled recovery: %v", err)
	}
	if _, err := os.Stat(txPath); !os.IsNotExist(err) {
		t.Fatalf("transaction survived completed disabled recovery: %v", err)
	}
}

func TestDisablePreservesRollbackAfterOldFilesAlreadyRestored(t *testing.T) {
	root, backup, txPath, dbPath := writeReadLockRecoveryFixture(t)
	target := strings.TrimSuffix(txPath, ".update-tx.json")
	if err := replacePluginDirWithBackup(target, backup); err != nil {
		t.Fatal(err)
	}
	handle := openWindowsReadExclusive(t, txPath)
	manager, _ := openReadLockManager(t, root, dbPath)
	handle.close()
	assertDisablePreservesRollback(t, manager, txPath)
	if err := manager.Close(); err != nil {
		t.Fatal(err)
	}
	manager, _ = openReadLockManager(t, root, dbPath)
	got := manager.Get2("kimicode-plus.read-lock")
	if got.Version != "1.0.0" || got.Source != SourceBundled || got.State != StateDisabled || got.Enabled || got.Desired {
		t.Fatalf("restart after Disable = %+v, want disabled bundled v1", got)
	}
	if _, err := os.Stat(txPath); !os.IsNotExist(err) {
		t.Fatalf("transaction survived completed disabled recovery: %v", err)
	}
}

func assertDisablePreservesRollback(t *testing.T, manager *Manager, txPath string) {
	t.Helper()
	const id = "kimicode-plus.read-lock"
	ctx := context.Background()
	if err := manager.Disable(ctx, id); err != nil {
		t.Fatalf("Disable after recovery lock release failed: %v", err)
	}
	persisted, err := readUpdateTx(strings.TrimSuffix(txPath, ".update-tx.json"))
	if err != nil || persisted == nil || persisted.Phase != "rolling_back" || !persisted.UserDisabled {
		t.Fatalf("Disable did not persist rollback intent: tx=%+v err=%v", persisted, err)
	}
	var pluginErr *Error
	if _, err := manager.Enable(ctx, id); !errors.As(err, &pluginErr) || pluginErr.Code != "PLUGIN_INSTALL_RECOVERY_PENDING" {
		t.Fatalf("enable before rollback recovery = %v, want PLUGIN_INSTALL_RECOVERY_PENDING", err)
	}
}
