package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"

	"enhancedkimi/internal/quota"
	"enhancedkimi/internal/storage"
)

func managedQuotaRemainingPercent(usage managedUsage, now time.Time) (float64, bool) {
	if usage.Kind != "ok" || usage.Quota == nil || len(usage.Quota.Usages) == 0 {
		return 0, false
	}
	known := false
	minRemaining := 100.0
	for _, window := range usage.Quota.Usages {
		if window.UsedRatio == nil {
			return 0, false
		}
		if window.ResetAt != "" {
			reset, err := time.Parse(time.RFC3339, window.ResetAt)
			if err != nil || !now.Before(reset) {
				// Expired reset_at cannot locally synthesize 100%; requires live refresh.
				return 0, false
			}
		}
		known = true
		rem := (1.0 - *window.UsedRatio) * 100.0
		if rem < 0 {
			rem = 0
		}
		if rem > 100 {
			rem = 100
		}
		if rem < minRemaining {
			minRemaining = rem
		}
	}
	return minRemaining, known
}

const quotaFreshnessTTL = 15 * time.Minute

func parseAccountQuotaTimestamp(raw string) (time.Time, bool) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return time.Time{}, false
	}
	t, err := time.Parse(time.RFC3339Nano, trimmed)
	if err != nil {
		t, err = time.Parse(time.RFC3339, trimmed)
	}
	return t, err == nil
}

func (s *NativeService) readCombinedSubscriptionQuota(ctx context.Context, principal PrincipalBinding, now time.Time, forceRefresh bool) (AccountQuotaSummary, bool) {
	nowStr := storage.SortableTime(now)
	var oauthUsage managedUsage
	var oauthErr error
	var oauthWallet *AccountWalletSummary
	var oauthExpired bool
	var oauthAuthRejected bool

	if raw, err := s.kap.Request(ctx, http.MethodGet, "/oauth/usage", nil); err != nil {
		oauthErr = err
		var nativeErr *NativeError
		if errors.As(err, &nativeErr) && (nativeErr.Status == http.StatusUnauthorized || nativeErr.Status == http.StatusForbidden) {
			oauthAuthRejected = true
		}
	} else if parsed, parseErr := parseManagedUsage(raw); parseErr != nil {
		oauthErr = parseErr
	} else {
		oauthUsage = parsed
		oauthWallet = parseManagedUsageWallet(raw, nowStr)
		if parsed.Kind == "error" && (parsed.Status == http.StatusUnauthorized || parsed.Status == http.StatusForbidden) {
			oauthAuthRejected = true
		} else if parsed.Kind == "ok" && parsed.Quota != nil {
			for _, w := range parsed.Quota.Usages {
				if w.ResetAt != "" {
					if reset, err := time.Parse(time.RFC3339, w.ResetAt); err != nil || !now.Before(reset) {
						oauthExpired = true
					}
				}
			}
		}
	}

	if oauthAuthRejected {
		errMsg := oauthUsage.Message
		if errMsg == "" && oauthErr != nil {
			errMsg = oauthErr.Error()
		}
		return AccountQuotaSummary{
			Status:                "auth_rejected",
			Principal:             &principal,
			SevenDayApplicability: QuotaWindowUnknown,
			Windows:               map[string]AccountQuotaWindow{},
			CheckedAt:             nowStr,
			Error:                 firstNonEmpty(errMsg, "当前订阅登录已失效"),
		}, false
	}

	oauthOK := oauthErr == nil && oauthUsage.Kind == "ok" && oauthUsage.Quota != nil && len(oauthUsage.Quota.Usages) > 0

	var codeState quota.CodeUsageState
	var haveCode bool
	var didLiveRefresh bool
	if s.quota != nil {
		// Never serve stale cached CodeUsageState when live /oauth/usage failed or expired.
		refreshCode := forceRefresh || oauthExpired || !oauthOK
		if !refreshCode {
			if st, err := s.quota.balances(ctx, false); err == nil {
				if cs, ok := st.KimiCode.(quota.CodeUsageState); ok {
					codeState = cs
					haveCode = true
					if cs.Status != "ok" || cs.Stale || codeUsageHasExpiredReset(cs, now) {
						refreshCode = true
					} else if cs.ObservedAt != nil {
						if obs, parsed := parseAccountQuotaTimestamp(*cs.ObservedAt); !parsed || now.Sub(obs) > quotaFreshnessTTL {
							refreshCode = true
						}
					}
				} else {
					refreshCode = true
				}
			} else {
				refreshCode = true
			}
		}
		if refreshCode {
			if st, err := s.quota.balances(ctx, true); err == nil {
				if cs, ok := st.KimiCode.(quota.CodeUsageState); ok {
					codeState = cs
					haveCode = true
					if cs.Status == "ok" && !cs.Stale {
						didLiveRefresh = true
					}
				}
			}
		}
	}

	// Build combined summary.
	summary := AccountQuotaSummary{
		Status:                "unknown",
		Principal:             &principal,
		SevenDayApplicability: QuotaWindowUnknown,
		Windows:               map[string]AccountQuotaWindow{},
		CheckedAt:             nowStr,
	}

	if haveCode && codeState.Status == "ok" && !codeState.Stale && len(codeState.Windows) > 0 {
		payload := quota.CodeUsagePayload{
			Windows: codeState.Windows,
			Wallet:  codeState.Wallet,
			Notes:   codeState.Notes,
		}
		codeObserved := nowStr
		if !didLiveRefresh && codeState.ObservedAt != nil && strings.TrimSpace(*codeState.ObservedAt) != "" {
			codeObserved = *codeState.ObservedAt
		}
		summary = buildAccountQuotaSummaryFromCodePayload(payload, &principal, codeObserved)
		summary.CheckedAt = codeObserved
	} else if oauthErr == nil && oauthUsage.Kind == "ok" && oauthUsage.Quota != nil && len(oauthUsage.Quota.Usages) > 0 {
		summary.Status = "ok"
		has5h := false
		has7d := false
		for key, w := range oauthUsage.Quota.Usages {
			normKey := key
			if key == "limit5h" {
				normKey = "limit_5h"
			} else if key == "weekly" || key == "limit7d" {
				normKey = "limit_7d"
			}
			if w.UsedRatio == nil {
				summary.Windows[normKey] = AccountQuotaWindow{Key: normKey, Status: QuotaWindowUnknown, ObservedAt: nowStr}
				continue
			}
			ratio := *w.UsedRatio
			usedPct := ratio * 100
			remPct := (1 - ratio) * 100
			if remPct < 0 {
				remPct = 0
			}
			if remPct > 100 {
				remPct = 100
			}
			var resetPtr *string
			if strings.TrimSpace(w.ResetAt) != "" {
				r := strings.TrimSpace(w.ResetAt)
				resetPtr = &r
			}
			win := AccountQuotaWindow{
				Key:              normKey,
				Status:           QuotaWindowKnown,
				UsedRatio:        &ratio,
				UsedPercent:      &usedPct,
				RemainingPercent: &remPct,
				ResetAt:          resetPtr,
				ObservedAt:       nowStr,
			}
			summary.Windows[normKey] = win
			switch normKey {
			case "limit_5h":
				has5h = true
				summary.Limit5hUsed = &usedPct
				summary.Limit5hReset = resetPtr
			case "limit_7d":
				has7d = true
				summary.Limit7dUsed = &usedPct
				summary.Limit7dReset = resetPtr
				summary.SevenDayApplicability = QuotaWindowKnown
			}
		}
		if !has7d {
			if has5h {
				summary.SevenDayApplicability = QuotaWindowNotApplicable
				summary.Windows["limit_7d"] = AccountQuotaWindow{
					Key:        "limit_7d",
					Label:      "每周窗口",
					Status:     QuotaWindowNotApplicable,
					ObservedAt: nowStr,
				}
			} else {
				summary.SevenDayApplicability = QuotaWindowUnknown
			}
		}
		if oauthWallet != nil {
			summary.Wallet = oauthWallet
		} else if haveCode && codeState.Status == "ok" && !codeState.Stale {
			walletObs := nowStr
			if codeState.Wallet != nil && codeState.Wallet.ObservedAt != nil {
				walletObs = *codeState.Wallet.ObservedAt
			} else if codeState.ObservedAt != nil {
				walletObs = *codeState.ObservedAt
			}
			summary.Wallet = accountWalletFromCodeWallet(codeState.Wallet, walletObs)
		} else {
			summary.Wallet = &AccountWalletSummary{Status: "unknown", ObservedAt: nowStr}
		}
	} else {
		if haveCode && (codeState.ErrorReason != nil && (*codeState.ErrorReason == "auth_rejected" || *codeState.ErrorReason == "local_signin_expired")) {
			summary.Status = "auth_rejected"
			summary.Error = *codeState.ErrorReason
		} else if oauthErr == nil && oauthUsage.Kind == "error" && (oauthUsage.Status == http.StatusUnauthorized || oauthUsage.Status == http.StatusForbidden) {
			summary.Status = "auth_rejected"
			summary.Error = oauthUsage.Message
		} else {
			summary.Status = "unknown"
			summary.Error = "额度数据暂不可用"
		}
		return summary, false
	}

	// Merge live /oauth/usage windows so cached CodeUsageState never masks fresher live usage or exhaustion.
	if oauthOK {
		for key, w := range oauthUsage.Quota.Usages {
			normKey := key
			if key == "limit5h" {
				normKey = "limit_5h"
			} else if key == "weekly" || key == "limit7d" {
				normKey = "limit_7d"
			}
			existing, exists := summary.Windows[normKey]
			if w.UsedRatio == nil {
				if !exists || !didLiveRefresh {
					summary.Windows[normKey] = AccountQuotaWindow{Key: normKey, Status: QuotaWindowUnknown, ObservedAt: nowStr}
				}
				continue
			}
			ratio := *w.UsedRatio
			shouldOverride := !exists || existing.Status == QuotaWindowUnknown || !didLiveRefresh
			if !shouldOverride {
				if existing.UsedRatio == nil || ratio > *existing.UsedRatio {
					shouldOverride = true
				} else if obs, parsed := parseAccountQuotaTimestamp(existing.ObservedAt); !parsed || now.After(obs) {
					shouldOverride = true
				}
			}
			if shouldOverride {
				usedPct := ratio * 100
				remPct := max(0.0, min(100.0, (1-ratio)*100))
				var resetPtr *string
				if strings.TrimSpace(w.ResetAt) != "" {
					r := strings.TrimSpace(w.ResetAt)
					resetPtr = &r
				}
				summary.Windows[normKey] = AccountQuotaWindow{
					Key: normKey, Status: QuotaWindowKnown, UsedRatio: &ratio,
					UsedPercent: &usedPct, RemainingPercent: &remPct, ResetAt: resetPtr, ObservedAt: nowStr,
				}
				if normKey == "limit_5h" {
					summary.Limit5hUsed = &usedPct
					summary.Limit5hReset = resetPtr
				} else if normKey == "limit_7d" {
					summary.Limit7dUsed = &usedPct
					summary.Limit7dReset = resetPtr
					summary.SevenDayApplicability = QuotaWindowKnown
				}
			}
		}
		if oauthWallet != nil && (summary.Wallet == nil || summary.Wallet.Status == "unknown" || !didLiveRefresh) {
			summary.Wallet = oauthWallet
		}
	}

	return summary, summary.Status == "ok"
}

func codeUsageHasExpiredReset(state quota.CodeUsageState, now time.Time) bool {
	for _, w := range state.Windows {
		if w.ResetAt != nil && strings.TrimSpace(*w.ResetAt) != "" {
			if reset, err := time.Parse(time.RFC3339, strings.TrimSpace(*w.ResetAt)); err != nil || !now.Before(reset) {
				return true
			}
		}
	}
	return false
}

func parseManagedUsageWallet(raw json.RawMessage, observedAt string) *AccountWalletSummary {
	var doc any
	if json.Unmarshal(raw, &doc) != nil {
		return nil
	}
	root, ok := doc.(map[string]any)
	if !ok {
		return nil
	}
	// Check both root and root["quota"] for boosterWallet / wallet
	var payload quota.CodeUsagePayload
	if parsed, code := quota.ParseCodeUsageReply(root); code == "" && parsed.Wallet != nil {
		payload.Wallet = parsed.Wallet
	} else if qObj, ok := root["quota"].(map[string]any); ok {
		if parsedQ, codeQ := quota.ParseCodeUsageReply(qObj); codeQ == "" && parsedQ.Wallet != nil {
			payload.Wallet = parsedQ.Wallet
		}
	}
	if payload.Wallet == nil {
		return nil
	}
	return accountWalletFromCodeWallet(payload.Wallet, observedAt)
}

func evaluateSubscriptionQuotaAdmission(summary AccountQuotaSummary, allowWallet bool, minQuotaPercent int, now time.Time) (minRemaining float64, ok bool, worstLabel string, reason string) {
	if summary.Status != "ok" {
		return 0, false, "", firstNonEmpty(summary.Error, "额度状态未知，已拒绝自动请求")
	}
	if checked, parsed := parseAccountQuotaTimestamp(summary.CheckedAt); !parsed || now.Sub(checked) > quotaFreshnessTTL {
		return 0, false, "", "额度读数已过期，需重新刷新"
	}
	if summary.SevenDayApplicability != QuotaWindowKnown && summary.SevenDayApplicability != QuotaWindowNotApplicable {
		return 0, false, "", "每周额度窗口状态未知，已拒绝自动请求"
	}
	if len(summary.Windows) == 0 {
		return 0, false, "", "未返回可用的额度窗口"
	}
	minRemaining = 100.0
	knownCount := 0
	for _, win := range summary.Windows {
		if win.Status == QuotaWindowNotApplicable {
			continue
		}
		if win.Status != QuotaWindowKnown {
			return 0, false, "", fmt.Sprintf("额度窗口 %s 状态未知，已拒绝自动请求", win.Key)
		}
		if win.ObservedAt != "" {
			if obs, parsed := parseAccountQuotaTimestamp(win.ObservedAt); !parsed || now.Sub(obs) > quotaFreshnessTTL {
				return 0, false, "", fmt.Sprintf("额度窗口 %s 观测时间已过期", win.Key)
			}
		}
		if win.ResetAt != nil && strings.TrimSpace(*win.ResetAt) != "" {
			reset, err := time.Parse(time.RFC3339, strings.TrimSpace(*win.ResetAt))
			if err != nil || !now.Before(reset) {
				return 0, false, "", fmt.Sprintf("额度窗口 %s 重置时间已到期，需实时刷新确认", win.Key)
			}
		}
		var rem float64
		switch {
		case win.RemainingPercent != nil:
			rem = *win.RemainingPercent
		case win.UsedPercent != nil:
			rem = 100.0 - *win.UsedPercent
		case win.UsedRatio != nil:
			rem = (1.0 - *win.UsedRatio) * 100.0
		default:
			return 0, false, "", fmt.Sprintf("额度窗口 %s 缺少可用余量", win.Key)
		}
		if rem < 0 {
			rem = 0
		}
		if rem > 100 {
			rem = 100
		}
		knownCount++
		if rem < minRemaining || worstLabel == "" {
			minRemaining = rem
			worstLabel = firstNonEmpty(win.Label, win.Key)
		}
	}
	if knownCount == 0 {
		return 0, false, "", "未返回有效的可用额度窗口"
	}
	if summary.Wallet == nil || summary.Wallet.Status == "" || summary.Wallet.Status == "unknown" {
		return 0, false, "", "钱包状态未知，已拒绝自动请求"
	}
	if summary.Wallet.ObservedAt != "" {
		if obs, parsed := parseAccountQuotaTimestamp(summary.Wallet.ObservedAt); !parsed || now.Sub(obs) > quotaFreshnessTTL {
			return 0, false, "", "钱包观测状态已过期，需重新刷新"
		}
	}
	if summary.Wallet.Status == "enabled" && !allowWallet {
		return 0, false, "", "wallet_unauthorized"
	}
	if summary.Wallet.Status != "disabled" && summary.Wallet.Status != "not_applicable" && !(summary.Wallet.Status == "enabled" && allowWallet) {
		return 0, false, "", "钱包状态未知，已拒绝自动请求"
	}
	if minQuotaPercent > 0 && minRemaining < float64(minQuotaPercent) {
		return minRemaining, false, worstLabel, fmt.Sprintf("剩余额度约 %.0f%%，低于阈值 %d%%", minRemaining, minQuotaPercent)
	}
	return minRemaining, true, worstLabel, ""
}

// Preserve the existing classification for both local and upstream quota messages.
func keepAliveQuotaStopReason(detail string) string {
	if strings.Contains(detail, "钱包") {
		return "wallet_unauthorized"
	}
	return "quota_low"
}

func (s *NativeService) checkIdleQuotaGuardWithOptions(ctx context.Context, settings AutomationSettings, policy ResolvedCachePolicy, principal PrincipalBinding, allowWallet, forceRefresh bool, now time.Time) (blocked bool, remaining float64, detail string) {
	if policy.ProviderType != ProviderTypeSubscription {
		return false, 0, ""
	}
	summary, ok := s.readCombinedSubscriptionQuota(ctx, principal, now, forceRefresh)
	if !ok {
		// Fail closed on network/parse/unavailable quota for subscription probes.
		return true, 0, firstNonEmpty(summary.Error, "订阅额度不可用，已暂停自动保活")
	}
	rem, admitted, _, reason := evaluateSubscriptionQuotaAdmission(summary, allowWallet, settings.IdleKeepAlive.MinQuotaPercent, now)
	if !admitted {
		if reason == "wallet_unauthorized" {
			return true, rem, "已开启按量/加油包钱包且未授权保活使用，已暂停自动保活"
		}
		return true, rem, reason
	}
	return false, rem, ""
}
