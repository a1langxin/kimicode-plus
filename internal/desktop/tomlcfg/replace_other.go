//go:build !windows

package tomlcfg

import (
	"fmt"
	"os"
)

func replaceConfigEntry(root *os.Root, name string, _ *configTOMLSnapshot, _ configVersion, conditional bool) error {
	if conditional {
		return fmt.Errorf("当前文件系统无法安全执行 config.toml 条件写入，已拒绝覆盖：%w", ErrAtomicSwapUnsupported)
	}
	return root.Rename(name, "config.toml")
}
