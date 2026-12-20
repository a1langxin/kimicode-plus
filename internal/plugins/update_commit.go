package plugins

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"enhancedkimi/internal/redact"
	"enhancedkimi/internal/storage"
)

func (m *Manager) commitOfficialUpdate(ctx context.Context, pkg stagedPackage, signedManifest []byte, grantAdded bool) (Plugin, error) {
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
	live := m.entries[id]
	if live == nil {
		m.mu.Unlock()
		return Plugin{}, apiError(http.StatusNotFound, "PLUGIN_NOT_FOUND", "插件未安装")
	}
	if live.source != SourceBundled {
		m.mu.Unlock()
		return Plugin{}, localUpdateRequired()
	}
	if live.uninstallFailed {
		m.mu.Unlock()
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UNINSTALL_FAILED", "插件正在等待重试卸载，无法在线更新")
	}
	if live.pendingUpdate != nil {
		m.mu.Unlock()
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UPDATE_PENDING_ACTIVATION", "上一轮官方更新尚未完成启动确认，暂不能覆盖现有回滚备份")
	}
	prevEntry := *live
	wasLive := live.state == StateEnabled
	wanted := live.enabled
	wasForced := live.forced
	m.mu.Unlock()

	if err := checkInstallRecovery(target); err != nil {
		return Plugin{}, err
	}
	if !newerVersion(manifest.Version, prevEntry.manifest.Version) {
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UP_TO_DATE", "插件已是最新版本")
	}

	grants, err := computeUpdatedGrants(prevEntry.grants, manifest, grantAdded)
	if err != nil {
		return Plugin{}, err
	}

	prevManifestBytes, _ := os.ReadFile(filepath.Join(target, "plugin.json"))
	prevDigest := m.trustedPluginDigest(prevEntry)
	if prevDigest != "" {
		prevEntry.installDigest = prevDigest
	}
	tx := updateTransaction{
		PluginID:         id,
		Phase:            "preparing",
		OldVersion:       prevEntry.manifest.Version,
		OldName:          prevEntry.manifest.Name,
		OldManifest:      prevManifestBytes,
		OldCapabilities:  prevEntry.grants.Names(),
		OldSource:        prevEntry.source,
		OldInstallDigest: prevDigest,
		OldOfficial:      append([]byte(nil), prevEntry.officialManifest...),
		OldDesired:       wanted,
		OldForced:        wasForced,
		OldInstalledAt:   storage.SortableTime(prevEntry.installed),
		NewVersion:       manifest.Version,
		NewDigest:        pkg.digest,
		UpdatedAt:        storage.SortableTime(m.now()),
	}

	if err := writeUpdateTx(target, tx); err != nil {
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "无法写入插件更新事务记录")
	}

	reEnablePrevious := func() {
		if !wanted {
			return
		}
		rbCtx, rbCancel := context.WithTimeout(context.WithoutCancel(ctx), 15*time.Second)
		defer rbCancel()
		_, _ = m.enable(rbCtx, id, wasForced)
	}

	if wasLive {
		if err := m.disableInternal(ctx, id, StopReasonUpdate); err != nil {
			_ = removeUpdateTx(target)
			return Plugin{}, err
		}
	}

	m.mu.Lock()
	if m.closed {
		m.mu.Unlock()
		return Plugin{}, m.closedError()
	}
	if cur := m.entries[id]; cur != nil && cur.state == StateEnabled {
		m.mu.Unlock()
		_ = removeUpdateTx(target)
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UPDATE_FAILED", "插件正在运行，无法替换文件")
	}

	tx.Phase = "swapped"
	if err := writeUpdateTx(target, tx); err != nil {
		m.mu.Unlock()
		reEnablePrevious()
		_ = removeUpdateTx(target)
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "无法写入插件更新事务记录")
	}

	backup := ""
	if _, err := os.Lstat(target); err == nil {
		backup = target + ".previous"
		if err := removePluginDir(backup); err != nil {
			m.mu.Unlock()
			reEnablePrevious()
			return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "无法清理旧插件备份")
		}
		if err := renamePluginDir(target, backup); err != nil {
			m.mu.Unlock()
			reEnablePrevious()
			_ = removeUpdateTx(target)
			return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "无法备份现有插件目录")
		}
	} else if !os.IsNotExist(err) {
		m.mu.Unlock()
		reEnablePrevious()
		_ = removeUpdateTx(target)
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "无法检查现有插件目录")
	}

	restoreVerifiedPreCommit := func(reason string) (rollbackFailed bool, err error) {
		persistCorrupt := func(msg string) error {
			// The corrupted state must reach SQLite before anything else: only when
			// the record is durably faulted may the transaction marker and the
			// backup disappear, otherwise the next startup needs them to recover.
			rbCtx, rbCancel := context.WithTimeout(context.WithoutCancel(ctx), 15*time.Second)
			defer rbCancel()
			if stateErr := setState(rbCtx, m.db, id, StateCorrupt, false, msg, m.now()); stateErr != nil {
				_ = recordActivity(rbCtx, m.db, id, ActivityError, "插件更新失败且损坏状态未能落库，已保留更新事务与备份以便重启恢复："+redact.Text(stateErr.Error()), m.now())
				return stateErr
			}
			_ = recordActivity(rbCtx, m.db, id, ActivityError, msg, m.now())
			_ = removeUpdateTx(target)
			return nil
		}
		if prevDigest == "" || backup == "" {
			msg := reason + "，且旧版本缺少可信摘要或备份，已拒绝恢复并标记损坏"
			if cur := m.entries[id]; cur != nil {
				cur.state = StateCorrupt
				cur.enabled = false
				cur.pendingUpdate = nil
				cur.errText = msg
				cur.updated = m.now()
			}
			delete(m.tokens, id)
			m.mu.Unlock()
			_ = persistCorrupt(msg)
			m.notifyChange()
			return true, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", msg)
		}
		if backupDigest, dErr := DirDigest(backup); dErr != nil || backupDigest != prevDigest {
			msg := reason + "，且旧版本备份摘要校验失败，已拒绝恢复并标记损坏"
			if cur := m.entries[id]; cur != nil {
				cur.state = StateCorrupt
				cur.enabled = false
				cur.pendingUpdate = nil
				cur.errText = msg
				cur.updated = m.now()
			}
			delete(m.tokens, id)
			m.mu.Unlock()
			_ = persistCorrupt(msg)
			m.notifyChange()
			return true, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", msg)
		}
		if restoreErr := replacePluginDirWithBackup(target, backup); restoreErr != nil {
			msg := reason + "，且无法恢复已校验的旧版本备份，已保留旧版本备份与更新事务以便重启重试：" + redact.Text(restoreErr.Error())
			rbTx := tx
			rbTx.Phase = "rolling_back"
			rbTx.UpdatedAt = storage.SortableTime(m.now())
			_ = writeUpdateTx(target, rbTx)
			now := m.now()
			if cur := m.entries[id]; cur != nil {
				pending := rbTx
				cur.state = StateFaulted
				cur.enabled = wanted
				cur.pendingUpdate = &pending
				cur.errText = msg
				cur.updated = now
			}
			delete(m.tokens, id)
			m.mu.Unlock()
			stCtx, stCancel := context.WithTimeout(context.WithoutCancel(ctx), 15*time.Second)
			if stateErr := setState(stCtx, m.db, id, StateFaulted, wanted, msg, now); stateErr != nil {
				_ = recordActivity(stCtx, m.db, id, ActivityError, "插件更新回滚失败且故障状态未能落库，已保留更新事务与旧版本备份："+redact.Text(stateErr.Error()), now)
			} else {
				_ = recordActivity(stCtx, m.db, id, ActivityError, msg, now)
			}
			stCancel()
			m.notifyChange()
			return true, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_ROLLBACK_FAILED", msg)
		}
		m.mu.Unlock()
		reEnablePrevious()
		_ = removeUpdateTx(target)
		return false, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", reason)
	}

	if err := renamePluginDir(pkg.pluginDir(), target); err != nil {
		_, rbErr := restoreVerifiedPreCommit("无法写入新版本插件文件")
		return Plugin{}, rbErr
	}

	digest, err := DirDigest(target)
	if err != nil || digest != pkg.digest {
		_, rbErr := restoreVerifiedPreCommit("安装后的插件摘要校验失败")
		return Plugin{}, rbErr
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
		revision:         m.nextRevisionLocked(),
		state:            StateDisabled,
		enabled:          wanted,
		forced:           wanted && !m.compatible(manifest),
		installed:        prevEntry.installed,
		updated:          now,
	}
	if nextItem.installed.IsZero() {
		nextItem.installed = now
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
		desired:          wanted,
		state:            StateDisabled,
		installedAt:      nextItem.installed,
		updatedAt:        now,
	}
	if err := saveRecord(ctx, m.db, stored); err != nil {
		rollbackFailed, rbErr := restoreVerifiedPreCommit("无法保存插件更新状态")
		if rollbackFailed {
			return Plugin{}, rbErr
		}
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_STATE_UNAVAILABLE", "无法保存插件更新状态，已回滚原版本")
	}

	tx.Phase = "db_updated"
	tx.NewRevision = nextItem.revision
	_ = writeUpdateTx(target, tx)
	m.entries[id] = nextItem
	snapshot := *nextItem
	host := m.host
	m.mu.Unlock()

	// The backup and transaction marker stay on disk until the new version is
	// confirmed working (go enable succeeds, and when a renderer entry exists,
	// until the host renderer reports activation via report.ready).
	if wanted {
		reEnabled, enableErr := m.enable(ctx, id, wasForced)
		if enableErr != nil {
			_, restored, rbErr := m.rollbackOfficialUpdate(ctx, id, target, backup, prevEntry, prevManifestBytes, manifest, pkg.digest, enableErr)
			// Both branches surface rbErr; the distinction only matters because a
			// failed rollback must carry PLUGIN_UPDATE_ROLLBACK_FAILED, which rbErr
			// already does. Restored keeps the value explicit for readers.
			_ = restored
			return Plugin{}, rbErr
		}
		if manifest.Entry.HasActiveEntry() && backup != "" {
			tx.Phase = "pending_activation"
			tx.NewRevision = reEnabled.Revision
			txCopy := tx
			if txErr := writeUpdateTx(target, txCopy); txErr != nil {
				// The on-disk transaction marker is the only recovery evidence for
				// the activation phase; losing it would let a restart discard
				// `.previous` while the DB still holds the new version. Persist the
				// faulted state (keeping the desired intent) and release the new
				// version now, so startup recovery rolls back from `.previous`.
				now2 := m.now()
				msg := "无法持久化插件激活事务，已停止新版本并保留旧版本备份以便重启回滚：" + redact.Text(txErr.Error())
				m.mu.Lock()
				if cur := m.entries[id]; cur != nil && cur.revision == reEnabled.Revision {
					pending := txCopy
					cur.pendingUpdate = &pending
					cur.state = StateFaulted
					cur.enabled = false
					cur.errText = msg
					cur.updated = now2
				}
				delete(m.tokens, id)
				m.mu.Unlock()
				rbCtx, rbCancel := context.WithTimeout(context.WithoutCancel(ctx), 15*time.Second)
				_ = setState(rbCtx, m.db, id, StateFaulted, wanted, msg, now2)
				_ = recordActivity(rbCtx, m.db, id, ActivityError, msg, now2)
				m.releaseViews(id)
				m.releaseCommands(id)
				_ = m.releaseSessionWatches(rbCtx, id)
				_ = m.stopWorkWithReason(rbCtx, id, StopReasonUpdate)
				m.purgeStagedAndRecord(rbCtx, id, ActivityError, "插件已停止，但暂存附件未能清理：", now2)
				rbCancel()
				m.notifyChange()
				return m.present(*nextItem, host), apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", msg)
			}
			m.mu.Lock()
			if cur := m.entries[id]; cur != nil && cur.revision == reEnabled.Revision {
				cur.pendingUpdate = &txCopy
			}
			m.mu.Unlock()
		} else {
			m.cleanupSuccessfulUpdate(ctx, id, target)
		}
		_ = recordActivity(ctx, m.db, id, ActivityUpgrade, fmt.Sprintf("已在线更新到 %s（原版本 %s）", manifest.Version, prevEntry.manifest.Version), m.now())
		return reEnabled, nil
	}
	m.cleanupSuccessfulUpdate(ctx, id, target)
	_ = recordActivity(ctx, m.db, id, ActivityUpgrade, fmt.Sprintf("已在线更新到 %s（原版本 %s）", manifest.Version, prevEntry.manifest.Version), m.now())
	m.notifyChange()
	return m.present(snapshot, host), nil
}
