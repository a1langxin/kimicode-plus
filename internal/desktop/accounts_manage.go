package desktop

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"net/http"
	"os"
	"strings"
	"time"

	"enhancedkimi/internal/credentials"
	"enhancedkimi/internal/storage"
)

const (
	accountStatusReady           = "ready"
	accountStatusReloginRequired = "relogin_required"
	defaultManagedProviderID     = "managed:kimi-code"
	defaultManagedOAuthKey       = "kimi-code"
	defaultManagedBaseURL        = "https://api.kimi.com/coding/v1"
)

type AccountProfile struct {
	UserID      string `json:"userId"`
	WorkspaceID string `json:"workspaceId,omitempty"`
	Nickname    string `json:"nickname"`
	Avatar      string `json:"avatar,omitempty"`
	Plan        string `json:"plan,omitempty"`
	Region      string `json:"region,omitempty"`
	Email       string `json:"email,omitempty"`
}

type AccountSummary struct {
	ID              string               `json:"id"`
	UserID          string               `json:"userId"`
	WorkspaceID     string               `json:"workspaceId,omitempty"`
	Label           string               `json:"label"`
	Nickname        string               `json:"nickname"`
	Avatar          string               `json:"avatar,omitempty"`
	Plan            string               `json:"plan,omitempty"`
	Region          string               `json:"region,omitempty"`
	Current         bool                 `json:"current"`
	Status          string               `json:"status"`
	StatusReason    string               `json:"statusReason,omitempty"`
	Quota           *AccountQuotaSummary `json:"quota,omitempty"`
	CredentialSaved bool                 `json:"credentialSaved"`
	Priority        int                  `json:"priority,omitempty"`
	UpdatedAt       string               `json:"updatedAt"`
}

type AccountAddFlow struct {
	Active           bool   `json:"active"`
	Mode             string `json:"mode"` // "add" | "relogin"
	PreviousUserID   string `json:"previousUserId,omitempty"`
	ReloginAccountID string `json:"reloginAccountId,omitempty"`
	StartedAt        string `json:"startedAt,omitempty"`

	reloginUserID    string
	reloginTokenHash string
}

type AccountsState struct {
	VaultUnlocked            bool                  `json:"vaultUnlocked"`
	VaultOSKeychain          bool                  `json:"vaultOsKeychain"`
	VaultOSKeychainAvailable bool                  `json:"vaultOsKeychainAvailable"`
	VaultOSKeychainBackend   string                `json:"vaultOsKeychainBackend,omitempty"`
	LegacyPasswordVault      bool                  `json:"legacyPasswordVault"`
	SignedIn                 bool                  `json:"signedIn"`
	CurrentAccountID         string                `json:"currentAccountId,omitempty"`
	CurrentProfile           *AccountProfile       `json:"currentProfile,omitempty"`
	Accounts                 []AccountSummary      `json:"accounts"`
	PendingSwitch            *AccountPendingSwitch `json:"pendingSwitch,omitempty"`
	AddFlow                  *AccountAddFlow       `json:"addFlow,omitempty"`
	CLIRunning               bool                  `json:"cliRunning"`
	BindingEpoch             uint64                `json:"bindingEpoch,omitempty"`
	SourcePrincipal          *PrincipalBinding     `json:"sourcePrincipal,omitempty"`
	Relay                    *RelaySelectionResult `json:"relay,omitempty"`
	WaitTarget               *RelayWaitTarget      `json:"waitTarget,omitempty"`
}

func (s *NativeService) accountRowToSummary(ctx context.Context, row accountRow, currentUserID string) AccountSummary {
	var quotaSummary *AccountQuotaSummary
	if strings.TrimSpace(row.QuotaJSON) != "" {
		var parsed AccountQuotaSummary
		if json.Unmarshal([]byte(row.QuotaJSON), &parsed) == nil && parsed.Status != "" {
			quotaSummary = &parsed
		}
	}
	saved := false
	if vault := s.currentAccountVault(); vault != nil {
		if ok, err := vault.Exists(ctx, accountVaultRefForVersion(row.ID, row.CredentialVersion)); err == nil && ok {
			saved = true
		} else if row.CredentialVersion != "" {
			if ok, err := vault.Exists(ctx, accountVaultRef(row.ID)); err == nil {
				saved = ok
			}
		}
	}
	status := row.Status
	if status == "" {
		status = accountStatusReady
	}
	workspaceID := ""
	if quotaSummary != nil && quotaSummary.Principal != nil {
		workspaceID = strings.TrimSpace(quotaSummary.Principal.WorkspaceID)
	}
	return AccountSummary{
		ID:              row.ID,
		UserID:          row.UserID,
		WorkspaceID:     workspaceID,
		Label:           firstNonEmpty(row.Label, row.Nickname, row.UserID),
		Nickname:        firstNonEmpty(row.Nickname, row.UserID),
		Avatar:          row.Avatar,
		Plan:            row.Plan,
		Region:          row.Region,
		Current:         currentUserID != "" && row.UserID == currentUserID,
		Status:          status,
		StatusReason:    row.StatusReason,
		Quota:           quotaSummary,
		CredentialSaved: saved,
		UpdatedAt:       row.UpdatedAt,
	}
}

func (s *NativeService) accountsList(ctx context.Context, input map[string]any) (AccountsState, error) {
	vault := s.currentAccountVault()
	unlocked := vault != nil && vault.Unlocked()

	profile, _, _ := s.readOfficialUserInfo(ctx)
	currentUserID := ""
	if profile != nil {
		currentUserID = profile.UserID
	}

	if refreshQuota, _ := input["refreshQuota"].(bool); refreshQuota && unlocked {
		_, _ = s.accountsRefreshQuotasWithProfile(ctx, currentUserID, profile)
	}

	rows, err := s.loadAccountRows(ctx)
	if err != nil {
		return AccountsState{}, err
	}
	relayState := s.loadAccountRelayState(ctx)
	accounts := make([]AccountSummary, 0, len(rows))
	rowsByID := make(map[string]accountRow, len(rows))
	currentAccountID := ""
	for _, row := range rows {
		summary := s.accountRowToSummary(ctx, row, currentUserID)
		summary.Priority = relayState.Priorities[summary.ID]
		if summary.Current {
			currentAccountID = summary.ID
			if profile != nil && summary.WorkspaceID == "" {
				summary.WorkspaceID = strings.TrimSpace(profile.WorkspaceID)
			}
		}
		accounts = append(accounts, summary)
		rowsByID[row.ID] = row
	}

	var bindingPtr *PrincipalBinding
	var bindingEpoch uint64
	if s.db != nil {
		if liveBinding, _, bErr := s.resolveLivePrincipalBinding(ctx); bErr == nil {
			bindingEpoch = liveBinding.BindingEpoch
			copied := liveBinding
			bindingPtr = &copied
		}
	}

	var relayPtr *RelaySelectionResult
	var waitPtr *RelayWaitTarget
	if len(accounts) > 0 {
		selReq := relaySelectionRequest{
			Now:            time.Now().UTC(),
			Trigger:        stringInput(input, "trigger"),
			EventKey:       stringInput(input, "eventKey"),
			AllowWallet:    boolInput(input, "allowWallet"),
			ReservePercent: floatInput(input, "reservePercent", 0),
		}
		if m := stringInput(input, "activeModel"); m != "" {
			selReq.RequiredModels = []string{m}
		}
		sel := s.selectRelayAccount(ctx, accounts, rowsByID, selReq)
		relayPtr = &sel
		waitPtr = sel.WaitTarget
	}

	s.accountMu.Lock()
	var pending *AccountPendingSwitch
	if s.pendingSwitch != nil {
		copied := s.pendingSwitch.info
		pending = &copied
	}
	var addFlow *AccountAddFlow
	if s.addFlow != nil && s.addFlow.Active {
		copied := *s.addFlow
		addFlow = &copied
	}
	s.accountMu.Unlock()

	rawVault := s.currentVault()
	var vaultStatus credentials.VaultStatus
	if rawVault != nil {
		vaultStatus = rawVault.Status(ctx)
	}

	return AccountsState{
		VaultUnlocked:            unlocked,
		VaultOSKeychain:          vaultStatus.OSKeychain,
		VaultOSKeychainAvailable: vaultStatus.OSKeychainAvailable,
		VaultOSKeychainBackend:   vaultStatus.OSKeychainBackend,
		LegacyPasswordVault:      vaultStatus.LegacyPasswordVault,
		SignedIn:                 profile != nil,
		CurrentAccountID:         currentAccountID,
		CurrentProfile:           profile,
		Accounts:                 accounts,
		PendingSwitch:            pending,
		AddFlow:                  addFlow,
		CLIRunning:               s.detectRunningKimiCLI(ctx),
		BindingEpoch:             bindingEpoch,
		SourcePrincipal:          bindingPtr,
		Relay:                    relayPtr,
		WaitTarget:               waitPtr,
	}, nil
}

func (s *NativeService) accountsResetVault(ctx context.Context, input map[string]any) (AccountsState, error) {
	confirm, _ := input["confirm"].(bool)
	if !confirm {
		return AccountsState{}, errors.New("重置凭据库需要明确确认")
	}
	rawVault := s.currentVault()
	if rawVault == nil {
		return AccountsState{}, errors.New("加密凭据库不可用")
	}
	if err := rawVault.Reset(ctx); err != nil {
		return AccountsState{}, err
	}
	return s.accountsList(ctx, nil)
}

func (s *NativeService) saveCurrentAccountLocked(ctx context.Context, labelOverride string) (AccountSummary, error) {
	vault := s.currentAccountVault()
	if vault == nil {
		return AccountSummary{}, errors.New("加密凭据库不可用")
	}
	if !vault.Unlocked() {
		return AccountSummary{}, errors.New("请先解锁加密凭据库后再保存账号")
	}
	oauthKey, oauthHost, baseURL, exists, cfgErr := s.readManagedProviderConfig(ctx)
	if cfgErr != nil {
		return AccountSummary{}, fmt.Errorf("无法读取官方供应商配置：%w", cfgErr)
	}
	if !exists {
		return AccountSummary{}, errors.New("无法读取官方供应商配置（缺少 managed:kimi-code）")
	}
	profile, status, msg := s.readOfficialUserInfo(ctx)
	if profile == nil {
		if status == http.StatusUnauthorized || status == http.StatusForbidden {
			return AccountSummary{}, errors.New("当前账号登录已失效，请先在官方界面重新登录")
		}
		return AccountSummary{}, errors.New(firstNonEmpty(msg, "当前未登录 Kimi Code 订阅账号，请先登录"))
	}
	credPath, err := s.kimiCredentialPath(oauthKey)
	if err != nil {
		return AccountSummary{}, err
	}
	s.waitForOAuthRefreshLock(ctx, oauthKey)
	rawCred, err := os.ReadFile(credPath)
	if err != nil {
		return AccountSummary{}, errors.New("未读取到当前 Kimi Code 登录凭据文件，请确认已登录")
	}
	fields, err := parseRawTokenFields(rawCred)
	if err != nil {
		return AccountSummary{}, err
	}
	if tokenIsRevokedOrEmpty(fields) {
		return AccountSummary{}, errors.New("当前账号的登录令牌为空或已撤销，请先重新登录")
	}
	return s.upsertAccountWithSecret(ctx, profile, rawCred, oauthKey, oauthHost, baseURL, labelOverride)
}

func (s *NativeService) accountsSaveCurrent(ctx context.Context, input map[string]any) (AccountSummary, error) {
	s.switchMu.Lock()
	defer s.switchMu.Unlock()
	return s.saveCurrentAccountLocked(ctx, stringInput(input, "label"))
}

func (s *NativeService) accountsBeginAdd(ctx context.Context, input map[string]any) (map[string]any, error) {
	s.switchMu.Lock()
	defer s.switchMu.Unlock()
	vault := s.currentAccountVault()
	if vault == nil || !vault.Unlocked() {
		return nil, errors.New("请先解锁加密凭据库")
	}
	reloginID := stringInput(input, "reloginAccountId")
	mode := "add"
	var reloginUserID, reloginTokenHash string
	if reloginID != "" {
		mode = "relogin"
		targetRow, err := s.loadAccountRow(ctx, reloginID)
		if err != nil {
			if errors.Is(err, sql.ErrNoRows) {
				return nil, errors.New("未找到待重新登录的目标账号")
			}
			return nil, err
		}
		reloginUserID = targetRow.UserID
		if rawSec, getErr := s.getAccountSecretBytes(ctx, vault, targetRow); getErr == nil {
			var sec storedKimiAccountSecret
			if json.Unmarshal(rawSec, &sec) == nil {
				if f, parseErr := parseRawTokenFields(sec.RawCredential); parseErr == nil && !tokenIsRevokedOrEmpty(f) {
					reloginTokenHash = tokenFieldsDigest(f)
				}
			}
		}
	}
	var savedCurrent *AccountSummary
	previousUserID := ""
	if profile, _, _ := s.readOfficialUserInfo(ctx); profile != nil {
		previousUserID = profile.UserID
		if saved, err := s.saveCurrentAccountLocked(ctx, ""); err == nil {
			savedCurrent = &saved
		}
	}
	flow := &AccountAddFlow{
		Active:           true,
		Mode:             mode,
		PreviousUserID:   previousUserID,
		ReloginAccountID: reloginID,
		StartedAt:        storage.SortableTime(time.Now().UTC()),
		reloginUserID:    reloginUserID,
		reloginTokenHash: reloginTokenHash,
	}
	s.accountMu.Lock()
	s.addFlow = flow
	s.accountMu.Unlock()
	s.bus.Publish("accounts", map[string]any{"type": "account.add_started", "mode": mode})
	return map[string]any{
		"addFlow":      flow,
		"savedCurrent": savedCurrent,
	}, nil
}

func (s *NativeService) accountsCompleteAdd(ctx context.Context, input map[string]any) (map[string]any, error) {
	s.switchMu.Lock()
	defer s.switchMu.Unlock()
	if cancel, _ := input["cancel"].(bool); cancel {
		s.accountMu.Lock()
		s.addFlow = nil
		s.accountMu.Unlock()
		return map[string]any{"completed": false, "cancelled": true}, nil
	}
	profile, _, _ := s.readOfficialUserInfo(ctx)
	if profile == nil {
		return map[string]any{"completed": false, "reason": "尚未检测到新的已登录账号"}, nil
	}
	s.accountMu.Lock()
	flow := s.addFlow
	s.accountMu.Unlock()
	if flow != nil && flow.Active && flow.Mode == "add" && flow.PreviousUserID != "" && profile.UserID == flow.PreviousUserID {
		return map[string]any{"completed": false, "reason": "当前仍是原账号，请先在下方退出并登录另一个账号"}, nil
	}
	if flow != nil && flow.Active && flow.Mode == "relogin" {
		expectedUserID := flow.reloginUserID
		if expectedUserID == "" && flow.ReloginAccountID != "" {
			if row, err := s.loadAccountRow(ctx, flow.ReloginAccountID); err == nil {
				expectedUserID = row.UserID
			} else {
				return nil, errors.New("未找到待重新登录的目标账号")
			}
		}
		if expectedUserID != "" && profile.UserID != expectedUserID {
			return map[string]any{"completed": false, "reason": "当前登录账号与待重新登录的目标账号不一致，请使用原账号登录"}, nil
		}
		if flow.reloginTokenHash != "" {
			oauthKey, _, _, exists, cfgErr := s.readManagedProviderConfig(ctx)
			if cfgErr != nil || !exists {
				return map[string]any{"completed": false, "reason": "无法读取官方账号配置"}, nil
			}
			credPath, err := s.kimiCredentialPath(oauthKey)
			if err != nil {
				return nil, err
			}
			s.waitForOAuthRefreshLock(ctx, oauthKey)
			if rawCred, readErr := os.ReadFile(credPath); readErr == nil {
				if fields, parseErr := parseRawTokenFields(rawCred); parseErr == nil && !tokenIsRevokedOrEmpty(fields) {
					if tokenFieldsDigest(fields) == flow.reloginTokenHash {
						return map[string]any{"completed": false, "reason": "当前凭据令牌尚未更新，请先完成重新登录"}, nil
					}
				}
			}
		}
	}
	saved, err := s.saveCurrentAccountLocked(ctx, stringInput(input, "label"))
	if err != nil {
		return nil, err
	}
	s.accountMu.Lock()
	s.addFlow = nil
	s.accountMu.Unlock()
	return map[string]any{"completed": true, "account": saved}, nil
}

func (s *NativeService) accountsRename(ctx context.Context, input map[string]any) (AccountSummary, error) {
	id := stringInput(input, "id")
	label := strings.TrimSpace(stringInput(input, "label"))
	if id == "" || label == "" {
		return AccountSummary{}, errors.New("账号 ID 和新名称不能为空")
	}
	if len(label) > 80 {
		return AccountSummary{}, errors.New("账号名称不能超过 80 个字符")
	}
	now := storage.SortableTime(time.Now().UTC())
	res, err := s.db.ExecContext(ctx, `UPDATE kimi_accounts SET label=?, updated_at=? WHERE id=?`, label, now, id)
	if err != nil {
		return AccountSummary{}, err
	}
	if affected, _ := res.RowsAffected(); affected == 0 {
		return AccountSummary{}, errors.New("未找到该账号")
	}
	row, err := s.loadAccountRow(ctx, id)
	if err != nil {
		return AccountSummary{}, err
	}
	profile, _, _ := s.readOfficialUserInfo(ctx)
	uid := ""
	if profile != nil {
		uid = profile.UserID
	}
	summary := s.accountRowToSummary(ctx, row, uid)
	s.bus.Publish("accounts", map[string]any{"type": "account.renamed", "accountId": id})
	return summary, nil
}

func (s *NativeService) accountsDelete(ctx context.Context, input map[string]any) (map[string]any, error) {
	s.switchMu.Lock()
	defer s.switchMu.Unlock()
	id := stringInput(input, "id")
	if id == "" {
		return nil, errors.New("缺少账号 ID")
	}
	vault := s.currentAccountVault()
	if vault == nil || !vault.Unlocked() {
		return nil, errors.New("请先解锁加密凭据库后再删除账号")
	}
	row, err := s.loadAccountRow(ctx, id)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, errors.New("未找到该账号")
		}
		return nil, err
	}
	if err := vault.Delete(ctx, accountVaultRefForVersion(row.ID, row.CredentialVersion)); err != nil && !errors.Is(err, credentials.ErrNotFound) {
		return nil, err
	}
	if row.CredentialVersion != "" {
		if err := vault.Delete(ctx, accountVaultRef(row.ID)); err != nil && !errors.Is(err, credentials.ErrNotFound) {
			return nil, err
		}
	}
	if _, err := s.db.ExecContext(ctx, `DELETE FROM kimi_accounts WHERE id=?`, id); err != nil {
		return nil, err
	}
	s.cancelPendingSwitchIfTarget(id)
	s.bus.Publish("accounts", map[string]any{"type": "account.deleted", "accountId": id})
	return map[string]any{"deleted": true, "id": id}, nil
}

func boolInput(input map[string]any, key string) bool {
	if input == nil {
		return false
	}
	v, _ := input[key].(bool)
	return v
}

func floatInput(input map[string]any, key string, fallback float64) float64 {
	if input == nil {
		return fallback
	}
	if v, ok := input[key].(float64); ok && !math.IsNaN(v) && !math.IsInf(v, 0) {
		return v
	}
	return fallback
}
