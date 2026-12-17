package desktop

import (
	"context"
	"encoding/json"
	"math"
	"slices"
	"sort"
	"strings"
	"time"

	"enhancedkimi/internal/storage"
)

type RelayCandidate struct {
	AccountID              string  `json:"accountId"`
	UserID                 string  `json:"userId"`
	Label                  string  `json:"label"`
	NewActivePenalty       int     `json:"newActivePenalty"`
	UserPriority           int     `json:"userPriority"`
	LongTermPressureBucket int     `json:"longTermPressureBucket"`
	NetExecutableWork      float64 `json:"netExecutableWork"`
	BottleneckRemaining    float64 `json:"bottleneckRemaining"`
	BottleneckWindow       string  `json:"bottleneckWindow,omitempty"`
}

type RelayWaitTarget struct {
	Available      bool   `json:"available"`
	Known          bool   `json:"known"`
	AccountID      string `json:"accountId,omitempty"`
	UserID         string `json:"userId,omitempty"`
	Label          string `json:"label,omitempty"`
	WaitUntil      string `json:"waitUntil,omitempty"`
	BlockingWindow string `json:"blockingWindow,omitempty"`
	Reason         string `json:"reason,omitempty"`
	NeedsRefresh   bool   `json:"needsRefresh,omitempty"`
}

type RelaySelectionResult struct {
	KeepCurrent     bool             `json:"keepCurrent"`
	Trigger         string           `json:"trigger,omitempty"`
	Selected        *RelayCandidate  `json:"selected,omitempty"`
	Candidates      []RelayCandidate `json:"candidates"`
	WaitTarget      *RelayWaitTarget `json:"waitTarget,omitempty"`
	LockedAccountID string           `json:"lockedAccountId,omitempty"`
	ExcludedByEvent []string         `json:"excludedByEvent,omitempty"`
}

type accountRelayState struct {
	Priorities       map[string]int      `json:"priorities,omitempty"`
	BackoffUntil     map[string]string   `json:"backoffUntil,omitempty"`
	LockedAccountID  string              `json:"lockedAccountId,omitempty"`
	LockedReason     string              `json:"lockedReason,omitempty"`
	LockedAt         string              `json:"lockedAt,omitempty"`
	AttemptedByEvent map[string][]string `json:"attemptedByEvent,omitempty"`
}

type relaySelectionRequest struct {
	RequiredModels        []string
	RequiredContextTokens int64
	AllowWallet           bool
	ReservePercent        float64
	NextSegmentPercent    float64
	ColdStartPercent      float64
	LongTermBudgetBand    float64
	Trigger               string
	EventKey              string
	Now                   time.Time
}

const accountRelayStateKey = "account_relay_state"

func (s *NativeService) loadAccountRelayState(ctx context.Context) accountRelayState {
	state := accountRelayState{
		Priorities:       map[string]int{},
		BackoffUntil:     map[string]string{},
		AttemptedByEvent: map[string][]string{},
	}
	if s == nil || s.db == nil {
		return state
	}
	var raw string
	if err := s.db.QueryRowContext(ctx, `SELECT data FROM native_state WHERE key=?`, accountRelayStateKey).Scan(&raw); err != nil {
		return state
	}
	_ = json.Unmarshal([]byte(raw), &state)
	if state.Priorities == nil {
		state.Priorities = map[string]int{}
	}
	if state.BackoffUntil == nil {
		state.BackoffUntil = map[string]string{}
	}
	if state.AttemptedByEvent == nil {
		state.AttemptedByEvent = map[string][]string{}
	}
	return state
}

func (s *NativeService) saveAccountRelayState(ctx context.Context, state accountRelayState) error {
	if s == nil || s.db == nil {
		return nil
	}
	if len(state.AttemptedByEvent) > 64 {
		keys := make([]string, 0, len(state.AttemptedByEvent))
		for k := range state.AttemptedByEvent {
			keys = append(keys, k)
		}
		sort.Strings(keys)
		for _, k := range keys[:len(keys)-64] {
			delete(state.AttemptedByEvent, k)
		}
	}
	encoded, err := json.Marshal(state)
	if err != nil {
		return err
	}
	_, err = s.db.ExecContext(ctx, `INSERT INTO native_state(key,data) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET data=excluded.data`, accountRelayStateKey, string(encoded))
	return err
}

func (s *NativeService) setAccountPriority(ctx context.Context, accountID string, priority int) error {
	s.accountMu.Lock()
	defer s.accountMu.Unlock()
	state := s.loadAccountRelayState(ctx)
	state.Priorities[accountID] = priority
	return s.saveAccountRelayState(ctx, state)
}

func (s *NativeService) lockRelayAccount(ctx context.Context, accountID, reason string, now time.Time) error {
	s.accountMu.Lock()
	defer s.accountMu.Unlock()
	state := s.loadAccountRelayState(ctx)
	state.LockedAccountID = accountID
	state.LockedReason = reason
	state.LockedAt = storage.SortableTime(now.UTC())
	return s.saveAccountRelayState(ctx, state)
}

func (s *NativeService) recordRecoveryEventAttempt(ctx context.Context, eventKey, accountID string) error {
	if strings.TrimSpace(eventKey) == "" || strings.TrimSpace(accountID) == "" {
		return nil
	}
	s.accountMu.Lock()
	defer s.accountMu.Unlock()
	state := s.loadAccountRelayState(ctx)
	if !slices.Contains(state.AttemptedByEvent[eventKey], accountID) {
		state.AttemptedByEvent[eventKey] = append(state.AttemptedByEvent[eventKey], accountID)
	}
	return s.saveAccountRelayState(ctx, state)
}

func (s *NativeService) computeRelayWaitTarget(accounts []AccountSummary, rowsByID map[string]accountRow, relayState accountRelayState, req relaySelectionRequest) *RelayWaitTarget {
	now := req.Now
	if now.IsZero() {
		now = time.Now().UTC()
	}
	var bestAcc *AccountSummary
	var bestTime time.Time
	var bestWindow string

	for i := range accounts {
		acc := &accounts[i]
		if acc.Status == accountStatusReloginRequired || !acc.CredentialSaved || acc.Quota == nil || acc.Quota.Status == "auth_rejected" || acc.Quota.Status != "ok" {
			continue
		}
		if acc.Quota.Wallet == nil || acc.Quota.Wallet.Status == "unknown" || (acc.Quota.Wallet.Status == "enabled" && !req.AllowWallet) {
			continue
		}
		if rowsByID[acc.ID].excludesManagedModel(req.RequiredModels...) {
			continue
		}

		// Compute t_i = max_{w in blockingWindows(i)} t_{i,w}
		var maxReset time.Time
		var maxWindow string
		definite := true
		hasBlocking := false

		if bStr := relayState.BackoffUntil[acc.ID]; bStr != "" {
			if bAt, ok := parseAccountQuotaTimestamp(bStr); ok && now.Before(bAt) {
				hasBlocking = true
				if maxReset.IsZero() || bAt.After(maxReset) {
					maxReset = bAt
					maxWindow = "backoff"
				}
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
				definite = false
				break
			}
			rem, hasRem := windowRemainingPercent(win)
			if !hasRem {
				definite = false
				break
			}
			var reset time.Time
			var hasValidFutureReset bool
			if win.ResetAt != nil && strings.TrimSpace(*win.ResetAt) != "" {
				if r, ok := parseQuotaResetTime(*win.ResetAt); ok && now.Before(r) {
					reset = r
					hasValidFutureReset = true
				} else {
					// Expired or unparseable ResetAt: cannot promise recovery time without refresh.
					definite = false
					break
				}
			}
			isBlocking := (rem - req.ReservePercent + 1e-9) < reqTotal
			if isBlocking {
				hasBlocking = true
				if !hasValidFutureReset {
					// Missing ResetAt on a blocking window -> cannot promise recovery time.
					definite = false
					break
				}
				if maxReset.IsZero() || reset.After(maxReset) {
					maxReset = reset
					maxWindow = firstNonEmpty(win.Label, win.Key)
				}
			}
		}
		if !definite || !hasBlocking || maxReset.IsZero() {
			continue
		}
		if bestAcc == nil || maxReset.Before(bestTime) || (maxReset.Equal(bestTime) && acc.ID < bestAcc.ID) {
			bestAcc = acc
			bestTime = maxReset
			bestWindow = maxWindow
		}
	}

	if bestAcc == nil {
		return &RelayWaitTarget{
			Available: false,
			Known:     false,
			Reason:    "所有账号均不可用且缺少明确的重置时间（或需要重新登录）",
		}
	}
	return &RelayWaitTarget{
		Available:      true,
		Known:          true,
		AccountID:      bestAcc.ID,
		UserID:         bestAcc.UserID,
		Label:          bestAcc.Label,
		WaitUntil:      storage.SortableTime(bestTime.UTC()),
		BlockingWindow: bestWindow,
		NeedsRefresh:   true,
	}
}

func (s *NativeService) selectRelayAccount(ctx context.Context, accounts []AccountSummary, rowsByID map[string]accountRow, req relaySelectionRequest) RelaySelectionResult {
	now := req.Now
	if now.IsZero() {
		now = time.Now().UTC()
		req.Now = now
	}
	relayState := s.loadAccountRelayState(ctx)
	excludedSet := map[string]bool{}
	var excludedList []string
	if req.EventKey != "" {
		for _, id := range relayState.AttemptedByEvent[req.EventKey] {
			excludedSet[id] = true
			excludedList = append(excludedList, id)
		}
	}

	var currentAcc *AccountSummary
	for i := range accounts {
		if accounts[i].Current {
			currentAcc = &accounts[i]
			break
		}
	}

	trigger := strings.TrimSpace(req.Trigger)
	if currentAcc != nil && trigger == "" && req.LongTermBudgetBand > 0 {
		if maxLT, ok := maxLongTermUsedPercent(currentAcc.Quota); ok && maxLT >= req.LongTermBudgetBand {
			trigger = "long_term_budget"
		}
	}

	var candidates []RelayCandidate
	var currentCandidate *RelayCandidate
	for i := range accounts {
		acc := accounts[i]
		if excludedSet[acc.ID] {
			continue
		}
		row := rowsByID[acc.ID]
		feas := s.evaluateAccountFeasibility(ctx, acc, row, relayState, req)
		if !feas.feasible {
			continue
		}
		newPenalty := 1
		if acc.Current {
			newPenalty = 0
		}
		coldStart := req.ColdStartPercent
		if req.NextSegmentPercent <= 0 && coldStart <= 0 && !acc.Current {
			coldStart = 0.5
		}
		netWork := feas.bottleneckRemaining
		if !acc.Current {
			netWork -= coldStart
		}
		cand := RelayCandidate{
			AccountID:              acc.ID,
			UserID:                 acc.UserID,
			Label:                  acc.Label,
			NewActivePenalty:       newPenalty,
			UserPriority:           relayState.Priorities[acc.ID],
			LongTermPressureBucket: longTermPressureBucket(acc.Quota),
			NetExecutableWork:      netWork,
			BottleneckRemaining:    feas.bottleneckRemaining,
			BottleneckWindow:       feas.bottleneckWindow,
		}
		if acc.Current {
			copied := cand
			currentCandidate = &copied
		}
		// On explicit trigger against current (auth_failure / quota_exhausted / cannot_fit / user_initiated),
		// do not pick current again unless long_term_budget only suggests switching if an alternate is better.
		if acc.Current && (trigger == "auth_failure" || trigger == "quota_exhausted" || trigger == "cannot_fit" || trigger == "user_initiated") {
			continue
		}
		candidates = append(candidates, cand)
	}

	// Keep current account if no explicit switch trigger and current is feasible (or locked without trigger).
	if currentCandidate != nil && trigger == "" {
		return RelaySelectionResult{
			KeepCurrent:     true,
			Selected:        currentCandidate,
			Candidates:      append([]RelayCandidate{*currentCandidate}, filterNonCurrentCandidates(candidates)...),
			LockedAccountID: relayState.LockedAccountID,
			ExcludedByEvent: excludedList,
		}
	}

	// Stable lexicographic sort:
	// (newActivePenalty_i, userPriority_i, longTermPressureBucket_i, -netExecutableWork_i, account.ID)
	sort.Slice(candidates, func(i, j int) bool {
		a, b := candidates[i], candidates[j]
		if a.NewActivePenalty != b.NewActivePenalty {
			return a.NewActivePenalty < b.NewActivePenalty
		}
		if a.UserPriority != b.UserPriority {
			return a.UserPriority < b.UserPriority
		}
		if a.LongTermPressureBucket != b.LongTermPressureBucket {
			return a.LongTermPressureBucket < b.LongTermPressureBucket
		}
		if math.Abs(a.NetExecutableWork-b.NetExecutableWork) > 1e-6 {
			return a.NetExecutableWork > b.NetExecutableWork
		}
		return a.AccountID < b.AccountID
	})

	if len(candidates) > 0 {
		best := candidates[0]
		return RelaySelectionResult{
			KeepCurrent:     best.NewActivePenalty == 0,
			Trigger:         trigger,
			Selected:        &best,
			Candidates:      candidates,
			LockedAccountID: relayState.LockedAccountID,
			ExcludedByEvent: excludedList,
		}
	}

	waitTarget := s.computeRelayWaitTarget(accounts, rowsByID, relayState, req)
	return RelaySelectionResult{
		KeepCurrent:     false,
		Trigger:         trigger,
		Candidates:      []RelayCandidate{},
		WaitTarget:      waitTarget,
		LockedAccountID: relayState.LockedAccountID,
		ExcludedByEvent: excludedList,
	}
}

func filterNonCurrentCandidates(items []RelayCandidate) []RelayCandidate {
	out := make([]RelayCandidate, 0, len(items))
	for _, item := range items {
		if item.NewActivePenalty != 0 {
			out = append(out, item)
		}
	}
	return out
}
