package desktop

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"enhancedkimi/internal/cache"
	"enhancedkimi/internal/storage"
)

func (s *NativeService) idleKeepAlivePoll() time.Duration {
	if s.idleVerifyPoll > 0 {
		return s.idleVerifyPoll
	}
	if s.verifyPoll > 0 {
		return s.verifyPoll
	}
	return 1500 * time.Millisecond
}

func isIdleKeepAliveTurn(turn NativeTurn, job idleKeepAliveJob) bool {
	if turn.TurnID == "" || turn.TurnID == job.preLastTurnID {
		return false
	}
	count := 0
	for _, item := range turn.Items {
		if item.Type != "user_message" {
			continue
		}
		if strings.TrimSpace(item.Text) != job.message || (job.userMessageID != "" && item.ItemID != job.userMessageID) {
			return false
		}
		count++
	}
	return count == 1
}

func findIdleKeepAliveTurn(turns []NativeTurn, job idleKeepAliveJob) (NativeTurn, bool) {
	for i := len(turns) - 1; i >= 0; i-- {
		if turns[i].TurnID == job.preLastTurnID {
			break
		}
		if isIdleKeepAliveTurn(turns[i], job) {
			return turns[i], i == len(turns)-1 && i > 0 && turns[i-1].TurnID == job.preLastTurnID
		}
	}
	return NativeTurn{}, false
}

func turnHasToolCall(turn NativeTurn) bool {
	for _, item := range turn.Items {
		if item.Type == "tool_call" {
			return true
		}
	}
	return false
}

func turnHasSettledOutput(turn NativeTurn) bool {
	if turn.Error != nil {
		return true
	}
	for _, item := range turn.Items {
		if item.Type == "assistant_message" {
			return true
		}
	}
	return false
}

func turnReportedOutputTokens(turn NativeTurn) int64 {
	var total int64
	for _, step := range turn.Steps {
		if step.Usage != nil {
			total += step.Usage.Output
		}
	}
	if total == 0 && turn.Usage != nil {
		total = turn.Usage.Output
	}
	return total
}

func (s *NativeService) completeIdleKeepAlive(job idleKeepAliveJob) {
	ctx, cancel := context.WithTimeout(s.ctx, s.keepAliveWindow())
	defer cancel()
	poll := time.NewTicker(s.idleKeepAlivePoll())
	defer poll.Stop()
	var turn NativeTurn
	for {
		select {
		case <-ctx.Done():
			state, note := keepAliveUnknown, "保活回合未在核对窗口内完成，等待下一次真实请求"
			if turn.TurnID != "" {
				settleCtx, settleCancel := context.WithTimeout(context.Background(), 5*time.Second)
				if evidence, evidenceNote := s.settleKeepAliveTurnUsage(settleCtx, &job, turn.TurnID); evidenceNote != "" {
					state, note = evidence, suffixKeepAliveNote(evidenceNote, "保活回合未在核对窗口内完成，等待下一次真实请求")
				}
				settleCancel()
			}
			s.finishIdleKeepAlive(job, turn.TurnID, state, note, "unconfirmed", false, false)
			return
		case <-poll.C:
		}
		loaded, err := s.readSession(ctx, job.sessionID)
		if err != nil {
			continue
		}
		candidate, isLast := findIdleKeepAliveTurn(loaded.turns, job)
		if candidate.TurnID == "" {
			continue
		}
		turn = candidate
		s.setIdleInFlight(job.sessionID, idleInFlightState{
			IntentID:      job.intentID,
			LeaseID:       job.leaseID,
			PreLastTurnID: job.preLastTurnID,
			UserMessageID: job.userMessageID,
			TurnID:        turn.TurnID,
		})
		if !isLast {
			state, evidence := s.settleKeepAliveTurnUsage(ctx, &job, turn.TurnID)
			s.finishIdleKeepAlive(job, turn.TurnID, state, suffixKeepAliveNote(evidence, "保活后已有新回合，保留当前对话"), "", false, false)
			return
		}
		snapshot := snapshotFromCache(loaded)
		if !idleKeepAliveBlocked(snapshot, s.automationLive(ctx, snapshot)) && turnHasSettledOutput(turn) {
			break
		}
	}
	state, evidence := s.settleKeepAliveTurnUsage(ctx, &job, turn.TurnID)
	if turnHasToolCall(turn) {
		s.finishIdleKeepAlive(job, turn.TurnID, state, suffixKeepAliveNote(evidence, "保活回合触发工具，已停止保活"), "tool_call", false, false)
		return
	}
	if turn.Error != nil && turn.Error.StatusCode == http.StatusTooManyRequests {
		s.finishIdleKeepAlive(job, turn.TurnID, state, suffixKeepAliveNote(evidence, "保活探针返回 429 限流，已停止保活"), "probe_429", false, false)
		return
	}
	totalOutput := turnReportedOutputTokens(turn)
	if job.settledUsage != nil {
		totalOutput = job.settledUsage.Output
	}
	if totalOutput > keepAliveMaxProbeOutput {
		s.finishIdleKeepAlive(job, turn.TurnID, state, suffixKeepAliveNote(evidence, "本次探针输出超出保活预算"), "output_exceeded", false, false)
		return
	}
	if job.settledUsage == nil || job.settledUsage.Coverage == nil || state == keepAliveUnknown {
		note := firstNonEmpty(evidence, "保活回合尚无可核实的缓存用量，已停止后续保活")
		s.finishIdleKeepAlive(job, turn.TurnID, state, note, "unconfirmed", false, false)
		return
	}
	if *job.settledUsage.Coverage < keepAliveMinCoverage {
		s.finishIdleKeepAlive(job, turn.TurnID, state, evidence, "coverage_low", false, false)
		return
	}
	if turn.Error != nil {
		s.finishIdleKeepAlive(job, turn.TurnID, state, suffixKeepAliveNote(evidence, "保活回合返回异常状态，已停止保活"), "unconfirmed", false, false)
		return
	}
	note := evidence
	if note == "" {
		note = "保活回合已核对"
	}
	s.finishIdleKeepAlive(job, turn.TurnID, state, note, "", false, false)
}

func formatCoverageEvidence(cov cache.StepCacheCoverage, step cache.Step) (state, note string) {
	if cov.Reported != cache.Reported || cov.Coverage == nil {
		return keepAliveUnknown, "保活请求未提供可核实的缓存用量"
	}
	pct := *cov.Coverage * 100
	if *cov.Coverage < keepAliveMinCoverage {
		if step.InputCacheRead == 0 {
			return keepAliveMiss, fmt.Sprintf("保活请求未读取缓存（观测覆盖率 %.1f%% 低于 50%%），已停止保活", pct)
		}
		return keepAliveMiss, fmt.Sprintf("保活请求缓存覆盖率 %.1f%% 低于 50%%，已停止保活", pct)
	}
	return keepAliveHit, fmt.Sprintf("保活请求读取了缓存（观测覆盖率 %.1f%%）", pct)
}

func (s *NativeService) settleKeepAliveTurnUsage(ctx context.Context, job *idleKeepAliveJob, turnID string) (state, note string) {
	state = keepAliveUnknown
	store := s.initializedCacheStore()
	if store == nil || turnID == "" {
		return state, ""
	}
	_, _ = store.Scan(ctx, time.Now().UTC(), true)
	found, err := store.MainStepsForTurn(ctx, job.sessionID, turnID)
	if err != nil {
		return state, ""
	}
	attributable := make([]cache.Step, 0, len(found))
	for _, step := range found {
		if step.StepUUID != job.priorStep.StepUUID {
			attributable = append(attributable, step)
		}
	}
	if len(attributable) == 0 {
		return state, ""
	}
	reportsCache := job.priorStep.Model == attributable[0].Model && (job.priorStep.InputCacheRead > 0 || job.priorStep.InputCacheCreation > 0)
	cov := cache.EvaluateTurnCacheCoverage(attributable, reportsCache)
	state, note = formatCoverageEvidence(cov, attributable[0])
	usage := &automationIntentUsage{
		InputOther:         attributable[0].InputOther,
		InputCacheRead:     attributable[0].InputCacheRead,
		InputCacheCreation: attributable[0].InputCacheCreation,
		Output:             cov.Output,
		Coverage:           cov.Coverage,
		Model:              attributable[0].Model,
	}
	for _, step := range attributable {
		job.actualTokens += step.InputOther + step.InputCacheRead + step.InputCacheCreation + step.Output
	}
	job.settledUsage = usage
	return state, note
}

func suffixKeepAliveNote(evidence, tail string) string {
	if evidence == "" {
		return tail
	}
	return evidence + "。" + tail
}

func (s *NativeService) finishIdleKeepAlive(job idleKeepAliveJob, turnID, state, note, stopReason string, retry, release bool) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	now := time.Now().UTC()
	var alert string
	s.idleStateMu.Lock()
	record, err := s.loadSessionKeepAlive(ctx, job.sessionID)
	if err == nil && record.LastPrompt == job.message && record.LeaseID == job.leaseID {
		if turnID != "" {
			record.LastKeepAliveTurnID = turnID
		}
		if record.AnchorAt == job.before.AnchorAt {
			if !release {
				record.LastResult, record.LastNote = state, note
			} else {
				record.LastResult, record.LastNote = job.before.LastResult, note
			}
			switch state {
			case keepAliveHit:
				record.Misses = 0
				record.LastRequestAt = storage.SortableTime(job.sentAt)
				record.AnchorSource = "client_submit"
			case keepAliveMiss:
				record.Misses++
				record.LastRequestAt = storage.SortableTime(job.sentAt)
				record.AnchorSource = "client_submit"
				if stopReason == "" {
					stopReason = "coverage_low"
				}
			}
			if release {
				record.UsedCount = job.before.UsedCount
				record.SpentTokens = job.before.SpentTokens
				record.LastPrompt, record.LastKeepAliveAt = job.before.LastPrompt, job.before.LastKeepAliveAt
			} else {
				record.SpentTokens = job.before.SpentTokens + max(job.estimate, job.actualTokens)
			}
			if (retry || release || state == keepAliveUnknown) && !isKeepAliveTerminalStop(stopReason) {
				record.RetryAt = storage.SortableTime(maxTime(now, job.sentAt).Add(idleKeepAliveRetryDelay))
			}
			if stopReason != "" && record.StoppedReason != stopReason {
				record.StoppedReason, record.StoppedDetail = stopReason, note
				if record.Mode == IdleModeCount && isKeepAliveTerminalStop(stopReason) {
					record.LeaseID = ""
				}
				if shouldPublishKeepAliveAlert(stopReason) {
					alert = stopReason
				}
			}
		}
		err = s.saveSessionKeepAlive(ctx, record, now)
	}
	s.idleStateMu.Unlock()
	if err == nil && alert != "" {
		s.publishKeepAliveAlert(job.sessionID, alert, note)
	}
	anomalous := !release && (isAnomalyStopReason(stopReason) || state == keepAliveUnknown)
	_ = s.updateAutomationReceipt(ctx, job.intentID, state, automationIntentReceipt{
		LeaseID:       job.leaseID,
		Origin:        "keepalive_probe",
		UserMessageID: job.userMessageID,
		TurnID:        turnID,
		State:         state,
		Note:          note,
		Usage:         job.settledUsage,
		Anomaly:       anomalous,
		AnomalyReason: stopReason,
		UpdatedAt:     storage.SortableTime(now),
	}, now)
	s.publishAutomationReceipt("idle_keepalive", job.sessionID, state, note)
}

func (s *NativeService) terminateLeaseOnProbe429(sessionID, intentID, leaseID, turnID string) {
	if s == nil || s.db == nil || strings.TrimSpace(sessionID) == "" {
		return
	}
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	now := time.Now().UTC()
	note := "保活探针返回 429 限流，已停止保活"
	var stoppedAlert bool
	s.idleStateMu.Lock()
	record, err := s.loadSessionKeepAlive(ctx, sessionID)
	if err == nil {
		sameLease := leaseID == "" || record.LeaseID == leaseID
		if sameLease && (record.LeaseID != "" || record.Mode == IdleModeDefault) && record.StoppedReason != "probe_429" {
			if record.Mode == IdleModeCount {
				record.LeaseID = ""
			}
			record.StoppedReason = "probe_429"
			record.StoppedDetail = note
			record.LastResult = keepAliveUnknown
			record.LastNote = note
			if turnID != "" {
				record.LastKeepAliveTurnID = turnID
			}
			if saveErr := s.saveSessionKeepAlive(ctx, record, now); saveErr == nil {
				stoppedAlert = true
			}
		}
	}
	s.idleStateMu.Unlock()
	if intentID != "" {
		_ = s.updateAutomationReceipt(ctx, intentID, "failed", automationIntentReceipt{
			LeaseID:       leaseID,
			Origin:        "keepalive_probe",
			TurnID:        turnID,
			State:         "failed",
			Note:          note,
			Anomaly:       true,
			AnomalyReason: "probe_429",
			UpdatedAt:     storage.SortableTime(now),
		}, now)
	}
	if stoppedAlert {
		s.publishKeepAliveAlert(sessionID, "probe_429", note)
		s.publishSessionKeepAliveUpdate(ctx, sessionID, now)
	}
}

func (s *NativeService) reconcilePendingProbeUsage(ctx context.Context, now time.Time) {
	if s == nil || s.db == nil {
		return
	}
	store := s.initializedCacheStore()
	if store == nil {
		return
	}
	cutoff := storage.SortableTime(now.Add(-24 * time.Hour))
	rows, err := s.db.QueryContext(ctx, `SELECT id,session_id,state,created_at,result,guard_json FROM automation_intents WHERE kind='idle_keepalive' AND updated_at>=? AND state IN ('unknown','unconfirmed','sent') ORDER BY created_at DESC,rowid DESC LIMIT 50`, cutoff)
	if err != nil {
		return
	}
	type candidate struct {
		id, sessionID, state, createdAt, resultRaw, guardRaw string
	}
	var list []candidate
	for rows.Next() {
		var c candidate
		if rows.Scan(&c.id, &c.sessionID, &c.state, &c.createdAt, &c.resultRaw, &c.guardRaw) == nil {
			list = append(list, c)
		}
	}
	rows.Close()
	for _, c := range list {
		// Do not touch intents currently driven by an active in-flight poller.
		if s.isIdleKeepAliveInFlight(c.sessionID) {
			continue
		}
		receipt, _ := parseAutomationIntentReceipt(c.resultRaw)
		if receipt.Usage != nil {
			continue
		}
		if receipt.TurnID == "" {
			s.mu.Lock()
			cachedTurns := append([]NativeTurn(nil), s.cache[c.sessionID].turns...)
			s.mu.Unlock()
			var matchedTurnID string
			matches := 0
			for _, turn := range cachedTurns {
				if turn.TurnID == "" {
					continue
				}
				for _, item := range turn.Items {
					if item.Type != "user_message" {
						continue
					}
					if (receipt.UserMessageID != "" && item.ItemID == receipt.UserMessageID) ||
						(func() bool { tok, ok := extractKeepAliveIntentToken(item.Text); return ok && tok == c.id }()) {
						matchedTurnID = turn.TurnID
						matches++
						break
					}
				}
			}
			if matches == 1 {
				receipt.TurnID = matchedTurnID
			}
		}
		if receipt.TurnID == "" {
			continue
		}
		steps, stepErr := store.MainStepsForTurn(ctx, c.sessionID, receipt.TurnID)
		if stepErr != nil || len(steps) == 0 {
			continue
		}
		var guard automationIntentGuard
		_ = json.Unmarshal([]byte(c.guardRaw), &guard)
		attributable := steps
		reportsCache := false
		if model := strings.TrimSpace(attributable[0].Model); model != "" && model != cache.ModelUnknown {
			var reported int
			if qErr := s.db.QueryRowContext(ctx, `SELECT EXISTS(SELECT 1 FROM cache_steps WHERE session_id=? AND agent='main' AND model=? AND turn_id<>? AND (input_cache_read>0 OR input_cache_creation>0))`,
				c.sessionID, model, receipt.TurnID).Scan(&reported); qErr == nil && reported == 1 {
				reportsCache = true
			} else if qErr := s.db.QueryRowContext(ctx, `SELECT EXISTS(SELECT 1 FROM cache_steps WHERE model=? AND turn_id<>? AND (input_cache_read>0 OR input_cache_creation>0))`,
				model, receipt.TurnID).Scan(&reported); qErr == nil && reported == 1 {
				reportsCache = true
			}
		}
		cov := cache.EvaluateTurnCacheCoverage(attributable, reportsCache)
		usage := &automationIntentUsage{
			InputOther:         attributable[0].InputOther,
			InputCacheRead:     attributable[0].InputCacheRead,
			InputCacheCreation: attributable[0].InputCacheCreation,
			Output:             cov.Output,
			Coverage:           cov.Coverage,
			Model:              attributable[0].Model,
			LateReconciled:     true,
		}
		anomalous := receipt.Anomaly
		anomalyReason := receipt.AnomalyReason
		nextState := c.state
		nextNote := receipt.Note
		if cov.Output > keepAliveMaxProbeOutput {
			anomalous = true
			if anomalyReason == "" {
				anomalyReason = "output_exceeded"
			}
		} else if cov.Coverage != nil && *cov.Coverage < keepAliveMinCoverage {
			anomalous = true
			if anomalyReason == "" {
				anomalyReason = "coverage_low"
			}
			nextState = keepAliveMiss
		} else if cov.Coverage != nil {
			state, evidence := formatCoverageEvidence(cov, attributable[0])
			if c.state == "sent" {
				nextState = state
			}
			if evidence != "" {
				nextNote = suffixKeepAliveNote(evidence, receipt.Note)
			}
		}
		_ = s.updateAutomationReceipt(ctx, c.id, nextState, automationIntentReceipt{
			LeaseID:       firstNonEmpty(receipt.LeaseID, guard.LeaseID),
			Origin:        "keepalive_probe",
			UserMessageID: receipt.UserMessageID,
			TurnID:        receipt.TurnID,
			State:         nextState,
			Note:          nextNote,
			Usage:         usage,
			Anomaly:       anomalous,
			AnomalyReason: anomalyReason,
			UpdatedAt:     storage.SortableTime(now),
		}, now)
	}
}
