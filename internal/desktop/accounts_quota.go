package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"strings"
	"sync"
	"time"

	"enhancedkimi/internal/quota"
	"enhancedkimi/internal/storage"
)

type QuotaWindowStatus string

const (
	QuotaWindowKnown         QuotaWindowStatus = "known"
	QuotaWindowNotApplicable QuotaWindowStatus = "not_applicable"
	QuotaWindowUnknown       QuotaWindowStatus = "unknown"
)

type AccountQuotaWindow struct {
	Key              string            `json:"key"`
	Label            string            `json:"label,omitempty"`
	Status           QuotaWindowStatus `json:"status"`
	UsedRatio        *float64          `json:"usedRatio,omitempty"`
	UsedPercent      *float64          `json:"usedPercent,omitempty"`
	RemainingPercent *float64          `json:"remainingPercent,omitempty"`
	ResetAt          *string           `json:"resetAt,omitempty"`
	ObservedAt       string            `json:"observedAt,omitempty"`
}

type AccountWalletSummary struct {
	Present             bool     `json:"present"`
	Status              string   `json:"status"` // "disabled" | "enabled" | "unknown" | "not_applicable"
	BalanceCents        *float64 `json:"balanceCents,omitempty"`
	TotalCents          *float64 `json:"totalCents,omitempty"`
	Currency            *string  `json:"currency,omitempty"`
	MonthlyLimitCents   *float64 `json:"monthlyChargeLimitCents,omitempty"`
	MonthlyUsedCents    *float64 `json:"monthlyUsedCents,omitempty"`
	MonthlyLimitEnabled *bool    `json:"monthlyChargeLimitEnabled,omitempty"`
	ObservedAt          string   `json:"observedAt,omitempty"`
}

type AccountQuotaSummary struct {
	Status                string                        `json:"status"` // "ok" | "unknown" | "auth_rejected"
	Principal             *PrincipalBinding             `json:"principal,omitempty"`
	Limit5hUsed           *float64                      `json:"limit5hUsed,omitempty"`
	Limit7dUsed           *float64                      `json:"limit7dUsed,omitempty"`
	Limit5hReset          *string                       `json:"limit5hReset,omitempty"`
	Limit7dReset          *string                       `json:"limit7dReset,omitempty"`
	SevenDayApplicability QuotaWindowStatus             `json:"sevenDayApplicability,omitempty"`
	LimitMonthTotal       *AccountQuotaWindow           `json:"limitMonthTotal,omitempty"`
	LimitMonthCode        *AccountQuotaWindow           `json:"limitMonthCode,omitempty"`
	Windows               map[string]AccountQuotaWindow `json:"windows,omitempty"`
	Wallet                *AccountWalletSummary         `json:"wallet,omitempty"`
	CheckedAt             string                        `json:"checkedAt,omitempty"`
	Error                 string                        `json:"error,omitempty"`
}

func (s *NativeService) sharedQuotaHTTPClient() *http.Client {
	if s.quota != nil && s.quota.httpClient != nil {
		return s.quota.httpClient
	}
	s.quotaHTTPOnce.Do(func() {
		s.quotaHTTPClient = &http.Client{
			Timeout: 12 * time.Second,
			Transport: &http.Transport{
				MaxIdleConns:        16,
				MaxIdleConnsPerHost: 8,
				IdleConnTimeout:     60 * time.Second,
			},
		}
	})
	return s.quotaHTTPClient
}

func accountWalletFromCodeWallet(w *quota.CodeUsageWallet, observedAt string) *AccountWalletSummary {
	if w == nil {
		return &AccountWalletSummary{
			Present:    false,
			Status:     "not_applicable",
			ObservedAt: observedAt,
		}
	}
	status := "disabled"
	if w.MonthlyLimitEnabled != nil && *w.MonthlyLimitEnabled {
		status = "enabled"
	} else if w.BalanceCents != nil && *w.BalanceCents > 0 {
		status = "enabled"
	} else if w.TotalCents != nil && *w.TotalCents > 0 && w.BalanceCents == nil {
		status = "unknown"
	}
	return &AccountWalletSummary{
		Present:             true,
		Status:              status,
		BalanceCents:        w.BalanceCents,
		TotalCents:          w.TotalCents,
		Currency:            w.Currency,
		MonthlyLimitCents:   w.MonthlyLimitCents,
		MonthlyUsedCents:    w.MonthlyUsedCents,
		MonthlyLimitEnabled: w.MonthlyLimitEnabled,
		ObservedAt:          observedAt,
	}
}

func buildAccountQuotaSummaryFromCodePayload(payload quota.CodeUsagePayload, principal *PrincipalBinding, nowStr string) AccountQuotaSummary {
	summary := AccountQuotaSummary{
		Status:    "ok",
		Principal: principal,
		Windows:   map[string]AccountQuotaWindow{},
		Wallet:    accountWalletFromCodeWallet(payload.Wallet, nowStr),
		CheckedAt: nowStr,
	}
	for _, w := range payload.Windows {
		ratio := w.UsedRatio
		usedPct := w.UsedPercent
		remPct := w.RemainingPercent
		win := AccountQuotaWindow{
			Key:              w.Key,
			Label:            w.Label,
			Status:           QuotaWindowKnown,
			UsedRatio:        &ratio,
			UsedPercent:      &usedPct,
			RemainingPercent: &remPct,
			ResetAt:          w.ResetAt,
			ObservedAt:       nowStr,
		}
		summary.Windows[w.Key] = win
		switch w.Key {
		case "limit_5h":
			summary.Limit5hUsed = &usedPct
			summary.Limit5hReset = w.ResetAt
		case "limit_7d":
			summary.Limit7dUsed = &usedPct
			summary.Limit7dReset = w.ResetAt
			summary.SevenDayApplicability = QuotaWindowKnown
		case "limit_month_total":
			copied := win
			summary.LimitMonthTotal = &copied
		case "limit_month_code":
			copied := win
			summary.LimitMonthCode = &copied
		}
	}
	has7dNote := false
	for _, note := range payload.Notes {
		if strings.HasSuffix(note, ":limit_7d") {
			has7dNote = true
		}
		if idx := strings.IndexByte(note, ':'); idx > 0 && idx+1 < len(note) {
			wKey := strings.TrimSpace(note[idx+1:])
			if wKey != "" {
				if _, exists := summary.Windows[wKey]; !exists {
					summary.Windows[wKey] = AccountQuotaWindow{
						Key:        wKey,
						Status:     QuotaWindowUnknown,
						ObservedAt: nowStr,
					}
				}
			}
		}
	}
	if _, has7d := summary.Windows["limit_7d"]; !has7d {
		if has7dNote || len(payload.Windows) == 0 {
			summary.SevenDayApplicability = QuotaWindowUnknown
			summary.Windows["limit_7d"] = AccountQuotaWindow{
				Key:        "limit_7d",
				Label:      "每周窗口",
				Status:     QuotaWindowUnknown,
				ObservedAt: nowStr,
			}
		} else {
			summary.SevenDayApplicability = QuotaWindowNotApplicable
			summary.Windows["limit_7d"] = AccountQuotaWindow{
				Key:        "limit_7d",
				Label:      "每周窗口",
				Status:     QuotaWindowNotApplicable,
				ObservedAt: nowStr,
			}
		}
	}
	if len(payload.Windows) == 0 {
		summary.Status = "unknown"
		summary.Error = "未返回可用的订阅额度窗口"
	}
	return summary
}

func (s *NativeService) resolveCodeUsageCredential(ctx context.Context) (quota.CodeCredentialResolution, bool) {
	if s == nil || s.kap == nil {
		return quota.CodeCredentialResolution{}, false
	}
	home := strings.TrimSpace(s.kap.Home())
	if home == "" || home == "." {
		return quota.CodeCredentialResolution{}, false
	}
	var userID, workspaceID, credVersion string
	profile, oauthKey, raw, err := s.readLiveQuotaCredential(ctx, defaultManagedOAuthKey)
	if err != nil {
		if !kapOfflineCredentialFallback(err) {
			return quota.CodeCredentialResolution{}, false
		}
		oauthKey = defaultManagedOAuthKey
		if key, host, baseURL, exists, cfgErr := s.readManagedProviderConfig(ctx); cfgErr == nil && exists {
			oauthKey = resolveManagedRuntimeOAuthKey(key, host, baseURL)
		}
		if path, pathErr := s.kimiCredentialPath(oauthKey); pathErr == nil {
			if fileRaw, readErr := os.ReadFile(path); readErr == nil {
				raw = fileRaw
				err = nil
			}
		}
	}
	if err != nil {
		return quota.CodeCredentialResolution{}, false
	}
	fields, err := parseRawTokenFields(raw)
	if err != nil || strings.TrimSpace(fields.AccessToken) == "" {
		return quota.CodeCredentialResolution{}, false
	}
	if profile != nil {
		userID = strings.TrimSpace(profile.UserID)
		workspaceID = strings.TrimSpace(profile.WorkspaceID)
		if s.db != nil && userID != "" {
			if row, rowErr := s.loadAccountRowByUserID(ctx, userID); rowErr == nil {
				credVersion = row.CredentialVersion
			}
		}
	}
	idKey := fmt.Sprintf("%s:%s:%s:%s", sanitizeOAuthKey(oauthKey), userID, workspaceID, credVersion)
	return quota.CodeCredentialResolution{
		Source:      quota.CodeSourceLocal,
		Secret:      fields.AccessToken,
		IdentityKey: idKey,
	}, true
}

// kapOfflineCredentialFallback allows the read-only credential file fallback
// only when the official KAP service itself is unreachable. Malformed provider
// configuration, a missing explicit key, and an in-progress account switch must
// fail closed instead of reading another credential file.
func kapOfflineCredentialFallback(err error) bool {
	if err == nil {
		return false
	}
	var native *NativeError
	if errors.As(err, &native) {
		return false
	}
	if errors.As(err, new(*kapTransportError)) {
		return true
	}
	if errors.Is(err, os.ErrNotExist) || errors.Is(err, os.ErrPermission) {
		return false
	}
	message := err.Error()
	for _, marker := range []string{
		"官方供应商配置", "官方账号供应商配置", "官方账号 OAuth 配置",
	} {
		if strings.Contains(message, marker) {
			return false
		}
	}
	for _, marker := range []string{
		"未找到官方服务实例", "未找到匹配的官方本机服务实例",
		"官方服务访问凭据", "必须指定独立的 KIMI_CODE_HOME",
	} {
		if strings.Contains(message, marker) {
			return true
		}
	}
	return false
}

func (s *NativeService) readLiveQuotaCredential(ctx context.Context, missingProviderKey string) (*AccountProfile, string, []byte, error) {
	if !s.switchMu.TryRLock() {
		return nil, "", nil, &NativeError{Code: "ACCOUNT_SWITCH_BUSY", Status: http.StatusConflict, Message: "账号正在切换，请稍后刷新额度"}
	}
	defer s.switchMu.RUnlock()
	key, host, baseURL, exists, err := s.readManagedProviderConfig(ctx)
	if err != nil || (!exists && missingProviderKey == "") {
		return nil, "", nil, err
	}
	if exists {
		key = resolveManagedRuntimeOAuthKey(key, host, baseURL)
	} else {
		key = missingProviderKey
	}
	profile, _, _ := s.readOfficialUserInfo(ctx)
	raw, err := s.readOAuthCredential(ctx, key)
	return profile, key, raw, err
}

func (s *NativeService) accountsRefreshQuotas(ctx context.Context, currentUserID string) (map[string]AccountQuotaSummary, error) {
	vault := s.currentAccountVault()
	if vault == nil || !vault.Unlocked() {
		return nil, errors.New("请先解锁加密凭据库")
	}
	currentProfile, _, liveActiveCred, err := s.readLiveQuotaCredential(ctx, "")
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return nil, fmt.Errorf("读取当前账号额度凭据失败：%w", err)
	}
	if currentProfile != nil && currentUserID == "" {
		currentUserID = currentProfile.UserID
	}
	if fields, parseErr := parseRawTokenFields(liveActiveCred); currentProfile == nil || currentProfile.UserID != currentUserID || parseErr != nil || tokenIsRevokedOrEmpty(fields) {
		liveActiveCred = nil
	}
	rows, err := s.loadAccountRows(ctx)
	if err != nil {
		return nil, err
	}
	client := s.sharedQuotaHTTPClient()
	now := time.Now().UTC()
	nowStr := storage.SortableTime(now)
	scopeID := s.configScopeID()

	type quotaRefreshOutcome struct {
		rowID           string
		expectedVersion string
		summary         AccountQuotaSummary
		setStatus       string
		statusReason    string
	}
	outcomes := make([]quotaRefreshOutcome, len(rows))
	workerCap := 4
	if len(rows) < workerCap {
		workerCap = len(rows)
	}
	if workerCap < 1 {
		workerCap = 1
	}
	sem := make(chan struct{}, workerCap)
	var wg sync.WaitGroup
	for idx, row := range rows {
		wg.Add(1)
		sem <- struct{}{}
		go func(i int, r accountRow) {
			defer wg.Done()
			defer func() { <-sem }()
			out := quotaRefreshOutcome{rowID: r.ID, expectedVersion: r.CredentialVersion}
			var rawCredential []byte
			var secret storedKimiAccountSecret
			var haveSecret bool
			if rawSecret, getErr := s.getAccountSecretBytes(ctx, vault, r); getErr == nil {
				if json.Unmarshal(rawSecret, &secret) == nil {
					rawCredential = secret.RawCredential
					haveSecret = true
				}
			}
			if currentUserID != "" && r.UserID == currentUserID && len(liveActiveCred) > 0 {
				rawCredential = liveActiveCred
				haveSecret = true
			}
			if !haveSecret {
				out.summary = AccountQuotaSummary{Status: "unknown", SevenDayApplicability: QuotaWindowUnknown, CheckedAt: nowStr, Error: "凭据缺失或格式无法识别"}
				outcomes[i] = out
				return
			}
			fields, parseErr := parseRawTokenFields(rawCredential)
			if parseErr != nil || tokenIsRevokedOrEmpty(fields) {
				out.setStatus = accountStatusReloginRequired
				out.statusReason = "令牌已失效，需要重新登录"
				out.summary = AccountQuotaSummary{Status: "auth_rejected", SevenDayApplicability: QuotaWindowUnknown, CheckedAt: nowStr, Error: "需要重新登录"}
				outcomes[i] = out
				return
			}
			if fields.ExpiresAt > 0 && now.Unix() >= fields.ExpiresAt-60 {
				out.summary = AccountQuotaSummary{Status: "unknown", SevenDayApplicability: QuotaWindowUnknown, CheckedAt: nowStr, Error: "令牌已过期，切过去后自动刷新"}
				outcomes[i] = out
				return
			}
			base := firstNonEmpty(secret.BaseURL, r.BaseURL, defaultManagedBaseURL)
			endpoint := strings.TrimSpace(s.codeUsageEndpointOverride)
			if endpoint == "" {
				endpoint = strings.TrimRight(base, "/") + "/usages"
			}
			reqCtx, reqCancel := context.WithTimeout(ctx, 6*time.Second)
			payload, code, _ := quota.FetchCodeUsageWithToken(reqCtx, client, endpoint, fields.AccessToken)
			reqCancel()
			if code == "auth_rejected" {
				out.setStatus = accountStatusReloginRequired
				out.statusReason = "上游拒绝了该账号令牌，需要重新登录"
				out.summary = AccountQuotaSummary{Status: "auth_rejected", SevenDayApplicability: QuotaWindowUnknown, CheckedAt: nowStr, Error: "需要重新登录"}
				outcomes[i] = out
				return
			}
			if code != "" {
				out.summary = AccountQuotaSummary{Status: "unknown", SevenDayApplicability: QuotaWindowUnknown, CheckedAt: nowStr, Error: "读取失败（" + code + "）"}
				outcomes[i] = out
				return
			}
			wsID := ""
			if currentProfile != nil && currentProfile.UserID == r.UserID {
				wsID = currentProfile.WorkspaceID
			}
			principal := &PrincipalBinding{
				UserID:            r.UserID,
				WorkspaceID:       wsID,
				ProviderID:        defaultManagedProviderID,
				BaseURL:           normalizeBindingBaseURL(base),
				ConfigScopeID:     scopeID,
				CredentialVersion: r.CredentialVersion,
			}
			summary := buildAccountQuotaSummaryFromCodePayload(payload, principal, nowStr)
			if summary.Status == "ok" && r.Status == accountStatusReloginRequired {
				out.setStatus = accountStatusReady
				out.statusReason = ""
			}
			out.summary = summary
			outcomes[i] = out
		}(idx, row)
	}
	wg.Wait()

	results := make(map[string]AccountQuotaSummary, len(outcomes))
	for _, out := range outcomes {
		if out.setStatus != "" {
			s.markAccountStatusIfVersion(ctx, out.rowID, out.expectedVersion, out.setStatus, out.statusReason)
		}
		s.saveAccountQuotaIfVersion(ctx, out.rowID, out.expectedVersion, out.summary)
		results[out.rowID] = out.summary
	}
	return results, nil
}

func (s *NativeService) quotaNeedRefresh(summary *AccountQuotaSummary, now time.Time) bool {
	if summary == nil || summary.Status != "ok" {
		return true
	}
	checked, ok := parseAccountQuotaTimestamp(summary.CheckedAt)
	if !ok || now.Sub(checked) > quotaFreshnessTTL {
		return true
	}
	for _, win := range summary.Windows {
		if win.Status == QuotaWindowNotApplicable {
			continue
		}
		if win.Status != QuotaWindowKnown {
			return true
		}
		if win.ResetAt != nil && strings.TrimSpace(*win.ResetAt) != "" {
			if reset, ok := parseQuotaResetTime(*win.ResetAt); !ok || !now.Before(reset) {
				return true
			}
		}
	}
	return false
}

func (s *NativeService) refreshAccountQuotaForSwitch(ctx context.Context, row accountRow, secret storedKimiAccountSecret, fields rawOAuthTokenFields, now time.Time) (AccountQuotaSummary, bool) {
	if tokenIsRevokedOrEmpty(fields) || (fields.ExpiresAt > 0 && now.Unix() >= fields.ExpiresAt-60) {
		return AccountQuotaSummary{}, false
	}
	base := firstNonEmpty(secret.BaseURL, row.BaseURL, defaultManagedBaseURL)
	endpoint := strings.TrimSpace(s.codeUsageEndpointOverride)
	if endpoint == "" {
		endpoint = strings.TrimRight(base, "/") + "/usages"
	}
	client := &http.Client{Timeout: 5 * time.Second}
	if s.quota != nil && s.quota.httpClient != nil {
		client = s.quota.httpClient
	}
	reqCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	payload, code, _ := quota.FetchCodeUsageWithToken(reqCtx, client, endpoint, fields.AccessToken)
	nowStr := storage.SortableTime(now)
	if code == "auth_rejected" {
		s.markAccountStatusIfVersion(ctx, row.ID, row.CredentialVersion, accountStatusReloginRequired, "上游拒绝了该账号令牌，需要重新登录")
		summary := AccountQuotaSummary{Status: "auth_rejected", SevenDayApplicability: QuotaWindowUnknown, CheckedAt: nowStr, Error: "需要重新登录"}
		s.saveAccountQuotaIfVersion(ctx, row.ID, row.CredentialVersion, summary)
		return summary, false
	}
	if code != "" {
		return AccountQuotaSummary{}, false
	}
	principal := &PrincipalBinding{
		UserID:            row.UserID,
		ProviderID:        defaultManagedProviderID,
		BaseURL:           normalizeBindingBaseURL(base),
		ConfigScopeID:     s.configScopeID(),
		CredentialVersion: row.CredentialVersion,
	}
	summary := buildAccountQuotaSummaryFromCodePayload(payload, principal, nowStr)
	s.saveAccountQuotaIfVersion(ctx, row.ID, row.CredentialVersion, summary)
	return summary, summary.Status == "ok"
}
