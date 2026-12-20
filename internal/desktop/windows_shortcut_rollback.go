package desktop

import (
	"bytes"
	"errors"
	"fmt"
	"os"
	"strings"
	"time"
)

type windowsShortcutRollbackTarget struct {
	backup   WindowsShortcutBackup
	priorRaw []byte
}

func failWindowsShortcutInstall(
	dataDir, scriptPath string,
	manifest *WindowsShortcutManifest,
	primaryErr error,
	targets []windowsShortcutRollbackTarget,
	preexistingActive bool,
) (LaunchAgentState, *WindowsShortcutManifest, error) {
	rollbackErrs := rollbackWindowsShortcutTargets(targets, scriptPath)
	if len(rollbackErrs) > 0 {
		combined := fmt.Errorf(
			"%w（快捷方式回滚未完成，已保留接管清单供恢复重试：%v）",
			primaryErr,
			errors.Join(rollbackErrs...),
		)
		return LaunchAgentState{Enabled: true, Path: scriptPath, Error: combined.Error()}, nil, combined
	}
	if preexistingActive {
		manifest.Enabled = true
		combined := fmt.Errorf("%w（已恢复安装前状态，原有快捷方式接管保持启用）", primaryErr)
		return LaunchAgentState{Enabled: true, Path: scriptPath, Error: combined.Error()}, nil, combined
	}
	manifest.Enabled = false
	manifest.UpdatedAt = time.Now().UTC().Format(time.RFC3339)
	if err := windowsShortcutWriteManifest(dataDir, manifest); err != nil {
		combined := fmt.Errorf("%w（快捷方式已恢复，但更新备份清单失败，已保留恢复记录：%v）", primaryErr, err)
		return LaunchAgentState{Enabled: true, Path: scriptPath, Error: combined.Error()}, nil, combined
	}
	combined := fmt.Errorf("%w（已回滚全部改动）", primaryErr)
	return LaunchAgentState{Path: scriptPath, Error: combined.Error()}, nil, combined
}

func rollbackWindowsShortcutTargets(targets []windowsShortcutRollbackTarget, scriptPath string) []error {
	rollbackErrs := make([]error, 0)
	for _, target := range targets {
		backupRaw, err := os.ReadFile(target.backup.BackupPath)
		if err != nil {
			rollbackErrs = append(rollbackErrs, fmt.Errorf("读取快捷方式备份 %s 失败：%w", target.backup.BackupPath, err))
			continue
		}
		if strings.TrimSpace(target.backup.SHA256) == "" || sha256Hex(backupRaw) != target.backup.SHA256 {
			rollbackErrs = append(rollbackErrs, fmt.Errorf("快捷方式备份 %s 校验和缺失或不匹配，拒绝回滚", target.backup.BackupPath))
			continue
		}
		current, err := os.ReadFile(target.backup.OriginalPath)
		if err != nil {
			rollbackErrs = append(rollbackErrs, fmt.Errorf("读取当前快捷方式 %s 失败：%w", target.backup.OriginalPath, err))
			continue
		}
		if bytes.Equal(current, target.priorRaw) {
			continue
		}
		if !windowsShortcutManagedBytes(current, scriptPath) {
			rollbackErrs = append(rollbackErrs, fmt.Errorf("快捷方式 %s 已被外部改写，拒绝回滚覆盖", target.backup.OriginalPath))
			continue
		}
		if err := windowsShortcutWriteFile(target.backup.OriginalPath, target.priorRaw); err != nil {
			rollbackErrs = append(rollbackErrs, fmt.Errorf("写回快捷方式 %s 失败：%w", target.backup.OriginalPath, err))
			continue
		}
		confirmed, err := os.ReadFile(target.backup.OriginalPath)
		if err != nil {
			rollbackErrs = append(rollbackErrs, fmt.Errorf("校验回滚后的快捷方式 %s 失败：%w", target.backup.OriginalPath, err))
			continue
		}
		if !bytes.Equal(confirmed, target.priorRaw) {
			rollbackErrs = append(rollbackErrs, fmt.Errorf("回滚后的快捷方式 %s 内容不匹配", target.backup.OriginalPath))
		}
	}
	return rollbackErrs
}
