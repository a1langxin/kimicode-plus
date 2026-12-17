package desktop

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"

	"enhancedkimi/internal/storage"
)

func recoverAutomationIntentsOnStartup(ctx context.Context, db *sql.DB, now time.Time) error {
	nowText := storage.SortableTime(now)
	return storage.Transaction(ctx, db, func(tx *sql.Tx) error {
		rows, err := tx.QueryContext(ctx, `SELECT id,result FROM automation_intents WHERE state IN ('pending','acknowledged') OR (kind='idle_keepalive' AND state='sent')`)
		if err != nil {
			return err
		}
		type pendingRow struct {
			id     string
			result string
		}
		var list []pendingRow
		for rows.Next() {
			var item pendingRow
			if err := rows.Scan(&item.id, &item.result); err != nil {
				rows.Close()
				return err
			}
			list = append(list, item)
		}
		if err := rows.Err(); err != nil {
			rows.Close()
			return err
		}
		rows.Close()

		for _, item := range list {
			merged := mergeAutomationReceipt(item.result, automationIntentReceipt{
				State:         "unknown",
				Note:          "核心重启后无法确认原请求结果，不会自动重发",
				Anomaly:       true,
				AnomalyReason: "restart_unconfirmed",
				UpdatedAt:     nowText,
			})
			if _, err := tx.ExecContext(ctx, `UPDATE automation_intents SET state='unknown',result=?,updated_at=? WHERE id=?`, merged, nowText, item.id); err != nil {
				return err
			}
		}
		return nil
	})
}

func (s *NativeService) tryEnterAutomationCommit() (func(), bool) {
	s.commitGateMu.Lock()
	if s.automationPausedForSwitch || s.switchPauseCount > 0 || s.isSafe() {
		s.commitGateMu.Unlock()
		return nil, false
	}
	s.automationCommitWG.Add(1)
	s.commitGateMu.Unlock()
	var once sync.Once
	return func() {
		once.Do(func() {
			s.automationCommitWG.Done()
		})
	}, true
}

func (s *NativeService) acquireAccountConsumeLock(key string) (func(), bool) {
	k := strings.TrimSpace(key)
	if k == "" {
		k = "local:default"
	}
	s.accountConsumeMu.Lock()
	if s.inFlightAccountConsume == nil {
		s.inFlightAccountConsume = map[string]bool{}
	}
	if s.inFlightAccountConsume[k] {
		s.accountConsumeMu.Unlock()
		return nil, false
	}
	s.inFlightAccountConsume[k] = true
	s.accountConsumeMu.Unlock()
	var once sync.Once
	return func() {
		once.Do(func() {
			s.accountConsumeMu.Lock()
			delete(s.inFlightAccountConsume, k)
			s.accountConsumeMu.Unlock()
		})
	}, true
}

// Read the latest matching turn after publishing the view. A concurrent refresh
// may have supplied the user message while the frame's origins were loading.
func (s *NativeService) turnUserMessage(sessionID, turnID string) (string, string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	turns := s.cache[sessionID].turns
	for i := len(turns) - 1; i >= 0; i-- {
		if turns[i].TurnID != turnID {
			continue
		}
		for _, item := range turns[i].Items {
			if item.Type == "user_message" {
				return item.ItemID, item.Text
			}
		}
		break
	}
	return "", ""
}

func (s *NativeService) handleTurnRateLimit(sessionID, turnID string) {
	messageID, text := s.turnUserMessage(sessionID, turnID)
	if !s.isKeepAliveProbeTurn(context.Background(), sessionID, turnID, messageID, text) {
		s.publishRateLimitedEvent(sessionID)
		return
	}
	var intentID, leaseID string
	if origin := s.turnOriginForSessionTurn(sessionID, turnID, messageID); origin != nil {
		intentID, leaseID = origin.IntentID, origin.LeaseID
	} else if token, ok := extractKeepAliveIntentToken(text); ok {
		intentID = token
	}
	s.terminateLeaseOnProbe429(sessionID, intentID, leaseID, turnID)
}

func (s *NativeService) manualCompactSession(ctx context.Context, input map[string]any) (any, error) {
	id := strings.TrimSpace(stringInput(input, "id"))
	if id == "" {
		return nil, errors.New("缺少会话 ID")
	}
	expectedRevision := strings.TrimSpace(stringInput(input, "expectedContextRevision"))
	expectedEpoch := intInput(input, "expectedBindingEpoch", 0)

	// Strict lock order: switchMu -> accountMu -> automationMu -> compactionMu -> idleStateMu -> mu.
	s.switchMu.RLock()
	defer s.switchMu.RUnlock()

	if s.isSafe() {
		return nil, errors.New("安全模式下不执行手动压缩")
	}
	if s.isAutomationPausedForSwitch() {
		return nil, errors.New("账号切换仍在进行中，请稍候再压缩")
	}

	now := time.Now().UTC()
	snap, exists, err := s.refreshAutomationSnapshot(ctx, id, now)
	if err != nil {
		return nil, err
	}
	if !exists {
		loaded, readErr := s.readSession(ctx, id)
		if readErr != nil {
			return nil, readErr
		}
		snap = snapshotFromCache(loaded)
		exists = true
	}
	if !exists || sessionIsArchivedOrDone(snap.session) {
		return nil, errors.New("会话不存在或已归档，无法手动压缩")
	}
	if compactionBlocked(snap, s.automationLive(ctx, snap)) {
		return nil, errors.New("会话正在运行或等待交互，暂不能手动压缩")
	}
	revision := contextRevision(snap)
	if expectedRevision != "" && revision != expectedRevision {
		return nil, &NativeError{
			Code:    "CONFIRMATION_STALE",
			Message: "会话上下文已变化，请刷新后重试",
			Status:  http.StatusConflict,
		}
	}
	liveBinding, _, _ := s.resolveLivePrincipalBinding(ctx)
	if expectedEpoch > 0 && uint64(expectedEpoch) != liveBinding.BindingEpoch {
		return nil, &NativeError{
			Code:    "CONFIRMATION_STALE",
			Message: "账号绑定状态已变化，请刷新后重试",
			Status:  http.StatusConflict,
		}
	}

	s.automationMu.Lock()
	if s.isSafe() || s.isAutomationPausedForSwitch() {
		s.automationMu.Unlock()
		return nil, errors.New("当前状态不允许执行手动压缩")
	}
	if latest, ok := s.automationSnapshot(id); ok {
		if latest.session.Busy || latest.session.MainTurnActive || pendingNativeInteraction(latest) || contextRevision(latest) != revision || sessionIsArchivedOrDone(latest.session) {
			s.automationMu.Unlock()
			return nil, errors.New("会话状态已变化，请刷新后重试")
		}
	}
	guardBytes, _ := json.Marshal(automationIntentGuard{
		Principal:        liveBinding,
		ExpectedRevision: revision,
		OriginKind:       "compaction",
	})
	intent, inserted, err := s.beginAutomationWithGuard(ctx, "compaction", id, revision, string(guardBytes), automationIntentReceipt{
		Origin:    "compaction",
		State:     "pending",
		Note:      "准备提交手动压缩",
		UpdatedAt: storage.SortableTime(now),
	}, now)
	s.automationMu.Unlock()
	if err != nil {
		return nil, err
	}
	if !inserted {
		return nil, errors.New("该会话已有正在进行中的压缩请求，请等待完成")
	}

	if err = s.WatchSessionInternal(id); err != nil {
		persistCtx, persistCancel := context.WithTimeout(context.WithoutCancel(ctx), 5*time.Second)
		_ = s.advanceCompaction(persistCtx, intent.ID, id, "pending", "failed", "无法订阅压缩完成事件："+err.Error(), "", time.Now().UTC())
		persistCancel()
		return nil, err
	}
	raw, err := s.kap.Request(ctx, http.MethodPost, "/sessions/"+url.PathEscape(id)+":compact", map[string]any{})
	persistCtx, persistCancel := context.WithTimeout(context.WithoutCancel(ctx), 5*time.Second)
	defer persistCancel()
	if err != nil {
		if isUncertainRecoveryError(err) || ctx.Err() != nil {
			note := "手动压缩请求结果未确认，结果 UNKNOWN，未自动重发：" + err.Error()
			_ = s.advanceCompaction(persistCtx, intent.ID, id, "pending", "unknown", note, note, time.Now().UTC())
			return nil, err
		}
		note := "官方未接受手动压缩请求：" + err.Error()
		_ = s.advanceCompaction(persistCtx, intent.ID, id, "pending", "failed", note, note, time.Now().UTC())
		return nil, err
	}
	_ = s.advanceCompaction(persistCtx, intent.ID, id, "pending", "acknowledged", "官方已接受手动压缩请求，等待完成事件", "已接受手动压缩请求，等待完成事件", time.Now().UTC())

	nowPersist := time.Now().UTC()
	s.idleStateMu.Lock()
	if record, loadErr := s.loadSessionKeepAlive(persistCtx, id); loadErr == nil {
		hadLease := record.Mode == IdleModeCount && strings.TrimSpace(record.LeaseID) != ""
		record.LeaseID = ""
		record.UntilAt = ""
		record.LastRequestAt = ""
		record.AnchorAt = ""
		record.AnchorSource = ""
		record.RetryAt = ""
		if hadLease || record.Mode == IdleModeCount {
			record.StoppedReason = "compacted"
			record.StoppedDetail = "已手动触发上下文压缩，原保活租约与缓存预热锚点已失效"
		}
		_ = s.saveSessionKeepAlive(persistCtx, record, nowPersist)
	}
	s.idleStateMu.Unlock()
	s.publishSessionKeepAliveUpdate(persistCtx, id, nowPersist)

	return map[string]any{
		"sessionId": id,
		"intentId":  intent.ID,
		"state":     "acknowledged",
		"compacted": true,
		"raw":       rawAsAny(raw),
	}, nil
}
