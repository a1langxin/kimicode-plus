package tomlcfg

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/gofrs/flock"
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

func OpenSafeKimiHomeRoot(kimiHome string) (*os.Root, error) {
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

func ReadSafeConfigTOML(root *os.Root) ([]byte, error) {
	info, err := root.Lstat("config.toml")
	if err != nil {
		return nil, err
	}
	if info.Mode()&os.ModeSymlink != 0 || !info.Mode().IsRegular() {
		return nil, errors.New("config.toml 必须是普通文件，拒绝跟随符号链接")
	}
	return root.ReadFile("config.toml")
}
