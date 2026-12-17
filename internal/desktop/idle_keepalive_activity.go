package desktop

import (
	"context"
	"encoding/json"
	"strings"
	"time"

	"enhancedkimi/internal/cache"
	"enhancedkimi/internal/storage"
)

func parseSortableOrRFC3339(value string) time.Time {
	at, _ := time.Parse(time.RFC3339Nano, strings.TrimSpace(value))
	return at
}

func (record *sessionKeepAliveRecord) resetCycle(at time.Time) {
	record.AnchorAt = storage.SortableTime(at)
	record.AnchorSource = "client_submit"
	if record.Mode == IdleModeCount {
		if strings.TrimSpace(record.LeaseID) != "" {
			// New user message terminates an active manual lease without extending until_at or resetting used_count.
			record.LeaseID = ""
			record.LastRequestAt = storage.SortableTime(at)
			record.StoppedReason = "user_message"
			record.StoppedDetail = "收到新的用户消息，本轮手动保活租约已结束"
		}
		return
	}
	if isCircuitBreakerStop(record.StoppedReason) {
		// Never clear circuit-breaker stops or restore used_count on resetCycle.
		return
	}
	record.UsedCount, record.SpentTokens, record.Misses = 0, 0, 0
	record.LastRequestAt, record.RetryAt = "", ""
	record.StoppedReason, record.StoppedDetail = "", ""
}

func (s *NativeService) noteUserMessage(ctx context.Context, id string, at time.Time) {
	if id == "" || s.db == nil {
		return
	}
	s.idleStateMu.Lock()
	record, err := s.loadSessionKeepAlive(ctx, id)
	anchor := parseSortableOrRFC3339(record.AnchorAt)
	binding, hasBinding := parseKeepAliveLeaseBinding(record.BindingJSON)
	isAutoBounded := hasBinding && (isAutomaticKeepAlive(binding) || binding.Pinned)
	isAutoFinished := isAutoBounded && (strings.TrimSpace(record.LeaseID) == "" || record.StoppedReason == "count_exhausted" || (record.TargetCount > 0 && record.UsedCount >= record.TargetCount))
	changed := err == nil && (at.After(anchor) || (record.Mode == IdleModeCount && strings.TrimSpace(record.LeaseID) != "" && !at.Before(anchor)))
	if err == nil && isAutoFinished && !at.Before(anchor) && binding.PendingUserTurnAt == "" {
		changed = true
	}
	if changed {
		switch {
		case record.Mode == IdleModeOff:
			record.resetCycle(at)
		case record.Mode == IdleModeCount && strings.TrimSpace(record.LeaseID) != "" && !isAutoFinished:
			record.resetCycle(at)
			if isAutoBounded {
				record.StoppedDetail = "收到新的用户消息，本轮自动保活租约已结束"
				binding.PendingUserTurnAt = storage.SortableTime(at)
				if enc, encErr := json.Marshal(binding); encErr == nil {
					record.BindingJSON = string(enc)
				}
			}
		case record.Mode == IdleModeCount && isAutoBounded:
			binding.PendingUserTurnAt = storage.SortableTime(at)
			if enc, encErr := json.Marshal(binding); encErr == nil {
				record.BindingJSON = string(enc)
			}
			if isAutoBoundedNormalStop(record.StoppedReason) {
				record.Mode = IdleModeDefault
				record.LeaseID, record.UntilAt = "", ""
				record.UsedCount, record.SpentTokens, record.Misses = 0, 0, 0
				record.LastPrompt, record.LastRequestAt, record.RetryAt = "", "", ""
				record.StoppedReason, record.StoppedDetail = "", ""
				record.AnchorAt = storage.SortableTime(at)
				record.AnchorSource = "client_submit"
			} else {
				record.AnchorAt = storage.SortableTime(at)
				record.AnchorSource = "client_submit"
			}
		case record.Mode == IdleModeDefault && isCircuitBreakerStop(record.StoppedReason):
			record.AnchorAt = storage.SortableTime(at)
			record.AnchorSource = "client_submit"
			if !hasBinding {
				binding = keepAliveLeaseBinding{LeaseSource: "auto_bounded"}
			}
			binding.PendingUserTurnAt = storage.SortableTime(at)
			if enc, encErr := json.Marshal(binding); encErr == nil {
				record.BindingJSON = string(enc)
			}
		default:
			record.resetCycle(at)
		}
		err = s.saveSessionKeepAlive(ctx, record, at)
	}
	s.idleStateMu.Unlock()
	if changed && err == nil {
		s.publishSessionKeepAliveUpdate(ctx, id, at)
	}
}

func (s *NativeService) noteUserMessageFromFrame(frame NativeFrame) {
	if frame.SessionID == "" || (frame.Type != "turn.started" && frame.Type != "item.started") {
		return
	}
	info, _ := s.idleInFlightInfo(frame.SessionID)
	frameTurnID := firstNonEmpty(frame.TurnID, frame.Turn.TurnID)
	if info.TurnID != "" && frameTurnID == info.TurnID {
		return
	}
	items := frame.Turn.Items
	if frame.Type == "item.started" {
		items = []NativeItem{frame.Item}
	}
	for _, item := range items {
		if item.Type != "user_message" {
			continue
		}
		if info.UserMessageID != "" && item.ItemID == info.UserMessageID {
			continue
		}
		ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		isProbe := s.isKeepAliveProbeTurn(ctx, frame.SessionID, frameTurnID, item.ItemID, item.Text)
		if !isProbe {
			s.noteUserMessage(ctx, frame.SessionID, time.Now().UTC())
		}
		cancel()
		return
	}
}

func derivedStepEndTime(step cache.Step) time.Time {
	if step.At.IsZero() {
		return time.Time{}
	}
	var subMS int64
	if step.FirstTokenMS > 0 {
		subMS += step.FirstTokenMS
	}
	if step.DecodeMS > 0 {
		subMS += step.DecodeMS
	}
	if subMS > 0 && subMS < 2*3600*1000 {
		return step.At.Add(-time.Duration(subMS) * time.Millisecond)
	}
	return step.At
}

func (s *NativeService) resolveStepAnchor(sessionID string, step cache.Step) (time.Time, string) {
	if s != nil && step.TurnID != "" {
		s.mu.Lock()
		cached, ok := s.cache[sessionID]
		var turns []NativeTurn
		if ok {
			turns = cached.turns
		}
		s.mu.Unlock()
		for i := len(turns) - 1; i >= 0; i-- {
			if turns[i].TurnID != step.TurnID {
				continue
			}
			for _, ts := range turns[i].Steps {
				if step.StepIndex > 0 && ts.Index != step.StepIndex {
					continue
				}
				if ts.StartedAt != "" {
					if started, parseErr := time.Parse(time.RFC3339Nano, strings.TrimSpace(ts.StartedAt)); parseErr == nil {
						if !started.After(step.At) && step.At.Sub(started) < 2*time.Hour {
							return started.UTC(), "official_request_start"
						}
					}
				}
			}
			break
		}
	}
	return derivedStepEndTime(step), "derived_step_end"
}

func (s *NativeService) observeRealStep(ctx context.Context, record *sessionKeepAliveRecord, step cache.Step) {
	if step.At.IsZero() {
		return
	}
	if record.StoppedReason == "legacy_until_removed" {
		return
	}
	if step.TurnID != "" && (step.TurnID == record.LastKeepAliveTurnID || s.isKeepAliveProbeTurn(ctx, record.SessionID, step.TurnID, "", "")) {
		return
	}
	anchorAt := parseSortableOrRFC3339(record.AnchorAt)
	lastRequestAt := parseSortableOrRFC3339(record.LastRequestAt)
	leaseBinding, hasBinding := parseKeepAliveLeaseBinding(record.BindingJSON)
	pendingAt := parseSortableOrRFC3339(leaseBinding.PendingUserTurnAt)
	pendingCycleReady := hasBinding && (isAutomaticKeepAlive(leaseBinding) || leaseBinding.Pinned) && strings.TrimSpace(record.LeaseID) == "" &&
		!pendingAt.IsZero() && !step.At.Before(pendingAt) &&
		(step.TurnID == "" || leaseBinding.AnchorTurnID == "" || step.TurnID != leaseBinding.AnchorTurnID)
	if !step.At.After(lastRequestAt) || (!pendingCycleReady && !step.At.After(anchorAt)) {
		return
	}
	if record.Mode == IdleModeCount && record.LeaseID != "" && hasBinding {
		created := parseSortableOrRFC3339(leaseBinding.CreatedAt)
		isSameAnchorTurn := step.TurnID != "" && leaseBinding.AnchorTurnID != "" && leaseBinding.AnchorTurnID == step.TurnID
		isPreLeaseStep := !created.IsZero() && !step.At.After(created)
		if isSameAnchorTurn || isPreLeaseStep {
			resolvedAt, resolvedSource := s.resolveStepAnchor(record.SessionID, step)
			if record.AnchorAt == "" || (record.AnchorSource != "client_submit" && resolvedAt.After(anchorAt)) {
				record.AnchorAt = storage.SortableTime(resolvedAt)
				record.AnchorSource = resolvedSource
			}
			if resolvedAt.After(lastRequestAt) {
				record.LastRequestAt = storage.SortableTime(resolvedAt)
			} else if !anchorAt.IsZero() && lastRequestAt.IsZero() {
				record.LastRequestAt = storage.SortableTime(anchorAt)
			}
			return
		}
	}
	if (record.LastPrompt != "" || record.UsedCount > 0) && !step.At.Before(parseSortableOrRFC3339(record.LastKeepAliveAt)) {
		// After a lost ACK or a restart, a timestamp alone cannot distinguish
		// our probe from the user's next request.
		turns, err := s.nativeTurns(ctx, record.SessionID, 20)
		if err != nil || step.TurnID == "" {
			return
		}
		matched := false
		for _, turn := range turns {
			if turn.TurnID == step.TurnID {
				var userMsgID, userText string
				userCount := 0
				for _, item := range turn.Items {
					if item.Type == "user_message" {
						userMsgID = item.ItemID
						userText = item.Text
						userCount++
					}
				}
				if userCount > 0 && !s.isKeepAliveProbeTurn(ctx, record.SessionID, turn.TurnID, userMsgID, userText) {
					matched = true
				}
				break
			}
		}
		if !matched {
			return
		}
	}
	if pendingCycleReady {
		record.Mode = IdleModeDefault
		record.LeaseID, record.UntilAt = "", ""
		record.UsedCount, record.SpentTokens, record.Misses = 0, 0, 0
		record.StoppedReason, record.StoppedDetail = "", ""
		record.RetryAt = ""
		leaseBinding.PendingUserTurnAt = ""
		leaseBinding.AnchorTurnID = ""
		if enc, encErr := json.Marshal(leaseBinding); encErr == nil {
			record.BindingJSON = string(enc)
		}
	}
	resolvedAt, resolvedSource := s.resolveStepAnchor(record.SessionID, step)
	prevAnchorAt := anchorAt
	prevSource := record.AnchorSource
	record.resetCycle(resolvedAt)
	record.LastPrompt = ""
	if prevSource == "client_submit" && !prevAnchorAt.IsZero() && !resolvedAt.After(prevAnchorAt) && !pendingCycleReady {
		record.AnchorAt = storage.SortableTime(prevAnchorAt)
		record.AnchorSource = "client_submit"
		record.LastRequestAt = storage.SortableTime(prevAnchorAt)
	} else {
		record.LastRequestAt = storage.SortableTime(resolvedAt)
		record.AnchorSource = resolvedSource
	}
}

func maxTime(a, b time.Time) time.Time {
	if a.After(b) {
		return a
	}
	return b
}
