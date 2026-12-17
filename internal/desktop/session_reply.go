package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"time"
)

func (s *NativeService) reply(ctx context.Context, input map[string]any) (any, error) {
	id, interaction := stringInput(input, "id"), stringInput(input, "interactionId")
	if id == "" || interaction == "" {
		return nil, errors.New("缺少会话或交互 ID")
	}
	value := input["value"]
	var body map[string]any
	if decision, ok := value.(string); ok {
		normalized, err := approvalDecision(decision)
		if err != nil {
			return nil, err
		}
		body = map[string]any{"kind": "approval", "decision": normalized}
	} else if object, ok := value.(map[string]any); ok {
		if decision, ok := object["decision"].(string); ok {
			normalized, err := approvalDecision(decision)
			if err != nil {
				return nil, err
			}
			body = map[string]any{"kind": "approval", "decision": normalized}
			if label, ok := object["selectedLabel"].(string); ok {
				body["selected_label"] = label
			}
			if feedback, ok := object["feedback"].(string); ok {
				body["feedback"] = feedback
			}
		} else if _, ok := object["answers"]; ok {
			body = map[string]any{"kind": "question", "answers": object["answers"]}
		} else if dismissed, _ := object["dismissed"].(bool); dismissed {
			body = map[string]any{"kind": "question", "dismissed": true}
		}
	}
	if body == nil {
		return nil, errors.New("审批或提问回复格式无效")
	}
	var callCtx context.Context = ctx
	var approvalDeadline time.Time
	if deadline, hasDeadline, err := parseApprovalDeadline(input["expiresAt"]); err != nil {
		return nil, &NativeError{Code: "INVALID_EXPIRES_AT", Message: "审批截止时间格式无效", Status: http.StatusBadRequest}
	} else if hasDeadline {
		if !time.Now().Before(deadline) {
			return nil, &NativeError{Code: "APPROVAL_EXPIRED", Message: "临时授权已过期，已拒绝提交审批", Status: http.StatusConflict}
		}
		approvalDeadline = deadline
		// The deadline travels with the request context, so the approval cannot
		// be submitted after it has passed even when the KAP call hangs or
		// retries: the client enforces the expiry, not just the server.
		var cancel context.CancelFunc
		callCtx, cancel = context.WithDeadline(ctx, deadline)
		defer cancel()
	}

	expectedEpoch := intInput(input, "bindingEpoch", 0)
	if expectedEpoch <= 0 {
		expectedEpoch = intInput(input, "expectedBindingEpoch", 0)
	}
	expectedTurnID := firstNonEmpty(stringInput(input, "turnId"), stringInput(input, "expectedTurnId"))
	expectedModel := firstNonEmpty(stringInput(input, "model"), stringInput(input, "expectedModel"))
	expectedUserID := firstNonEmpty(stringInput(input, "expectedSourceUserId"), stringInput(input, "expectedUserId"))
	_, hasSourceWS := input["expectedSourceWorkspaceId"]
	_, hasPlainWS := input["expectedWorkspaceId"]
	hasExpectedWorkspace := hasSourceWS || hasPlainWS
	expectedWorkspaceID := stringInput(input, "expectedSourceWorkspaceId")
	if !hasSourceWS && hasPlainWS {
		expectedWorkspaceID = stringInput(input, "expectedWorkspaceId")
	}
	hasExplicitGuard := expectedEpoch > 0 || expectedTurnID != "" || expectedModel != "" || expectedUserID != "" || hasExpectedWorkspace

	if s.db != nil {
		scopeState, scopeOK, _ := s.loadBindingScopeState(callCtx, s.configScopeID())
		if hasExplicitGuard || (scopeOK && strings.TrimSpace(scopeState.Principal.UserID) != "") {
			s.switchMu.RLock()
			defer s.switchMu.RUnlock()
			if s.isAutomationPausedForSwitch() {
				return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "账号切换仍在进行中，原审批授权已失效", Status: http.StatusConflict}
			}
			liveBinding, liveOK, liveErr := s.resolveLivePrincipalBinding(callCtx)
			if liveErr != nil {
				return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "无法核实当前账号绑定，原审批授权已失效", Status: http.StatusConflict}
			}
			if expectedEpoch > 0 && liveBinding.BindingEpoch != uint64(expectedEpoch) {
				return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "账号绑定周期已变化，请刷新审批后再试", Status: http.StatusConflict}
			}
			if expectedUserID != "" && strings.TrimSpace(liveBinding.UserID) != expectedUserID {
				return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "当前账号身份已变化，原审批授权已失效", Status: http.StatusConflict}
			}
			if hasExpectedWorkspace && strings.TrimSpace(liveBinding.WorkspaceID) != expectedWorkspaceID {
				return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "当前工作区身份已变化，原审批授权已失效", Status: http.StatusConflict}
			}
			if scopeOK && strings.TrimSpace(scopeState.Principal.UserID) != "" && (!liveOK || !SameExecutionBinding(scopeState.Principal, liveBinding)) {
				return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "当前账号执行绑定已变化，请刷新审批后再试", Status: http.StatusConflict}
			}
			if hasExplicitGuard {
				view, viewErr := s.sessionView(callCtx, id)
				if viewErr != nil {
					return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "无法读取会话最新状态，原审批授权已失效", Status: http.StatusConflict}
				}
				if sessionIsArchivedOrDone(view.Session) {
					return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "会话已归档或结束，原审批授权已失效", Status: http.StatusConflict}
				}
				snap, hasSnap := s.automationSnapshot(id)
				if !hasSnap || !snap.goalKnown || goalBlocksAutomation(snap.goal) {
					return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "Goal 状态不可用或已达到硬预算，已拒绝提交审批", Status: http.StatusConflict}
				}
				if expectedModel != "" {
					sessionModel := strings.TrimSpace(view.Session.Model)
					if view.Session.AgentConfig != nil && strings.TrimSpace(view.Session.AgentConfig.Model) != "" {
						sessionModel = strings.TrimSpace(view.Session.AgentConfig.Model)
					}
					if view.Agent != nil && strings.TrimSpace(view.Agent.Model) != "" {
						sessionModel = strings.TrimSpace(view.Agent.Model)
					}
					if sessionModel == "" {
						sessionModel = s.readActiveManagedModel(callCtx, "")
					}
					if sessionModel != expectedModel {
						return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "会话模型已变化，原审批授权已失效", Status: http.StatusConflict}
					}
				}
				interactionPending := false
				interactionTurnID := ""
				for _, ap := range view.Approvals {
					if ap.ID == interaction {
						interactionPending = true
						break
					}
				}
				s.mu.Lock()
				if cached, ok := s.cache[id]; ok {
					if inter, found := cached.interactions[interaction]; found && inter.Status != "ended" {
						interactionPending = true
						interactionTurnID = strings.TrimSpace(inter.turnID)
					}
					for _, turn := range cached.turns {
						if terminalTurn(turn) {
							continue
						}
						for _, item := range turn.Items {
							if item.InteractionID == interaction && item.Status != "ended" {
								interactionPending = true
								if interactionTurnID == "" {
									interactionTurnID = strings.TrimSpace(turn.TurnID)
								}
							}
						}
					}
				}
				s.mu.Unlock()
				if !interactionPending {
					return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "该审批交互已失效或已处理，请刷新会话后再试", Status: http.StatusConflict}
				}
				if expectedTurnID != "" {
					if interactionTurnID != "" {
						if interactionTurnID != expectedTurnID {
							return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "审批所属回合已变化，请刷新会话后再试", Status: http.StatusConflict}
						}
					} else if len(view.Turns) > 0 && view.Turns[len(view.Turns)-1].TurnID != expectedTurnID {
						return nil, &NativeError{Code: "CONFIRMATION_STALE", Message: "会话当前回合已变化，请刷新会话后再试", Status: http.StatusConflict}
					}
				}
			}
		}
	}

	s.touchSession(id)
	raw, err := s.kap.Request(callCtx, http.MethodPost, "/sessions/"+url.PathEscape(id)+"/interactions/"+url.PathEscape(interaction), body)
	if err != nil && !approvalDeadline.IsZero() {
		if deadlineErr := classifyApprovalDeadlineFailure(ctx, callCtx, err); deadlineErr != nil {
			return nil, deadlineErr
		}
	}
	return rawAsAny(raw), err
}

// classifyApprovalDeadlineFailure maps an approval POST failure that raced the
// pass deadline onto the two distinct outcomes a caller must not confuse:
//
//   - the deadline fired before the request ever left (determined unsent: the
//     pre-send checks in sendWithPrefix/requestWithPrefix, an unsent dial
//     failure, or the retry gate refusing a second POST) — 409
//     APPROVAL_EXPIRED, the approval was not submitted;
//   - the request may already be at the official service and the deadline
//     fired while waiting for the answer — 504 APPROVAL_OUTCOME_UNKNOWN,
//     because the server may still have accepted the approval. The caller must
//     re-check the session state and must never claim "submission refused".
//
// A parent-context cancellation (the caller's own timeout, not the approval
// deadline) is left untouched so it reports as the ordinary cancellation.
func classifyApprovalDeadlineFailure(parent, callCtx context.Context, err error) error {
	if parent.Err() != nil {
		// The caller's own context ended first: report that, not an approval
		// expiry the caller did not observe.
		return nil
	}
	deadlineTriggered := callCtx.Err() != nil || errors.Is(err, context.DeadlineExceeded) || isContextDeadlineCanceled(err)
	if !deadlineTriggered {
		return nil
	}
	// The retry gate returns the bare context error when it refuses a second
	// POST after the deadline; a dial failure after the deadline fired is
	// equally determined-unsent. Anything the transport marks `sent` leaves the
	// outcome unknown.
	if kapRequestWasSent(err) {
		return &NativeError{
			Code:    "APPROVAL_OUTCOME_UNKNOWN",
			Message: "审批请求已发出，但未在授权时限内收到结果，结果未知；请核对会话实际状态后再操作，切勿假称审批已拒绝提交",
			Status:  http.StatusGatewayTimeout,
		}
	}
	return &NativeError{Code: "APPROVAL_EXPIRED", Message: "临时授权已过期，已拒绝提交审批", Status: http.StatusConflict}
}

// isContextDeadlineCanceled recognizes the transport-layer spelling of an
// expired request context that net/http answers with.
func isContextDeadlineCanceled(err error) bool {
	var urlErr *url.Error
	if !errors.As(err, &urlErr) {
		return false
	}
	return strings.Contains(strings.ToLower(urlErr.Error()), "context deadline exceeded")
}

func parseApprovalDeadline(raw any) (time.Time, bool, error) {
	if raw == nil {
		return time.Time{}, false, nil
	}
	switch typed := raw.(type) {
	case string:
		trimmed := strings.TrimSpace(typed)
		if trimmed == "" {
			return time.Time{}, false, nil
		}
		if parsed, err := time.Parse(time.RFC3339Nano, trimmed); err == nil {
			return parsed, true, nil
		}
		if parsed, err := time.Parse(time.RFC3339, trimmed); err == nil {
			return parsed, true, nil
		}
		return time.Time{}, true, errors.New("invalid rfc3339 deadline")
	case float64:
		if typed <= 0 || typed != typed {
			return time.Time{}, true, errors.New("invalid numeric deadline")
		}
		if typed >= 1e11 {
			return time.UnixMilli(int64(typed)), true, nil
		}
		return time.Unix(int64(typed), 0), true, nil
	case int64:
		if typed <= 0 {
			return time.Time{}, true, errors.New("invalid int64 deadline")
		}
		if typed >= 1e11 {
			return time.UnixMilli(typed), true, nil
		}
		return time.Unix(typed, 0), true, nil
	case int:
		if typed <= 0 {
			return time.Time{}, true, errors.New("invalid int deadline")
		}
		if int64(typed) >= 1e11 {
			return time.UnixMilli(int64(typed)), true, nil
		}
		return time.Unix(int64(typed), 0), true, nil
	case json.Number:
		if v, err := typed.Int64(); err == nil {
			if v <= 0 {
				return time.Time{}, true, errors.New("invalid number deadline")
			}
			if v >= 1e11 {
				return time.UnixMilli(v), true, nil
			}
			return time.Unix(v, 0), true, nil
		}
		return time.Time{}, true, errors.New("invalid number deadline")
	default:
		return time.Time{}, true, errors.New("unsupported deadline type")
	}
}

// approvalDecision accepts only the three documented decisions. An unknown
// string must never fall through to "approved": that would turn a typo or a
// stale client into an automatic approval.
func approvalDecision(value string) (string, error) {
	switch strings.TrimSpace(value) {
	case "approved", "rejected", "cancelled":
		return strings.TrimSpace(value), nil
	default:
		return "", fmt.Errorf("未知的审批决定 %q，只接受 approved、rejected 或 cancelled", value)
	}
}
