package desktop

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"runtime"
	"strings"
	"time"
)

type AccountBusySession struct {
	ID         string `json:"id"`
	Title      string `json:"title"`
	Reason     string `json:"reason"`
	Affected   bool   `json:"affected"`
	ImpactOnly bool   `json:"impactOnly,omitempty"`
	ProviderID string `json:"providerId,omitempty"`
}

type AccountSwitchPreflight struct {
	Target          AccountSummary       `json:"target"`
	VaultUnlocked   bool                 `json:"vaultUnlocked"`
	CanSwitch       bool                 `json:"canSwitch"`
	CanForceSwitch  bool                 `json:"canForceSwitch"`
	RequiresLogin   bool                 `json:"requiresLogin"`
	BusySessions    []AccountBusySession `json:"busySessions"`
	ImpactItems     []AccountBusySession `json:"impactItems"`
	SourcePrincipal *PrincipalBinding    `json:"sourcePrincipal,omitempty"`
	BindingEpoch    uint64               `json:"bindingEpoch,omitempty"`
	TargetQuota     *AccountQuotaSummary `json:"targetQuota,omitempty"`
	WaitTarget      *RelayWaitTarget     `json:"waitTarget,omitempty"`
	Warnings        []string             `json:"warnings"`
	CLIRunning      bool                 `json:"cliRunning"`
	ActiveModel     string               `json:"activeModel,omitempty"`
	ModelMayDiffer  bool                 `json:"modelMayDiffer"`
}

func (s *NativeService) detectRunningKimiCLI(ctx context.Context) bool {
	return s.detectRunningKimiCLIWithOptions(ctx, false)
}

func (s *NativeService) detectRunningKimiCLIWithOptions(ctx context.Context, forceFresh bool) bool {
	if s.cliDetector != nil {
		return s.cliDetector(ctx)
	}
	if runtime.GOOS == "windows" {
		return false
	}
	if !forceFresh {
		s.cliDetectMu.Lock()
		if !s.cliDetectAt.IsZero() && time.Since(s.cliDetectAt) < 2*time.Second {
			cached := s.cliDetectRunning
			s.cliDetectMu.Unlock()
			return cached
		}
		s.cliDetectMu.Unlock()
	}
	cmdCtx, cancel := context.WithTimeout(ctx, 1500*time.Millisecond)
	defer cancel()
	out, err := exec.CommandContext(cmdCtx, "ps", "-eo", "pid=,comm=,args=").Output()
	running := false
	if err == nil {
		selfPID := fmt.Sprintf("%d", os.Getpid())
		for _, line := range strings.Split(string(out), "\n") {
			trimmed := strings.TrimSpace(line)
			if trimmed == "" {
				continue
			}
			fields := strings.Fields(trimmed)
			if len(fields) < 2 {
				continue
			}
			if fields[0] == selfPID {
				continue
			}
			comm := filepath.Base(fields[1])
			args := strings.Join(fields[2:], " ")
			if comm == "kimi" || (len(fields) >= 3 && (strings.HasSuffix(fields[2], "/kimi") || fields[2] == "kimi")) {
				if strings.Contains(args, "Kimi Code.app") || strings.Contains(args, "enhanced-kimi") {
					continue
				}
				running = true
				break
			}
		}
	}
	s.cliDetectMu.Lock()
	s.cliDetectAt = time.Now()
	s.cliDetectRunning = running
	s.cliDetectMu.Unlock()
	return running
}

func (s *NativeService) officialApprovalEntryReachable(ctx context.Context) bool {
	if s.currentHostPID() > 0 {
		return true
	}
	return s.detectRunningKimiCLI(ctx)
}

func (s *NativeService) providerDependsOnManagedSwitch(cfg map[string]any, providerID, currentOAuthKey, targetOAuthKey string) bool {
	if cfg == nil || strings.TrimSpace(providerID) == "" {
		return true
	}
	pid := strings.TrimSpace(providerID)
	if pid == defaultManagedProviderID || pid == "kimi-code" {
		return true
	}
	providers, ok := cfg["providers"].(map[string]any)
	if !ok {
		return true
	}
	providerCfg, ok := providers[pid].(map[string]any)
	if !ok || providerCfg == nil {
		return true
	}
	if classifyProvider(pid, providerCfg) == ProviderTypeSubscription {
		return true
	}
	if oauth, _ := providerCfg["oauth"].(map[string]any); oauth != nil {
		if k, _ := oauth["key"].(string); strings.TrimSpace(k) != "" {
			san := sanitizeOAuthKey(k)
			if san == defaultManagedOAuthKey ||
				(currentOAuthKey != "" && san == sanitizeOAuthKey(currentOAuthKey)) ||
				(targetOAuthKey != "" && san == sanitizeOAuthKey(targetOAuthKey)) {
				return true
			}
		}
	}
	return false
}

func (s *NativeService) sessionDependsOnManagedSwitch(ctx context.Context, session NativeSession, cfg map[string]any, currentOAuthKey, targetOAuthKey string) (bool, string) {
	if cfg == nil {
		return true, ""
	}
	var cachedAgentModel string
	var tasks map[string]NativeTask
	var subagentTurns map[string]string
	var hasCache bool
	s.mu.Lock()
	if c, ok := s.cache[session.ID]; ok {
		hasCache = true
		if c.agent != nil {
			cachedAgentModel = strings.TrimSpace(c.agent.Model)
		}
		if len(c.tasks) > 0 {
			tasks = make(map[string]NativeTask, len(c.tasks))
			for k, v := range c.tasks {
				tasks[k] = v
			}
		}
		if len(c.subagentTurns) > 0 {
			subagentTurns = make(map[string]string, len(c.subagentTurns))
			for k, v := range c.subagentTurns {
				subagentTurns[k] = v
			}
		}
	}
	s.mu.Unlock()

	model := strings.TrimSpace(session.Model)
	if session.AgentConfig != nil && strings.TrimSpace(session.AgentConfig.Model) != "" {
		model = strings.TrimSpace(session.AgentConfig.Model)
	}
	if cachedAgentModel != "" {
		model = cachedAgentModel
	}
	if model == "" {
		return true, ""
	}
	policy := resolveCachePolicyFromConfig(model, cfg)
	if s.providerDependsOnManagedSwitch(cfg, policy.Provider, currentOAuthKey, targetOAuthKey) {
		return true, policy.Provider
	}

	status := strings.ToLower(strings.TrimSpace(session.Status))
	openBG := 0
	if status != "idle" && status != "background" {
		openBG = s.openBackground(ctx, session.ID)
	}
	if (status == "background" || openBG > 0) && (!hasCache || len(tasks) == 0) {
		return true, policy.Provider
	}
	for _, task := range tasks {
		if !activeTask(task) {
			continue
		}
		if task.Kind == "subagent" || task.ChildAgentID != "" || task.Kind == "" {
			if strings.TrimSpace(task.Model) == "" {
				return true, policy.Provider
			}
			subPolicy := resolveCachePolicyFromConfig(task.Model, cfg)
			if s.providerDependsOnManagedSwitch(cfg, subPolicy.Provider, currentOAuthKey, targetOAuthKey) {
				return true, subPolicy.Provider
			}
		} else if strings.TrimSpace(task.Model) != "" {
			taskPolicy := resolveCachePolicyFromConfig(task.Model, cfg)
			if s.providerDependsOnManagedSwitch(cfg, taskPolicy.Provider, currentOAuthKey, targetOAuthKey) {
				return true, taskPolicy.Provider
			}
		}
	}
	for aid := range subagentTurns {
		confirmedNonKimi := false
		for _, task := range tasks {
			if (task.ChildAgentID == aid || task.AgentID == aid) && strings.TrimSpace(task.Model) != "" {
				subPolicy := resolveCachePolicyFromConfig(task.Model, cfg)
				if !s.providerDependsOnManagedSwitch(cfg, subPolicy.Provider, currentOAuthKey, targetOAuthKey) {
					confirmedNonKimi = true
					break
				}
			}
		}
		if !confirmedNonKimi {
			return true, policy.Provider
		}
	}
	return false, policy.Provider
}

func (s *NativeService) findBusySessions(ctx context.Context) ([]AccountBusySession, []NativeSession, error) {
	busy, _, sessions, err := s.findBusySessionsWithImpact(ctx, "")
	return busy, sessions, err
}

func (s *NativeService) findBusySessionsWithImpact(ctx context.Context, targetOAuthKey string) ([]AccountBusySession, []AccountBusySession, []NativeSession, error) {
	sessions, err := s.kap.Sessions(ctx)
	if err != nil {
		return nil, nil, nil, err
	}
	cfg := s.cachedOfficialConfig(ctx, time.Now().UTC())
	key, host, baseURL, _, _ := s.readManagedProviderConfig(ctx)
	currentOAuthKey := resolveManagedRuntimeOAuthKey(key, host, baseURL)
	officialChecked := false
	officialReachable := false
	isOfficialReachable := func() bool {
		if !officialChecked {
			officialChecked = true
			officialReachable = s.officialApprovalEntryReachable(ctx)
		}
		return officialReachable
	}

	busy := []AccountBusySession{}
	impact := []AccountBusySession{}
	for _, session := range sessions {
		activeReasons := []string{}
		approvalReasons := []string{}
		status := strings.ToLower(strings.TrimSpace(session.Status))
		if session.MainTurnActive {
			activeReasons = append(activeReasons, "正在运行回合")
		} else if status == "background" {
			activeReasons = append(activeReasons, "有后台子代理正在运行")
		} else if session.Busy {
			activeReasons = append(activeReasons, "正在运行回合")
		}
		if session.PendingInteraction != "" && session.PendingInteraction != "none" {
			approvalReasons = append(approvalReasons, "有待批准或待回答操作")
		}
		if snap, ok := s.automationSnapshot(session.ID); ok && snap.approvals > 0 {
			approvalReasons = append(approvalReasons, "有待批准操作")
		}
		// Trust an explicit live "idle" activity from the official server over the
		// offline wire.jsonl counter: after a client exit or restart, a lost
		// background task may not have a task.terminated record on disk yet.
		if status != "idle" && status != "background" && s.openBackground(ctx, session.ID) > 0 {
			activeReasons = append(activeReasons, "有后台子代理尚未返回")
		}
		if len(activeReasons) == 0 && len(approvalReasons) == 0 {
			continue
		}
		affected, providerID := s.sessionDependsOnManagedSwitch(ctx, session, cfg, currentOAuthKey, targetOAuthKey)
		if !affected {
			continue
		}
		allReasons := append(append([]string{}, activeReasons...), approvalReasons...)
		reasonText := strings.Join(uniqueStrings(allReasons), "、")
		title := firstNonEmpty(session.Title, session.ID)
		if len(activeReasons) > 0 || isOfficialReachable() {
			entry := AccountBusySession{
				ID:         session.ID,
				Title:      title,
				Reason:     reasonText,
				Affected:   true,
				ImpactOnly: false,
				ProviderID: providerID,
			}
			busy = append(busy, entry)
			impact = append(impact, entry)
		} else {
			// Stationary pending approval exclusively controlled via covered KimiCode+ path:
			// downgrade from hard busy blocker into ImpactItems only (switch never approves tool).
			impact = append(impact, AccountBusySession{
				ID:         session.ID,
				Title:      title,
				Reason:     reasonText,
				Affected:   true,
				ImpactOnly: true,
				ProviderID: providerID,
			})
		}
	}
	return busy, impact, sessions, nil
}

func uniqueStrings(items []string) []string {
	seen := map[string]bool{}
	out := make([]string, 0, len(items))
	for _, item := range items {
		if !seen[item] {
			seen[item] = true
			out = append(out, item)
		}
	}
	return out
}

func (s *NativeService) accountsSwitchPreflight(ctx context.Context, input map[string]any) (AccountSwitchPreflight, error) {
	targetID := stringInput(input, "id")
	if targetID == "" {
		return AccountSwitchPreflight{}, errors.New("缺少目标账号 ID")
	}
	row, err := s.loadAccountRow(ctx, targetID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return AccountSwitchPreflight{}, errors.New("未找到目标账号")
		}
		return AccountSwitchPreflight{}, err
	}
	vault := s.currentAccountVault()
	unlocked := vault != nil && vault.Unlocked()

	profile, _, _ := s.readOfficialUserInfo(ctx)
	currentUserID := ""
	if profile != nil {
		currentUserID = profile.UserID
	}

	requiresLogin := row.Status == accountStatusReloginRequired
	if unlocked && !requiresLogin {
		rawSecret, getErr := s.getAccountSecretBytes(ctx, vault, row)
		if getErr != nil {
			requiresLogin = true
		} else {
			var secret storedKimiAccountSecret
			if json.Unmarshal(rawSecret, &secret) != nil {
				requiresLogin = true
			} else if fields, parseErr := parseRawTokenFields(secret.RawCredential); parseErr != nil || tokenIsRevokedOrEmpty(fields) {
				requiresLogin = true
				s.markAccountStatusIfVersion(ctx, row.ID, row.CredentialVersion, accountStatusReloginRequired, "令牌已失效，需要重新登录")
				row.Status = accountStatusReloginRequired
				row.StatusReason = "令牌已失效，需要重新登录"
			}
		}
	}

	key := resolveManagedRuntimeOAuthKey(row.OAuthKey, row.OAuthHost, row.BaseURL)
	busySessions, impactItems, _, err := s.findBusySessionsWithImpact(ctx, key)
	if err != nil {
		return AccountSwitchPreflight{}, err
	}

	warnings := []string{
		"切换后各会话的第一次请求不会命中提示词缓存（缓存按账号计算）。",
	}
	cliRunning := s.detectRunningKimiCLI(ctx)
	if cliRunning {
		warnings = append(warnings, "检测到本机有正在运行的 kimi 命令行进程，切换后它也会跟着切到新账号。")
	}

	activeModel := s.readActiveManagedModel(ctx, stringInput(input, "activeModel"))
	modelMayDiffer := false
	modelExplicitlyIncompatible := false
	if activeModel != "" && isManagedKimiModel(activeModel) {
		knownModels := parseStoredModelList(row.ModelsJSON)
		if len(knownModels) > 0 {
			if !modelListContains(knownModels, activeModel) {
				modelMayDiffer = true
				modelExplicitlyIncompatible = true
				warnings = append(warnings, fmt.Sprintf("当前会话使用的模型（%s）不在目标账号已记录的可用模型列表中，切换前请确认。", activeModel))
			}
		} else {
			currentPlan := ""
			if profile != nil {
				currentPlan = strings.TrimSpace(profile.Plan)
			}
			targetPlan := strings.TrimSpace(row.Plan)
			if targetPlan != "" && currentPlan != "" && !strings.EqualFold(targetPlan, currentPlan) {
				modelMayDiffer = true
				warnings = append(warnings, fmt.Sprintf("当前会话使用的模型（%s）可能不在目标账号套餐（%s）的可用范围内，切换前请确认。", activeModel, targetPlan))
			} else if strings.Contains(strings.ToLower(targetPlan), "free") || strings.Contains(targetPlan, "免费") {
				modelMayDiffer = true
				warnings = append(warnings, fmt.Sprintf("目标账号当前套餐为「%s」，当前模型（%s）可能不可用，切换前请确认。", targetPlan, activeModel))
			}
		}
	}

	var sourcePrincipal *PrincipalBinding
	var bindingEpoch uint64
	if s.db != nil {
		if liveBinding, _, bErr := s.resolveLivePrincipalBinding(ctx); bErr == nil {
			copied := liveBinding
			sourcePrincipal = &copied
			bindingEpoch = liveBinding.BindingEpoch
		}
	}

	summary := s.accountRowToSummary(ctx, row, currentUserID)
	canForceSwitch := unlocked && !requiresLogin && !summary.Current && !modelExplicitlyIncompatible
	canSwitch := canForceSwitch && len(busySessions) == 0

	var waitTarget *RelayWaitTarget
	if rows, rowsErr := s.loadAccountRows(ctx); rowsErr == nil && len(rows) > 0 {
		allAccounts := make([]AccountSummary, 0, len(rows))
		rowsByID := make(map[string]accountRow, len(rows))
		for _, r := range rows {
			allAccounts = append(allAccounts, s.accountRowToSummary(ctx, r, currentUserID))
			rowsByID[r.ID] = r
		}
		sel := s.selectRelayAccount(ctx, allAccounts, rowsByID, relaySelectionRequest{
			RequiredModels: []string{activeModel},
			Trigger:        "user_initiated",
			Now:            time.Now().UTC(),
		})
		waitTarget = sel.WaitTarget
	}

	return AccountSwitchPreflight{
		Target:          summary,
		VaultUnlocked:   unlocked,
		CanSwitch:       canSwitch,
		CanForceSwitch:  canForceSwitch,
		RequiresLogin:   requiresLogin,
		BusySessions:    busySessions,
		ImpactItems:     impactItems,
		SourcePrincipal: sourcePrincipal,
		BindingEpoch:    bindingEpoch,
		TargetQuota:     summary.Quota,
		WaitTarget:      waitTarget,
		Warnings:        warnings,
		CLIRunning:      cliRunning,
		ActiveModel:     activeModel,
		ModelMayDiffer:  modelMayDiffer,
	}, nil
}

func (s *NativeService) currentHostPID() int {
	if s.hostPIDProvider != nil {
		return s.hostPIDProvider()
	}
	if !hostPlatformSupported {
		return 0
	}
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	status := s.attachStatus(ctx)
	host, _ := status["host"].(map[string]any)
	switch v := host["pid"].(type) {
	case int:
		return v
	case int64:
		return int(v)
	case float64:
		return int(v)
	default:
		return 0
	}
}
