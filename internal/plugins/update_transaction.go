package plugins

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"

	"enhancedkimi/internal/platform"
	"enhancedkimi/internal/redact"
	"enhancedkimi/internal/storage"
)

type updateTransaction struct {
	PluginID         string         `json:"pluginId"`
	Phase            string         `json:"phase"`
	OldVersion       string         `json:"oldVersion"`
	OldName          string         `json:"oldName"`
	OldManifest      []byte         `json:"oldManifest,omitempty"`
	OldCapabilities  []string       `json:"oldCapabilities"`
	OldSource        string         `json:"oldSource"`
	OldInstallDigest string         `json:"oldInstallDigest"`
	OldOfficial      []byte         `json:"oldOfficialManifest,omitempty"`
	OldDesired       bool           `json:"oldDesired"`
	OldForced        bool           `json:"oldForced"`
	OldInstalledAt   string         `json:"oldInstalledAt,omitempty"`
	NewVersion       string         `json:"newVersion"`
	NewDigest        string         `json:"newDigest"`
	NewRevision      int64          `json:"newRevision"`
	UpdatedAt        string         `json:"updatedAt,omitempty"`
	BundledBackup    *bundledBackup `json:"bundledBackup,omitempty"`
	UserDisabled     bool           `json:"userDisabled,omitempty"`
}

const recoveryPendingPhase = "recovery_pending"

func (tx updateTransaction) recoveredDesired() bool {
	return tx.OldDesired && !tx.UserDisabled
}

func (tx *updateTransaction) blocksEnable() bool {
	return tx != nil && (tx.Phase == "rolling_back" || tx.Phase == recoveryPendingPhase)
}

func updateTxPath(target string) string {
	return target + ".update-tx.json"
}

func writeUpdateTx(target string, tx updateTransaction) error {
	if target == "" {
		return nil
	}
	raw, err := json.Marshal(tx)
	if err != nil {
		return err
	}
	dst := updateTxPath(target)
	tmp := dst + ".tmp"
	return platform.RetryFileOperation(func() error {
		if err := os.WriteFile(tmp, raw, 0o600); err != nil {
			return err
		}
		if err := os.Rename(tmp, dst); err != nil {
			_ = os.Remove(tmp)
			return err
		}
		return nil
	})
}

func readUpdateTx(target string) (*updateTransaction, error) {
	raw, err := os.ReadFile(updateTxPath(target))
	if err != nil {
		return nil, err
	}
	var tx updateTransaction
	if err := json.Unmarshal(raw, &tx); err != nil {
		return nil, err
	}
	return &tx, nil
}

func cleanInterruptedOfficialInstall(dir, id string) error {
	tx, err := readUpdateTx(dir)
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	if err != nil {
		return err
	}
	if tx.Phase != "installing" || tx.PluginID != id {
		return nil
	}
	if err := removePluginDir(dir); err != nil {
		return err
	}
	return removeUpdateTx(dir)
}

func removeUpdateTx(target string) error {
	if target == "" {
		return nil
	}
	if err := removePluginFile(updateTxPath(target) + ".tmp"); err != nil {
		return err
	}
	return removePluginFile(updateTxPath(target))
}

func markUpdateDisabled(dir string, pending *updateTransaction, updatedAt string) (*updateTransaction, error) {
	if dir == "" {
		return nil, nil
	}
	tx, err := readUpdateTx(dir)
	if errors.Is(err, os.ErrNotExist) {
		if pending == nil || pending.Phase == recoveryPendingPhase {
			return nil, nil
		}
		copy := *pending
		tx = &copy
	} else if err != nil {
		return nil, err
	}
	tx.UserDisabled = true
	tx.UpdatedAt = updatedAt
	return tx, writeUpdateTx(dir, *tx)
}

func (m *Manager) markPendingUpdateExplicitlyDisabled(id, dir string) error {
	m.mu.Lock()
	item := m.entries[id]
	var pending *updateTransaction
	if item != nil {
		pending = item.pendingUpdate
	}
	m.mu.Unlock()
	tx, err := markUpdateDisabled(dir, pending, storage.SortableTime(m.now()))
	if err != nil || tx == nil {
		return err
	}
	m.mu.Lock()
	if item != nil && m.entries[id] == item && item.pendingUpdate == pending {
		if pending.blocksEnable() {
			copy := *pending
			copy.UserDisabled = true
			item.pendingUpdate = &copy
		} else {
			item.pendingUpdate = tx
		}
	}
	m.mu.Unlock()
	return nil
}

func clearPendingUpdateFiles(dir string) error {
	if dir == "" {
		return nil
	}
	if err := removePluginDir(dir + ".previous"); err != nil {
		return fmt.Errorf("remove previous plugin backup: %w", err)
	}
	if err := removeUpdateTx(dir); err != nil {
		return fmt.Errorf("remove plugin update transaction: %w", err)
	}
	return nil
}

func (m *Manager) cleanupSuccessfulUpdate(ctx context.Context, id, dir string) {
	if err := clearPendingUpdateFiles(dir); err != nil {
		_ = recordActivity(ctx, m.db, id, ActivityError, "插件已更新，但旧备份或事务记录未能清理："+redact.Text(err.Error()), m.now())
	}
}

func (m *Manager) finishExplicitDisable(ctx context.Context, id string, item *entry, dir string) error {
	intentErr := m.markPendingUpdateExplicitlyDisabled(id, dir)
	m.mu.Lock()
	snapshot := *item
	m.mu.Unlock()
	if dir != "" && !snapshot.uninstallFailed && intentErr == nil && !snapshot.pendingUpdate.blocksEnable() {
		_, statErr := os.Lstat(dir + ".previous")
		if os.IsNotExist(statErr) || statErr == nil && m.privilegeIntact(snapshot) {
			if cleanupErr := clearPendingUpdateFiles(dir); cleanupErr != nil {
				_ = recordActivity(ctx, m.db, id, ActivityError, "插件已停用，但更新事务或旧版本备份未能清理："+redact.Text(cleanupErr.Error()), m.now())
			} else {
				m.mu.Lock()
				if m.entries[id] == item {
					item.pendingUpdate = nil
				}
				m.mu.Unlock()
			}
		}
	}
	if intentErr == nil {
		return nil
	}
	_ = recordActivity(ctx, m.db, id, ActivityError, "插件已停用，但停用意图未能写入更新事务："+redact.Text(intentErr.Error()), m.now())
	return apiError(http.StatusInternalServerError, "PLUGIN_STATE_UNAVAILABLE", "插件已停用，但停用意图未能保存，请重试停用")
}
