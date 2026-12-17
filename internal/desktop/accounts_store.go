package desktop

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"

	"enhancedkimi/internal/credentials"
	"enhancedkimi/internal/security"
	"enhancedkimi/internal/storage"
)

type accountRow struct {
	ID                string
	UserID            string
	Label             string
	Nickname          string
	Avatar            string
	Plan              string
	Region            string
	OAuthKey          string
	OAuthHost         string
	BaseURL           string
	Status            string
	StatusReason      string
	QuotaJSON         string
	ModelsJSON        string
	LastSeenAt        string
	CreatedAt         string
	UpdatedAt         string
	CredentialVersion string
}

func (s *NativeService) loadAccountRows(ctx context.Context) ([]accountRow, error) {
	rows, err := s.db.QueryContext(ctx, `SELECT id,user_id,label,nickname,avatar,plan,region,oauth_key,oauth_host,base_url,status,status_reason,quota_json,models_json,last_seen_at,created_at,updated_at,credential_version FROM kimi_accounts ORDER BY created_at ASC, id ASC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []accountRow{}
	for rows.Next() {
		var row accountRow
		if err = rows.Scan(&row.ID, &row.UserID, &row.Label, &row.Nickname, &row.Avatar, &row.Plan, &row.Region, &row.OAuthKey, &row.OAuthHost, &row.BaseURL, &row.Status, &row.StatusReason, &row.QuotaJSON, &row.ModelsJSON, &row.LastSeenAt, &row.CreatedAt, &row.UpdatedAt, &row.CredentialVersion); err != nil {
			return nil, err
		}
		out = append(out, row)
	}
	return out, rows.Err()
}

func (s *NativeService) loadAccountRow(ctx context.Context, id string) (accountRow, error) {
	var row accountRow
	err := s.db.QueryRowContext(ctx, `SELECT id,user_id,label,nickname,avatar,plan,region,oauth_key,oauth_host,base_url,status,status_reason,quota_json,models_json,last_seen_at,created_at,updated_at,credential_version FROM kimi_accounts WHERE id=?`, id).
		Scan(&row.ID, &row.UserID, &row.Label, &row.Nickname, &row.Avatar, &row.Plan, &row.Region, &row.OAuthKey, &row.OAuthHost, &row.BaseURL, &row.Status, &row.StatusReason, &row.QuotaJSON, &row.ModelsJSON, &row.LastSeenAt, &row.CreatedAt, &row.UpdatedAt, &row.CredentialVersion)
	return row, err
}

func (s *NativeService) loadAccountRowByUserID(ctx context.Context, userID string) (accountRow, error) {
	var row accountRow
	err := s.db.QueryRowContext(ctx, `SELECT id,user_id,label,nickname,avatar,plan,region,oauth_key,oauth_host,base_url,status,status_reason,quota_json,models_json,last_seen_at,created_at,updated_at,credential_version FROM kimi_accounts WHERE user_id=?`, userID).
		Scan(&row.ID, &row.UserID, &row.Label, &row.Nickname, &row.Avatar, &row.Plan, &row.Region, &row.OAuthKey, &row.OAuthHost, &row.BaseURL, &row.Status, &row.StatusReason, &row.QuotaJSON, &row.ModelsJSON, &row.LastSeenAt, &row.CreatedAt, &row.UpdatedAt, &row.CredentialVersion)
	return row, err
}

// accountRecordSnapshot is the exact pre-switch state of one saved account
// record. The credential secret and the row metadata are captured together so a
// failed switch can put the database back the way it was instead of leaving the
// outgoing account's rotated token behind.
type accountRecordSnapshot struct {
	row       accountRow
	secret    []byte
	hadSecret bool
}

func (s *NativeService) snapshotAccountRecord(ctx context.Context, userID string) (*accountRecordSnapshot, error) {
	row, err := s.loadAccountRowByUserID(ctx, userID)
	if err != nil {
		return nil, err
	}
	vault := s.currentAccountVault()
	if vault == nil {
		return nil, errors.New("加密凭据库不可用")
	}
	snapshot := &accountRecordSnapshot{row: row}
	ref := accountVaultRefForVersion(row.ID, row.CredentialVersion)
	secret, err := vault.Get(ctx, ref)
	if errors.Is(err, credentials.ErrNotFound) && row.CredentialVersion != "" {
		secret, err = vault.Get(ctx, accountVaultRef(row.ID))
	}
	if errors.Is(err, credentials.ErrNotFound) {
		return snapshot, nil
	}
	if err != nil {
		return nil, err
	}
	snapshot.secret = secret
	snapshot.hadSecret = true
	return snapshot, nil
}

func (s *NativeService) restoreAccountRecord(ctx context.Context, snapshot *accountRecordSnapshot) error {
	if snapshot == nil {
		return nil
	}
	vault := s.currentAccountVault()
	if vault == nil {
		return errors.New("加密凭据库不可用")
	}
	var currentVersion string
	if liveRow, err := s.loadAccountRow(ctx, snapshot.row.ID); err == nil {
		currentVersion = liveRow.CredentialVersion
	}
	var restoreErrs []error
	targetRef := accountVaultRefForVersion(snapshot.row.ID, snapshot.row.CredentialVersion)
	if snapshot.hadSecret {
		restoreErrs = append(restoreErrs, vault.Put(ctx, targetRef, snapshot.secret))
	} else if err := vault.Delete(ctx, targetRef); err != nil && !errors.Is(err, credentials.ErrNotFound) {
		restoreErrs = append(restoreErrs, err)
	}
	row := snapshot.row
	_, err := s.db.ExecContext(ctx, `UPDATE kimi_accounts SET user_id=?,label=?,nickname=?,avatar=?,plan=?,region=?,oauth_key=?,oauth_host=?,base_url=?,status=?,status_reason=?,quota_json=?,models_json=?,last_seen_at=?,created_at=?,updated_at=?,credential_version=? WHERE id=?`,
		row.UserID, row.Label, row.Nickname, row.Avatar, row.Plan, row.Region, row.OAuthKey, row.OAuthHost, row.BaseURL, row.Status, row.StatusReason, row.QuotaJSON, row.ModelsJSON, row.LastSeenAt, row.CreatedAt, row.UpdatedAt, row.CredentialVersion, row.ID)
	restoreErrs = append(restoreErrs, err)
	if err == nil && currentVersion != "" && currentVersion != row.CredentialVersion {
		_ = vault.Delete(ctx, accountVaultRefForVersion(row.ID, currentVersion))
	}
	return errors.Join(restoreErrs...)
}

// deleteAccountRecord removes one saved account. The vault ciphertext goes first
// and its failure aborts the whole operation: deleting the metadata row while the
// encrypted secret survives would leave an orphaned ciphertext that no UI or
// delete path can reach any more.
func (s *NativeService) deleteAccountRecord(ctx context.Context, id string) error {
	vault := s.currentAccountVault()
	if vault == nil {
		return errors.New("加密凭据库不可用")
	}
	row, rowErr := s.loadAccountRow(ctx, id)
	if rowErr != nil && !errors.Is(rowErr, sql.ErrNoRows) {
		return rowErr
	}
	ref := accountVaultRefForVersion(id, row.CredentialVersion)
	if err := vault.Delete(ctx, ref); err != nil && !errors.Is(err, credentials.ErrNotFound) {
		return fmt.Errorf("删除账号凭据失败：%w", err)
	}
	if row.CredentialVersion != "" {
		if err := vault.Delete(ctx, accountVaultRef(id)); err != nil && !errors.Is(err, credentials.ErrNotFound) {
			return fmt.Errorf("删除旧版账号凭据失败：%w", err)
		}
	}
	_, err := s.db.ExecContext(ctx, `DELETE FROM kimi_accounts WHERE id=?`, id)
	return err
}

func (s *NativeService) resetAccountMetadata(ctx context.Context) error {
	s.accountsCancelPending()
	s.accountMu.Lock()
	s.addFlow = nil
	s.accountMu.Unlock()
	if _, err := s.db.ExecContext(ctx, `DELETE FROM kimi_accounts`); err != nil {
		return err
	}
	s.bus.Publish("accounts", map[string]any{"type": "vault.reset"})
	return nil
}

func (s *NativeService) upsertAccountWithSecret(ctx context.Context, profile *AccountProfile, rawCred []byte, oauthKey, oauthHost, baseURL, labelOverride string) (AccountSummary, error) {
	vault := s.currentAccountVault()
	if vault == nil || !vault.Unlocked() {
		return AccountSummary{}, errors.New("请先解锁加密凭据库")
	}
	now := storage.SortableTime(time.Now().UTC())
	existing, lookupErr := s.loadAccountRowByUserID(ctx, profile.UserID)
	isNew := errors.Is(lookupErr, sql.ErrNoRows)
	id := existing.ID
	label := existing.Label
	createdAt := existing.CreatedAt
	if isNew {
		id = "acc_" + security.Random()[:16]
		createdAt = now
	} else if lookupErr != nil {
		return AccountSummary{}, lookupErr
	}
	if trimmed := strings.TrimSpace(labelOverride); trimmed != "" {
		label = trimmed
	}
	if label == "" {
		label = firstNonEmpty(profile.Nickname, profile.UserID)
	}
	nextVersion := nextCredentialVersion()
	newRef := accountVaultRefForVersion(id, nextVersion)
	oldRef := accountVaultRefForVersion(id, existing.CredentialVersion)
	cleanOAuthKey := sanitizeOAuthKey(oauthKey)
	if !isNew && strings.TrimSpace(existing.OAuthKey) != "" && sanitizeOAuthKey(existing.OAuthKey) != defaultManagedOAuthKey {
		if cleanOAuthKey == defaultManagedOAuthKey || cleanOAuthKey == "" {
			cleanOAuthKey = sanitizeOAuthKey(existing.OAuthKey)
		}
	}
	if cleanOAuthKey == "" || cleanOAuthKey == defaultManagedOAuthKey {
		cleanOAuthKey = "kimi-code-" + id
	} else if s.db != nil {
		var ownerUserID string
		if qErr := s.db.QueryRowContext(ctx, `SELECT user_id FROM kimi_accounts WHERE oauth_key=? AND user_id <> ? LIMIT 1`, cleanOAuthKey, profile.UserID).Scan(&ownerUserID); qErr == nil && ownerUserID != "" {
			cleanOAuthKey = "kimi-code-" + id
		}
	}
	secretPayload, err := json.Marshal(storedKimiAccountSecret{
		RawCredential: json.RawMessage(rawCred),
		OAuthKey:      cleanOAuthKey,
		OAuthHost:     strings.TrimSpace(oauthHost),
		BaseURL:       strings.TrimRight(strings.TrimSpace(baseURL), "/"),
	})
	if err != nil {
		return AccountSummary{}, err
	}
	if err := vault.Put(ctx, newRef, secretPayload); err != nil {
		return AccountSummary{}, errors.New("加密保存账号凭据失败")
	}
	// On CAS failure or SQL error, delete ONLY the newly written ref; never delete the old committed ref.
	cleanupNewRef := func() {
		cleanupCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cancel()
		_ = vault.Delete(cleanupCtx, newRef)
	}
	modelsJSON := existing.ModelsJSON
	if managedModels := s.snapshotManagedModels(ctx); len(managedModels) > 0 {
		if encoded, encErr := json.Marshal(managedModels); encErr == nil {
			modelsJSON = string(encoded)
		}
	}
	cleanOAuthHost := strings.TrimSpace(oauthHost)
	cleanBaseURL := strings.TrimRight(strings.TrimSpace(baseURL), "/")
	if isNew {
		_, err = s.db.ExecContext(ctx, `INSERT INTO kimi_accounts(id,user_id,label,nickname,avatar,plan,region,oauth_key,oauth_host,base_url,status,status_reason,quota_json,models_json,last_seen_at,created_at,updated_at,credential_version)
			VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
			id, profile.UserID, label, profile.Nickname, profile.Avatar, profile.Plan, profile.Region,
			cleanOAuthKey, cleanOAuthHost, cleanBaseURL,
			accountStatusReady, "", existing.QuotaJSON, modelsJSON, now, createdAt, now, nextVersion,
		)
	} else {
		var res sql.Result
		res, err = s.db.ExecContext(ctx, `UPDATE kimi_accounts SET
			label=?,
			nickname=?,
			avatar=?,
			plan=?,
			region=?,
			oauth_key=?,
			oauth_host=?,
			base_url=?,
			status=?,
			status_reason='',
			models_json=CASE WHEN ? != '' THEN ? ELSE models_json END,
			last_seen_at=?,
			updated_at=?,
			credential_version=?
			WHERE id=? AND credential_version=?`,
			label, profile.Nickname, profile.Avatar, profile.Plan, profile.Region,
			cleanOAuthKey, cleanOAuthHost, cleanBaseURL,
			accountStatusReady,
			modelsJSON, modelsJSON,
			now, now, nextVersion,
			id, existing.CredentialVersion,
		)
		if err == nil {
			affected, affErr := res.RowsAffected()
			if affErr != nil {
				err = affErr
			} else if affected != 1 {
				err = errors.New("账号凭据发生并发更新，请重试")
			}
		}
	}
	if err != nil {
		cleanupNewRef()
		return AccountSummary{}, err
	}
	if !isNew && oldRef != newRef {
		cleanupCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
		_ = vault.Delete(cleanupCtx, oldRef)
		cancel()
	}
	row, err := s.loadAccountRow(ctx, id)
	if err != nil {
		// The row exists now; a failed read-back must not look like a failed save,
		// or the caller cannot roll back the record it just created.
		row = accountRow{
			ID: id, UserID: profile.UserID, Label: label, Nickname: profile.Nickname,
			Avatar: profile.Avatar, Plan: profile.Plan, Region: profile.Region,
			OAuthKey: cleanOAuthKey, OAuthHost: cleanOAuthHost,
			BaseURL: cleanBaseURL, Status: accountStatusReady,
			QuotaJSON: existing.QuotaJSON, ModelsJSON: modelsJSON,
			LastSeenAt: now, CreatedAt: createdAt, UpdatedAt: now,
			CredentialVersion: nextVersion,
		}
	}
	summary := s.accountRowToSummary(ctx, row, profile.UserID)
	s.bus.Publish("accounts", map[string]any{"type": "account.saved", "accountId": summary.ID})
	return summary, nil
}

func (s *NativeService) markAccountStatusIfVersion(ctx context.Context, id, expectedVersion, status, reason string) {
	now := storage.SortableTime(time.Now().UTC())
	_, _ = s.db.ExecContext(ctx, `UPDATE kimi_accounts SET status=?, status_reason=?, updated_at=? WHERE id=? AND credential_version=?`, status, reason, now, id, expectedVersion)
}

func (s *NativeService) saveAccountQuota(ctx context.Context, id string, summary AccountQuotaSummary) {
	encoded, err := json.Marshal(summary)
	if err != nil {
		return
	}
	now := storage.SortableTime(time.Now().UTC())
	_, _ = s.db.ExecContext(ctx, `UPDATE kimi_accounts SET quota_json=?, updated_at=? WHERE id=?`, string(encoded), now, id)
}

func (s *NativeService) saveAccountQuotaIfVersion(ctx context.Context, id, expectedVersion string, summary AccountQuotaSummary) {
	encoded, err := json.Marshal(summary)
	if err != nil {
		return
	}
	now := storage.SortableTime(time.Now().UTC())
	_, _ = s.db.ExecContext(ctx, `UPDATE kimi_accounts SET quota_json=?, updated_at=? WHERE id=? AND credential_version=?`, string(encoded), now, id, expectedVersion)
}
