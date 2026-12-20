package plugins

import (
	"context"
	"net/http"
	"os"
	"path/filepath"

	"enhancedkimi/internal/redact"
	"enhancedkimi/internal/storage"
)

// commitOfficialInstall moves a verified staged package into place as a fresh
// bundled-source install and records the signed manifest as durable evidence.
// It runs under installMu, like every other install commit.
func (m *Manager) commitOfficialInstall(ctx context.Context, pkg stagedPackage, grants Grants, signedManifest []byte) (Plugin, error) {
	m.installMu.Lock()
	defer m.installMu.Unlock()
	if m.safe() {
		return Plugin{}, apiError(http.StatusConflict, "SAFE_MODE", "安全模式已阻止安装或更新插件")
	}

	manifest := pkg.manifest
	id := manifest.ID
	target := filepath.Join(m.pluginsDir(), manifest.DataDirName())

	m.mu.Lock()
	if m.closed {
		m.mu.Unlock()
		return Plugin{}, m.closedError()
	}
	if item := m.entries[id]; item != nil {
		if item.uninstallFailed {
			m.mu.Unlock()
			return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UNINSTALL_FAILED", "插件正在等待重试卸载，无法在线安装")
		}
		// An install that raced our download owns this ID, even if disabled.
		m.mu.Unlock()
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_INSTALL_FAILED", "插件安装状态已变化，请刷新后重试")
	}
	m.mu.Unlock()

	if err := os.MkdirAll(m.pluginsDir(), 0o700); err != nil {
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "无法创建插件目录")
	}
	if err := m.prepareFreshInstall(ctx, id, SourceBundled, target); err != nil {
		return Plugin{}, err
	}
	if err := checkInstallRecovery(target); err != nil {
		return Plugin{}, err
	}
	if _, err := os.Lstat(target); err == nil {
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_ALREADY_INSTALLED", "插件目录已存在，请改用恢复预装插件或更新流程")
	} else if !os.IsNotExist(err) {
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "无法检查现有插件目录")
	}
	installTx := updateTransaction{
		PluginID:   id,
		Phase:      "installing",
		NewVersion: manifest.Version,
		NewDigest:  pkg.digest,
		UpdatedAt:  storage.SortableTime(m.now()),
	}
	if err := writeUpdateTx(target, installTx); err != nil {
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "无法写入插件安装事务记录")
	}

	if err := renamePluginDir(pkg.pluginDir(), target); err != nil {
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "无法写入新版本插件文件")
	}
	digest, err := DirDigest(target)
	if err != nil || digest != pkg.digest {
		if removeErr := removePluginDir(target); removeErr != nil {
			return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "安装后的插件摘要校验失败，且无法清理新版本文件，已保留安装事务以便重启重试："+redact.Text(removeErr.Error()))
		}
		_ = removeUpdateTx(target)
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "安装后的插件摘要校验失败，已清理")
	}

	now := m.now()
	nextItem := &entry{
		manifest:         manifest,
		grants:           grants,
		declared:         manifest.CapabilityNames(),
		source:           SourceBundled,
		dir:              target,
		installDigest:    digest,
		officialManifest: append([]byte(nil), signedManifest...),
		state:            StateDisabled,
		enabled:          false,
		installed:        now,
		updated:          now,
	}
	stored := record{
		id:               manifest.ID,
		name:             manifest.Name,
		version:          manifest.Version,
		manifest:         pkg.data,
		capabilities:     grants.Names(),
		source:           SourceBundled,
		installDigest:    digest,
		officialManifest: nextItem.officialManifest,
		desired:          false,
		state:            StateDisabled,
		installedAt:      now,
		updatedAt:        now,
	}
	if err := saveRecord(ctx, m.db, stored); err != nil {
		if removeErr := removePluginDir(target); removeErr != nil {
			return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_STATE_UNAVAILABLE", "无法保存插件安装状态，且无法清理新版本文件，已保留安装事务以便重启重试："+redact.Text(removeErr.Error()))
		}
		_ = removeUpdateTx(target)
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_STATE_UNAVAILABLE", "无法保存插件安装状态")
	}
	if err := removeUpdateTx(target); err != nil {
		_ = recordActivity(ctx, m.db, id, ActivityError, "插件已安装，但安装事务记录未能清理："+redact.Text(err.Error()), now)
	}

	m.mu.Lock()
	// An uninstalled tombstone never carries an in-memory entry here, so adding
	// the entry back is all the clearing the tombstone needs on the DB side
	// (saveRecord replaced the tombstone row above).
	nextItem.revision = m.nextRevisionLocked()
	m.entries[id] = nextItem
	if !contains(m.order, id) {
		m.order = append(m.order, id)
		sortStrings(m.order)
	}
	snapshot := *nextItem
	host := m.host
	m.mu.Unlock()
	_ = recordActivity(ctx, m.db, id, ActivityInstall, "已从官方目录安装 "+manifest.Name+" "+manifest.Version, now)
	m.notifyChange()
	return m.present(snapshot, host), nil
}
