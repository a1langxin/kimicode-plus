package desktop

import (
	"context"
	"encoding/json"
	"math"
	"sort"
	"strings"
	"time"
)

func parseQuotaResetTime(raw string) (time.Time, bool) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return time.Time{}, false
	}
	if t, err := time.Parse(time.RFC3339Nano, trimmed); err == nil {
		return t, true
	}
	if t, err := time.Parse(time.RFC3339, trimmed); err == nil {
		return t, true
	}
	return time.Time{}, false
}

func windowRemainingPercent(win AccountQuotaWindow) (float64, bool) {
	if win.Status != QuotaWindowKnown {
		return 0, false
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
		return 0, false
	}
	if rem < 0 {
		rem = 0
	}
	if rem > 100 {
		rem = 100
	}
	return rem, true
}

func longTermPressureBucket(summary *AccountQuotaSummary) int {
	if summary == nil || len(summary.Windows) == 0 {
		return 0
	}
	maxUsed := 0.0
	for _, key := range []string{"limit_7d", "limit_month_total", "limit_month_code"} {
		win, ok := summary.Windows[key]
		if !ok || win.Status != QuotaWindowKnown {
			continue
		}
		rem, hasRem := windowRemainingPercent(win)
		if !hasRem {
			continue
		}
		used := 100.0 - rem
		if used > maxUsed {
			maxUsed = used
		}
	}
	switch {
	case maxUsed >= 90:
		return 3
	case maxUsed >= 75:
		return 2
	case maxUsed >= 50:
		return 1
	default:
		return 0
	}
}

func maxLongTermUsedPercent(summary *AccountQuotaSummary) (float64, bool) {
	if summary == nil || len(summary.Windows) == 0 {
		return 0, false
	}
	maxUsed := 0.0
	found := false
	for _, key := range []string{"limit_7d", "limit_month_total", "limit_month_code"} {
		win, ok := summary.Windows[key]
		if !ok || win.Status != QuotaWindowKnown {
			continue
		}
		rem, hasRem := windowRemainingPercent(win)
		if !hasRem {
			continue
		}
		found = true
		used := 100.0 - rem
		if used > maxUsed {
			maxUsed = used
		}
	}
	return maxUsed, found
}

type accountFeasibility struct {
	feasible            bool
	bottleneckRemaining float64
	bottleneckWindow    string
	blockingWindows     []AccountQuotaWindow
	walletBlocked       bool
	modelIncompatible   bool
	authRejected        bool
}

func (s *NativeService) evaluateAccountFeasibility(ctx context.Context, acc AccountSummary, row accountRow, relayState accountRelayState, req relaySelectionRequest) accountFeasibility {
	now := req.Now
	if now.IsZero() {
		now = time.Now().UTC()
	}
	if acc.Status != accountStatusReady || !acc.CredentialSaved {
		return accountFeasibility{authRejected: acc.Status == accountStatusReloginRequired}
	}
	if acc.Quota == nil || acc.Quota.Status == "auth_rejected" {
		return accountFeasibility{authRejected: acc.Quota != nil && acc.Quota.Status == "auth_rejected"}
	}
	if acc.Quota.Status != "ok" {
		return accountFeasibility{}
	}
	// Check credential revocation/absence if vault is unlocked.
	if vault := s.currentAccountVault(); vault != nil && vault.Unlocked() {
		rawSecret, err := s.getAccountSecretBytes(ctx, vault, row)
		if err != nil {
			return accountFeasibility{authRejected: true}
		}
		var secret storedKimiAccountSecret
		if json.Unmarshal(rawSecret, &secret) != nil {
			return accountFeasibility{authRejected: true}
		}
		if fields, parseErr := parseRawTokenFields(secret.RawCredential); parseErr != nil || tokenIsRevokedOrEmpty(fields) {
			return accountFeasibility{authRejected: true}
		}
	}
	// Model compatibility check against affected session model(s).
	if row.excludesManagedModel(req.RequiredModels...) {
		return accountFeasibility{modelIncompatible: true}
	}
	// Freshness TTL & Principal ownership check.
	if acc.Quota.Principal != nil && strings.TrimSpace(acc.Quota.Principal.UserID) != "" && strings.TrimSpace(acc.Quota.Principal.UserID) != acc.UserID {
		return accountFeasibility{}
	}
	checkedAt, parsed := parseAccountQuotaTimestamp(acc.Quota.CheckedAt)
	if !parsed || now.Sub(checkedAt) > quotaFreshnessTTL {
		return accountFeasibility{}
	}
	if acc.Quota.SevenDayApplicability != QuotaWindowKnown && acc.Quota.SevenDayApplicability != QuotaWindowNotApplicable {
		return accountFeasibility{}
	}
	if len(acc.Quota.Windows) == 0 {
		return accountFeasibility{}
	}
	// Wallet boundary check.
	if acc.Quota.Wallet == nil || acc.Quota.Wallet.Status == "" || acc.Quota.Wallet.Status == "unknown" {
		return accountFeasibility{walletBlocked: true}
	}
	if acc.Quota.Wallet.ObservedAt != "" {
		if obs, ok := parseAccountQuotaTimestamp(acc.Quota.Wallet.ObservedAt); !ok || now.Sub(obs) > quotaFreshnessTTL {
			return accountFeasibility{walletBlocked: true}
		}
	}
	if acc.Quota.Wallet.Status == "enabled" && !req.AllowWallet {
		return accountFeasibility{walletBlocked: true}
	}
	if acc.Quota.Wallet.Status != "disabled" && acc.Quota.Wallet.Status != "not_applicable" && !(acc.Quota.Wallet.Status == "enabled" && req.AllowWallet) {
		return accountFeasibility{walletBlocked: true}
	}
	// Backoff check.
	if bStr := relayState.BackoffUntil[acc.ID]; bStr != "" {
		if bAt, ok := parseAccountQuotaTimestamp(bStr); ok && now.Before(bAt) {
			return accountFeasibility{}
		}
	}

	u := req.NextSegmentPercent
	coldStart := req.ColdStartPercent
	if u <= 0 {
		u = 1.0
		if coldStart <= 0 && !acc.Current {
			coldStart = 0.5
		}
	}
	reqTotal := u
	if !acc.Current {
		reqTotal += coldStart
	}

	minNet := math.MaxFloat64
	worstWin := ""
	knownWindows := 0
	var blocking []AccountQuotaWindow
	hasUnknownOrExpired := false

	// Deterministic window iteration order.
	keys := make([]string, 0, len(acc.Quota.Windows))
	for k := range acc.Quota.Windows {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	for _, k := range keys {
		win := acc.Quota.Windows[k]
		if win.Status == QuotaWindowNotApplicable {
			continue
		}
		if win.Status != QuotaWindowKnown {
			hasUnknownOrExpired = true
			blocking = append(blocking, win)
			continue
		}
		if win.ObservedAt != "" {
			if obs, ok := parseAccountQuotaTimestamp(win.ObservedAt); !ok || now.Sub(obs) > quotaFreshnessTTL {
				hasUnknownOrExpired = true
				blocking = append(blocking, AccountQuotaWindow{Key: win.Key, Label: win.Label, Status: QuotaWindowUnknown})
				continue
			}
		}
		if win.ResetAt != nil && strings.TrimSpace(*win.ResetAt) != "" {
			if reset, ok := parseQuotaResetTime(*win.ResetAt); !ok || !now.Before(reset) {
				hasUnknownOrExpired = true
				blocking = append(blocking, AccountQuotaWindow{Key: win.Key, Label: win.Label, Status: QuotaWindowUnknown})
				continue
			}
		}
		rem, hasRem := windowRemainingPercent(win)
		if !hasRem {
			hasUnknownOrExpired = true
			blocking = append(blocking, AccountQuotaWindow{Key: win.Key, Label: win.Label, Status: QuotaWindowUnknown})
			continue
		}
		knownWindows++
		net := rem - req.ReservePercent
		if net+1e-9 < reqTotal {
			blocking = append(blocking, win)
		}
		if net < minNet {
			minNet = net
			worstWin = firstNonEmpty(win.Label, win.Key)
		}
	}
	if knownWindows == 0 {
		return accountFeasibility{}
	}
	if hasUnknownOrExpired || len(blocking) > 0 {
		return accountFeasibility{
			feasible:            false,
			bottleneckRemaining: minNet,
			bottleneckWindow:    worstWin,
			blockingWindows:     blocking,
		}
	}
	return accountFeasibility{
		feasible:            true,
		bottleneckRemaining: minNet,
		bottleneckWindow:    worstWin,
	}
}
