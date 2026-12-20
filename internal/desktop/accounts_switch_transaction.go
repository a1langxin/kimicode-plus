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
	keysDiffer          bool
	initialProvider     map[string]any

	credentialPath           string
	backupPath               string
	original                 []byte
	hadOriginal              bool
	tryExistingCredential    bool
	credentialWriteAttempted bool
	verifiedCredential       []byte
	verifiedProfile          *AccountProfile

	sourceSnapshot   *accountRecordSnapshot
	autoSavedID      string
	previousProvider map[string]any
	writtenProvider  map[string]any
}

func (s *NativeService) beginAccountSwitch(ctx context.Context, target *accountSwitchTarget) (*accountSwitchTransaction, error) {
	initial, providerExists, err := s.readManagedProviderObject(ctx)
	if err != nil {
		return nil, fmt.Errorf("切换前无法读取官方供应商配置：%w", err)
	}
	rawKey, host, baseURL := managedProviderRoute(initial)
	source := switchProvider{oauthKey: resolveManagedRuntimeOAuthKey(rawKey, host, baseURL), oauthHost: host, baseURL: baseURL}
	destination := target.switchProvider()
	targetCredPath, err := s.kimiCredentialPath(destination.oauthKey)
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
	tx := &accountSwitchTransaction{
		service: s, target: target,
		source: source, destination: destination, initialProvider: initial,
		keysDiffer:     source.oauthKey != destination.oauthKey,
		credentialPath: targetCredPath, backupPath: backupPath,
	}
	var currentProfile *AccountProfile
	var sourceCredential []byte
	var sourceReadErr error
	var status int
	var msg string
	if providerExists {
		readSource := func() error {
			provider, _, err := s.readManagedProviderObject(ctx)
			if err != nil {
				return err
			}
			if !matchingSwitchFields(provider, initial) {
				return errors.New("核验当前账号时官方供应商配置已变化")
			}
			return nil
		}
		currentProfile, sourceCredential, status, msg, sourceReadErr = s.readSwitchCredentialIdentity(ctx, source.oauthKey, readSource)
		if sourceReadErr == nil && currentProfile == nil && !isRejectedAccountCredential(status) {
			return nil, fmt.Errorf("无法确认当前账号凭据的身份：%s", msg)
		}
	} else if !tx.keysDiffer {
		sourceCredential, sourceReadErr = s.readOAuthCredential(ctx, source.oauthKey)
	}
	if sourceReadErr != nil && !errors.Is(sourceReadErr, os.ErrNotExist) {
		return nil, fmt.Errorf("核验当前账号凭据失败：%w", sourceReadErr)
	}
	if err := tx.captureOriginalCredential(ctx, sourceCredential, sourceReadErr == nil); err != nil {
		return nil, err
	}

	// Step 4: Reserve the recovery backup before changing credentials or configuration.
	backupData := tx.original
	if !tx.hadOriginal {
		backupData = []byte("EKD: no credential file existed before the switch\n")
	}
	if err := writeAccountSwitchBackup(backupPath, backupData); err != nil {
		if errors.Is(err, os.ErrExist) {
			return nil, backupExistsErr
		}
		return nil, fmt.Errorf("写入恢复备份 %s 失败：%w", backupPath, err)
	}

	if currentProfile != nil {
		if err := tx.saveOutgoing(ctx, currentProfile, sourceCredential); err != nil {
			return nil, err
		}
	}
	// For independent files, try the existing credential first. It may be newer than the vault.
	if tx.keysDiffer && tx.hadOriginal {
		if fields, err := parseRawTokenFields(tx.original); err == nil && !tokenIsRevokedOrEmpty(fields) {
			tx.tryExistingCredential = fields.ExpiresAt == 0 || time.Now().Unix() < fields.ExpiresAt-60
		}
	}
	return tx, nil
}

func (tx *accountSwitchTransaction) captureOriginalCredential(ctx context.Context, sourceCredential []byte, hadSourceCredential bool) error {
	data, err := tx.service.readOAuthCredential(ctx, tx.destination.oauthKey)
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return fmt.Errorf("无法读取目标凭据文件：%w", err)
	}
	exists := err == nil
	if !tx.keysDiffer && (exists != hadSourceCredential || !bytes.Equal(data, sourceCredential)) {
		return switchCredentialConflict()
	}
	tx.original, tx.hadOriginal = data, exists
	return nil
}

func (tx *accountSwitchTransaction) removeBackup() error {
	if err := os.Remove(tx.backupPath); err != nil && !errors.Is(err, os.ErrNotExist) {
		return fmt.Errorf("无法删除恢复备份 %s：%w", tx.backupPath, err)
	}
	return nil
}

// Until the first upsert there is nothing to undo except the backup itself.
func (tx *accountSwitchTransaction) saveOutgoing(ctx context.Context, profile *AccountProfile, data []byte) error {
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

func (tx *accountSwitchTransaction) writeTargetCredential(ctx context.Context) error {
	release, err := tx.service.acquireOAuthRefreshLock(ctx, tx.destination.oauthKey)
	if err != nil {
		return fmt.Errorf("写入目标账号前无法获取刷新锁：%w", err)
	}
	defer release()
	current, readErr := os.ReadFile(tx.credentialPath)
	if readErr != nil && !errors.Is(readErr, os.ErrNotExist) {
		return fmt.Errorf("写入前复核目标凭据失败：%w", readErr)
	}
	if tx.hadOriginal != (readErr == nil) || !bytes.Equal(tx.original, current) {
		return errors.New("切换期间目标凭据已变化，请重新切换")
	}
	tx.credentialWriteAttempted = true
	if err := tx.service.writeCredentialFile(tx.credentialPath, tx.target.secret.RawCredential); err != nil {
		return fmt.Errorf("写入目标账号凭据失败：%w", err)
	}
	return nil
}

func (tx *accountSwitchTransaction) saveTargetCredential(ctx context.Context) error {
	dest := tx.destination
	_, err := tx.service.upsertAccountWithSecret(ctx, tx.verifiedProfile, tx.verifiedCredential, dest.oauthKey, dest.oauthHost, dest.baseURL, tx.target.row.Label)
	return err
}

func (tx *accountSwitchTransaction) rollback(cause error) error {
	refreshed, credentialErr := tx.restoreCredential()
	var recordErr, configErr error
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := tx.service.restoreAccountRecord(ctx, tx.sourceSnapshot); err != nil {
		recordErr = errors.Join(recordErr, fmt.Errorf("恢复当前账号凭据库记录失败：%w", err))
	}
	if tx.autoSavedID != "" {
		if err := tx.service.deleteAccountRecord(ctx, tx.autoSavedID); err != nil {
			recordErr = errors.Join(recordErr, fmt.Errorf("清理切换前临时保存的当前账号失败：%w", err))
		}
	}
	if refreshed {
		if err := tx.saveTargetCredential(ctx); err != nil {
			recordErr = errors.Join(recordErr, fmt.Errorf("保留目标账号刷新令牌失败：%w", err))
		}
	}
	if tx.writtenProvider != nil {
		if err := tx.restoreProvider(); err != nil {
			configErr = fmt.Errorf("恢复官方供应商配置失败：%w", err)
		}
	}
	if err := errors.Join(credentialErr, recordErr, configErr); err != nil {
		return fmt.Errorf("切换失败，且未能完全恢复原账号，备份保留在 %s：%w", tx.backupPath, errors.Join(cause, err))
	}
	return errors.Join(fmt.Errorf("%w，已自动恢复原账号", cause), tx.removeBackup())
}
