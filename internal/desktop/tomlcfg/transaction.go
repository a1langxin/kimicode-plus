package tomlcfg

import (
	"bytes"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"

	"enhancedkimi/internal/platform"
)

var (
	ErrConfigTOMLChangedConcurrently = errors.New("官方配置文件在写入前已被并发修改")
	ErrAtomicSwapUnsupported         = errors.New("filesystem does not support atomic directory entry swap")
	// AtomicSwapFn defaults to the OS atomic directory-entry swap primitive and
	// can be overridden in tests to exercise the non-swap fallback path.
	AtomicSwapFn = AtomicSwapInDir
	// TestBeforeAtomicSwapHook is nil in production; tests use it to inject a
	// concurrent third-party write between the pre-check and the atomic swap/rename.
	TestBeforeAtomicSwapHook func()
	// TestBeforeSwapBackHook is nil in production; tests use it to inject a fourth-
	// party write between the initial swap and the conflict swap-back.
	TestBeforeSwapBackHook func()
	// TestBeforeConfigTOMLVerifyHook is nil in production; tests use it to
	// coordinate concurrent writes or Windows sharing locks before each retry check.
	TestBeforeConfigTOMLVerifyHook func()
	// TestBeforeConfigTOMLRenameHook is nil in production; tests use it to inject
	// a write between the retry verification and the fallback Rename.
	TestBeforeConfigTOMLRenameHook func()
)

// PostReplaceError reports a published version with an unresolved backup operation.
type PostReplaceError struct {
	Backup           string
	OriginalVerified bool
	Err              error
}

func (e *PostReplaceError) Error() string {
	if e.Backup != "" {
		return fmt.Sprintf("config.toml 已替换，已保留原文件 %q：%v", e.Backup, e.Err)
	}
	return fmt.Sprintf("config.toml 已替换：%v", e.Err)
}

func (e *PostReplaceError) Unwrap() error { return e.Err }

func WriteSafeConfigTOMLAtomic(root *os.Root, data []byte) error {
	return writeSafeConfigTOMLAtomicChecked(root, nil, false, data)
}

func WriteSafeConfigTOMLAtomicIfUnchanged(root *os.Root, expectedOriginal, data []byte) error {
	return writeSafeConfigTOMLAtomicChecked(root, expectedOriginal, true, data)
}

func createSafeConfigTOMLTemp(root *os.Root, data []byte) (string, os.FileInfo, error) {
	if info, err := root.Lstat("config.toml"); err == nil {
		if info.Mode()&os.ModeSymlink != 0 || !info.Mode().IsRegular() {
			return "", nil, errors.New("config.toml 必须是普通文件，拒绝写入符号链接")
		}
	} else if !errors.Is(err, fs.ErrNotExist) {
		return "", nil, err
	}
	var rnd [8]byte
	_, _ = rand.Read(rnd[:])
	tmpName := ".config.toml.ekd-" + hex.EncodeToString(rnd[:]) + ".tmp"
	f, err := root.OpenFile(tmpName, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o600)
	if err != nil {
		return "", nil, err
	}
	cleanup := true
	defer func() {
		if cleanup {
			_ = root.Remove(tmpName)
		}
	}()
	if _, err := f.Write(data); err != nil {
		_ = f.Close()
		return "", nil, err
	}
	if err := f.Sync(); err != nil {
		_ = f.Close()
		return "", nil, err
	}
	// Capture the identity from the writing handle. A path-based Stat on
	// Windows may fetch the ID lazily, after another writer replaces the file.
	info, err := f.Stat()
	if err != nil {
		_ = f.Close()
		return "", nil, err
	}
	if err := f.Close(); err != nil {
		return "", nil, err
	}
	cleanup = false
	return tmpName, info, nil
}

type configTOMLSnapshot struct {
	absent bool
	file   *os.File
	info   os.FileInfo
	data   []byte
}

func (s *configTOMLSnapshot) close() {
	if s != nil && s.file != nil {
		_ = s.file.Close()
		s.file = nil
	}
}

func snapshotConfigTOML(root *os.Root) (*configTOMLSnapshot, error) {
	info, err := root.Lstat("config.toml")
	if errors.Is(err, fs.ErrNotExist) {
		return &configTOMLSnapshot{absent: true}, nil
	}
	if err != nil {
		return nil, err
	}
	if info.Mode()&os.ModeSymlink != 0 || !info.Mode().IsRegular() {
		return nil, errors.New("config.toml 必须是普通文件，拒绝写入符号链接")
	}
	file, err := root.Open("config.toml")
	if err != nil {
		return nil, ErrConfigTOMLChangedConcurrently
	}
	fileInfo, statErr := file.Stat()
	if statErr != nil || !fileInfo.Mode().IsRegular() {
		_ = file.Close()
		return nil, ErrConfigTOMLChangedConcurrently
	}
	data, readErr := io.ReadAll(file)
	if readErr != nil {
		_ = file.Close()
		return nil, readErr
	}
	return &configTOMLSnapshot{file: file, info: fileInfo, data: data}, nil
}

func verifyConfigTOMLUnchanged(root *os.Root, file *os.File, fileInfo os.FileInfo, expected []byte) error {
	afterInfo, err := root.Lstat("config.toml")
	if err != nil || afterInfo.Mode()&os.ModeSymlink != 0 || !afterInfo.Mode().IsRegular() || !os.SameFile(fileInfo, afterInfo) {
		return ErrConfigTOMLChangedConcurrently
	}
	if _, err := file.Seek(0, io.SeekStart); err != nil {
		return ErrConfigTOMLChangedConcurrently
	}
	current, err := io.ReadAll(file)
	if err != nil || !bytes.Equal(current, expected) {
		return ErrConfigTOMLChangedConcurrently
	}
	return nil
}

func (s *configTOMLSnapshot) verify(root *os.Root) error {
	if s == nil {
		return nil
	}
	if s.absent {
		_, err := root.Lstat("config.toml")
		if errors.Is(err, fs.ErrNotExist) {
			return nil
		}
		if err != nil {
			return err
		}
		return ErrConfigTOMLChangedConcurrently
	}
	return verifyConfigTOMLUnchanged(root, s.file, s.info, s.data)
}

func verifyConfigTOMLTemp(root *os.Root, tmpName string, tmpInfo os.FileInfo, data []byte) error {
	info, err := root.Lstat(tmpName)
	if err != nil || info.Mode()&os.ModeSymlink != 0 || !info.Mode().IsRegular() || !os.SameFile(tmpInfo, info) {
		return errors.New("config.toml 临时文件在写入前被替换或移除，已拒绝覆盖")
	}
	current, err := root.ReadFile(tmpName)
	if err != nil || !bytes.Equal(current, data) {
		return errors.New("config.toml 临时文件在写入前被修改，已拒绝覆盖")
	}
	return nil
}

type configVersion struct {
	info os.FileInfo
	data []byte
}

func renameConfigTOMLWithRetry(root *os.Root, tmpName string, snapshot *configTOMLSnapshot, next configVersion, conditional bool) error {
	// Never retry the initial rename once the replacement consumed the staged file.
	var finalErr error
	err := platform.RetryFileOperation(func() error {
		if hook := TestBeforeConfigTOMLVerifyHook; hook != nil {
			hook()
		}
		if err := snapshot.verify(root); err != nil {
			return err
		}
		if err := verifyConfigTOMLTemp(root, tmpName, next.info, next.data); err != nil {
			return err
		}
		if hook := TestBeforeConfigTOMLRenameHook; hook != nil {
			hook()
		}
		replaceErr := replaceConfigEntry(root, tmpName, snapshot, next, conditional)
		if _, committed := replaceErr.(*PostReplaceError); committed || errors.Is(replaceErr, ErrConfigTOMLChangedConcurrently) {
			finalErr = replaceErr
			return nil
		}
		return replaceErr
	})
	if finalErr != nil {
		return finalErr
	}
	return err
}

func writeUncheckedConfigTOMLLocked(root *os.Root, data []byte) error {
	snapshot, err := snapshotConfigTOML(root)
	if err != nil {
		return err
	}
	defer snapshot.close()
	tmpName, tmpInfo, err := createSafeConfigTOMLTemp(root, data)
	if err != nil {
		return err
	}
	defer func() { _ = root.Remove(tmpName) }()
	return renameConfigTOMLWithRetry(root, tmpName, snapshot, configVersion{tmpInfo, data}, false)
}

func writeSafeConfigTOMLAtomicChecked(root *os.Root, expectedOriginal []byte, checkUnchanged bool, data []byte) error {
	fl, err := lockConfigTOMLDir(root.Name())
	if err != nil {
		return fmt.Errorf("无法锁定 config.toml：%w", err)
	}
	defer func() { _ = fl.Unlock() }()
	if err := recoverPendingConfigTOMLWrites(root); err != nil {
		return err
	}
	if !checkUnchanged {
		return writeUncheckedConfigTOMLLocked(root, data)
	}
	return writeCheckedConfigTOMLLocked(root, expectedOriginal, data)
}

func writeCheckedConfigTOMLLocked(root *os.Root, expectedOriginal, data []byte) error {
	tmpName, tmpInfo, err := createSafeConfigTOMLTemp(root, data)
	if err != nil {
		return err
	}
	cleanup := true
	defer func() {
		if cleanup {
			_ = root.Remove(tmpName)
		}
	}()

	snapshot, err := snapshotConfigTOML(root)
	if err != nil {
		return err
	}
	defer snapshot.close()
	if snapshot.absent || !bytes.Equal(snapshot.data, expectedOriginal) {
		return ErrConfigTOMLChangedConcurrently
	}

	if hook := TestBeforeAtomicSwapHook; hook != nil {
		hook()
	}
	if err := verifyConfigTOMLTemp(root, tmpName, tmpInfo, data); err != nil {
		return err
	}

	// Atomically swap tmpName <-> config.toml so whatever exact file occupied
	// config.toml at the instant of the kernel rename lands intact in tmpName.
	// If a third party modified or replaced config.toml between the pre-check
	// and the swap, swapping tmpName right back restores their exact write.
	swapErr := AtomicSwapFn(root.Name(), tmpName, "config.toml")
	if swapErr == nil {
		swInfo, stErr := root.Lstat(tmpName)
		if stErr != nil || swInfo.Mode()&os.ModeSymlink != 0 || !swInfo.Mode().IsRegular() {
			if err := AtomicSwapFn(root.Name(), tmpName, "config.toml"); err != nil {
				cleanup = false
				return fmt.Errorf("config.toml 变为非普通文件且无法换回，已保留 %q：%w", tmpName, err)
			}
			return errors.New("config.toml 在写入窗口内变为非普通文件，已拒绝覆盖")
		}
		swappedOut, swReadErr := root.ReadFile(tmpName)
		if swReadErr == nil && os.SameFile(snapshot.info, swInfo) && bytes.Equal(swappedOut, expectedOriginal) {
			return nil
		}
		if hook := TestBeforeSwapBackHook; hook != nil {
			hook()
		}
		// Concurrent modification detected: swap the third-party version back immediately.
		if backErr := AtomicSwapFn(root.Name(), tmpName, "config.toml"); backErr == nil {
			reclaimedInfo, infoErr := root.Lstat(tmpName)
			reclaimed, rErr := root.ReadFile(tmpName)
			sameTemp := infoErr == nil && os.SameFile(tmpInfo, reclaimedInfo) && rErr == nil && bytes.Equal(reclaimed, data)
			if !sameTemp {
				// A fourth writer superseded our temporary write (either modifying it in place
				// or atomically replacing it with a new inode); put that newer file back.
				if err := AtomicSwapFn(root.Name(), tmpName, "config.toml"); err != nil {
					cleanup = false
					return fmt.Errorf("%w：无法换回后续写入，已保留 %q：%w", ErrConfigTOMLChangedConcurrently, tmpName, err)
				}
			}
		} else {
			cleanup = false
			return fmt.Errorf("%w：无法换回并发写入，已保留 %q：%w", ErrConfigTOMLChangedConcurrently, tmpName, backErr)
		}
		return ErrConfigTOMLChangedConcurrently
	}
	if !errors.Is(swapErr, ErrAtomicSwapUnsupported) {
		return swapErr
	}

	return renameConfigTOMLWithRetry(root, tmpName, snapshot, configVersion{tmpInfo, data}, true)
}
