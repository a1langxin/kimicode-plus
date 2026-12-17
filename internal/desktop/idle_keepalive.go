package desktop

import (
	"context"
	"encoding/json"
	"strings"
	"time"

	"enhancedkimi/internal/cache"
	"enhancedkimi/internal/storage"
)

const (
	ProviderTypeSubscription = "subscription"
	ProviderTypeOpenPlatform = "open_platform"
	ProviderTypeOther        = "other"

	IdleModeDefault = "default"
	IdleModeOff     = "off"
	IdleModeCount   = "count"

	KeepAliveStateDisabled = "disabled"
	KeepAliveStateActive   = "keeping_alive"
	KeepAliveStateStopped  = "stopped"
)

func (s *NativeService) isIdleKeepAliveProtecting(ctx context.Context, settings AutomationSettings, id string, now time.Time) bool {
	return s.isIdleKeepAliveProtectingWithPrefetch(ctx, settings, id, now, nil)
}

func (s *NativeService) isIdleKeepAliveProtectingWithPrefetch(ctx context.Context, settings AutomationSettings, id string, now time.Time, prefetch *automationTickPrefetch) bool {
	if s.isIdleKeepAliveInFlight(id) {
		return true
	}
	record, err := prefetch.recordFor(ctx, s, id)
	enabled, limit := effectiveIdleConfig(settings, record)
	if err != nil || !enabled {
		return false
	}
	snapshot, ok := s.automationSnapshot(id)
	if !ok || sessionIsArchivedOrDone(snapshot.session) || idleKeepAliveBlocked(snapshot, prefetch.liveFor(ctx, s, snapshot)) {
		return false
	}
	store := s.initializedCacheStore()
	if store == nil {
		return false
	}
	step, _, err := prefetch.lastStepFor(ctx, store, id)
	if err != nil {
		return false
	}
	s.observeRealStep(ctx, &record, step)
	leaseBinding, _ := parseKeepAliveLeaseBinding(record.BindingJSON)
	enabled, limit = effectiveIdleConfig(settings, record)
	if !enabled {
		return false
	}
	if record.Mode == IdleModeDefault {
		minCtx, _, _, maxSessions := boundedAutoKeepAlivePolicy(settings)
		if (!leaseBinding.Pinned && sessionContextTokens(snapshot.session, step) < minCtx) || record.StoppedReason != "" {
			return false
		}
		if isAutomaticKeepAlive(leaseBinding) && leaseBinding.AnchorTurnID != "" &&
			(step.TurnID == "" || step.TurnID == leaseBinding.AnchorTurnID) {
			return false
		}
		var activeAutoCount int
		if prefetch != nil && prefetch.activeAutoIDs != nil {
			activeAutoCount = len(prefetch.activeAutoIDs)
		} else {
			activeAutoCount = len(s.activeAutoKeepAliveLeaseIDs(ctx, now))
		}
		if activeAutoCount >= maxSessions {
			return false
		}
		if leaseBinding.Pinned {
			limit = keepAliveCountForDuration(pinnedKeepAliveMinutes(leaseBinding))
		}
	}
	policy := s.resolveSessionPolicy(ctx, snapshot, step, store, now)
	capacityOK, _, _, capacityReason := checkKeepAliveCapacityMargin(snapshot.session, step, s.cachedOfficialConfig(ctx, now), policy.Model, leaseBinding)
	decision := decideIdleKeepAlive(record, policy, now, limit, capacityOK, capacityReason)
	return record.StoppedReason != "quota_low" && decision.warm
}

const idleKeepAliveRetryDelay = 30 * time.Second

type idleKeepAliveJob struct {
	intentID      string
	leaseID       string
	sessionID     string
	preLastTurnID string
	message       string
	userMessageID string
	cwd           string
	priorStep     cache.Step
	before        sessionKeepAliveRecord
	estimate      int64
	actualTokens  int64
	settledUsage  *automationIntentUsage
	sentAt        time.Time
	sendNote      string
	binding       PrincipalBinding
}

func (s *NativeService) runIdleKeepAliveOnce(ctx context.Context, settings AutomationSettings, id string, now time.Time) (nextAt time.Time) {
	return s.runIdleKeepAliveOnceWithPrefetch(ctx, settings, id, now, nil)
}

func (s *NativeService) runIdleKeepAliveOnceWithPrefetch(ctx context.Context, settings AutomationSettings, id string, now time.Time, prefetch *automationTickPrefetch) (nextAt time.Time) {
	s.idleRunMu.Lock()
	defer s.idleRunMu.Unlock()
	if s.isAutomationPausedForSwitch() || s.isSessionRecoveryOwned(settings, id) {
		return
	}
	if s.isIdleKeepAliveInFlight(id) {
		return now.Add(automationScanInterval)
	}
	record, err := prefetch.recordFor(ctx, s, id)
	enabled, limit := effectiveIdleConfig(settings, record)
	if err != nil || !enabled {
		return
	}
	snapshot, ok := s.automationSnapshot(id)
	if !ok || sessionIsArchivedOrDone(snapshot.session) || idleKeepAliveBlocked(snapshot, prefetch.liveFor(ctx, s, snapshot)) {
		return
	}
	store, err := s.cacheStore()
	if err != nil {
		return
	}
	if prefetch == nil {
		if _, err = store.Scan(ctx, now, false); err != nil {
			return
		}
		s.reconcilePendingProbeUsage(ctx, now)
	}
	step, _, err := prefetch.lastStepFor(ctx, store, id)
	if err != nil {
		return
	}
	if record.Mode == IdleModeDefault {
		if prefetch != nil && prefetch.autoAuthorized {
			return
		}
		if leased, authorized := s.authorizeSingleAutoKeepAliveLease(ctx, settings, id, snapshot, step, store, now, true); authorized {
			record = leased
			limit = leased.TargetCount
		} else {
			return
		}
	}
	original := record
	s.observeRealStep(ctx, &record, step)
	policy := s.resolveSessionPolicy(ctx, snapshot, step, store, now)
	leaseBinding, hasLeaseBinding := parseKeepAliveLeaseBinding(record.BindingJSON)
	capacityOK, _, _, capacityReason := checkKeepAliveCapacityMargin(snapshot.session, step, s.cachedOfficialConfig(ctx, now), policy.Model, leaseBinding)
	decision := decideIdleKeepAlive(record, policy, now, limit, capacityOK, capacityReason)
	if record.StoppedReason == "quota_low" {
		return
	}
	record.StoppedReason, record.StoppedDetail = decision.reason, decision.detail
	if isKeepAliveTerminalStop(decision.reason) && record.Mode == IdleModeCount {
		record.LeaseID = ""
	}
	if record != original && !s.saveKeepAliveChange(ctx, original, record, now) {
		return
	}
	if !decision.due {
		if !decision.warm {
			return
		}
		lastRequest := parseSortableOrRFC3339(record.LastRequestAt)
		intervalAt := lastRequest.Add(time.Duration(policy.IntervalMinutes) * time.Minute)
		expiresAt := lastRequest.Add(time.Duration(policy.WindowMinutes) * time.Minute)
		if retryAt := parseSortableOrRFC3339(record.RetryAt); retryAt.After(intervalAt) && decision.reason != "count_exhausted" {
			intervalAt = retryAt
		}
		if intervalAt.Before(expiresAt) {
			return intervalAt
		}
		return expiresAt
	}
	nextAt = now.Add(automationScanInterval)

	// Prepare phase (NO automationMu, NO automationCommitWG).
	if s.hasUnresolvedAutomationIntent(ctx, id, record.LeaseID, record.Mode) {
		return
	}
	loaded, err := s.readSession(ctx, id)
	if err != nil {
		s.deferIdleKeepAlive(ctx, record, "暂时无法读取会话，稍后重试", now)
		return now.Add(idleKeepAliveRetryDelay)
	}
	fresh := snapshotFromCache(loaded)
	if sessionIsArchivedOrDone(fresh.session) || idleKeepAliveBlocked(fresh, s.automationLive(ctx, fresh)) || len(loaded.turns) == 0 || s.isAutomationPausedForSwitch() {
		return
	}
	if !fresh.goalKnown {
		s.deferIdleKeepAlive(ctx, record, "暂时无法确认目标状态，稍后重试", now)
		return now.Add(idleKeepAliveRetryDelay)
	}
	if snapshot.session.UpdatedAt != fresh.session.UpdatedAt || snapshot.session.Model != fresh.session.Model {
		return
	}
	lastTurn := loaded.turns[len(loaded.turns)-1]
	if lastTurn.Error != nil || fresh.quota ||
		strings.EqualFold(lastTurn.Status, "running") || strings.EqualFold(lastTurn.Status, "in_progress") ||
		strings.EqualFold(lastTurn.Status, "failed") || strings.EqualFold(lastTurn.Status, "error") ||
		strings.EqualFold(fresh.session.LastTurnReason, "failed") {
		return
	}
	freshCapOK, _, _, freshCapReason := checkKeepAliveCapacityMargin(fresh.session, step, s.cachedOfficialConfig(ctx, now), policy.Model, leaseBinding)
	if !freshCapOK {
		s.stopIdleKeepAliveBeforeSend(ctx, record, "context_limit", freshCapReason, now)
		return
	}
	estimate := keepAliveTokenEstimate(fresh.session, step)
	liveBinding, principalOK, principalErr := s.resolveLivePrincipalBinding(ctx)
	if policy.ProviderType == ProviderTypeSubscription && (principalErr != nil || !principalOK) {
		s.deferIdleKeepAlive(ctx, record, "暂时无法核实当前订阅账号身份，稍后重试", now)
		return now.Add(idleKeepAliveRetryDelay)
	}
	if hasLeaseBinding && record.LeaseID != "" && !SameExecutionBinding(leaseBinding.Principal, liveBinding) {
		s.stopIdleKeepAliveBeforeSend(ctx, record, "binding_changed", "账号或工作区绑定已变化，原保活租约已失效", now)
		return
	}
	if low, _, detail := s.checkIdleQuotaGuardWithOptions(ctx, settings, policy, liveBinding, leaseBinding.AllowWallet, false, now); low {
		s.stopIdleKeepAliveBeforeSend(ctx, record, keepAliveQuotaStopReason(detail), detail, now)
		return
	}
	latest, ok := s.automationSnapshot(id)
	if !ok || latest.revision != snapshot.revision || idleKeepAliveBlocked(latest, s.automationLive(ctx, latest)) {
		return
	}

	// Commit phase: enter barrier, acquire per-account consumption lock, reserve under automationMu.
	leaveCommit, entered := s.tryEnterAutomationCommit()
	if !entered {
		return
	}
	releaseConsume, locked := s.acquireAccountConsumeLock(principalKey(liveBinding.UserID, liveBinding.WorkspaceID))
	if !locked {
		leaveCommit()
		return now.Add(automationScanInterval)
	}
	s.automationMu.Lock()
	// Only aborts release all three here. On success the sender owns the last two.
	abortCommit := func() {
		s.automationMu.Unlock()
		releaseConsume()
		leaveCommit()
	}
	freshSettings, settingsErr := s.automationSettings(ctx)
	stillEnabled, _ := effectiveIdleConfig(freshSettings, record)
	if settingsErr != nil || !stillEnabled || s.isSafe() || s.isAutomationPausedForSwitch() || s.isSessionRecoveryOwned(freshSettings, id) || s.hasUnresolvedAutomationIntent(ctx, id, record.LeaseID, record.Mode) {
		abortCommit()
		return
	}
	guardBytes, _ := json.Marshal(automationIntentGuard{
		Principal:        liveBinding,
		LeaseID:          record.LeaseID,
		ExpectedTurnID:   lastTurn.TurnID,
		ExpectedRevision: contextRevision(fresh),
		ProviderID:       policy.Provider,
		AllowWallet:      leaseBinding.AllowWallet,
		OriginKind:       "keepalive_probe",
	})
	intent, inserted, err := s.beginAutomationWithGuard(ctx, "idle_keepalive", id, contextRevision(fresh), string(guardBytes), automationIntentReceipt{
		LeaseID:   record.LeaseID,
		Origin:    "keepalive_probe",
		State:     "pending",
		Note:      "准备发送保活探针",
		UpdatedAt: storage.SortableTime(now),
	}, now)
	if err != nil || !inserted {
		abortCommit()
		return
	}
	message := idleKeepAlivePrompt + " #" + intent.ID
	before := record
	record.LastPrompt, record.LastResult, record.LastNote = message, keepAliveSent, "请求已提交，正在核对缓存结果"
	record.LastKeepAliveAt, record.RetryAt = storage.SortableTime(now), ""
	record.UsedCount++
	record.SpentTokens += estimate
	if !s.saveKeepAliveChange(ctx, before, record, now) {
		_ = s.updateAutomationReceipt(ctx, intent.ID, "cancelled", automationIntentReceipt{
			State:     "cancelled",
			Note:      "候选已发生变化",
			UpdatedAt: storage.SortableTime(now),
		}, now)
		abortCommit()
		return
	}
	s.automationMu.Unlock()

	s.setIdleInFlight(id, idleInFlightState{
		IntentID:      intent.ID,
		LeaseID:       record.LeaseID,
		PreLastTurnID: lastTurn.TurnID,
	})
	job := idleKeepAliveJob{
		intentID: intent.ID, leaseID: record.LeaseID, sessionID: id,
		preLastTurnID: lastTurn.TurnID,
		message:       message, cwd: fresh.session.CWD, priorStep: step,
		before: before, estimate: estimate, sentAt: now, binding: liveBinding,
	}
	s.wg.Add(1)
	go func() {
		defer s.wg.Done()
		s.sendIdleKeepAlive(job, leaveCommit, releaseConsume)
	}()
	return
}

func (s *NativeService) stopIdleKeepAliveBeforeSend(ctx context.Context, record sessionKeepAliveRecord, reason, detail string, now time.Time) {
	stopped := record
	// A changed binding invalidates the lease regardless of the current mode.
	if record.Mode == IdleModeCount || reason == "binding_changed" {
		stopped.LeaseID = ""
	}
	stopped.StoppedReason, stopped.StoppedDetail = reason, detail
	s.saveKeepAliveChange(ctx, record, stopped, now)
}

func (s *NativeService) deferIdleKeepAlive(ctx context.Context, record sessionKeepAliveRecord, note string, now time.Time) {
	after := record
	after.RetryAt, after.LastNote = storage.SortableTime(now.Add(idleKeepAliveRetryDelay)), note
	s.saveKeepAliveChange(ctx, record, after, now)
}
