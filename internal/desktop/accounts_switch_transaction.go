package desktop

import (
	"bytes"
	"context"
	"database/sql"
	"errors"
	"fmt"
	"os"
	"strings"
	"time"
)

// One transaction per switch under switchMu. Keep recovery state out of NativeService.
type accountSwitchTransaction struct {
	service             *NativeService
	target              *accountSwitchTarget
	source, destination switchProvider
	providerExists      bool
	keysDiffer          bool

	credentialPath        string
	backupPath            string
	original              []byte
	hadOriginal           bool
	tryExistingCredential bool
	credentialWritten     bool

	sourceSnapshot   *accountRecordSnapshot
	autoSavedID      string
	patchAttempted   bool
	previousProvider map[string]any
}

func (s *NativeService) beginAccountSwitch(ctx context.Context, target *accountSwitchTarget) (*accountSwitchTransaction, error) {
	targetRow, targetSecret := target.row, target.secret
	currentOAuthKey, currentOAuthHost, currentBaseURL, providerExists, configErr := s.readManagedProviderConfig(ctx)
	targetOAuthKey := firstNonEmpty(targetSecret.OAuthKey, targetRow.OAuthKey, currentOAuthKey, defaultManagedOAuthKey)
	targetCredPath, err := s.kimiCredentialPath(targetOAuthKey)
	if err != nil {
		return nil, err
	}
	backupPath := targetCredPath + ".ekd-bak"
	backupExistsErr := fmt.Errorf("切换已停止，请先处理留存的恢复备份：%s", backupPath)
	if _, err := os.Lstat(backupPath); err == nil {
		return nil, backupExistsErr
	} else if !errors.Is(err, os.ErrNotExist) {
		return nil, fmt.Errorf("无法检查恢复备份 %s：%w", backupPath, err)
	}
	if configErr != nil {
		return nil, fmt.Errorf("切换前无法读取官方供应商配置：%w", configErr)
	}
	currentProfile, _, _ := s.readOfficialUserInfo(ctx)
	s.waitForOAuthRefreshLock(ctx, targetOAuthKey)

	// Each OAuth key owns a separate credential file. The outgoing account must be
	// re-snapshotted from its own file; the target path can already hold a stale
	// token for a different account and must never be written into currentProfile.
	keysDiffer := sanitizeOAuthKey(currentOAuthKey) != sanitizeOAuthKey(targetOAuthKey)
	resnapshotCurrent := providerExists && strings.TrimSpace(currentOAuthKey) != ""
	var currentCredPath string
	if resnapshotCurrent {
		currentCredPath, err = s.kimiCredentialPath(currentOAuthKey)
		if err != nil {
			return nil, err
		}
		if keysDiffer {
			s.waitForOAuthRefreshLock(ctx, currentOAuthKey)
		}
	}

	targetBackupBytes, readErr := os.ReadFile(targetCredPath)
	hadTargetCredential := readErr == nil
	if readErr != nil && !errors.Is(readErr, os.ErrNotExist) {
		return nil, fmt.Errorf("无法读取目标凭据文件：%w", readErr)
	}

	// Step 4: Reserve the recovery backup before changing credentials or configuration.
	backupData := targetBackupBytes
	if !hadTargetCredential {
		backupData = []byte("EKD: no credential file existed before the switch\n")
	}
	if err := writeAccountSwitchBackup(backupPath, backupData); err != nil {
		if errors.Is(err, os.ErrExist) {
			return nil, backupExistsErr
		}
		return nil, fmt.Errorf("写入恢复备份 %s 失败：%w", backupPath, err)
	}

	tx := &accountSwitchTransaction{
		service: s, target: target,
		source: switchProvider{oauthKey: currentOAuthKey, oauthHost: currentOAuthHost, baseURL: currentBaseURL},
		destination: switchProvider{
			oauthKey:  targetOAuthKey,
			oauthHost: firstNonEmpty(targetSecret.OAuthHost, targetRow.OAuthHost),
			baseURL:   firstNonEmpty(targetSecret.BaseURL, targetRow.BaseURL, defaultManagedBaseURL),
		},
		providerExists: providerExists, keysDiffer: keysDiffer,
		credentialPath: targetCredPath, backupPath: backupPath,
		original: targetBackupBytes, hadOriginal: hadTargetCredential,
	}
	if resnapshotCurrent && currentProfile != nil {
		if err := tx.saveOutgoing(ctx, currentProfile, currentCredPath); err != nil {
			return nil, err
		}
	}
	// For independent files, try the existing credential first. It may be newer than the vault.
	if keysDiffer && hadTargetCredential {
		if fields, err := parseRawTokenFields(targetBackupBytes); err == nil && !tokenIsRevokedOrEmpty(fields) {
			tx.tryExistingCredential = fields.ExpiresAt == 0 || time.Now().Unix() < fields.ExpiresAt-60
		}
	}
	return tx, nil
}

func (tx *accountSwitchTransaction) removeBackup() error {
	if err := os.Remove(tx.backupPath); err != nil && !errors.Is(err, os.ErrNotExist) {
		return fmt.Errorf("无法删除恢复备份 %s：%w", tx.backupPath, err)
	}
	return nil
}

// Until the first upsert there is nothing to undo except the backup itself.
func (tx *accountSwitchTransaction) saveOutgoing(ctx context.Context, profile *AccountProfile, path string) error {
	data, err := os.ReadFile(path)
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	if err != nil {
		return errors.Join(fmt.Errorf("无法读取当前账号凭据文件：%w", err), tx.removeBackup())
	}
	if fields, err := parseRawTokenFields(data); err != nil || tokenIsRevokedOrEmpty(fields) {
		return nil
	}
	s := tx.service
	existing, err := s.loadAccountRowByUserID(ctx, profile.UserID)
	isNew := errors.Is(err, sql.ErrNoRows)
	if err != nil && !isNew {
		return errors.Join(fmt.Errorf("切换前查询当前账号记录失败：%w", err), tx.removeBackup())
	}
	label := existing.Label
	if isNew {
		// Preserve a signed-in but unsaved account before overwriting its file. Remove it on rollback.
		label = firstNonEmpty(strings.TrimSpace(profile.Nickname), strings.TrimSpace(profile.Email), profile.UserID)
	} else {
		snapshot, err := s.snapshotAccountRecord(ctx, profile.UserID)
		if err != nil {
			return errors.Join(fmt.Errorf("切换前无法保存当前账号凭据快照：%w", err), tx.removeBackup())
		}
		tx.sourceSnapshot = snapshot
	}
	source := tx.source
	summary, err := s.upsertAccountWithSecret(ctx, profile, data, source.oauthKey, source.oauthHost, source.baseURL, label)
	if err != nil {
		if isNew {
			return tx.rollback(fmt.Errorf("切换前保存当前未保存账号失败：%w", err))
		}
		return tx.rollback(fmt.Errorf("切换前更新当前账号凭据快照失败：%w", err))
	}
	if isNew {
		tx.autoSavedID = summary.ID
	}
	return nil
}

func (tx *accountSwitchTransaction) writeTargetCredential() error {
	tx.credentialWritten = true
	if err := tx.service.writeCredentialFile(tx.credentialPath, tx.target.secret.RawCredential); err != nil {
		return fmt.Errorf("写入目标账号凭据失败：%w", err)
	}
	return nil
}

// The official client may have refreshed the credential while verifying the profile.
func (tx *accountSwitchTransaction) saveVerifiedCredential(ctx context.Context, profile *AccountProfile) error {
	data, err := os.ReadFile(tx.credentialPath)
	if err != nil {
		return nil
	}
	if fields, err := parseRawTokenFields(data); err != nil || tokenIsRevokedOrEmpty(fields) {
		return nil
	}
	dest := tx.destination
	_, err = tx.service.upsertAccountWithSecret(ctx, profile, data, dest.oauthKey, dest.oauthHost, dest.baseURL, tx.target.row.Label)
	return err
}

// A newly refreshed independent file must survive rollback, even if persisting the refresh fails.
func (tx *accountSwitchTransaction) preserveRefresh(ctx context.Context) (bool, error) {
	data, err := os.ReadFile(tx.credentialPath)
	if err != nil || bytes.Equal(bytes.TrimSpace(data), bytes.TrimSpace(tx.target.secret.RawCredential)) {
		return false, nil
	}
	if !tx.credentialWritten && bytes.Equal(bytes.TrimSpace(data), bytes.TrimSpace(tx.original)) {
		return false, nil
	}
	if fields, err := parseRawTokenFields(data); err != nil || tokenIsRevokedOrEmpty(fields) {
		return false, nil
	}
	row, dest := tx.target.row, tx.destination
	profile := &AccountProfile{UserID: row.UserID, Nickname: row.Nickname, Avatar: row.Avatar, Plan: row.Plan, Region: row.Region}
	_, err = tx.service.upsertAccountWithSecret(ctx, profile, data, dest.oauthKey, dest.oauthHost, dest.baseURL, row.Label)
	return true, err
}

func (tx *accountSwitchTransaction) rollback(cause error) error {
	var credentialErr, recordErr, configErr error
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if tx.credentialWritten || (tx.keysDiffer && tx.tryExistingCredential) {
		refreshed, err := tx.preserveRefresh(ctx)
		if err != nil {
			recordErr = errors.Join(recordErr, fmt.Errorf("保留目标账号刷新令牌失败：%w", err))
		}
		if tx.credentialWritten && !(refreshed && tx.keysDiffer) {
			if tx.hadOriginal {
				credentialErr = writeFileAtomic0600(tx.credentialPath, tx.original)
			} else if err := os.Remove(tx.credentialPath); !errors.Is(err, os.ErrNotExist) {
				credentialErr = err
			}
			if credentialErr != nil {
				credentialErr = fmt.Errorf("恢复凭据文件失败：%w", credentialErr)
			}
		}
	}
	if err := tx.service.restoreAccountRecord(ctx, tx.sourceSnapshot); err != nil {
		recordErr = errors.Join(recordErr, fmt.Errorf("恢复当前账号凭据库记录失败：%w", err))
	}
	if tx.autoSavedID != "" {
		if err := tx.service.deleteAccountRecord(ctx, tx.autoSavedID); err != nil {
			recordErr = errors.Join(recordErr, fmt.Errorf("清理切换前临时保存的当前账号失败：%w", err))
		}
	}
	if tx.patchAttempted {
		if err := tx.restoreProvider(ctx); err != nil {
			configErr = fmt.Errorf("恢复官方供应商配置失败：%w", err)
		}
	}
	if err := errors.Join(credentialErr, recordErr, configErr); err != nil {
		return fmt.Errorf("切换失败，且未能完全恢复原账号，备份保留在 %s：%w", tx.backupPath, errors.Join(cause, err))
	}
	return errors.Join(fmt.Errorf("%w，已自动恢复原账号", cause), tx.removeBackup())
}
