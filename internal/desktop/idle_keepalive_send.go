package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"time"

	"enhancedkimi/internal/storage"
)

type idleInFlightState struct {
	IntentID      string
	LeaseID       string
	PreLastTurnID string
	UserMessageID string
	TurnID        string
}

func (s *NativeService) idleInFlightInfo(id string) (idleInFlightState, bool) {
	s.idleMu.Lock()
	defer s.idleMu.Unlock()
	info, ok := s.idleInFlight[id]
	return info, ok
}

func (s *NativeService) isIdleKeepAliveInFlight(id string) bool {
	_, active := s.idleInFlightInfo(id)
	return active
}

func (s *NativeService) setIdleInFlight(id string, info idleInFlightState) {
	s.idleMu.Lock()
	defer s.idleMu.Unlock()
	if s.idleInFlight == nil {
		s.idleInFlight = map[string]idleInFlightState{}
	}
	s.idleInFlight[id] = info
}

func (s *NativeService) clearIdleInFlight(id string) {
	s.idleMu.Lock()
	defer s.idleMu.Unlock()
	delete(s.idleInFlight, id)
}

func (s *NativeService) sendIdleKeepAlive(job idleKeepAliveJob, leaveCommit, releaseConsume func()) {
	commitDone := false
	releaseCommit := func() {
		if commitDone {
			return
		}
		commitDone = true
		if releaseConsume != nil {
			releaseConsume()
		}
		if leaveCommit != nil {
			leaveCommit()
		}
	}
	defer func() {
		releaseCommit()
		s.clearIdleInFlight(job.sessionID)
		ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
		defer cancel()
		s.publishSessionKeepAliveUpdate(ctx, job.sessionID, time.Now().UTC())
	}()
	ctx, cancel := context.WithTimeout(s.ctx, 10*time.Second)
	settings, err := s.automationSettings(ctx)
	record, recordErr := s.loadSessionKeepAlive(ctx, job.sessionID)
	snapshot, found := s.automationSnapshot(job.sessionID)
	enabled, limit := effectiveIdleConfig(settings, record)
	if err != nil || recordErr != nil || !enabled || record.LeaseID != job.leaseID || record.UsedCount > limit || record.AnchorAt != job.before.AnchorAt || !found || idleKeepAliveBlocked(snapshot, s.automationLive(ctx, snapshot)) || s.isSafe() || s.isAutomationPausedForSwitch() {
		cancel()
		s.finishIdleKeepAlive(job, "", "cancelled", "发送前会话或设置发生变化", "", false, true)
		return
	}
	loaded, err := s.readSession(ctx, job.sessionID)
	latest := snapshotFromCache(loaded)
	if err != nil || !latest.goalKnown || sessionIsArchivedOrDone(latest.session) || idleKeepAliveBlocked(latest, s.automationLive(ctx, latest)) ||
		latest.session.CWD != job.cwd || latest.session.Model != snapshot.session.Model || latest.session.UpdatedAt != snapshot.session.UpdatedAt ||
		len(loaded.turns) == 0 || loaded.turns[len(loaded.turns)-1].TurnID != job.preLastTurnID || s.isAutomationPausedForSwitch() {
		cancel()
		s.finishIdleKeepAlive(job, "", "cancelled", "发送前无法确认会话仍处于原空闲回合，稍后重试", "", false, true)
		return
	}
	settings, err = s.automationSettings(ctx)
	record, recordErr = s.loadSessionKeepAlive(ctx, job.sessionID)
	enabled, limit = effectiveIdleConfig(settings, record)
	if err != nil || recordErr != nil || !enabled || record.LeaseID != job.leaseID || record.LastPrompt != job.message ||
		record.UsedCount > limit || record.AnchorAt != job.before.AnchorAt || isKeepAliveTerminalStop(record.StoppedReason) ||
		s.isSafe() || s.isAutomationPausedForSwitch() || s.isSessionRecoveryOwned(settings, job.sessionID) {
		cancel()
		s.finishIdleKeepAlive(job, "", "cancelled", "发送前会话或设置发生变化", "", false, true)
		return
	}
	if record.Mode == IdleModeCount && record.UntilAt != "" && !time.Now().Before(parseSortableOrRFC3339(record.UntilAt)) {
		cancel()
		s.finishIdleKeepAlive(job, "", "cancelled", "已达到本次保活截止时间", "until_expired", false, true)
		return
	}
	body := map[string]any{"content": []any{map[string]string{"type": "text", "text": job.message}}}
	raw, err := s.kap.Request(ctx, http.MethodPost, "/sessions/"+url.PathEscape(job.sessionID)+"/prompts", body)
	cancel()
	if err != nil {
		var transport *kapTransportError
		var native *NativeError
		switch {
		case errors.As(err, &native) && native.Status == http.StatusTooManyRequests:
			s.finishIdleKeepAlive(job, "", "failed", "保活探针触发 429 限流，已停止保活", "probe_429", false, false)
			return
		case errors.As(err, &native) && native.Status >= 400 && native.Status < 500 && native.Status != http.StatusRequestTimeout:
			s.finishIdleKeepAlive(job, "", "failed", "官方暂未接受请求，稍后重试", "", true, true)
			return
		case errors.As(err, &transport) && !transport.sent:
			s.finishIdleKeepAlive(job, "", "failed", "网络连接暂时不可用，稍后重试", "", true, true)
			return
		default:
			job.sendNote = "发送结果暂不可确认"
		}
	} else {
		var response struct {
			UserMessageID string `json:"user_message_id"`
		}
		_ = json.Unmarshal(raw, &response)
		job.userMessageID = response.UserMessageID
	}
	s.setIdleInFlight(job.sessionID, idleInFlightState{
		IntentID:      job.intentID,
		LeaseID:       job.leaseID,
		PreLastTurnID: job.preLastTurnID,
		UserMessageID: job.userMessageID,
	})
	ackCtx, ackCancel := context.WithTimeout(context.Background(), 3*time.Second)
	ackState, ackNote := keepAliveSent, "保活请求已发送，等待核对缓存用量"
	if job.sendNote != "" {
		ackState = keepAliveUnknown
		ackNote = job.sendNote + "，正在查找对应回合"
	}
	_ = s.updateAutomationReceipt(ackCtx, job.intentID, ackState, automationIntentReceipt{
		LeaseID:       job.leaseID,
		Origin:        "keepalive_probe",
		UserMessageID: job.userMessageID,
		State:         ackState,
		Note:          ackNote,
		UpdatedAt:     storage.SortableTime(time.Now().UTC()),
	}, time.Now().UTC())
	s.publishAutomationReceipt("idle_keepalive", job.sessionID, ackState, ackNote)
	s.publishSessionKeepAliveUpdate(ackCtx, job.sessionID, job.sentAt)
	ackCancel()
	// Release commit barrier and consumption lock once outbound POST + receipt persistence finished.
	releaseCommit()
	s.completeIdleKeepAlive(job)
}
