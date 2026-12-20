package plugins

import (
	"context"
	"errors"
	"os"
	"path/filepath"

	"enhancedkimi/internal/redact"
	"enhancedkimi/internal/storage"
)

// recoverUpdateTransactionOnLoad reconciles interrupted official updates on
// manager startup by cross-checking SQLite's recorded version/digest against
// the live directory digest and `.previous` backup digest rather than trusting
// tx.Phase alone (which can lag behind saveRecord across a crash).
func (m *Manager) recoverUpdateTransactionOnLoad(ctx context.Context, rec *record, dir string, manifest Manifest, grants Grants, state string, revision int64) (*updateTransaction, Manifest, Grants, string, string) {
	backup := dir + ".previous"
	_, mainErr := os.Stat(dir)
	mainOK := mainErr == nil
	_, backupErr := os.Stat(backup)
	backupOK := backupErr == nil
	recoveryPending := func(err error) (*updateTransaction, Manifest, Grants, string, string) {
		msg := "启动无法读取插件恢复数据，已保留事务和旧版本备份并阻止启用：" + redact.Text(err.Error())
		_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
		return &updateTransaction{PluginID: rec.id, Phase: recoveryPendingPhase}, manifest, grants, StateFaulted, msg
	}
	if mainErr != nil && !errors.Is(mainErr, os.ErrNotExist) {
		return recoveryPending(mainErr)
	}
	if backupErr != nil && !errors.Is(backupErr, os.ErrNotExist) {
		return recoveryPending(backupErr)
	}

	tx, txErr := readUpdateTx(dir)
	if txErr != nil && !errors.Is(txErr, os.ErrNotExist) {
		return recoveryPending(txErr)
	}
	if txErr == nil && tx != nil {
		if tx.Phase == bundledPreparePhase {
			if tx.PluginID != rec.id {
				return nil, manifest, grants, StateFaulted, "预装插件恢复记录与安装不匹配"
			}
			old, oldManifest, oldGrants, err := m.restoreBundledUpgrade(ctx, dir, tx)
			if err != nil {
				return nil, manifest, grants, StateFaulted, "启动恢复原预装插件失败：" + redact.Text(err.Error())
			}
			*rec = old
			message := "启动已恢复原预装插件 " + old.version
			_ = recordActivity(ctx, m.db, rec.id, ActivityError, message, m.now())
			return nil, oldManifest, oldGrants, old.state, message
		}
		mainDigest := ""
		if mainOK {
			var digestErr error
			mainDigest, digestErr = DirDigest(dir)
			if digestErr != nil {
				return recoveryPending(digestErr)
			}
		}
		backupDigest := ""
		if backupOK {
			var digestErr error
			backupDigest, digestErr = DirDigest(backup)
			if digestErr != nil {
				return recoveryPending(digestErr)
			}
		}

		restoreOldRecord := func(fallbackDigest string) (Manifest, Grants, string, error) {
			oldRaw := tx.OldManifest
			if len(oldRaw) == 0 {
				oldRaw, _ = os.ReadFile(filepath.Join(dir, "plugin.json"))
			}
			oldManifest, parseErr := ParseManifest(oldRaw)
			if parseErr != nil {
				return Manifest{}, Grants{}, StateCorrupt, parseErr
			}
			oldGrants, _ := ParseCapabilities(tx.OldCapabilities)
			oldInstalled, _ := storage.ParseSortableTime(tx.OldInstalledAt)
			if oldInstalled.IsZero() {
				oldInstalled = rec.installedAt
			}
			rec.name = oldManifest.Name
			rec.version = oldManifest.Version
			rec.manifest = oldRaw
			rec.capabilities = oldGrants.Names()
			if tx.OldSource != "" {
				rec.source = tx.OldSource
			}
			rec.installDigest = tx.OldInstallDigest
			if rec.installDigest == "" {
				rec.installDigest = fallbackDigest
			}
			rec.officialManifest = append([]byte(nil), tx.OldOfficial...)
			rec.desired = tx.recoveredDesired()
			rec.state = StateDisabled
			if rec.desired {
				rec.state = StateEnabled
			}
			rec.installedAt = oldInstalled
			rec.updatedAt = m.now()
			if saveErr := saveRecord(ctx, m.db, *rec); saveErr != nil {
				return oldManifest, oldGrants, StateFaulted, saveErr
			}
			return oldManifest, oldGrants, rec.state, nil
		}

		// Require both version and digest agreement when checking whether SQLite
		// holds the committed new record or the previous record.
		dbCommittedNew := false
		if tx.NewVersion != "" && tx.NewDigest != "" {
			dbCommittedNew = rec.version == tx.NewVersion && rec.installDigest == tx.NewDigest
		} else if tx.NewVersion != "" && tx.NewVersion != tx.OldVersion {
			dbCommittedNew = rec.version == tx.NewVersion
		} else if tx.NewDigest != "" {
			dbCommittedNew = rec.installDigest == tx.NewDigest
		} else {
			dbCommittedNew = tx.Phase == "db_updated" || tx.Phase == "pending_activation"
		}
		dbMatchesOld := (tx.OldVersion == "" || rec.version == tx.OldVersion) &&
			(tx.OldInstallDigest == "" || rec.installDigest == "" || rec.installDigest == tx.OldInstallDigest)
		if !dbCommittedNew && !dbMatchesOld {
			// The transaction describes neither the current DB record nor its
			// predecessor (for example an old transaction left beside a restored
			// or newly installed version). Preserve the live files and durable
			// user intent instead of rolling a newer installation back.
			if removeErr := removeUpdateTx(dir); removeErr != nil {
				msg := "启动忽略不属于当前安装的残留更新事务，但事务记录未能清理：" + redact.Text(removeErr.Error())
				_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
				return nil, manifest, grants, state, msg
			}
			return nil, manifest, grants, state, ""
		}

		oldExpected := tx.OldInstallDigest
		if oldExpected == "" && dbMatchesOld {
			oldExpected = rec.installDigest
		}
		if oldExpected == "" {
			oldManifestRaw := tx.OldManifest
			if len(oldManifestRaw) == 0 && dbMatchesOld {
				oldManifestRaw = rec.manifest
			}
			if oldM, pErr := ParseManifest(oldManifestRaw); pErr == nil {
				oldExpected = m.trustedPluginDigest(entry{
					manifest:         oldM,
					source:           tx.OldSource,
					officialManifest: tx.OldOfficial,
				}, mainDigest, backupDigest)
			}
		}
		newExpected := tx.NewDigest
		if newExpected == "" && dbCommittedNew {
			newExpected = rec.installDigest
		}

		mainMatchesOld := mainOK && mainDigest != "" && oldExpected != "" && mainDigest == oldExpected
		backupMatchesOld := backupOK && backupDigest != "" && oldExpected != "" && backupDigest == oldExpected
		mainMatchesNew := mainOK && mainDigest != "" && newExpected != "" && mainDigest == newExpected
		if mainMatchesNew {
			liveRaw, readErr := os.ReadFile(filepath.Join(dir, "plugin.json"))
			live, parseErr := ParseManifest(liveRaw)
			mainMatchesNew = readErr == nil && parseErr == nil && live.ID == rec.id && live.Version == rec.version &&
				(tx.NewVersion == "" || live.Version == tx.NewVersion)
		}

		if tx.Phase == "rolling_back" {
			if mainMatchesOld {
				oldManifest, oldGrants, oldState, saveErr := restoreOldRecord(mainDigest)
				if saveErr != nil {
					msg := "启动恢复回滚状态失败：" + redact.Text(saveErr.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, manifest, grants, StateFaulted, msg
				}
				if backupOK {
					if err := removePluginDir(backup); err != nil {
						msg := "启动已完成中断的插件回滚，但旧备份未能清理：" + redact.Text(err.Error())
						_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
						return tx, oldManifest, oldGrants, oldState, msg
					}
				}
				if err := removeUpdateTx(dir); err != nil {
					msg := "启动已完成中断的插件回滚，但事务记录未能清理：" + redact.Text(err.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, oldManifest, oldGrants, oldState, msg
				}
				msg := "启动已完成中断的插件回滚，恢复旧版本 " + oldManifest.Version
				_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
				return nil, oldManifest, oldGrants, oldState, msg
			}
			if backupMatchesOld {
				if err := replacePluginDirWithBackup(dir, backup); err != nil {
					msg := "启动恢复中断的插件回滚失败：" + redact.Text(err.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, manifest, grants, StateFaulted, msg
				}
				oldManifest, oldGrants, oldState, saveErr := restoreOldRecord(backupDigest)
				if saveErr != nil {
					msg := "启动恢复回滚记录失败：" + redact.Text(saveErr.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, manifest, grants, StateFaulted, msg
				}
				if err := removeUpdateTx(dir); err != nil {
					msg := "启动已恢复旧版本，但事务记录未能清理：" + redact.Text(err.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, oldManifest, oldGrants, oldState, msg
				}
				msg := "启动已完成中断的插件回滚，恢复旧版本 " + oldManifest.Version
				_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
				return nil, oldManifest, oldGrants, oldState, msg
			}
			_ = removeUpdateTx(dir)
			return nil, manifest, grants, StateCorrupt, "启动检测到中断的插件回滚且旧版本备份摘要校验失败"
		}

		if !dbCommittedNew {
			// Crash occurred before SQLite committed the new version (possibly after
			// disableInternal persisted desired=false). Restore files and old desired
			// intent only when digests match the recorded previous version.
			syncOldState := func(actualDigest string) (Manifest, Grants, string, error) {
				if !dbMatchesOld {
					return restoreOldRecord(actualDigest)
				}
				desired := tx.recoveredDesired()
				if rec.desired != desired {
					rec.desired = desired
					if state == StateDisabled || state == StateEnabled {
						if desired {
							state = StateEnabled
						} else {
							state = StateDisabled
						}
					}
					rec.state = state
					rec.updatedAt = m.now()
					if saveErr := saveRecord(ctx, m.db, *rec); saveErr != nil {
						return manifest, grants, StateFaulted, saveErr
					}
				}
				return manifest, grants, state, nil
			}
			if mainMatchesOld {
				nextManifest, nextGrants, nextState, saveErr := syncOldState(mainDigest)
				if saveErr != nil {
					msg := "启动恢复插件启用意图失败：" + redact.Text(saveErr.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, manifest, grants, StateFaulted, msg
				}
				if backupOK {
					if err := removePluginDir(backup); err != nil {
						msg := "启动恢复原插件版本后旧备份未能清理：" + redact.Text(err.Error())
						_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
						return tx, nextManifest, nextGrants, nextState, msg
					}
				}
				if err := removeUpdateTx(dir); err != nil {
					msg := "启动恢复原插件版本后事务记录未能清理：" + redact.Text(err.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, nextManifest, nextGrants, nextState, msg
				}
				return nil, nextManifest, nextGrants, nextState, ""
			}
			if backupMatchesOld {
				if err := replacePluginDirWithBackup(dir, backup); err != nil {
					msg := "启动恢复中断的插件更新失败：" + redact.Text(err.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, manifest, grants, StateFaulted, msg
				}
				nextManifest, nextGrants, nextState, saveErr := syncOldState(backupDigest)
				if saveErr != nil {
					msg := "启动恢复插件状态记录失败：" + redact.Text(saveErr.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, manifest, grants, StateFaulted, msg
				}
				if err := removeUpdateTx(dir); err != nil {
					msg := "启动已恢复原插件版本，但事务记录未能清理：" + redact.Text(err.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, nextManifest, nextGrants, nextState, msg
				}
				_ = recordActivity(ctx, m.db, rec.id, ActivityError, "已从中断的更新事务恢复原插件版本 "+rec.version, m.now())
				return nil, nextManifest, nextGrants, nextState, ""
			}
			_ = removeUpdateTx(dir)
			return nil, manifest, grants, StateCorrupt, "启动检测到中断的插件更新且无法验证旧版本备份"
		}

		// SQLite already committed the new version (whether tx.Phase reached
		// `db_updated`/`pending_activation` or crashed right after saveRecord
		// while still marked `swapped`).
		if mainMatchesNew {
			// If the pending activation already faulted (e.g. rollback intent write
			// failed during runtime, or the activation transaction itself failed to
			// persist), roll back to the verified `.previous` copy now instead of
			// discarding `.previous`. Phase matching is deliberately wider than
			// `pending_activation`: a crash can leave the marker at db_updated,
			// swapped or even rolling_back while the faulted state is already
			// recorded, and every one of those means the new version never
			// confirmed.
			if backupMatchesOld && rec.state == StateFaulted &&
				(tx.Phase == "pending_activation" || tx.Phase == "db_updated" || tx.Phase == "swapped" || tx.Phase == "rolling_back") {
				if err := replacePluginDirWithBackup(dir, backup); err != nil {
					msg := "启动恢复故障插件更新失败：" + redact.Text(err.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, manifest, grants, StateFaulted, msg
				}
				oldManifest, oldGrants, oldState, saveErr := restoreOldRecord(backupDigest)
				if saveErr != nil {
					msg := "启动回滚后保存旧记录失败：" + redact.Text(saveErr.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, manifest, grants, StateFaulted, msg
				}
				if err := removeUpdateTx(dir); err != nil {
					msg := "启动已恢复旧版本，但事务记录未能清理：" + redact.Text(err.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, oldManifest, oldGrants, oldState, msg
				}
				msg := "启动检测到未完成回滚的故障更新，已自动恢复旧版本 " + oldManifest.Version
				_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
				return nil, oldManifest, oldGrants, oldState, msg
			}
			// For enabled plugins with a renderer entry, keep `.previous` and
			// the pending activation transaction until the renderer reports ready
			// (even if the crash happened between saveRecord and pending_activation).
			if tx.Phase != "committed" && !tx.UserDisabled && rec.desired && manifest.Entry.HasActiveEntry() && backupMatchesOld {
				tx.Phase = "pending_activation"
				tx.NewRevision = revision
				tx.UpdatedAt = storage.SortableTime(m.now())
				if err := writeUpdateTx(dir, *tx); err != nil {
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, "无法保存重启后的插件激活事务："+redact.Text(err.Error()), m.now())
				}
				return tx, manifest, grants, state, ""
			}
			if backupOK {
				if err := removePluginDir(backup); err != nil {
					msg := "启动完成插件更新后旧备份未能清理：" + redact.Text(err.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, manifest, grants, state, msg
				}
			}
			if err := removeUpdateTx(dir); err != nil {
				msg := "启动完成插件更新后事务记录未能清理：" + redact.Text(err.Error())
				_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
				return tx, manifest, grants, state, msg
			}
			return nil, manifest, grants, state, ""
		}

		// Live directory already holds the verified old copy while DB still holds
		// NewVersion (crash between restoring files and persisting the old record).
		if mainMatchesOld {
			oldManifest, oldGrants, oldState, saveErr := restoreOldRecord(mainDigest)
			if saveErr != nil {
				msg := "启动回滚后保存旧记录失败：" + redact.Text(saveErr.Error())
				_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
				return tx, manifest, grants, StateFaulted, msg
			}
			if backupOK {
				if err := removePluginDir(backup); err != nil {
					msg := "启动恢复旧版本后旧备份未能清理：" + redact.Text(err.Error())
					_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
					return tx, oldManifest, oldGrants, oldState, msg
				}
			}
			if err := removeUpdateTx(dir); err != nil {
				msg := "启动恢复旧版本后事务记录未能清理：" + redact.Text(err.Error())
				_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
				return tx, oldManifest, oldGrants, oldState, msg
			}
			msg := "启动检测到未落库的插件回滚，已自动恢复旧版本 " + oldManifest.Version
			_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
			return nil, oldManifest, oldGrants, oldState, msg
		}

		if backupMatchesOld {
			if err := replacePluginDirWithBackup(dir, backup); err != nil {
				msg := "启动回滚损坏的插件更新失败：" + redact.Text(err.Error())
				_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
				return tx, manifest, grants, StateFaulted, msg
			}
			oldManifest, oldGrants, oldState, saveErr := restoreOldRecord(backupDigest)
			if saveErr != nil {
				msg := "启动回滚后保存旧记录失败：" + redact.Text(saveErr.Error())
				_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
				return tx, manifest, grants, StateFaulted, msg
			}
			if err := removeUpdateTx(dir); err != nil {
				msg := "启动已恢复旧版本，但事务记录未能清理：" + redact.Text(err.Error())
				_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
				return tx, oldManifest, oldGrants, oldState, msg
			}
			msg := "启动检测到损坏的新版本更新，已自动恢复旧版本 " + oldManifest.Version
			_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
			return nil, oldManifest, oldGrants, oldState, msg
		}
		_ = removeUpdateTx(dir)
		return nil, manifest, grants, StateCorrupt, "启动检测到中断的插件更新且无法恢复旧版本"
	}

	if backupOK {
		state, msg := m.recoverInstallBackup(ctx, rec, manifest, dir, backup, state, mainOK)
		return nil, manifest, grants, state, msg
	}
	return nil, manifest, grants, state, ""
}

func (m *Manager) recoverInstallBackup(ctx context.Context, rec *record, manifest Manifest, dir, backup, state string, mainOK bool) (string, string) {
	readDigest := DirDigest
	if rec.source == SourceLocal {
		readDigest = localDirectoryDigest
	}
	backupDigest, backupErr := readDigest(backup)
	mainDigest, mainErr := readDigest(dir)
	expected := m.trustedPluginDigest(entry{
		manifest: manifest, source: rec.source, installDigest: rec.installDigest,
		officialManifest: rec.officialManifest,
	}, mainDigest, backupDigest)
	recordProblem := func(nextState, msg string) (string, string) {
		_ = recordActivity(ctx, m.db, rec.id, ActivityError, msg, m.now())
		return nextState, msg
	}
	switch {
	case expected != "" && mainErr == nil && mainDigest == expected:
		if err := removePluginDir(backup); err != nil {
			return recordProblem(state, "启动清理旧插件备份失败："+redact.Text(err.Error()))
		}
	case expected != "" && backupErr == nil && backupDigest == expected:
		if err := replacePluginDirWithBackup(dir, backup); err != nil {
			return recordProblem(StateFaulted, "启动恢复旧插件目录失败："+redact.Text(err.Error()))
		}
		state = StateDisabled
	case mainOK && expected == "":
		return recordProblem(state, "启动检测到旧插件备份但缺少可信摘要，已保留备份")
	default:
		return recordProblem(StateCorrupt, "启动检测到现有插件与旧插件备份均无法通过摘要校验，已保留备份")
	}
	return state, ""
}
