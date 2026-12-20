package plugins

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"time"

	"enhancedkimi/internal/redact"
	"enhancedkimi/internal/storage"
)

func (m *Manager) commitPendingOfficialUpdate(id, token string, rev int64, hasRev bool) (committed bool, stale bool, err error) {
	m.installMu.Lock()
	defer m.installMu.Unlock()
	m.mu.Lock()
	item := m.entries[id]
	if item == nil || !subtleEqual(m.tokens[id], token) || (hasRev && item.revision != rev) {
		m.mu.Unlock()
		return false, true, nil
	}
	if item.pendingUpdate == nil || item.pendingUpdate.Phase != "pending_activation" {
		m.mu.Unlock()
		return false, false, nil
	}
	if !hasRev || rev <= 0 || item.revision != rev || item.pendingUpdate.NewRevision != rev {
		m.mu.Unlock()
		return false, true, nil
	}
	dir := item.dir
	tx := *item.pendingUpdate
	tx.Phase = "committed"
	tx.UpdatedAt = storage.SortableTime(m.now())
	if err := writeUpdateTx(dir, tx); err != nil {
		m.mu.Unlock()
		return false, false, apiError(http.StatusServiceUnavailable, "PLUGIN_UPDATE_COMMIT_FAILED", "无法保存插件激活确认，请重试")
	}
	item.pendingUpdate = nil
	m.mu.Unlock()
	if err := clearPendingUpdateFiles(dir); err != nil {
		_ = recordActivity(context.Background(), m.db, id, ActivityError, "插件已确认激活，但旧备份或事务记录未能清理："+redact.Text(err.Error()), m.now())
	}
	return true, false, nil
}

func (m *Manager) tryRollbackPendingOfficialUpdateLocked(ctx context.Context, id, token string, rev int64, hasRev bool, detail string) (rolledBack bool, deferred bool, restoredVersion string, state string) {
	m.mu.Lock()
	item := m.entries[id]
	if item == nil || item.pendingUpdate == nil || item.pendingUpdate.Phase != "pending_activation" || !subtleEqual(m.tokens[id], token) {
		m.mu.Unlock()
		return false, false, "", ""
	}
	if hasRev && item.pendingUpdate.NewRevision != rev && item.revision != rev {
		m.mu.Unlock()
		return false, false, "", ""
	}
	tx := *item.pendingUpdate
	dir := item.dir
	newManifest := item.manifest
	item.pendingUpdate = nil
	m.mu.Unlock()

	rbCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 15*time.Second)
	defer cancel()

	// Persist rolling_back intent BEFORE disableInternal writes desired=false to
	// SQLite so a crash between disableInternal and rollbackOfficialUpdate cannot
	// cause startup recovery to treat the update as a committed disabled version
	// and delete `.previous`.
	rbIntent := tx
	rbIntent.Phase = "rolling_back"
	rbIntent.UpdatedAt = storage.SortableTime(m.now())
	if writeErr := writeUpdateTx(dir, rbIntent); writeErr != nil {
		now := m.now()
		msg := "无法持久化插件回滚意图，已停止故障版本并保留旧版本备份以便重启恢复：" + redact.Text(writeErr.Error())
		var keepDesired bool
		m.mu.Lock()
		if cur := m.entries[id]; cur != nil && (cur.revision == tx.NewRevision || cur.pendingUpdate == nil) {
			txCopy := tx
			cur.pendingUpdate = &txCopy
			cur.state = StateFaulted
			cur.errText = msg
			cur.updated = now
			keepDesired = cur.enabled
		}
		delete(m.tokens, id)
		m.mu.Unlock()
		// The faulted state must reach SQLite before any cleanup: the release calls
		// below run against the same 15s budget, and if they exhaust it the record
		// would still claim ENABLED after the process dies with `.previous` in
		// place — exactly the state startup recovery cannot reconcile.
		stCtx, stCancel := context.WithTimeout(context.WithoutCancel(ctx), 10*time.Second)
		_ = setState(stCtx, m.db, id, StateFaulted, keepDesired, msg, now)
		_ = recordActivity(stCtx, m.db, id, ActivityError, msg, now)
		stCancel()
		m.releaseViews(id)
		m.releaseCommands(id)
		_ = m.releaseSessionWatches(rbCtx, id)
		_ = m.stopWorkWithReason(rbCtx, id, StopReasonUpdate)
		m.purgeStagedAndRecord(rbCtx, id, ActivityError, "插件已停止，但暂存附件未能清理：", now)
		// Crucially preserve desired=keepDesired (not false) while recording StateFaulted,
		// so startup recovery never deletes `.previous` and instead rolls back to it.
		m.notifyChange()
		return false, true, "", StateFaulted
	}

	// Stop the failing new version first so its token, views, commands and watches are revoked,
	// while keeping `.previous` intact for rollbackOfficialUpdate below.
	_ = m.disableInternal(rbCtx, id, StopReasonUpdate)

	backup := dir + ".previous"
	prevManifestBytes := tx.OldManifest
	if len(prevManifestBytes) == 0 {
		prevManifestBytes, _ = os.ReadFile(filepath.Join(backup, "plugin.json"))
	}
	prevManifest, parseErr := ParseManifest(prevManifestBytes)
	if parseErr != nil {
		prevManifest = Manifest{ID: id, Name: tx.OldName, Version: tx.OldVersion}
	}
	prevGrants, _ := ParseCapabilities(tx.OldCapabilities)
	installedAt, _ := storage.ParseSortableTime(tx.OldInstalledAt)
	prevEntry := entry{
		manifest:         prevManifest,
		grants:           prevGrants,
		declared:         prevManifest.CapabilityNames(),
		source:           tx.OldSource,
		dir:              dir,
		installDigest:    tx.OldInstallDigest,
		officialManifest: append([]byte(nil), tx.OldOfficial...),
		enabled:          tx.OldDesired,
		forced:           tx.OldForced,
		installed:        installedAt,
	}
	restoredState := prevEntry.manifest.Version
	_, restored, _ := m.rollbackOfficialUpdate(rbCtx, id, dir, backup, prevEntry, prevManifestBytes, newManifest, tx.NewDigest, errors.New(detail))
	if !restored {
		// The backup was refused or could not be restored: report the truth so the
		// renderer never renders "已回滚" for an install still sitting on the new
		// (now corrupt) version.
		state := ""
		plugin, _ := m.Get(id)
		if plugin.State != "" {
			state = plugin.State
		}
		return false, false, "", state
	}
	return true, false, restoredState, ""
}

// rollbackOfficialUpdate undoes a committed official update whose enable or
// renderer activation failed: the `.previous` backup is first verified against
// the trusted previous digest, then swapped back into place and persisted using
// a non-canceled context. Holding installMu (the caller's) makes the whole
// sequence atomic against concurrent installs, updates and uninstalls.
//
// The restored result distinguishes "the old version is genuinely back" from
// "the backup was refused or could not be restored", because only the first is
// a rollback the caller may report as PLUGIN_UPDATE_ROLLED_BACK; the second
// marks the install corrupt and must surface a failure code instead.
func (m *Manager) rollbackOfficialUpdate(ctx context.Context, id, target, backup string, prevEntry entry, prevManifestBytes []byte, newManifest Manifest, newDigest string, enableErr error) (Plugin, bool, error) {
	rbCtx, rbCancel := context.WithTimeout(context.WithoutCancel(ctx), 15*time.Second)
	defer rbCancel()

	previousFiles := prevEntry
	previousFiles.dir = backup
	expectedOldDigest := m.trustedPluginDigest(previousFiles)
	prevEntry.installDigest = expectedOldDigest

	manifestRaw := prevManifestBytes
	if len(manifestRaw) == 0 && backup != "" {
		manifestRaw, _ = os.ReadFile(filepath.Join(backup, "plugin.json"))
	}
	rbTx := updateTransaction{
		PluginID:         id,
		Phase:            "rolling_back",
		OldVersion:       prevEntry.manifest.Version,
		OldName:          prevEntry.manifest.Name,
		OldManifest:      manifestRaw,
		OldCapabilities:  prevEntry.grants.Names(),
		OldSource:        prevEntry.source,
		OldInstallDigest: expectedOldDigest,
		OldOfficial:      append([]byte(nil), prevEntry.officialManifest...),
		OldDesired:       prevEntry.enabled,
		OldForced:        prevEntry.forced,
		OldInstalledAt:   storage.SortableTime(prevEntry.installed),
		NewVersion:       newManifest.Version,
		NewDigest:        newDigest,
		UpdatedAt:        storage.SortableTime(m.now()),
	}
	if writeErr := writeUpdateTx(target, rbTx); writeErr != nil {
		now := m.now()
		msg := "无法持久化插件回滚意图，已停止故障版本并保留旧版本备份以便重启恢复：" + redact.Text(writeErr.Error())
		m.mu.Lock()
		snapshot := prevEntry
		if cur := m.entries[id]; cur != nil {
			pending := rbTx
			cur.pendingUpdate = &pending
			cur.state = StateFaulted
			cur.enabled = prevEntry.enabled
			cur.errText = msg
			cur.updated = now
			snapshot = *cur
		}
		delete(m.tokens, id)
		host := m.host
		m.mu.Unlock()

		stCtx, stCancel := context.WithTimeout(context.WithoutCancel(ctx), 10*time.Second)
		_ = setState(stCtx, m.db, id, StateFaulted, prevEntry.enabled, msg, now)
		_ = recordActivity(stCtx, m.db, id, ActivityError, msg, now)
		stCancel()
		m.releaseViews(id)
		m.releaseCommands(id)
		_ = m.releaseSessionWatches(rbCtx, id)
		_ = m.releaseLeases(rbCtx, id)
		_ = m.stopWorkWithReason(rbCtx, id, StopReasonUpdate)
		m.purgeStagedAndRecord(rbCtx, id, ActivityError, "插件已停止，但暂存附件未能清理：", now)
		m.notifyChange()
		return m.present(snapshot, host), false, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_ROLLBACK_FAILED", msg)
	}

	backupValid := false
	backupErrReason := ""
	if expectedOldDigest == "" {
		backupErrReason = "旧版本缺少可信摘要，已拒绝自动回滚"
	} else if backup == "" {
		backupErrReason = "旧版本备份目录缺失，无法自动回滚"
	} else if _, statErr := os.Lstat(backup); statErr != nil {
		backupErrReason = "旧版本备份目录不存在，无法自动回滚"
	} else if actualDigest, dErr := DirDigest(backup); dErr != nil {
		backupErrReason = "旧版本备份内容校验失败，已拒绝回滚"
	} else if actualDigest != expectedOldDigest {
		backupErrReason = "旧版本备份内容摘要与可信记录不一致，已拒绝回滚"
	} else {
		backupValid = true
	}

	restored := false
	recoverableFailure := false
	if backupValid {
		if err := replacePluginDirWithBackup(target, backup); err != nil {
			recoverableFailure = true
			backupErrReason = "无法将已校验的旧版本备份恢复到安装目录，已保留旧版本备份与更新事务以便重启重试：" + redact.Text(err.Error())
		} else {
			restored = true
		}
	}

	m.mu.Lock()
	var corruptRecord *record
	if restored {
		prev := prevEntry
		prev.state = StateDisabled
		prev.enabled = prevEntry.enabled
		prev.pendingUpdate = nil
		prev.revision = m.nextRevisionLocked()
		prev.updated = m.now()
		m.entries[id] = &prev
	} else if recoverableFailure && m.entries[id] != nil {
		cur := m.entries[id]
		pending := rbTx
		cur.state = StateFaulted
		cur.enabled = prevEntry.enabled
		cur.pendingUpdate = &pending
		cur.errText = backupErrReason
		cur.updated = m.now()
	} else if cur := m.entries[id]; cur != nil {
		cur.state = StateCorrupt
		cur.enabled = false
		cur.pendingUpdate = nil
		if backupErrReason == "" {
			backupErrReason = "新版本回滚失败，且旧版本备份无法恢复"
		}
		cur.errText = backupErrReason
		cur.updated = m.now()
		curManifestRaw, _ := os.ReadFile(filepath.Join(target, "plugin.json"))
		if len(curManifestRaw) == 0 {
			curManifestRaw = mustJSON(map[string]any{"id": cur.manifest.ID, "name": cur.manifest.Name, "version": cur.manifest.Version})
		}
		corruptRecord = &record{
			id:               cur.manifest.ID,
			name:             cur.manifest.Name,
			version:          cur.manifest.Version,
			manifest:         curManifestRaw,
			capabilities:     cur.grants.Names(),
			source:           cur.source,
			installDigest:    cur.installDigest,
			officialManifest: cur.officialManifest,
			desired:          false,
			state:            StateCorrupt,
			err:              backupErrReason,
			installedAt:      cur.installed,
			updatedAt:        cur.updated,
		}
	}
	delete(m.tokens, id)
	snapshot := prevEntry
	if !restored {
		if cur := m.entries[id]; cur != nil {
			snapshot = *cur
		}
	}
	host := m.host
	m.mu.Unlock()

	cleanupTransaction := true
	if restored {
		if len(manifestRaw) == 0 {
			manifestRaw, _ = os.ReadFile(filepath.Join(target, "plugin.json"))
		}
		if len(manifestRaw) == 0 {
			manifestRaw = mustJSON(map[string]any{"id": prevEntry.manifest.ID, "name": prevEntry.manifest.Name, "version": prevEntry.manifest.Version})
		}
		prevStored := record{
			id:               prevEntry.manifest.ID,
			name:             prevEntry.manifest.Name,
			version:          prevEntry.manifest.Version,
			manifest:         manifestRaw,
			capabilities:     prevEntry.grants.Names(),
			source:           prevEntry.source,
			installDigest:    prevEntry.installDigest,
			officialManifest: prevEntry.officialManifest,
			desired:          prevEntry.enabled,
			state:            StateDisabled,
			installedAt:      prevEntry.installed,
			updatedAt:        m.now(),
		}
		if saveErr := saveRecord(rbCtx, m.db, prevStored); saveErr != nil {
			// Keep the rolling_back transaction marker on disk so the next startup
			// finishes persisting the old record instead of leaving DB on NewVersion.
			_ = recordActivity(rbCtx, m.db, id, ActivityError, "回滚后旧版本状态未能完整落盘："+redact.Text(saveErr.Error()), m.now())
			cleanupTransaction = false
		}
		if prevEntry.enabled {
			if _, enableOldErr := m.enable(rbCtx, id, prevEntry.forced); enableOldErr != nil {
				_ = recordActivity(rbCtx, m.db, id, ActivityError, "旧版本已恢复但重新启用失败："+redact.Text(enableOldErr.Error()), m.now())
			}
		}
	} else if recoverableFailure {
		now := m.now()
		stCtx, stCancel := context.WithTimeout(context.WithoutCancel(ctx), 10*time.Second)
		if stateErr := setState(stCtx, m.db, id, StateFaulted, prevEntry.enabled, backupErrReason, now); stateErr != nil {
			_ = recordActivity(stCtx, m.db, id, ActivityError, "回滚未能恢复文件，且故障状态未能落库，已保留更新事务与旧版本备份："+redact.Text(stateErr.Error()), now)
		} else {
			_ = recordActivity(stCtx, m.db, id, ActivityError, backupErrReason, now)
		}
		stCancel()
		cleanupTransaction = false
	} else {
		if corruptRecord != nil {
			if saveErr := saveRecord(rbCtx, m.db, *corruptRecord); saveErr != nil {
				cleanupTransaction = false
				_ = recordActivity(rbCtx, m.db, id, ActivityError, "无法保存插件损坏状态，已保留更新事务与备份："+redact.Text(saveErr.Error()), m.now())
			}
		}
	}
	if cleanupTransaction {
		_ = removeUpdateTx(target)
	}
	message := fmt.Sprintf("已自动回滚到旧版本 %s：%s", prevEntry.manifest.Version, redact.Text(enableErr.Error()))
	code := "PLUGIN_UPDATE_ROLLED_BACK"
	if !restored {
		message = fmt.Sprintf("%s（触发原因：%s）", backupErrReason, redact.Text(enableErr.Error()))
		code = "PLUGIN_UPDATE_ROLLBACK_FAILED"
	}
	_ = recordActivity(rbCtx, m.db, id, ActivityError, message, m.now())
	m.mu.Lock()
	if cur := m.entries[id]; cur != nil {
		cur.errText = message
		cur.updated = m.now()
		snapshot = *cur
	}
	host = m.host
	m.mu.Unlock()
	m.notifyChange()
	return m.present(snapshot, host), restored, apiError(http.StatusInternalServerError, code, message)
}
