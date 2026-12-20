package tomlcfg

import (
	"bytes"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"unsafe"

	"enhancedkimi/internal/platform"

	"golang.org/x/sys/windows"
)

var (
	replaceFileW                  = windows.NewLazySystemDLL("kernel32.dll").NewProc("ReplaceFileW")
	TestReadDisplacedConfigHook   func(*os.Root, string) error
	TestRemoveDisplacedConfigHook func(*os.Root, string) error
)

// ReplaceFileW needs full paths. Resolve them from the same directory handle
// used for validation (including the extended-length prefix for long paths).
func configDirectoryPath(root *os.Root) (string, error) {
	dir, err := root.Open(".")
	if err != nil {
		return "", err
	}
	defer dir.Close()
	buf := make([]uint16, 32768)
	n, err := windows.GetFinalPathNameByHandle(windows.Handle(dir.Fd()), &buf[0], uint32(len(buf)), 0)
	if err != nil {
		return "", err
	}
	if n == 0 || n >= uint32(len(buf)) {
		return "", windows.ERROR_BAD_PATHNAME
	}
	return windows.UTF16ToString(buf[:n]), nil
}

func replaceWithBackup(dir, name, backup string) error {
	to, err := windows.UTF16PtrFromString(filepath.Join(dir, "config.toml"))
	if err != nil {
		return err
	}
	from, err := windows.UTF16PtrFromString(filepath.Join(dir, name))
	if err != nil {
		return err
	}
	if backup == "" {
		// Never overwrite a file that appeared after an absence check.
		err := windows.MoveFile(from, to)
		if errors.Is(err, os.ErrExist) {
			return ErrConfigTOMLChangedConcurrently
		}
		return err
	}
	old, err := windows.UTF16PtrFromString(filepath.Join(dir, backup))
	if err != nil {
		return err
	}
	ok, _, callErr := replaceFileW.Call(uintptr(unsafe.Pointer(to)), uintptr(unsafe.Pointer(from)), uintptr(unsafe.Pointer(old)), 0, 0, 0)
	if ok != 0 {
		return nil
	}
	if errors.Is(callErr, windows.ERROR_UNABLE_TO_MOVE_REPLACEMENT_2) {
		// The old file has moved to the backup, but installation failed.
		if restoreErr := platform.RetryFileOperation(func() error { return windows.MoveFile(old, to) }); restoreErr != nil {
			return fmt.Errorf("%w，替换 config.toml 失败，已保留原文件 %q (%w, %w)", ErrConfigTOMLChangedConcurrently, backup, callErr, restoreErr)
		}
	}
	if errors.Is(callErr, os.ErrNotExist) {
		return ErrConfigTOMLChangedConcurrently
	}
	return callErr
}

func readConfigVersion(root *os.Root, name string) (configVersion, error) {
	info, err := root.Lstat(name)
	if err != nil {
		return configVersion{}, err
	}
	if !info.Mode().IsRegular() {
		return configVersion{}, errors.New("config.toml 备份不是普通文件")
	}
	f, err := root.Open(name)
	if err != nil {
		return configVersion{}, err
	}
	defer f.Close()
	info, err = f.Stat()
	if err != nil {
		return configVersion{}, err
	}
	data, err := io.ReadAll(f)
	return configVersion{info, data}, err
}

func (v configVersion) matches(actual configVersion) bool {
	return os.SameFile(v.info, actual.info) && bytes.Equal(v.data, actual.data)
}

// The original file handle cannot detect another process replacing the entire
// directory entry. Keep the file displaced by the OS, and restore it on an
// identity mismatch. A restore also saves the file it displaces, so a later
// writer cannot silently lose its changes during rollback.
func replaceConfigEntry(root *os.Root, name string, snapshot *configTOMLSnapshot, next configVersion, _ bool) error {
	dir, err := configDirectoryPath(root)
	if err != nil {
		return err
	}
	prior := configVersion{snapshot.info, snapshot.data}
	if prior.info == nil {
		return replaceWithBackup(dir, name, "")
	}
	source := name
	for attempt := 0; attempt < 3; attempt++ {
		backup := fmt.Sprintf("%s.%d.bak", name, attempt)
		if attempt == 0 {
			if err := replaceWithBackup(dir, source, backup); err != nil {
				return err
			}
			// The old handle can block ReplaceFileW from installing the displaced file again.
			snapshot.close()
		} else {
			if hook := TestBeforeSwapBackHook; hook != nil {
				hook()
			}
			err := platform.RetryFileOperation(func() error {
				live, err := readConfigVersion(root, "config.toml")
				if err != nil {
					return err
				}
				if !prior.matches(live) {
					return ErrConfigTOMLChangedConcurrently
				}
				return replaceWithBackup(dir, source, backup)
			})
			if err != nil {
				return retainDisplacedConfig(root, source, prior, next, err)
			}
		}
		var old configVersion
		err := platform.RetryFileOperation(func() error {
			var readErr error
			if hook := TestReadDisplacedConfigHook; hook != nil {
				if err := hook(root, backup); err != nil {
					return err
				}
			}
			old, readErr = readConfigVersion(root, backup)
			return readErr
		})
		if err != nil {
			if attempt == 0 {
				return &PostReplaceError{Backup: backup, Err: fmt.Errorf("无法核对被替换的文件：%w", err)}
			}
			return fmt.Errorf("%w，无法核对回滚时替换的文件 %q：%w", ErrConfigTOMLChangedConcurrently, backup, err)
		}
		if prior.matches(old) {
			cleanupErr := removeDisplacedConfig(root, backup)
			if attempt > 0 {
				if cleanupErr != nil {
					return fmt.Errorf("%w，清理回滚副本 %q 失败：%w", ErrConfigTOMLChangedConcurrently, backup, cleanupErr)
				}
				return ErrConfigTOMLChangedConcurrently
			}
			if cleanupErr != nil {
				return &PostReplaceError{Backup: backup, OriginalVerified: true, Err: fmt.Errorf("清理原文件副本失败：%w", cleanupErr)}
			}
			return nil
		}
		source, prior, next = backup, next, old
	}
	return retainDisplacedConfig(root, source, prior, next, errors.New("配置持续变化"))
}

func removeDisplacedConfig(root *os.Root, backup string) error {
	if hook := TestRemoveDisplacedConfigHook; hook != nil {
		if err := hook(root, backup); err != nil {
			return err
		}
	}
	return removeConfigTOMLRecovery(root, backup)
}

// Preserve a failed rollback for the next checked write. The recovery name
// binds the saved bytes to the exact content that displaced them.
func retainDisplacedConfig(root *os.Root, source string, live, displaced configVersion, cause error) error {
	name, err := persistConfigTOMLRecovery(root, live.data, displaced.data)
	if err != nil {
		return fmt.Errorf("%w，恢复失败，已保留原文件 %q (%w, %w)", ErrConfigTOMLChangedConcurrently, source, cause, err)
	}
	cleanupErr := removeConfigTOMLRecovery(root, source)
	return errors.Join(fmt.Errorf("%w，已保留待恢复副本 %q (%w)", ErrConfigTOMLChangedConcurrently, name, cause), cleanupErr)
}
