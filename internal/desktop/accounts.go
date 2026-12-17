package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"sync"
	"time"

	"enhancedkimi/internal/storage"
)

type SchedulerPauser interface {
	Pause() func()
}

type AccountSwitchResult struct {
	Switched             bool                  `json:"switched"`
	Queued               bool                  `json:"queued,omitempty"`
	Account              *AccountSummary       `json:"account,omitempty"`
	PendingSwitch        *AccountPendingSwitch `json:"pendingSwitch,omitempty"`
	SessionsCount        int                   `json:"sessionsCount,omitempty"`
	HostPID              int                   `json:"hostPid,omitempty"`
	Warnings             []string              `json:"warnings,omitempty"`
	BackupCleanupWarning string                `json:"backupCleanupWarning,omitempty"`
	RefreshAuth          bool                  `json:"refreshAuth"`
	BindingEpoch         uint64                `json:"bindingEpoch,omitempty"`
	Continued            bool                  `json:"continued,omitempty"`
	ContinueResult       any                   `json:"continueResult,omitempty"`
	ContinueError        string                `json:"continueError,omitempty"`
}

func (s *NativeService) pauseForAccountSwitch() func() {
	s.commitGateMu.Lock()
	s.switchPauseCount++
	s.automationPausedForSwitch = true
	s.commitGateMu.Unlock()

	s.automationCommitWG.Wait()

	s.mu.Lock()
	sched := s.scheduler
	s.mu.Unlock()

	var resumeSched func()
	if pauser, ok := sched.(SchedulerPauser); ok {
		resumeSched = pauser.Pause()
	}
	var once sync.Once
	return func() {
		once.Do(func() {
			if resumeSched != nil {
				resumeSched()
			}
			s.commitGateMu.Lock()
			if s.switchPauseCount > 0 {
				s.switchPauseCount--
			}
			s.automationPausedForSwitch = s.switchPauseCount > 0
			s.commitGateMu.Unlock()
		})
	}
}

func (s *NativeService) isAutomationPausedForSwitch() bool {
	s.commitGateMu.Lock()
	paused := s.automationPausedForSwitch || s.switchPauseCount > 0
	s.commitGateMu.Unlock()
	return paused
}

type accountSwitchOptions struct {
	TargetID                  string
	WaitUntilIdle             bool
	Force                     bool
	ConfirmForce              bool
	ExpectedPID               int
	QueuedSeq                 uint64
	ExpectedSourceUserID      string
	ExpectedSourceWorkspaceID string
	ExpectedTargetID          string
	ExpectedTargetUserID      string
	ExpectedTargetWorkspaceID string
	ExpectedSessionID         string
	ExpectedContextRevision   string
	ExpectedTurnID            string
	ExpectedBindingEpoch      uint64
	ContinueTurnID            string
	ActiveModel               string
	AllowWallet               bool
	HasExpectedSourceWS       bool
	HasExpectedTargetWS       bool
}

func (s *NativeService) accountsSwitch(ctx context.Context, input map[string]any) (AccountSwitchResult, error) {
	targetID := stringInput(input, "id")
	if targetID == "" {
		return AccountSwitchResult{}, errors.New("缺少目标账号 ID")
	}
	waitUntilIdle, _ := input["waitUntilIdle"].(bool)
	force, _ := input["force"].(bool)
	confirmForce, _ := input["confirmForce"].(bool)
	expectedPID := intInput(input, "expectedPid", 0)
	if expectedPID <= 0 {
		expectedPID = s.currentHostPID()
	}
	expectedEpoch := intInput(input, "expectedBindingEpoch", 0)
	if expectedEpoch < 0 {
		expectedEpoch = 0
	}
	_, hasSourceWS := input["expectedSourceWorkspaceId"]
	_, hasTargetWS := input["expectedTargetWorkspaceId"]
	return s.executeAccountSwitchWithOptions(ctx, accountSwitchOptions{
		TargetID:                  targetID,
		WaitUntilIdle:             waitUntilIdle,
		Force:                     force,
		ConfirmForce:              confirmForce,
		ExpectedPID:               expectedPID,
		ExpectedSourceUserID:      stringInput(input, "expectedSourceUserId"),
		ExpectedSourceWorkspaceID: stringInput(input, "expectedSourceWorkspaceId"),
		ExpectedTargetID:          stringInput(input, "expectedTargetId"),
		ExpectedTargetUserID:      stringInput(input, "expectedTargetUserId"),
		ExpectedTargetWorkspaceID: stringInput(input, "expectedTargetWorkspaceId"),
		ExpectedSessionID:         stringInput(input, "expectedSessionId"),
		ExpectedContextRevision:   stringInput(input, "expectedContextRevision"),
		ExpectedTurnID:            stringInput(input, "expectedTurnId"),
		ExpectedBindingEpoch:      uint64(expectedEpoch),
		ContinueTurnID:            stringInput(input, "continueTurnId"),
		ActiveModel:               stringInput(input, "activeModel"),
		AllowWallet:               boolInput(input, "allowWallet"),
		HasExpectedSourceWS:       hasSourceWS,
		HasExpectedTargetWS:       hasTargetWS,
	})
}

func (s *NativeService) executeAccountSwitch(ctx context.Context, targetID string, waitUntilIdle, force bool, expectedPID int, queuedSeq uint64) (AccountSwitchResult, error) {
	return s.executeAccountSwitchWithOptions(ctx, accountSwitchOptions{
		TargetID:      targetID,
		WaitUntilIdle: waitUntilIdle,
		Force:         force,
		ConfirmForce:  force, // internal queued / programmatic legacy helper
		ExpectedPID:   expectedPID,
		QueuedSeq:     queuedSeq,
	})
}

func (s *NativeService) executeAccountSwitchWithOptions(ctx context.Context, opts accountSwitchOptions) (AccountSwitchResult, error) {
	targetID := opts.TargetID
	waitUntilIdle := opts.WaitUntilIdle
	force := opts.Force
	confirmForce := opts.ConfirmForce
	expectedPID := opts.ExpectedPID
	queuedSeq := opts.QueuedSeq

	s.switchMu.Lock()
	defer s.switchMu.Unlock()

	// A queued switch must survive an ACCOUNT_SWITCH_BUSY retry: validate the
	// slot without consuming it here, and only take ownership once Step 1 has
	// confirmed the switch can really run.
	if err := s.validateQueuedSwitch(ctx, queuedSeq, targetID); err != nil {
		return AccountSwitchResult{}, err
	}

	// Force only overrides busy sessions. Always check both identities and the requested turn first.
	target, err := s.loadAccountSwitchTarget(ctx, opts)
	if err != nil {
		return AccountSwitchResult{}, err
	}
	preSwitchBinding, err := s.checkSwitchSource(ctx, opts)
	if err != nil {
		return AccountSwitchResult{}, err
	}
	continueRevision, err := s.checkSwitchSession(ctx, opts, target)
	if err != nil {
		return AccountSwitchResult{}, err
	}
	targetRow, targetSecret := target.row, target.secret

	// Step 1: Busy check across affected sessions (running turn, background subagents, official-reachable approvals).
	targetOAuthPreview := firstNonEmpty(targetSecret.OAuthKey, targetRow.OAuthKey, defaultManagedOAuthKey)
	busySessions, _, sessionsBefore, err := s.findBusySessionsWithImpact(ctx, targetOAuthPreview)
	if err != nil {
		return AccountSwitchResult{}, fmt.Errorf("切换前检查会话状态失败：%w", err)
	}
	forcedWhileBusy := false
	if len(busySessions) > 0 {
		if force {
			if !confirmForce {
				return AccountSwitchResult{}, staleSwitchConfirmation("存在运行中或需确认的会话，强制切换必须经二次确认（confirmForce=true）")
			}
			forcedWhileBusy = true
		} else {
			names := make([]string, 0, len(busySessions))
			ids := make([]string, 0, len(busySessions))
			for _, item := range busySessions {
				names = append(names, fmt.Sprintf("「%s」（%s）", item.Title, item.Reason))
				ids = append(ids, item.ID)
			}
			if waitUntilIdle {
				queued := s.queuePendingAccountSwitch(targetRow, ids, expectedPID)
				return AccountSwitchResult{
					Switched:      false,
					Queued:        true,
					PendingSwitch: &queued,
					RefreshAuth:   false,
				}, nil
			}
			return AccountSwitchResult{}, &NativeError{
				Code:    "ACCOUNT_SWITCH_BUSY",
				Message: "以下会话仍在运行，默认已暂停切换（可选择等待空闲或强制立即切换）：" + strings.Join(names, "、"),
			}
		}
	}

	// The switch is now certain to proceed: atomically consume the queued slot so
	// no second invocation can run it, and release its watch context when this
	// switch finishes. A manual switch still clears any stale pending entry.
	queuedCancel, err := s.consumeQueuedSwitch(ctx, queuedSeq, targetID)
	if err != nil {
		return AccountSwitchResult{}, err
	}
	if queuedCancel != nil {
		defer queuedCancel()
	}
	if queuedSeq == 0 {
		s.cancelPendingSwitchLocked()
	}

	// Step 2: Pause keepalive (N4) and scheduler (N5) during the switch.
	resumeAutomation := s.pauseForAccountSwitch()
	defer resumeAutomation()

	// Steps 3–4: save the outgoing account and reserve a backup before changing the target.
	tx, err := s.beginAccountSwitch(ctx, target)
	if err != nil {
		return AccountSwitchResult{}, err
	}
	if !tx.tryExistingCredential {
		if err := tx.writeTargetCredential(); err != nil {
			return AccountSwitchResult{}, tx.rollback(err)
		}
	}
	if err := tx.applyProvider(ctx); err != nil {
		return AccountSwitchResult{}, tx.rollback(err)
	}

	// Step 5: Verify /oauth/userinfo matches target, models readable, host PID unchanged, sessions intact.
	verifiedProfile, verifyStatus, verifyMsg := s.readOfficialUserInfo(ctx)
	if tx.tryExistingCredential && (verifiedProfile == nil || verifiedProfile.UserID != targetRow.UserID) {
		// The independent file did not identify the target. Retry with the saved credential.
		if err := tx.writeTargetCredential(); err != nil {
			return AccountSwitchResult{}, tx.rollback(err)
		}
		verifiedProfile, verifyStatus, verifyMsg = s.readOfficialUserInfo(ctx)
	}
	if verifiedProfile == nil {
		if verifyStatus == http.StatusUnauthorized || verifyStatus == http.StatusForbidden {
			err := tx.rollback(&NativeError{Code: "ACCOUNT_RELOGIN_REQUIRED", Message: "目标账号令牌已失效，请重新登录目标账号"})
			s.markAccountStatusIfVersion(ctx, targetRow.ID, targetRow.CredentialVersion, accountStatusReloginRequired, "目标账号令牌已被官方拒绝，需要重新登录")
			return AccountSwitchResult{}, err
		}
		return AccountSwitchResult{}, tx.rollback(fmt.Errorf("切换后身份校验失败（%s）", firstNonEmpty(verifyMsg, "无法读取用户信息")))
	}
	if verifiedProfile.UserID != targetRow.UserID {
		return AccountSwitchResult{}, tx.rollback(fmt.Errorf("切换后身份不匹配（返回 %s，期望 %s）", verifiedProfile.UserID, targetRow.UserID))
	}
	if _, err := s.kap.Models(ctx); err != nil {
		return AccountSwitchResult{}, tx.rollback(fmt.Errorf("切换后读取模型列表失败：%w", err))
	}
	sessionsAfter, err := s.kap.Sessions(ctx)
	if err != nil {
		return AccountSwitchResult{}, tx.rollback(fmt.Errorf("切换后读取会话列表失败：%w", err))
	}
	if !sessionsPreservedWithRemoved(sessionsBefore, sessionsAfter, s.explicitlyRemovedSessionsSnapshot(time.Now().UTC())) {
		return AccountSwitchResult{}, tx.rollback(errors.New("切换后会话列表数量或条目发生异常变化"))
	}
	afterPID := expectedPID
	if expectedPID > 0 {
		if measured := s.currentHostPID(); measured > 0 {
			afterPID = measured
			if measured != expectedPID {
				return AccountSwitchResult{}, tx.rollback(fmt.Errorf("客户端进程号发生变化（%d -> %d）", expectedPID, measured))
			}
		}
	}

	warnings := []string{"切换后各会话的第一次请求不会命中提示词缓存（缓存按账号计算）。"}
	if forcedWhileBusy {
		warnings = append(warnings, fmt.Sprintf("本次在 %d 个会话运行期间强制切换了账号，这些会话的后续请求将改用新账号。", len(busySessions)))
	}
	if err := tx.saveVerifiedCredential(ctx, verifiedProfile); err != nil {
		warnings = append(warnings, fmt.Sprintf("切换已生效，但同步目标账号最新令牌到凭据库失败：%v", err))
	}

	updatedRow, err := s.loadAccountRow(ctx, targetRow.ID)
	if err != nil {
		updatedRow = targetRow
	}
	if s.quota != nil {
		s.quota.invalidateCodeUsage("account_switched")
	}
	s.invalidateOfficialConfigCache()

	newBinding, _ := s.bumpBindingEpoch(ctx, PrincipalBinding{
		UserID:            verifiedProfile.UserID,
		WorkspaceID:       verifiedProfile.WorkspaceID,
		ProviderID:        defaultManagedProviderID,
		BaseURL:           normalizeBindingBaseURL(tx.destination.baseURL),
		ConfigScopeID:     s.configScopeID(),
		CredentialVersion: updatedRow.CredentialVersion,
	})
	nowSwitch := time.Now().UTC()
	if s.db != nil {
		nowText := storage.SortableTime(nowSwitch)
		// Clear warm anchors and active leases on account switch so B's cache is never
		// falsely treated as warm from A's prior activity.
		s.idleStateMu.Lock()
		_, _ = s.db.ExecContext(ctx, `UPDATE session_keepalive_state SET lease_id='', anchor_at='', anchor_source='', last_request_at='', last_keepalive_at='', stopped_reason=CASE WHEN lease_id <> '' THEN 'account_switched' ELSE stopped_reason END, stopped_detail=CASE WHEN lease_id <> '' THEN '已切换账号，原保活租约已失效' ELSE stopped_detail END, updated_at=? WHERE lease_id <> '' OR anchor_at <> '' OR last_request_at <> '' OR last_keepalive_at <> ''`, nowText)
		s.idleStateMu.Unlock()
		s.bus.Publish("keepalive", map[string]any{"type": "keepalive.reset", "reason": "account_switched"})
		s.bus.Publish("automation", map[string]any{"type": "keepalive.reset", "reason": "account_switched"})
		busySet := map[string]bool{}
		for _, bs := range busySessions {
			busySet[bs.ID] = true
		}
		s.markCrossBoundaryUncertainReceipts(ctx, preSwitchBinding, newBinding, busySet, nowSwitch)
	}
	_ = s.lockRelayAccount(ctx, updatedRow.ID, "switched", nowSwitch)
	summary := s.accountRowToSummary(ctx, updatedRow, verifiedProfile.UserID)
	var backupCleanupWarning string
	if err := tx.removeBackup(); err != nil {
		backupCleanupWarning = err.Error()
		warnings = append(warnings, backupCleanupWarning)
	}
	if s.detectRunningKimiCLIWithOptions(ctx, true) {
		warnings = append(warnings, "检测到本机有正在运行的 kimi 命令行进程，已同步切到新账号。")
	}

	// Resume automation pause now that config/credential commit and epoch bump are complete
	// (we still hold switchMu so no concurrent switch can interleave with continueSessionLocked).
	resumeAutomation()

	var continued bool
	var continueResult any
	var continueErrText string
	if opts.ContinueTurnID != "" && opts.ExpectedSessionID != "" {
		contRes, contErr := s.continueSessionLocked(ctx, map[string]any{
			"id":                      opts.ExpectedSessionID,
			"expectedAccountId":       summary.ID,
			"expectedAccountUserId":   summary.UserID,
			"expectedContextRevision": continueRevision,
			"expectedTurnId":          opts.ContinueTurnID,
			"expectedBindingEpoch":    int(newBinding.BindingEpoch),
		})
		if contErr != nil {
			continueErrText = contErr.Error()
			warnings = append(warnings, "切号已生效，但自动续跑未完成："+continueErrText)
		} else {
			continueResult = contRes
			if m, ok := contRes.(map[string]any); ok {
				if adv, hasAdv := m["alreadyAdvanced"].(bool); hasAdv && adv {
					continued = false
				} else {
					continued = true
				}
			} else {
				continued = true
			}
		}
	}

	s.bus.Publish("accounts", map[string]any{
		"type":                 "account.switched",
		"accountId":            summary.ID,
		"userId":               summary.UserID,
		"bindingEpoch":         newBinding.BindingEpoch,
		"refreshAuth":          true,
		"backupCleanupWarning": backupCleanupWarning,
	})
	return AccountSwitchResult{
		Switched:             true,
		Account:              &summary,
		SessionsCount:        len(sessionsAfter),
		HostPID:              afterPID,
		Warnings:             warnings,
		BackupCleanupWarning: backupCleanupWarning,
		RefreshAuth:          true,
		BindingEpoch:         newBinding.BindingEpoch,
		Continued:            continued,
		ContinueResult:       continueResult,
		ContinueError:        continueErrText,
	}, nil
}

func (s *NativeService) markCrossBoundaryUncertainReceipts(ctx context.Context, oldBinding, newBinding PrincipalBinding, busySessionIDs map[string]bool, now time.Time) {
	if s == nil || s.db == nil {
		return
	}
	rows, err := s.db.QueryContext(ctx, `SELECT id,session_id,state,result,guard_json FROM automation_intents WHERE state IN ('pending','acknowledged','sent','unknown','unconfirmed')`)
	if err != nil {
		return
	}
	type pendingRow struct {
		id, sessionID, state, resultRaw, guardRaw string
	}
	var list []pendingRow
	for rows.Next() {
		var item pendingRow
		if rows.Scan(&item.id, &item.sessionID, &item.state, &item.resultRaw, &item.guardRaw) == nil {
			list = append(list, item)
		}
	}
	rows.Close()
	nowText := storage.SortableTime(now.UTC())
	for _, item := range list {
		var guard automationIntentGuard
		hasGuard := strings.TrimSpace(item.guardRaw) != "" && json.Unmarshal([]byte(item.guardRaw), &guard) == nil
		spansBoundary := busySessionIDs[item.sessionID] || !hasGuard || guard.Principal.BindingEpoch < newBinding.BindingEpoch || guard.Principal.UserID != newBinding.UserID
		if !spansBoundary {
			continue
		}
		merged := mergeAutomationReceipt(item.resultRaw, automationIntentReceipt{
			AttributionCertainty: "uncertain_cross_switch",
			Anomaly:              true,
			AnomalyReason:        "uncertain_cross_switch",
			UpdatedAt:            nowText,
		})
		_, _ = s.db.ExecContext(ctx, `UPDATE automation_intents SET result=?, updated_at=? WHERE id=?`, merged, nowText, item.id)
	}
	if oldBinding.UserID != "" || newBinding.UserID != "" {
		payload, _ := json.Marshal(map[string]any{
			"switchedAt":   nowText,
			"fromUserId":   oldBinding.UserID,
			"toUserId":     newBinding.UserID,
			"bindingEpoch": newBinding.BindingEpoch,
		})
		_, _ = s.db.ExecContext(ctx, `INSERT INTO native_state(key,data) VALUES('last_account_switch',?) ON CONFLICT(key) DO UPDATE SET data=excluded.data`, string(payload))
	}
}

func sessionsPreserved(before, after []NativeSession) bool {
	return sessionsPreservedWithRemoved(before, after, nil)
}

func sessionsPreservedWithRemoved(before, after []NativeSession, explicitlyRemoved map[string]bool) bool {
	present := make(map[string]bool, len(after))
	for _, item := range after {
		present[item.ID] = true
	}
	for _, item := range before {
		if !present[item.ID] {
			if explicitlyRemoved[item.ID] || item.Archived {
				continue
			}
			return false
		}
	}
	return true
}
