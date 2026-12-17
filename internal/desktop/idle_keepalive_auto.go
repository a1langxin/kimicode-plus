package desktop

import (
	"context"
	"encoding/json"
	"slices"
	"strings"
	"time"

	"enhancedkimi/internal/cache"
	"enhancedkimi/internal/security"
	"enhancedkimi/internal/storage"
)

func boundedAutoKeepAlivePolicy(settings AutomationSettings) (minContextTokens int64, targetCount int, maxDuration time.Duration, maxSessions int) {
	minContextTokens = int64(settings.IdleKeepAlive.AutoMinContextTokens)
	if minContextTokens < idleKeepAliveAutoMinContextFloor {
		minContextTokens = idleKeepAliveAutoMinContextFloor
	}
	maxAutoCount := settings.IdleKeepAlive.AutoMaxCount
	if maxAutoCount <= 0 {
		maxAutoCount = idleKeepAliveAutoMaxCountCap
	}
	if maxAutoCount > idleKeepAliveAutoMaxCountCap {
		maxAutoCount = idleKeepAliveAutoMaxCountCap
	}
	targetCount = maxAutoCount
	if settings.IdleKeepAlive.DefaultCount > 0 && settings.IdleKeepAlive.DefaultCount < targetCount {
		targetCount = settings.IdleKeepAlive.DefaultCount
	}
	if targetCount < 1 {
		targetCount = 1
	}
	maxDurMins := settings.IdleKeepAlive.AutoMaxDurationMinutes
	if maxDurMins <= 0 {
		maxDurMins = idleKeepAliveAutoMaxDurationCap
	}
	if maxDurMins > idleKeepAliveAutoMaxDurationCap {
		maxDurMins = idleKeepAliveAutoMaxDurationCap
	}
	maxDuration = time.Duration(maxDurMins) * time.Minute
	maxSessions = settings.IdleKeepAlive.AutoMaxSessions
	if maxSessions <= 0 {
		maxSessions = 1
	}
	if maxSessions > idleKeepAliveAutoMaxSessionsCap {
		maxSessions = idleKeepAliveAutoMaxSessionsCap
	}
	return minContextTokens, targetCount, maxDuration, maxSessions
}

func sessionContextTokens(session NativeSession, step cache.Step) int64 {
	ctxTokens := step.InputOther + step.InputCacheRead + step.InputCacheCreation
	if session.Usage != nil && session.Usage.ContextTokens > ctxTokens {
		ctxTokens = session.Usage.ContextTokens
	}
	return ctxTokens
}

func isAutoBoundedNormalStop(reason string) bool {
	switch reason {
	case "", "count_exhausted", "until_expired", "expired":
		return true
	default:
		return false
	}
}

func (s *NativeService) hasUnresolvedAutomationIntent(ctx context.Context, sessionID, leaseID, mode string) bool {
	if s == nil || s.db == nil || strings.TrimSpace(sessionID) == "" {
		return false
	}
	rows, err := s.db.QueryContext(ctx, `SELECT kind,state,result,guard_json FROM automation_intents WHERE session_id=? AND state IN ('pending','acknowledged','sent','unknown','unconfirmed') ORDER BY created_at DESC,rowid DESC LIMIT 50`, sessionID)
	if err != nil {
		return true // fail closed on DB error
	}
	defer rows.Close()
	for rows.Next() {
		var kind, state, resultRaw, guardRaw string
		if rows.Scan(&kind, &state, &resultRaw, &guardRaw) != nil {
			return true
		}
		if state == "pending" || state == "acknowledged" || state == "sent" {
			return true
		}
		if kind != "idle_keepalive" {
			return true
		}
		receipt, _ := parseAutomationIntentReceipt(resultRaw)
		var guard automationIntentGuard
		_ = json.Unmarshal([]byte(guardRaw), &guard)
		intentLease := firstNonEmpty(receipt.LeaseID, guard.LeaseID)
		if mode != IdleModeCount || strings.TrimSpace(leaseID) == "" || intentLease == "" || intentLease == leaseID {
			return true
		}
	}
	return rows.Err() != nil
}

func (s *NativeService) authorizeSingleAutoKeepAliveLease(
	ctx context.Context,
	settings AutomationSettings,
	id string,
	snapshot automationSnapshot,
	step cache.Step,
	store *cache.Store,
	now time.Time,
	persistStop bool,
) (sessionKeepAliveRecord, bool) {
	if !settings.IdleKeepAlive.Enabled || s.isSafe() || s.isAutomationPausedForSwitch() || s.isSessionRecoveryOwned(settings, id) {
		return sessionKeepAliveRecord{}, false
	}
	s.idleStateMu.Lock()
	record, err := s.loadSessionKeepAlive(ctx, id)
	s.idleStateMu.Unlock()
	if err != nil || record.Mode == IdleModeOff || strings.TrimSpace(record.LeaseID) != "" {
		return record, false
	}
	original := record
	s.observeRealStep(ctx, &record, step)
	prevBinding, hasPrevBinding := parseKeepAliveLeaseBinding(record.BindingJSON)
	isPinned := hasPrevBinding && prevBinding.Pinned
	if settings.IdleKeepAlive.PinnedOnly && !isPinned {
		return record, false
	}
	if record.Mode != IdleModeDefault || strings.TrimSpace(record.LeaseID) != "" || strings.TrimSpace(record.StoppedReason) != "" {
		return record, false
	}
	if hasPrevBinding && isAutomaticKeepAlive(prevBinding) && prevBinding.AnchorTurnID != "" {
		if step.TurnID == "" || step.TurnID == prevBinding.AnchorTurnID {
			return record, false
		}
	}
	minCtx, targetCount, maxDuration, maxSessions := boundedAutoKeepAlivePolicy(settings)
	leaseSource := "auto_bounded"
	if isPinned {
		pinnedMins := pinnedKeepAliveMinutes(prevBinding)
		targetCount = keepAliveCountForDuration(pinnedMins)
		maxDuration = time.Duration(pinnedMins) * time.Minute
		leaseSource = "pinned_auto"
	} else if sessionContextTokens(snapshot.session, step) < minCtx {
		return record, false
	}
	if s.hasUnresolvedAutomationIntent(ctx, id, record.LeaseID, record.Mode) {
		return record, false
	}
	if !isPinned && len(s.activeAutoKeepAliveLeaseIDs(ctx, now)) >= maxSessions {
		return record, false
	}
	policy := s.resolveSessionPolicy(ctx, snapshot, step, store, now)
	capacityOK, _, effectiveLimit, capacityReason := checkKeepAliveCapacityMargin(snapshot.session, step, s.cachedOfficialConfig(ctx, now), policy.Model, keepAliveLeaseBinding{})
	decision := decideIdleKeepAlive(record, policy, now, targetCount, capacityOK, capacityReason)
	if !decision.warm || decision.reason != "" {
		if persistStop {
			record.StoppedReason, record.StoppedDetail = decision.reason, decision.detail
			if record != original {
				s.saveKeepAliveChange(ctx, original, record, now)
			}
		}
		return record, false
	}
	loaded, err := s.readSession(ctx, id)
	if err != nil {
		return record, false
	}
	fresh := snapshotFromCache(loaded)
	if sessionIsArchivedOrDone(fresh.session) || idleKeepAliveBlocked(fresh, s.automationLive(ctx, fresh)) || !fresh.goalKnown || len(loaded.turns) == 0 || s.isAutomationPausedForSwitch() {
		return record, false
	}
	if snapshot.session.UpdatedAt != fresh.session.UpdatedAt || snapshot.session.Model != fresh.session.Model {
		return record, false
	}
	lastTurn := loaded.turns[len(loaded.turns)-1]
	if lastTurn.Error != nil || fresh.quota ||
		strings.EqualFold(lastTurn.Status, "running") || strings.EqualFold(lastTurn.Status, "in_progress") ||
		strings.EqualFold(lastTurn.Status, "failed") || strings.EqualFold(lastTurn.Status, "error") ||
		strings.EqualFold(fresh.session.LastTurnReason, "failed") {
		return record, false
	}
	freshCapOK, _, freshLimit, freshCapReason := checkKeepAliveCapacityMargin(fresh.session, step, s.cachedOfficialConfig(ctx, now), policy.Model, keepAliveLeaseBinding{})
	if !freshCapOK {
		if persistStop {
			stopped := record
			stopped.StoppedReason = "context_limit"
			stopped.StoppedDetail = freshCapReason
			s.saveKeepAliveChange(ctx, original, stopped, now)
			return stopped, false
		}
		return record, false
	}
	if freshLimit > 0 {
		effectiveLimit = freshLimit
	}
	liveBinding, principalOK, principalErr := s.resolveLivePrincipalBinding(ctx)
	if policy.ProviderType == ProviderTypeSubscription && (principalErr != nil || !principalOK) {
		return record, false
	}
	if low, _, detail := s.checkIdleQuotaGuardWithOptions(ctx, settings, policy, liveBinding, false, true, now); low {
		if persistStop {
			stopped := record
			stopped.StoppedReason = keepAliveQuotaStopReason(detail)
			stopped.StoppedDetail = detail
			anchorTurnID := firstNonEmpty(step.TurnID, lastTurn.TurnID)
			if encoded, encErr := json.Marshal(keepAliveLeaseBinding{
				Principal:             liveBinding,
				LeaseSource:           leaseSource,
				ModelID:               policy.Model,
				AllowWallet:           false,
				CreatedAt:             storage.SortableTime(now),
				AnchorTurnID:          anchorTurnID,
				AnchorAt:              record.AnchorAt,
				Pinned:                isPinned,
				PinnedDurationMinutes: prevBinding.PinnedDurationMinutes,
			}); encErr == nil {
				stopped.BindingJSON = string(encoded)
			}
			s.saveKeepAliveChange(ctx, original, stopped, now)
			return stopped, false
		}
		return record, false
	}
	if !isPinned && len(s.activeAutoKeepAliveLeaseIDs(ctx, now)) >= maxSessions {
		return record, false
	}
	anchorTurnID := firstNonEmpty(step.TurnID, lastTurn.TurnID)
	maxCtx := resolveEffectiveModelContextLimit(fresh.session, s.cachedOfficialConfig(ctx, now), policy.Model, keepAliveLeaseBinding{})
	if maxCtx <= 0 {
		maxCtx = effectiveLimit
	}
	encodedBinding, encErr := json.Marshal(keepAliveLeaseBinding{
		Principal:             liveBinding,
		LeaseSource:           leaseSource,
		ModelID:               policy.Model,
		MaxContextTokens:      maxCtx,
		AllowWallet:           false,
		CreatedAt:             storage.SortableTime(now),
		AnchorTurnID:          anchorTurnID,
		AnchorAt:              record.AnchorAt,
		Pinned:                isPinned,
		PinnedDurationMinutes: prevBinding.PinnedDurationMinutes,
	})
	if encErr != nil {
		return record, false
	}
	leased := record
	leased.Mode = IdleModeCount
	leased.TargetCount = targetCount
	leased.LeaseID = "lease_" + security.Random()[:16]
	leased.UntilAt = storage.SortableTime(now.Add(maxDuration))
	leased.BindingJSON = string(encodedBinding)
	leased.UsedCount = 0
	leased.Misses = 0
	leased.SpentTokens = 0
	leased.RetryAt = ""
	leased.LastPrompt = ""
	leased.LastResult = ""
	leased.LastNote = ""
	leased.StoppedReason = ""
	leased.StoppedDetail = ""
	if !s.saveKeepAliveChange(ctx, original, leased, now) {
		return record, false
	}
	return leased, true
}

func (s *NativeService) authorizeBoundedAutoKeepAliveLeases(ctx context.Context, settings AutomationSettings, now time.Time) {
	s.authorizeBoundedAutoKeepAliveLeasesWithPrefetch(ctx, settings, now, nil)
}

func (s *NativeService) authorizeBoundedAutoKeepAliveLeasesWithPrefetch(ctx context.Context, settings AutomationSettings, now time.Time, prefetch *automationTickPrefetch) {
	if prefetch != nil {
		prefetch.autoAuthorized = true
	}
	if !settings.IdleKeepAlive.Enabled || s.isSafe() || s.isAutomationPausedForSwitch() {
		return
	}
	store := s.initializedCacheStore()
	if store == nil {
		return
	}
	minCtx, _, _, maxSessions := boundedAutoKeepAlivePolicy(settings)
	var activeAuto map[string]bool
	if prefetch != nil && prefetch.activeAutoIDs != nil {
		activeAuto = prefetch.activeAutoIDs
	} else {
		activeAuto = s.activeAutoKeepAliveLeaseIDs(ctx, now)
	}
	if len(activeAuto) >= maxSessions {
		return
	}
	type autoCandidate struct {
		id           string
		snapshot     automationSnapshot
		step         cache.Step
		ctxTokens    int64
		lastActivity time.Time
	}
	var candidates []autoCandidate
	for _, id := range s.automationSessionIDs() {
		if s.isSessionRecoveryOwned(settings, id) {
			continue
		}
		snapshot, ok := s.automationSnapshot(id)
		if !ok || sessionIsArchivedOrDone(snapshot.session) || idleKeepAliveBlocked(snapshot, prefetch.liveFor(ctx, s, snapshot)) {
			continue
		}
		record, err := prefetch.recordFor(ctx, s, id)
		if err != nil || record.Mode == IdleModeOff || strings.TrimSpace(record.LeaseID) != "" {
			continue
		}
		prevBinding, hasPrevBinding := parseKeepAliveLeaseBinding(record.BindingJSON)
		isPinned := hasPrevBinding && prevBinding.Pinned
		if settings.IdleKeepAlive.PinnedOnly && !isPinned {
			continue
		}
		step, _, stepErr := prefetch.lastStepFor(ctx, store, id)
		if stepErr != nil {
			continue
		}
		ctxTokens := sessionContextTokens(snapshot.session, step)
		if !isPinned && ctxTokens < minCtx {
			continue
		}
		s.observeRealStep(ctx, &record, step)
		if record.Mode != IdleModeDefault || strings.TrimSpace(record.LeaseID) != "" || strings.TrimSpace(record.StoppedReason) != "" {
			continue
		}
		if hasPrevBinding && isAutomaticKeepAlive(prevBinding) && prevBinding.AnchorTurnID != "" {
			if step.TurnID == "" || step.TurnID == prevBinding.AnchorTurnID {
				continue
			}
		}
		policy := s.resolveSessionPolicy(ctx, snapshot, step, store, now)
		lastReq := parseSortableOrRFC3339(record.LastRequestAt)
		elapsed := now.Sub(lastReq)
		if lastReq.IsZero() || elapsed < 0 || elapsed >= time.Duration(policy.WindowMinutes)*time.Minute {
			continue
		}
		candidates = append(candidates, autoCandidate{
			id:           id,
			snapshot:     snapshot,
			step:         step,
			ctxTokens:    ctxTokens,
			lastActivity: maxTime(snapshot.lastActivity, step.At),
		})
	}
	slices.SortFunc(candidates, func(a, b autoCandidate) int {
		if a.ctxTokens != b.ctxTokens {
			if b.ctxTokens > a.ctxTokens {
				return 1
			}
			return -1
		}
		if !a.lastActivity.Equal(b.lastActivity) {
			if b.lastActivity.After(a.lastActivity) {
				return 1
			}
			return -1
		}
		return strings.Compare(a.id, b.id)
	})
	for _, cand := range candidates {
		if len(activeAuto) >= maxSessions {
			break
		}
		if leased, ok := s.authorizeSingleAutoKeepAliveLease(ctx, settings, cand.id, cand.snapshot, cand.step, store, now, true); ok {
			activeAuto[cand.id] = true
			if prefetch != nil && prefetch.records != nil {
				prefetch.records[cand.id] = leased
			}
		}
	}
}
