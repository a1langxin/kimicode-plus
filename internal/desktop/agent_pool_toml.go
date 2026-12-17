package desktop

import (
	"bytes"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"io/fs"
	"os"
	"path/filepath"
	"strings"
	"time"

	"github.com/gofrs/flock"
)

var (
	agentPoolReloadTimeout           = 2500 * time.Millisecond
	agentPoolReloadInterval          = 40 * time.Millisecond
	errConfigTOMLChangedConcurrently = errors.New("官方配置文件在写入前已被并发修改")
	errAtomicSwapUnsupported         = errors.New("filesystem does not support atomic directory entry swap")
	// atomicSwapFn defaults to the OS atomic directory-entry swap primitive and
	// can be overridden in tests to exercise the non-swap fallback path.
	atomicSwapFn = atomicSwapInDir
	// testBeforeAtomicSwapHook is nil in production; tests use it to inject a
	// concurrent third-party write between the pre-check and the atomic swap/rename.
	testBeforeAtomicSwapHook func()
	// testBeforeSwapBackHook is nil in production; tests use it to inject a fourth-
	// party write between the initial swap and the conflict swap-back.
	testBeforeSwapBackHook func()
)

func lockConfigTOMLDir(dirPath string) (*flock.Flock, error) {
	sum := sha256.Sum256([]byte(filepath.Clean(dirPath)))
	lockPath := filepath.Join(os.TempDir(), "ekd-config-toml-"+hex.EncodeToString(sum[:8])+".lock")
	fl := flock.New(lockPath)
	if err := fl.Lock(); err != nil {
		return nil, err
	}
	return fl, nil
}

func openSafeKimiHomeRoot(kimiHome string) (*os.Root, error) {
	cleaned := filepath.Clean(strings.TrimSpace(kimiHome))
	if cleaned == "" || cleaned == "." {
		return nil, errors.New("无法定位 KIMI_CODE_HOME 配置目录")
	}
	info, err := os.Lstat(cleaned)
	if err != nil {
		return nil, fmt.Errorf("无法访问 KIMI_CODE_HOME 目录：%w", err)
	}
	if info.Mode()&os.ModeSymlink != 0 || !info.IsDir() {
		return nil, errors.New("KIMI_CODE_HOME 必须是普通目录，拒绝跟随符号链接")
	}
	root, err := os.OpenRoot(cleaned)
	if err != nil {
		return nil, fmt.Errorf("无法打开 KIMI_CODE_HOME 目录：%w", err)
	}
	return root, nil
}

func readSafeConfigTOML(root *os.Root) ([]byte, error) {
	info, err := root.Lstat("config.toml")
	if err != nil {
		return nil, err
	}
	if info.Mode()&os.ModeSymlink != 0 || !info.Mode().IsRegular() {
		return nil, errors.New("config.toml 必须是普通文件，拒绝跟随符号链接")
	}
	return root.ReadFile("config.toml")
}

func backupAgentPoolMigration(root *os.Root, original []byte) (string, error) {
	name := "config.toml.agent-pool-" + time.Now().Format("20060102-150405.000000000") + ".bak"
	f, err := root.OpenFile(name, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0600)
	if err != nil {
		return "", err
	}
	if _, err = f.Write(original); err == nil {
		err = f.Sync()
	}
	if err = errors.Join(err, f.Close()); err != nil {
		return "", errors.Join(err, root.Remove(name))
	}
	return name, nil
}

func writeSafeConfigTOMLAtomic(root *os.Root, data []byte) error {
	return writeSafeConfigTOMLAtomicChecked(root, nil, false, data)
}

func writeSafeConfigTOMLAtomicIfUnchanged(root *os.Root, expectedOriginal, data []byte) error {
	return writeSafeConfigTOMLAtomicChecked(root, expectedOriginal, true, data)
}

func writeSafeConfigTOMLAtomicLocked(root *os.Root, data []byte) error {
	if info, err := root.Lstat("config.toml"); err == nil {
		if info.Mode()&os.ModeSymlink != 0 || !info.Mode().IsRegular() {
			return errors.New("config.toml 必须是普通文件，拒绝写入符号链接")
		}
	} else if !errors.Is(err, fs.ErrNotExist) {
		return err
	}
	var rnd [8]byte
	_, _ = rand.Read(rnd[:])
	tmpName := ".config.toml.ekd-" + hex.EncodeToString(rnd[:]) + ".tmp"
	f, err := root.OpenFile(tmpName, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o600)
	if err != nil {
		return err
	}
	cleanup := true
	defer func() {
		if cleanup {
			_ = root.Remove(tmpName)
		}
	}()
	if _, err := f.Write(data); err != nil {
		_ = f.Close()
		return err
	}
	if err := f.Sync(); err != nil {
		_ = f.Close()
		return err
	}
	if err := f.Close(); err != nil {
		return err
	}
	if err := root.Rename(tmpName, "config.toml"); err != nil {
		return err
	}
	cleanup = false
	return nil
}

func writeSafeConfigTOMLAtomicChecked(root *os.Root, expectedOriginal []byte, checkUnchanged bool, data []byte) error {
	if fl, lockErr := lockConfigTOMLDir(root.Name()); lockErr == nil {
		defer func() { _ = fl.Unlock() }()
	}
	if !checkUnchanged {
		return writeSafeConfigTOMLAtomicLocked(root, data)
	}
	if info, err := root.Lstat("config.toml"); err == nil {
		if info.Mode()&os.ModeSymlink != 0 || !info.Mode().IsRegular() {
			return errors.New("config.toml 必须是普通文件，拒绝写入符号链接")
		}
	} else if !errors.Is(err, fs.ErrNotExist) {
		return err
	}
	var rnd [8]byte
	_, _ = rand.Read(rnd[:])
	tmpName := ".config.toml.ekd-" + hex.EncodeToString(rnd[:]) + ".tmp"
	f, err := root.OpenFile(tmpName, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o600)
	if err != nil {
		return err
	}
	cleanup := true
	defer func() {
		if cleanup {
			_ = root.Remove(tmpName)
		}
	}()
	if _, err := f.Write(data); err != nil {
		_ = f.Close()
		return err
	}
	if err := f.Sync(); err != nil {
		_ = f.Close()
		return err
	}
	if err := f.Close(); err != nil {
		return err
	}
	tmpInfo, tmpStatErr := root.Lstat(tmpName)
	if tmpStatErr != nil {
		return tmpStatErr
	}

	origInfo, lstatErr := root.Lstat("config.toml")
	if lstatErr != nil {
		return errConfigTOMLChangedConcurrently
	}
	if origInfo.Mode()&os.ModeSymlink != 0 || !origInfo.Mode().IsRegular() {
		return errors.New("config.toml 必须是普通文件，拒绝写入符号链接")
	}
	origFile, openErr := root.Open("config.toml")
	if openErr != nil {
		return errConfigTOMLChangedConcurrently
	}
	// Stat the open handle immediately so Windows populates FileIndex/Volume
	// eagerly via GetFileInformationByHandle; root.Lstat populates FileID lazily
	// by path during os.SameFile, which would re-open a concurrently renamed file.
	origFileInfo, origStatErr := origFile.Stat()
	if origStatErr != nil || !origFileInfo.Mode().IsRegular() {
		_ = origFile.Close()
		return errConfigTOMLChangedConcurrently
	}
	current, readErr := io.ReadAll(origFile)
	if readErr != nil || !bytes.Equal(current, expectedOriginal) {
		_ = origFile.Close()
		return errConfigTOMLChangedConcurrently
	}

	if hook := testBeforeAtomicSwapHook; hook != nil {
		hook()
	}

	// Atomically swap tmpName <-> config.toml so whatever exact file occupied
	// config.toml at the instant of the kernel rename lands intact in tmpName.
	// If a third party modified or replaced config.toml between the pre-check
	// and the swap, swapping tmpName right back restores their exact write.
	swapErr := atomicSwapFn(root.Name(), tmpName, "config.toml")
	if swapErr == nil {
		_ = origFile.Close()
		swInfo, stErr := root.Lstat(tmpName)
		if stErr != nil || swInfo.Mode()&os.ModeSymlink != 0 || !swInfo.Mode().IsRegular() {
			_ = atomicSwapFn(root.Name(), tmpName, "config.toml")
			return errors.New("config.toml 在写入窗口内变为非普通文件，已拒绝覆盖")
		}
		swappedOut, swReadErr := root.ReadFile(tmpName)
		if swReadErr == nil && bytes.Equal(swappedOut, expectedOriginal) {
			return nil
		}
		if hook := testBeforeSwapBackHook; hook != nil {
			hook()
		}
		// Concurrent modification detected: swap the third-party version back immediately.
		if backErr := atomicSwapFn(root.Name(), tmpName, "config.toml"); backErr == nil {
			reclaimedInfo, infoErr := root.Lstat(tmpName)
			reclaimed, rErr := root.ReadFile(tmpName)
			sameTemp := infoErr == nil && os.SameFile(tmpInfo, reclaimedInfo) && rErr == nil && bytes.Equal(reclaimed, data)
			if !sameTemp {
				// A fourth writer superseded our temporary write (either modifying it in place
				// or atomically replacing it with a new inode); put that newer file back.
				_ = atomicSwapFn(root.Name(), tmpName, "config.toml")
			}
		} else {
			cleanup = false
		}
		return errConfigTOMLChangedConcurrently
	}
	if !errors.Is(swapErr, errAtomicSwapUnsupported) {
		_ = origFile.Close()
		return swapErr
	}

	// Fallback for platforms/filesystems without atomic directory-entry swap:
	// re-verify the directory entry still points to the same inode right before
	// Rename, then re-read the opened inode to catch and restore in-place appends
	// without re-acquiring flock.
	if afterInfo, stErr := root.Lstat("config.toml"); stErr != nil || afterInfo.Mode()&os.ModeSymlink != 0 || !afterInfo.Mode().IsRegular() || !os.SameFile(origFileInfo, afterInfo) {
		_ = origFile.Close()
		return errConfigTOMLChangedConcurrently
	}
	if err := root.Rename(tmpName, "config.toml"); err != nil {
		_ = origFile.Close()
		return err
	}
	cleanup = false
	_, seekErr := origFile.Seek(0, io.SeekStart)
	var replacedBytes []byte
	var rereadErr error
	if seekErr == nil {
		replacedBytes, rereadErr = io.ReadAll(origFile)
	}
	_ = origFile.Close()
	if seekErr == nil && rereadErr == nil && !bytes.Equal(replacedBytes, expectedOriginal) {
		if live, lErr := readSafeConfigTOML(root); lErr == nil && bytes.Equal(live, data) {
			_ = writeSafeConfigTOMLAtomicLocked(root, replacedBytes)
		}
		return errConfigTOMLChangedConcurrently
	}
	return nil
}
