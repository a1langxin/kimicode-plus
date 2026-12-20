package plugins

import (
	"context"
	"errors"
	"fmt"
	"time"

	"enhancedkimi/internal/redact"
	"enhancedkimi/internal/storage"
)

const bundledPreparePhase = "bundled_preparing"

type bundledBackup struct {
	FilesDigest string `json:"filesDigest"`
	State       string `json:"state"`
	Error       string `json:"error,omitempty"`
}

func (m *Manager) upgradeBundled(ctx context.Context, id, target string, manifest Manifest, files map[string][]byte) error {
	if manifest.ID != id {
		return errors.New("预装插件目录名与清单 id 不一致")
	}
	staging, previous := target+".upgrade", target+".previous"
	if err := removePluginDir(staging); err != nil {
		return err
	}
	defer removePluginDir(staging)
	if err := writeBundle(staging, files); err != nil {
		return err
	}
	if err := manifest.ValidateFiles(staging); err != nil {
		return err
	}
	oldRecord, err := m.persistedInstall(ctx, id)
	if err != nil {
		return err
	}
	if oldRecord == nil {
		if err := m.adopt(ctx, id, target, SourceBundled); err != nil {
			return err
		}
		oldRecord, err = m.persistedInstall(ctx, id)
		if err != nil {
			return err
		}
		if oldRecord == nil || oldRecord.state == StateCorrupt {
			return errors.New("无法读取原预装插件记录")
		}
	}
	m.mu.Lock()
	if m.closed {
		m.mu.Unlock()
		return m.closedError()
	}
	before := *m.entries[id]
	m.mu.Unlock()
	grants, err := computeUpdatedGrants(before.grants, manifest, false)
	if err != nil {
		return err
	}
	oldFiles, err := DirDigest(target)
	if err != nil {
		return err
	}
	if err := checkInstallRecovery(target); err != nil {
		return err
	}
	newDigest := ContentDigest(files)
	tx := updateTransaction{
		PluginID: id, Phase: bundledPreparePhase,
		OldVersion: oldRecord.version, OldName: oldRecord.name, OldManifest: oldRecord.manifest,
		OldCapabilities: oldRecord.capabilities, OldSource: oldRecord.source,
		OldInstallDigest: oldRecord.installDigest, OldOfficial: oldRecord.officialManifest,
		OldDesired: before.enabled, OldForced: before.forced, OldInstalledAt: storage.SortableTime(oldRecord.installedAt),
		NewVersion: manifest.Version, NewDigest: newDigest, UpdatedAt: storage.SortableTime(m.now()),
		BundledBackup: &bundledBackup{FilesDigest: oldFiles, State: before.state, Error: before.errText},
	}
	if err := writeUpdateTx(target, tx); err != nil {
		return err
	}
	rollback := func(cause error) error {
		rbCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 30*time.Second)
		defer cancel()
		if m.enabled(id) {
			_ = m.disableInternal(rbCtx, id, StopReasonUpdate)
		}
		if _, _, _, err := m.restoreBundledUpgrade(rbCtx, target, &tx); err != nil {
			msg := "预装插件已停用，保留恢复事务：" + redact.Text(err.Error())
			m.fail(rbCtx, id, StateFaulted, msg, ActivityError, m.now())
			return errors.Join(cause, errors.New(msg))
		}
		if before.state == StateEnabled {
			before.state = StateDisabled
			before.forced = false
			m.storeBundledUpgradeEntry(id, &before)
			if _, err := m.enable(rbCtx, id, tx.OldForced); err != nil {
				return errors.Join(cause, fmt.Errorf("已恢复原版本文件及安装记录，但重新启用失败：%w", err))
			}
		} else {
			m.storeBundledUpgradeEntry(id, &before)
		}
		return fmt.Errorf("已恢复原版本 %s：%w", before.manifest.Version, cause)
	}
	if before.state == StateEnabled {
		if err := m.disableInternal(ctx, id, StopReasonUpdate); err != nil {
			return rollback(err)
		}
	}
	if err := renamePluginDir(target, previous); err != nil {
		return rollback(err)
	}
	if err := renamePluginDir(staging, target); err != nil {
		return rollback(err)
	}
	if !digestMatches(target, newDigest, nil) {
		return rollback(errors.New("预装插件的新文件摘要不匹配"))
	}

	now := m.now()
	next := entry{
		manifest: manifest, grants: grants, declared: manifest.CapabilityNames(),
		source: SourceBundled, dir: target, installDigest: newDigest,
		state: before.state, errText: before.errText, installed: before.installed, updated: now,
	}
	if before.enabled {
		next.state, next.errText = StateDisabled, ""
	}
	if err := saveRecord(ctx, m.db, record{
		id: id, name: manifest.Name, version: manifest.Version, manifest: files["plugin.json"],
		capabilities: grants.Names(), source: next.source, installDigest: newDigest,
		state: next.state, err: next.errText, installedAt: next.installed, updatedAt: now,
	}); err != nil {
		return rollback(err)
	}
	m.storeBundledUpgradeEntry(id, &next)
	if before.enabled {
		if plugin, err := m.enable(ctx, id, before.forced); err != nil {
			var refusal *Error
			if !errors.As(err, &refusal) {
				return rollback(err)
			}
			switch refusal.Code {
			case "SAFE_MODE", "PLUGIN_MIGRATION_REQUIRED", "PLUGIN_INCOMPATIBLE":
				if err := setState(ctx, m.db, id, plugin.State, false, plugin.Error, m.now()); err != nil {
					return rollback(err)
				}
			default:
				return rollback(err)
			}
		}
	}
	if err := removeUpdateTx(target); err != nil {
		return rollback(err)
	}
	if err := removePluginDir(previous); err != nil {
		_ = recordActivity(ctx, m.db, id, ActivityError, "原预装插件备份未能清理："+redact.Text(err.Error()), m.now())
	}
	_ = recordActivity(ctx, m.db, id, ActivityUpgrade, "预装插件已升级到 "+manifest.Version, m.now())
	m.notifyChange()
	return nil
}

func (m *Manager) storeBundledUpgradeEntry(id string, item *entry) {
	m.mu.Lock()
	item.revision = m.nextRevisionLocked()
	m.entries[id] = item
	m.mu.Unlock()
}

func (m *Manager) restoreBundledUpgrade(ctx context.Context, target string, tx *updateTransaction) (record, Manifest, Grants, error) {
	backup := tx.BundledBackup
	manifest, err := ParseManifest(tx.OldManifest)
	if err != nil || manifest.ID != tx.PluginID || manifest.Version != tx.OldVersion || backup == nil {
		return record{}, Manifest{}, Grants{}, errors.New("原预装插件的恢复记录无效")
	}
	grants, err := ParseCapabilities(tx.OldCapabilities)
	if err != nil {
		return record{}, Manifest{}, Grants{}, err
	}
	previous := target + ".previous"
	if !digestMatches(target, backup.FilesDigest, nil) {
		if !digestMatches(previous, backup.FilesDigest, nil) {
			return record{}, Manifest{}, Grants{}, errors.New("原预装插件备份摘要校验失败")
		}
		if err := replacePluginDirWithBackup(target, previous); err != nil {
			return record{}, Manifest{}, Grants{}, err
		}
	}
	if err := manifest.ValidateFiles(target); err != nil {
		return record{}, Manifest{}, Grants{}, err
	}
	installed, _ := storage.ParseSortableTime(tx.OldInstalledAt)
	old := record{
		id: tx.PluginID, name: tx.OldName, version: tx.OldVersion, manifest: tx.OldManifest,
		capabilities: tx.OldCapabilities, source: tx.OldSource, installDigest: tx.OldInstallDigest,
		officialManifest: tx.OldOfficial, desired: tx.recoveredDesired(), state: backup.State, err: backup.Error,
		installedAt: installed, updatedAt: m.now(),
	}
	if tx.UserDisabled {
		old.state, old.err = StateDisabled, ""
	}
	if err := saveRecord(ctx, m.db, old); err != nil {
		return record{}, Manifest{}, Grants{}, err
	}
	if err := removeUpdateTx(target); err != nil {
		return record{}, Manifest{}, Grants{}, err
	}
	return old, manifest, grants, nil
}

func (m *Manager) markUpgradeFailure(id string, err error) {
	message := "预装插件升级失败：" + redact.Text(err.Error())
	now := m.now()
	m.mu.Lock()
	if item := m.entries[id]; item != nil {
		item.errText = message
		item.updated = now
	}
	m.mu.Unlock()
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	_ = recordActivity(ctx, m.db, id, ActivityError, message, now)
	m.notifyChange()
}
