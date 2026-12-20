package plugins

import (
	"context"
	"database/sql"
	"errors"
	"net/http"
	"os"
	"path/filepath"

	"enhancedkimi/internal/credentials"
	"enhancedkimi/internal/redact"
	"enhancedkimi/internal/storage"
)

const uninstallPendingMessage = "卸载记录未能写入，请重试卸载"

func uninstallPendingDir(dir string) string {
	if dir == "" {
		return ""
	}
	return filepath.Join(filepath.Dir(dir), ".removing-"+filepath.Base(dir))
}

// Uninstall removes the files, the private storage and the token, and leaves a
// tombstone so the bundled copy is not released again. The tombstone is what
// makes "uninstall" a decision rather than a temporary deletion.
func (m *Manager) Uninstall(ctx context.Context, id string) error {
	return m.UninstallWithOptions(ctx, id, false)
}

// UninstallWithOptions removes the files, the private storage and the token,
// and leaves a tombstone so the bundled copy is not released again. The
// tombstone is what makes "uninstall" a decision rather than a temporary
// deletion.
//
// The whole lifecycle is serialized under installMu, the same lock Install and
// Update hold, so a concurrent install or update of the same ID cannot interleave
// with the removal.
func (m *Manager) UninstallWithOptions(ctx context.Context, id string, deleteData bool) error {
	m.installMu.Lock()
	defer m.installMu.Unlock()
	if _, err := m.StopDevWatch(id); err != nil {
		var pluginErr *Error
		if !errors.As(err, &pluginErr) || pluginErr.Code != "PLUGIN_DEV_WATCH_INACTIVE" {
			_ = recordActivity(ctx, m.db, id, ActivityError, "插件卸载时开发监听未能停止："+redact.Text(err.Error()), m.now())
		}
	}
	m.mu.Lock()
	item, ok := m.entries[id]
	if !ok {
		m.mu.Unlock()
		return apiError(http.StatusNotFound, "PLUGIN_NOT_FOUND", "插件未安装")
	}
	dir := item.dir
	now := m.now()
	name, version, source := item.manifest.Name, item.manifest.Version, item.source
	snapshot := *item
	onUninstall := m.onUninstall
	// Stop first, remove second. A file or row failure below leaves the plugin
	// installed but stopped, never running with a token that outlives the
	// uninstall decision the user just made.
	item.state = StateDisabled
	item.enabled = false
	item.forced = false
	item.safeModeBlocked = false
	if !item.uninstallFailed {
		item.errText = ""
	}
	item.uninstalling = true
	item.updated = now
	delete(m.tokens, id)
	m.mu.Unlock()
	defer func() {
		m.mu.Lock()
		if cur := m.entries[id]; cur == item {
			cur.uninstalling = false
		}
		m.mu.Unlock()
	}()
	m.releaseViews(id)
	m.releaseCommands(id)
	if err := m.releaseSessionWatches(ctx, id); err != nil {
		_ = recordActivity(ctx, m.db, id, ActivityDisable, "卸载前已停止插件，但会话订阅未能全部释放："+err.Error(), now)
	}
	if err := m.releaseLeases(ctx, id); err != nil {
		_ = recordActivity(ctx, m.db, id, ActivityDisable, "卸载前已停止插件，但存储租约未能全部释放："+err.Error(), now)
	}
	if err := m.stopWorkWithReason(ctx, id, StopReasonUninstall); err != nil {
		_ = recordActivity(ctx, m.db, id, ActivityDisable, "卸载前已停止插件，但后台任务未能全部结束："+err.Error(), now)
	}
	// Staged bytes are part of the running instance: nothing can release a batch
	// once the plugin is gone, and the TTL sweep only runs when the plugin stages
	// again, so removal has to clear the root here.
	stagedErr := m.purgeStaged(id)
	if err := setState(ctx, m.db, id, StateDisabled, false, "", now); err != nil {
		return apiError(http.StatusInternalServerError, "PLUGIN_STATE_UNAVAILABLE", "无法保存插件状态，插件仍保持停用")
	}
	if err := m.markPendingUpdateExplicitlyDisabled(id, dir); err != nil {
		_ = recordActivity(ctx, m.db, id, ActivityUninstall, "卸载前未能保存插件停用意图："+redact.Text(err.Error()), now)
		return apiError(http.StatusInternalServerError, "PLUGIN_UNINSTALL_FAILED", "无法保存插件停用意图，请重试卸载")
	}
	_ = recordActivity(ctx, m.db, id, ActivityDisable, "卸载前已停用插件并撤销令牌", now)

	// Serialize all durable cleanup (external hook, vault, storage clear and
	// tombstone commit) against in-flight storage/credential writes. Because the
	// token was already revoked above, any write that acquires dataMu after this
	// exclusive lock releases will observe the revoked token and abort without
	// resurrecting data.
	m.dataMu.Lock()
	dataLocked := true
	unlockData := func() {
		if dataLocked {
			dataLocked = false
			m.dataMu.Unlock()
		}
	}
	defer unlockData()

	if onUninstall != nil {
		if err := onUninstall(ctx, id, deleteData); err != nil {
			_ = recordActivity(ctx, m.db, id, ActivityUninstall, "卸载时外部数据清理未完全成功："+err.Error(), now)
			if deleteData {
				const hookErrMsg = "卸载时外部数据清理失败，请重试卸载"
				m.mu.Lock()
				if cur := m.entries[id]; cur != nil {
					cur.state = StateDisabled
					cur.enabled = false
					cur.errText = hookErrMsg
				}
				delete(m.tokens, id)
				m.mu.Unlock()
				unlockData()
				m.notifyChange()
				return apiError(http.StatusInternalServerError, "PLUGIN_UNINSTALL_FAILED", hookErrMsg)
			}
		}
	}

	// The vault has to go before the files and the record do: once the tombstone
	// stands, the namespace prefix this install used is the only address its
	// credentials ever had, and a locked vault must stop the uninstall here so
	// the user can unlock and retry with everything still in place.
	if deleteData {
		if err := m.clearPluginCredentials(ctx, snapshot); err != nil {
			if errors.Is(err, credentials.ErrLocked) {
				_ = recordActivity(ctx, m.db, id, ActivityUninstall, "凭据库已锁定，插件凭据未能清理", now)
				return apiError(http.StatusLocked, "PLUGIN_CREDENTIAL_LOCKED", "凭据库已锁定，请先解锁凭据库后重试卸载以清理插件凭据")
			}
			_ = recordActivity(ctx, m.db, id, ActivityUninstall, "插件凭据未能清理："+err.Error(), now)
			return apiError(http.StatusInternalServerError, "PLUGIN_UNINSTALL_FAILED", "无法清理插件凭据，请重试卸载")
		}
	}
	var blobPendingDir string
	blobCommitted := false
	defer func() {
		if !blobCommitted && blobPendingDir != "" {
			_ = m.restorePluginBlobDirRemoval(source, id, blobPendingDir)
		}
	}()
	if deleteData {
		var blobStageErr error
		blobPendingDir, blobStageErr = m.stagePluginBlobDirRemoval(source, id)
		if blobStageErr != nil {
			_ = recordActivity(ctx, m.db, id, ActivityUninstall, "插件文件存储未能暂存清理："+blobStageErr.Error(), now)
			return apiError(http.StatusInternalServerError, "PLUGIN_UNINSTALL_FAILED", "无法清理插件文件存储，请重试卸载")
		}
	}
	pendingDir := uninstallPendingDir(dir)
	if dir != "" {
		if _, statErr := os.Stat(dir); statErr == nil {
			if err := removePluginDir(pendingDir); err != nil {
				return apiError(http.StatusInternalServerError, "PLUGIN_UNINSTALL_FAILED", "无法清理插件卸载暂存目录，插件仍保持停用")
			}
			if err := renamePluginDir(dir, pendingDir); err != nil {
				return apiError(http.StatusInternalServerError, "PLUGIN_UNINSTALL_FAILED", "无法删除插件文件，插件仍保持停用")
			}
		} else if !os.IsNotExist(statErr) {
			return apiError(http.StatusInternalServerError, "PLUGIN_UNINSTALL_FAILED", "无法检查插件文件，插件仍保持停用")
		}
	}
	if stagedErr != nil {
		_ = recordActivity(ctx, m.db, id, ActivityUninstall, "插件已卸载，但暂存附件未能清理："+stagedErr.Error(), now)
	}
	// One transaction owns the durable half of the uninstall: the record becomes
	// the tombstone and the private storage is dropped with it, or neither
	// happens. Staging the plugin directory into `.removing-<id>` before the
	// commit both verifies filesystem movability and leaves a durable marker if
	// the database write fails, so a restart keeps the pending-uninstall state
	// instead of re-releasing the bundled copy.
	persistErr := storage.Transaction(ctx, m.db, func(tx *sql.Tx) error {
		if err := deleteRecordTx(ctx, tx, id); err != nil {
			return err
		}
		if deleteData {
			if err := storageClearTx(ctx, tx, pluginStorageScope(source, id)); err != nil {
				return err
			}
		}
		return saveRecord(ctx, tx, record{
			id: id, name: name, version: version,
			manifest: mustJSON(map[string]any{"id": id, "name": name, "version": version}), capabilities: []string{}, source: source,
			state: StateUninstall, tombstone: true, installedAt: now, updatedAt: now,
		})
	})
	if persistErr != nil {
		if blobPendingDir != "" {
			_ = m.restorePluginBlobDirRemoval(source, id, blobPendingDir)
			blobPendingDir = ""
		}
		if pendingDir != "" {
			if _, statErr := os.Stat(pendingDir); os.IsNotExist(statErr) {
				_ = os.MkdirAll(pendingDir, 0o700)
			}
		}
		m.mu.Lock()
		if entry := m.entries[id]; entry != nil {
			entry.state = StateDisabled
			entry.enabled = false
			entry.uninstallFailed = true
			entry.errText = uninstallPendingMessage
		}
		delete(m.tokens, id)
		m.mu.Unlock()
		unlockData()
		m.notifyChange()
		_ = recordActivity(ctx, m.db, id, ActivityUninstall, "插件文件已移除，但卸载记录未能写入："+persistErr.Error(), now)
		return apiError(http.StatusInternalServerError, "PLUGIN_UNINSTALL_FAILED", uninstallPendingMessage)
	}
	blobCommitted = true
	m.mu.Lock()
	delete(m.entries, id)
	delete(m.tokens, id)
	m.order = removeString(m.order, id)
	m.mu.Unlock()
	cleanupComplete := true
	if pendingDir != "" {
		if err := removePluginDir(pendingDir); err != nil {
			_ = recordActivity(ctx, m.db, id, ActivityUninstall, "插件已卸载，但卸载暂存目录未能清理："+err.Error(), now)
			cleanupComplete = false
		}
	}
	if cleanupComplete {
		if err := clearPendingUpdateFiles(dir); err != nil {
			_ = recordActivity(ctx, m.db, id, ActivityUninstall, "插件已卸载，但更新事务或旧版本备份未能清理："+err.Error(), now)
		}
	}
	if blobPendingDir != "" {
		if err := m.finishPluginBlobDirRemoval(blobPendingDir); err != nil {
			_ = recordActivity(ctx, m.db, id, ActivityUninstall, "插件已卸载，但文件存储暂存目录未能清理："+err.Error(), now)
		}
	}
	unlockData()
	_ = recordActivity(ctx, m.db, id, ActivityUninstall, "插件已卸载；卸载后不会自动恢复预装副本", now)
	m.notifyChange()
	return nil
}

// ensureActiveWrite re-checks under m.mu that the install and runtime token
// observed at action entry are still active. Callers hold m.dataMu.RLock so
// this check and the subsequent durable write cannot interleave with
// UninstallWithOptions's cleanup transaction.
