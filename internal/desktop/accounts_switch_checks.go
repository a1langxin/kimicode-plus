package desktop

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
	"time"
)

// Only valid for the current switch under switchMu. Never reuse a preview's credentials.
type accountSwitchTarget struct {
	row    accountRow
	secret storedKimiAccountSecret
	fields rawOAuthTokenFields
}

func staleSwitchConfirmation(message string) *NativeError {
	return &NativeError{Code: "CONFIRMATION_STALE", Status: http.StatusConflict, Message: message}
}

func (target *accountSwitchTarget) switchProvider() switchProvider {
	host := firstNonEmpty(target.secret.OAuthHost, target.row.OAuthHost)
	base := firstNonEmpty(target.secret.BaseURL, target.row.BaseURL, defaultManagedBaseURL)
	key := resolveManagedRuntimeOAuthKey(firstNonEmpty(target.secret.OAuthKey, target.row.OAuthKey), host, base)
	return switchProvider{oauthKey: key, oauthHost: host, baseURL: base}
}

func (s *NativeService) loadAccountSwitchTarget(ctx context.Context, opts accountSwitchOptions) (*accountSwitchTarget, error) {
	targetID := opts.TargetID
	vault := s.currentAccountVault()
	if vault == nil {
		return nil, errors.New("加密凭据库不可用")
	}
	if !vault.Unlocked() {
		return nil, errors.New("请先解锁加密凭据库后再切换账号")
	}

	if opts.ExpectedTargetID != "" && opts.ExpectedTargetID != targetID {
		return nil, staleSwitchConfirmation("目标账号已变化，请重新确认后再切换")
	}

	targetRow, err := s.loadAccountRow(ctx, targetID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, errors.New("未找到目标账号")
		}
		return nil, err
	}
	if opts.ExpectedTargetUserID != "" && opts.ExpectedTargetUserID != targetRow.UserID {
		return nil, staleSwitchConfirmation("目标账号身份已变化，请重新确认后再切换")
	}
	if opts.HasExpectedTargetWS {
		targetSum := s.accountRowToSummary(ctx, targetRow, "")
		targetWS := strings.TrimSpace(targetSum.WorkspaceID)
		if opts.ExpectedTargetWorkspaceID != targetWS {
			return nil, staleSwitchConfirmation("目标账号工作区已变化，请重新确认后再切换")
		}
	}
	if targetRow.Status == accountStatusReloginRequired {
		return nil, &NativeError{Code: "ACCOUNT_RELOGIN_REQUIRED", Message: "目标账号的令牌已失效，请先重新登录"}
	}
	rawTargetSecret, err := s.getAccountSecretBytes(ctx, vault, targetRow)
	if err != nil {
		s.markAccountStatusIfVersion(ctx, targetRow.ID, targetRow.CredentialVersion, accountStatusReloginRequired, "未找到该账号的加密凭据，需要重新登录")
		return nil, &NativeError{Code: "ACCOUNT_RELOGIN_REQUIRED", Message: "未找到目标账号凭据，请先重新登录"}
	}
	var targetSecret storedKimiAccountSecret
	if err := json.Unmarshal(rawTargetSecret, &targetSecret); err != nil {
		return nil, errors.New("目标账号凭据格式损坏")
	}
	targetFields, err := parseRawTokenFields(targetSecret.RawCredential)
	if err != nil || tokenIsRevokedOrEmpty(targetFields) {
		s.markAccountStatusIfVersion(ctx, targetRow.ID, targetRow.CredentialVersion, accountStatusReloginRequired, "目标账号令牌已失效，需要重新登录")
		return nil, &NativeError{Code: "ACCOUNT_RELOGIN_REQUIRED", Message: "目标账号令牌已失效，请先重新登录"}
	}
	return &accountSwitchTarget{row: targetRow, secret: targetSecret, fields: targetFields}, nil
}

// Preserve the previous binding for receipt attribution, even for an unguarded switch.
func (s *NativeService) checkSwitchSource(ctx context.Context, opts accountSwitchOptions) (PrincipalBinding, error) {
	if s.db == nil {
		return PrincipalBinding{}, nil
	}
	scopeState, scopeOK, _ := s.loadBindingScopeState(ctx, s.configScopeID())
	if opts.ExpectedBindingEpoch == 0 && opts.ExpectedSourceUserID == "" && !opts.HasExpectedSourceWS {
		if scopeOK {
			return scopeState.Principal, nil
		}
		return PrincipalBinding{}, nil
	}
	liveBinding, _, bErr := s.resolveLivePrincipalBinding(ctx)
	if bErr != nil {
		return PrincipalBinding{}, staleSwitchConfirmation("无法核实当前账号绑定状态，请重新确认")
	}
	if opts.ExpectedBindingEpoch > 0 && liveBinding.BindingEpoch != opts.ExpectedBindingEpoch {
		return PrincipalBinding{}, staleSwitchConfirmation("账号绑定周期已变化，请刷新后再试")
	}
	if opts.ExpectedSourceUserID != "" && strings.TrimSpace(liveBinding.UserID) != opts.ExpectedSourceUserID {
		return PrincipalBinding{}, staleSwitchConfirmation("当前登录账号已变化，请重新确认后再切换")
	}
	if opts.HasExpectedSourceWS && strings.TrimSpace(liveBinding.WorkspaceID) != opts.ExpectedSourceWorkspaceID {
		return PrincipalBinding{}, staleSwitchConfirmation("当前工作区已变化，请重新确认后再切换")
	}
	return liveBinding, nil
}

// Return the checked revision for continueSessionLocked, which runs after the switch.
func (s *NativeService) checkSwitchSession(ctx context.Context, opts accountSwitchOptions, target *accountSwitchTarget) (string, error) {
	activeModel := s.readActiveManagedModel(ctx, opts.ActiveModel)
	if target.row.excludesManagedModel(activeModel) {
		return "", errors.New("目标账号不支持当前会话所用的模型（" + activeModel + "）")
	}
	if opts.ExpectedSessionID == "" && opts.ExpectedContextRevision == "" && opts.ExpectedTurnID == "" && opts.ContinueTurnID == "" {
		return "", nil
	}
	if opts.ExpectedSessionID == "" {
		return "", staleSwitchConfirmation("缺少会话版本绑定标识，请刷新后再试")
	}
	now := time.Now().UTC()
	snap, exists, snapErr := s.refreshAutomationSnapshot(ctx, opts.ExpectedSessionID, now)
	if snapErr != nil {
		return "", snapErr
	}
	if !exists {
		if _, viewErr := s.sessionView(ctx, opts.ExpectedSessionID); viewErr == nil {
			snap, exists = s.automationSnapshot(opts.ExpectedSessionID)
		}
	}
	if !exists || snap.session.Archived {
		return "", staleSwitchConfirmation("目标会话不存在或已归档，请刷新后再试")
	}
	if !snap.goalKnown {
		if _, viewErr := s.sessionView(ctx, opts.ExpectedSessionID); viewErr == nil {
			if refreshed, ok := s.automationSnapshot(opts.ExpectedSessionID); ok {
				snap = refreshed
			}
		}
	}
	if goalAutomationBlocked(snap) {
		if !snap.goalKnown {
			return "", errors.New("Goal 状态不可用，无法确认硬预算，已拒绝切换与续跑")
		}
		return "", errors.New("Goal 已停止或达到硬预算，已拒绝切换与续跑")
	}
	continueRevision := contextRevision(snap)
	if opts.ExpectedContextRevision != "" && continueRevision != opts.ExpectedContextRevision {
		return "", staleSwitchConfirmation("会话上下文版本已变化，请刷新后再确认")
	}
	if err := s.checkSwitchTurn(ctx, opts, continueRevision); err != nil {
		return "", err
	}
	if opts.ContinueTurnID != "" {
		if err := s.checkSwitchQuota(ctx, target, snap.sessionModel, opts.AllowWallet, now); err != nil {
			return "", err
		}
	}
	if target.row.excludesManagedModel(snap.sessionModel) {
		return "", errors.New("目标账号不支持该会话使用的模型（" + snap.sessionModel + "）")
	}
	return continueRevision, nil
}

func (s *NativeService) checkSwitchTurn(ctx context.Context, opts accountSwitchOptions, continueRevision string) error {
	// Only the last turn participates in confirmation. Copy it while the cache is locked.
	var tailTurn NativeTurn
	s.mu.Lock()
	if turns := s.cache[opts.ExpectedSessionID].turns; len(turns) > 0 {
		tailTurn = turns[len(turns)-1]
	}
	s.mu.Unlock()
	tailTurnID := strings.TrimSpace(tailTurn.TurnID)
	if opts.ExpectedTurnID != "" && tailTurnID != opts.ExpectedTurnID {
		return staleSwitchConfirmation("会话当前回合已变化，请刷新后再确认")
	}
	if opts.ContinueTurnID == "" {
		return nil
	}
	if opts.ExpectedTurnID != "" && opts.ContinueTurnID != opts.ExpectedTurnID {
		return staleSwitchConfirmation("续跑回合与确认回合不一致，请刷新后再确认")
	}
	if tailTurnID != opts.ContinueTurnID || tailTurn.Error == nil || tailTurn.Error.StatusCode != http.StatusTooManyRequests {
		return staleSwitchConfirmation("目标回合不再是失败的 429 业务回合，无法自动续跑")
	}
	var uMsgID, uText string
	for _, item := range tailTurn.Items {
		if item.Type == "user" || item.Type == "user_message" {
			uMsgID = strings.TrimSpace(item.ItemID)
			uText = firstNonEmpty(strings.TrimSpace(item.Text), strings.TrimSpace(item.InputText))
			break
		}
	}
	if s.isKeepAliveProbeTurn(ctx, opts.ExpectedSessionID, tailTurnID, uMsgID, uText) {
		return errors.New("保活探针触发的 429 禁止接力续跑")
	}
	var intentRev, intentState string
	_ = s.db.QueryRowContext(ctx, `SELECT context_revision,state FROM automation_intents WHERE id=?`, recoveryIntentID("session", opts.ExpectedSessionID)).Scan(&intentRev, &intentState)
	if intentRev == continueRevision && (intentState == "completed" || intentState == "pending" || intentState == "unknown") {
		return staleSwitchConfirmation("该回合续跑请求已提交或已完成，已阻止重复续跑")
	}
	return nil
}

// A refresh may change the quota, but never the requested model, wallet permission or check time.
func (s *NativeService) checkSwitchQuota(ctx context.Context, target *accountSwitchTarget, model string, allowWallet bool, now time.Time) error {
	summary := s.accountRowToSummary(ctx, target.row, "")
	relayState := s.loadAccountRelayState(ctx)
	req := relaySelectionRequest{
		RequiredModels: []string{model},
		AllowWallet:    allowWallet,
		Trigger:        "quota_exhausted",
		Now:            now,
	}
	feas := s.evaluateAccountFeasibility(ctx, summary, target.row, relayState, req)
	if !feas.feasible && !feas.modelIncompatible && !feas.authRejected && s.quotaNeedRefresh(summary.Quota, now) {
		if refreshed, ok := s.refreshAccountQuotaForSwitch(ctx, target.row, target.secret, target.fields, now); ok {
			summary.Quota = &refreshed
			feas = s.evaluateAccountFeasibility(ctx, summary, target.row, relayState, req)
		}
	}
	if feas.feasible {
		return nil
	}
	if feas.authRejected {
		return &NativeError{Code: "ACCOUNT_RELOGIN_REQUIRED", Message: "目标账号令牌已失效，请重新登录"}
	}
	if feas.walletBlocked {
		return &NativeError{Code: "WALLET_UNAUTHORIZED", Status: http.StatusForbidden, Message: "目标账号钱包设置不允许自动继续，请先确认"}
	}
	if feas.modelIncompatible {
		return errors.New("目标账号不支持该会话使用的模型（" + model + "）")
	}
	return &NativeError{Code: "QUOTA_UNKNOWN", Status: http.StatusConflict, Message: "目标账号当前额度未知或不足，无法接力继续"}
}
