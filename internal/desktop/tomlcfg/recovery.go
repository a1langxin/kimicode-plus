package tomlcfg

import (
	"bytes"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"strconv"
	"strings"

	"enhancedkimi/internal/platform"
)

const (
	configTOMLRecoveryPrefix       = ".config.toml.ekd-recovery-"
	configTOMLRecoveryBackupPrefix = ".config.toml.recovery-backup-"
)

var (
	configTOMLRecoveryReader = readSafeConfigTOMLWithRetry
	configTOMLRecoveryWriter func(*os.Root, []byte, []byte) error
)

func applyConfigTOMLRecovery(root *os.Root, expected, data []byte) error {
	if hook := configTOMLRecoveryWriter; hook != nil {
		return hook(root, expected, data)
	}
	return writeCheckedConfigTOMLLocked(root, expected, data)
}

func configTOMLDigestToken(data []byte) string {
	sum := sha256.Sum256(data)
	return hex.EncodeToString(sum[:])
}

func configTOMLRecoveryFileName(overwritten, replaced []byte) string {
	return configTOMLRecoveryPrefix + configTOMLDigestToken(overwritten) + "-" + configTOMLDigestToken(replaced)
}

func parseConfigTOMLRecoveryFileName(name string) (string, string, bool) {
	suffix, ok := strings.CutPrefix(name, configTOMLRecoveryPrefix)
	if !ok {
		return "", "", false
	}
	overwritten, replaced, ok := strings.Cut(suffix, "-")
	if !ok || len(overwritten) != sha256.Size*2 || len(replaced) != sha256.Size*2 {
		return "", "", false
	}
	if _, err := hex.DecodeString(overwritten + replaced); err != nil {
		return "", "", false
	}
	return overwritten, replaced, true
}

func persistConfigTOMLRecovery(root *os.Root, overwritten, replaced []byte) (string, error) {
	name := configTOMLRecoveryFileName(overwritten, replaced)
	file, err := root.OpenFile(name, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o600)
	if errors.Is(err, fs.ErrExist) {
		info, statErr := root.Lstat(name)
		if statErr != nil {
			return "", statErr
		}
		if info.Mode()&os.ModeSymlink != 0 || !info.Mode().IsRegular() {
			return "", fmt.Errorf("config.toml 恢复副本 %q 不是普通文件", name)
		}
		existing, readErr := root.ReadFile(name)
		if readErr != nil {
			return "", readErr
		}
		if !bytes.Equal(existing, replaced) {
			return "", fmt.Errorf("config.toml 恢复副本 %q 内容不一致", name)
		}
		return name, nil
	}
	if err != nil {
		return "", err
	}
	cleanup := true
	defer func() {
		if cleanup {
			_ = root.Remove(name)
		}
	}()
	if _, err := file.Write(replaced); err != nil {
		_ = file.Close()
		return "", err
	}
	if err := file.Sync(); err != nil {
		_ = file.Close()
		return "", err
	}
	if err := file.Close(); err != nil {
		return "", err
	}
	cleanup = false
	return name, nil
}

func removeConfigTOMLRecovery(root *os.Root, name string) error {
	err := platform.RetryFileOperation(func() error { return root.Remove(name) })
	if errors.Is(err, fs.ErrNotExist) {
		return nil
	}
	return err
}

// archiveConfigTOMLRecovery moves a stale recovery copy out of the blocking
// recovery namespace without overwriting any existing backup.
func archiveConfigTOMLRecovery(root *os.Root, name string, data []byte) (string, error) {
	base := configTOMLRecoveryBackupPrefix + strings.TrimPrefix(name, configTOMLRecoveryPrefix)
	for attempt := 0; attempt < 1000; attempt += 1 {
		backupName := base
		if attempt > 0 {
			backupName += "-" + strconv.Itoa(attempt)
		}
		file, err := root.OpenFile(backupName, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o600)
		if errors.Is(err, fs.ErrExist) {
			continue
		}
		if err != nil {
			return "", err
		}
		if _, err := file.Write(data); err != nil {
			_ = file.Close()
			_ = root.Remove(backupName)
			return "", err
		}
		if err := file.Sync(); err != nil {
			_ = file.Close()
			_ = root.Remove(backupName)
			return "", err
		}
		if err := file.Close(); err != nil {
			_ = root.Remove(backupName)
			return "", err
		}
		if err := removeConfigTOMLRecovery(root, name); err != nil {
			return "", fmt.Errorf("已归档恢复副本为 %q，但清理原恢复副本 %q 失败：%w", backupName, name, err)
		}
		return backupName, nil
	}
	return "", fmt.Errorf("无法为恢复副本 %q 分配不冲突的备份文件名", name)
}

func readSafeConfigTOMLWithRetry(root *os.Root) ([]byte, error) {
	var data []byte
	err := platform.RetryFileOperation(func() error {
		var readErr error
		data, readErr = ReadSafeConfigTOML(root)
		return readErr
	})
	return data, err
}

func pendingConfigTOMLRecoveries(root *os.Root) ([]string, error) {
	dir, err := root.Open(".")
	if err != nil {
		return nil, err
	}
	entries, readErr := dir.ReadDir(-1)
	closeErr := dir.Close()
	if err := errors.Join(readErr, closeErr); err != nil {
		return nil, err
	}
	var names []string
	for _, entry := range entries {
		if strings.HasPrefix(entry.Name(), configTOMLRecoveryPrefix) {
			names = append(names, entry.Name())
		}
	}
	return names, nil
}

// recoverPendingConfigTOMLWrites applies a third-party write saved during a
// fallback rollback failure. It only overwrites config.toml while it still
// matches the content that replaced the third-party write. If a newer config
// exists, the stale recovery copy is archived out of the blocking namespace.
func recoverPendingConfigTOMLWrites(root *os.Root) error {
	names, err := pendingConfigTOMLRecoveries(root)
	if err != nil {
		return fmt.Errorf("扫描 config.toml 待恢复副本失败：%w", err)
	}
	for _, name := range names {
		overwrittenToken, replacedToken, ok := parseConfigTOMLRecoveryFileName(name)
		if !ok {
			return fmt.Errorf("发现无法识别的 config.toml 恢复副本 %q", name)
		}
		info, err := root.Lstat(name)
		if err != nil {
			return err
		}
		if info.Mode()&os.ModeSymlink != 0 || !info.Mode().IsRegular() {
			return fmt.Errorf("config.toml 恢复副本 %q 不是普通文件", name)
		}
		replaced, err := root.ReadFile(name)
		if err != nil {
			return fmt.Errorf("读取 config.toml 恢复副本 %q 失败：%w", name, err)
		}
		if configTOMLDigestToken(replaced) != replacedToken {
			return fmt.Errorf("config.toml 恢复副本 %q 摘要不匹配，已保留", name)
		}
		live, err := configTOMLRecoveryReader(root)
		if err != nil {
			return errors.Join(ErrConfigTOMLChangedConcurrently,
				fmt.Errorf("读取 config.toml 以恢复第三方写入失败：%w", err))
		}
		if bytes.Equal(live, replaced) {
			if err := removeConfigTOMLRecovery(root, name); err != nil {
				return errors.Join(ErrConfigTOMLChangedConcurrently,
					fmt.Errorf("第三方写入已恢复，但清理恢复副本 %q 失败：%w", name, err))
			}
			return ErrConfigTOMLChangedConcurrently
		}
		if configTOMLDigestToken(live) != overwrittenToken {
			if _, err := archiveConfigTOMLRecovery(root, name, replaced); err != nil {
				return errors.Join(ErrConfigTOMLChangedConcurrently,
					fmt.Errorf("config.toml 已被后续写入更新，归档过期恢复副本 %q 失败：%w", name, err))
			}
			continue
		}
		if err := applyConfigTOMLRecovery(root, live, replaced); err != nil {
			return errors.Join(ErrConfigTOMLChangedConcurrently,
				fmt.Errorf("恢复 config.toml 第三方写入失败：%w", err))
		}
		confirmed, err := configTOMLRecoveryReader(root)
		if err != nil {
			return errors.Join(ErrConfigTOMLChangedConcurrently,
				fmt.Errorf("恢复 config.toml 第三方写入后无法复核：%w", err))
		}
		if !bytes.Equal(confirmed, replaced) {
			return errors.Join(ErrConfigTOMLChangedConcurrently,
				fmt.Errorf("恢复 config.toml 第三方写入后内容不一致，已保留恢复副本 %q", name))
		}
		if err := removeConfigTOMLRecovery(root, name); err != nil {
			return errors.Join(ErrConfigTOMLChangedConcurrently,
				fmt.Errorf("恢复 config.toml 第三方写入后清理副本 %q 失败：%w", name, err))
		}
		// The caller's expected snapshot predates this recovery. Require it to
		// re-read the restored config before starting another write.
		return ErrConfigTOMLChangedConcurrently
	}
	return nil
}
