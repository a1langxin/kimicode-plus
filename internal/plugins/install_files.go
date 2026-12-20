package plugins

import (
	"errors"
	"fmt"
	"os"

	"enhancedkimi/internal/platform"
)

var (
	pluginRenamePath = func(src, dst string) error {
		return platform.RetryFileOperation(func() error { return os.Rename(src, dst) })
	}
	pluginRemoveAllPath = func(path string) error {
		return platform.RetryFileOperation(func() error { return os.RemoveAll(path) })
	}
	pluginRemoveFilePath = func(path string) error {
		err := platform.RetryFileOperation(func() error { return os.Remove(path) })
		if errors.Is(err, os.ErrNotExist) {
			return nil
		}
		return err
	}
)

func renamePluginDir(src, dst string) error { return pluginRenamePath(src, dst) }

func removePluginDir(path string) error { return pluginRemoveAllPath(path) }

func removePluginFile(path string) error { return pluginRemoveFilePath(path) }

func replacePluginDirWithBackup(target, backup string) error {
	if err := removePluginDir(target); err != nil {
		return fmt.Errorf("remove replacement directory: %w", err)
	}
	if err := renamePluginDir(backup, target); err != nil {
		return fmt.Errorf("restore previous directory: %w", err)
	}
	return nil
}
