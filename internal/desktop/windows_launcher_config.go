package desktop

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"enhancedkimi/internal/platform"
)

// WindowsLauncherConfig caches the verified installation for later launches.
// It is not an attach-state transaction and never grants trust by itself.
type WindowsLauncherConfig struct {
	DataDir            string `json:"dataDir"`
	Executable         string `json:"executable"`
	KimiExecutable     string `json:"kimiExecutable"`
	KimiHome           string `json:"kimiHome,omitempty"`
	DebugPort          int    `json:"debugPort,omitempty"`
	AllowDailyInstance bool   `json:"allowDailyInstance"`
	UpdatedAt          string `json:"updatedAt"`
}

// ReadWindowsLauncherConfig loads the persisted launcher config if present.
func ReadWindowsLauncherConfig(dataDir string) (*WindowsLauncherConfig, error) {
	if strings.TrimSpace(dataDir) == "" {
		return nil, nil
	}
	_, _, cfgPath, _ := WindowsLauncherPaths(dataDir)
	raw, err := os.ReadFile(cfgPath)
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return nil, nil
		}
		return nil, err
	}
	var cfg WindowsLauncherConfig
	if err := json.Unmarshal(raw, &cfg); err != nil {
		return nil, err
	}
	return &cfg, nil
}

// RememberWindowsKimiExecutable preserves the verified host path across core
// updates and shortcut launches without resetting the other launcher settings.
func RememberWindowsKimiExecutable(dataDir, executable string) error {
	if strings.TrimSpace(dataDir) == "" {
		return errors.New("缺少增强数据目录，无法保存 Kimi Code 安装路径")
	}
	if _, err := DefaultWindowsKimiExecutable("", executable); err != nil {
		return err
	}
	cfg, err := ReadWindowsLauncherConfig(dataDir)
	if err != nil {
		cfg = nil
	}
	if cfg == nil {
		cfg = &WindowsLauncherConfig{DataDir: dataDir}
	}
	_, _, configPath, _ := WindowsLauncherPaths(dataDir)
	if err := os.MkdirAll(filepath.Dir(configPath), 0o700); err != nil {
		return err
	}
	cfg.KimiExecutable = cleanWindowsPath(executable)
	encoded, err := json.MarshalIndent(cfg, "", "  ")
	if err != nil {
		return err
	}
	if err := platform.AtomicPrivateFile(configPath, append(encoded, '\n')); err != nil {
		return fmt.Errorf("无法保存 Kimi Code 安装路径：%w", err)
	}
	return nil
}
