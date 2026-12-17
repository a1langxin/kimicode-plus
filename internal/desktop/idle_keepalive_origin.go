package desktop

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"
	"time"
)

func (s *NativeService) matchInFlightKeepAliveProbe(sessionID, turnID string) *NativeTurnOrigin {
	if sessionID == "" || turnID == "" {
		return nil
	}
	s.idleMu.Lock()
	defer s.idleMu.Unlock()
	info, ok := s.idleInFlight[sessionID]
	if !ok {
		return nil
	}
	if info.TurnID != "" && info.TurnID != turnID {
		return nil
	}
	if info.PreLastTurnID != "" && info.PreLastTurnID == turnID {
		return nil
	}
	info.TurnID = turnID
	s.idleInFlight[sessionID] = info
	return &NativeTurnOrigin{
		Kind:     "keepalive_probe",
		IntentID: info.IntentID,
		LeaseID:  info.LeaseID,
		State:    keepAliveSent,
	}
}

func (s *NativeService) inFlightKeepAliveProbeOrigin(sessionID, turnID string) *NativeTurnOrigin {
	if sessionID == "" || turnID == "" {
		return nil
	}
	s.idleMu.Lock()
	defer s.idleMu.Unlock()
	info, ok := s.idleInFlight[sessionID]
	if !ok {
		return nil
	}
	if info.TurnID == turnID || (info.TurnID == "" && info.PreLastTurnID != "" && info.PreLastTurnID != turnID) {
		return &NativeTurnOrigin{
			Kind:     "keepalive_probe",
			IntentID: info.IntentID,
			LeaseID:  info.LeaseID,
			State:    keepAliveSent,
		}
	}
	return nil
}

func extractKeepAliveIntentToken(text string) (string, bool) {
	trimmed := strings.TrimSpace(text)
	prefix := idleKeepAlivePrompt + " #"
	if !strings.HasPrefix(trimmed, prefix) {
		return "", false
	}
	token := strings.TrimSpace(strings.TrimPrefix(trimmed, prefix))
	if token == "" || strings.ContainsAny(token, " \t\n\r") {
		return "", false
	}
	return token, true
}

func buildTurnOriginFromIntent(id, rowState, resultRaw, guardRaw string, turn *NativeTurn) *NativeTurnOrigin {
	receipt, _ := parseAutomationIntentReceipt(resultRaw)
	var guard automationIntentGuard
	_ = json.Unmarshal([]byte(guardRaw), &guard)
	kind := firstNonEmpty(receipt.Origin, guard.OriginKind)
	if kind == "" {
		kind = "keepalive_probe"
	}
	state := firstNonEmpty(receipt.State, rowState)
	leaseID := firstNonEmpty(receipt.LeaseID, guard.LeaseID)
	anomalous := receipt.Anomaly || receipt.AttributionCertainty == "uncertain_cross_switch" || state == keepAliveUnknown || state == "unconfirmed"
	anomalyReason := receipt.AnomalyReason
	if anomalyReason == "" && receipt.AttributionCertainty == "uncertain_cross_switch" {
		anomalyReason = "uncertain_cross_switch"
	}
	if receipt.Usage != nil {
		if receipt.Usage.Output > keepAliveMaxProbeOutput {
			anomalous = true
			if anomalyReason == "" {
				anomalyReason = "output_exceeded"
			}
		} else if receipt.Usage.Coverage != nil && *receipt.Usage.Coverage < keepAliveMinCoverage {
			anomalous = true
			if anomalyReason == "" {
				anomalyReason = "coverage_low"
			}
		}
	}
	if turn != nil {
		if turnHasToolCall(*turn) {
			anomalous = true
			if anomalyReason == "" {
				anomalyReason = "tool_call"
			}
		}
		if turn.Error != nil {
			anomalous = true
			if anomalyReason == "" {
				if turn.Error.StatusCode == http.StatusTooManyRequests {
					anomalyReason = "probe_429"
				} else {
					anomalyReason = "turn_error"
				}
			}
		}
		if turnReportedOutputTokens(*turn) > keepAliveMaxProbeOutput {
			anomalous = true
			if anomalyReason == "" {
				anomalyReason = "output_exceeded"
			}
		}
	}
	if anomalous && anomalyReason == "" && (state == keepAliveUnknown || state == "unconfirmed") {
		anomalyReason = "unconfirmed"
	}
	return &NativeTurnOrigin{
		Kind:          kind,
		IntentID:      id,
		LeaseID:       leaseID,
		State:         state,
		Anomalous:     anomalous,
		AnomalyReason: anomalyReason,
	}
}

func (s *NativeService) turnOriginForSessionTurn(sessionID, turnID, userMessageID string) *NativeTurnOrigin {
	if s == nil || s.db == nil || strings.TrimSpace(sessionID) == "" {
		return nil
	}
	turnID = strings.TrimSpace(turnID)
	userMessageID = strings.TrimSpace(userMessageID)
	if turnID == "" && userMessageID == "" {
		return nil
	}
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	rows, err := s.db.QueryContext(ctx, `SELECT id,state,result,guard_json FROM automation_intents WHERE kind='idle_keepalive' AND session_id=? ORDER BY created_at DESC,rowid DESC LIMIT 200`, sessionID)
	if err != nil {
		return nil
	}
	defer rows.Close()
	for rows.Next() {
		var id, rowState, resultRaw, guardRaw string
		if rows.Scan(&id, &rowState, &resultRaw, &guardRaw) != nil {
			continue
		}
		receipt, _ := parseAutomationIntentReceipt(resultRaw)
		if (turnID != "" && strings.TrimSpace(receipt.TurnID) == turnID) ||
			(userMessageID != "" && strings.TrimSpace(receipt.UserMessageID) == userMessageID) {
			return buildTurnOriginFromIntent(id, rowState, resultRaw, guardRaw, nil)
		}
	}
	return nil
}

func (s *NativeService) loadSessionTurnOrigins(sessionID string, turns []NativeTurn) map[string]*NativeTurnOrigin {
	if s == nil || s.db == nil || strings.TrimSpace(sessionID) == "" || len(turns) == 0 {
		return nil
	}
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	rows, err := s.db.QueryContext(ctx, `SELECT id,state,result,guard_json FROM automation_intents WHERE kind='idle_keepalive' AND session_id=? ORDER BY created_at DESC,rowid DESC LIMIT 200`, sessionID)
	if err != nil {
		return nil
	}
	defer rows.Close()
	type intentRow struct {
		id, rowState, resultRaw, guardRaw string
		receipt                           automationIntentReceipt
		guard                             automationIntentGuard
		claimed                           bool
	}
	var intents []*intentRow
	for rows.Next() {
		var r intentRow
		if rows.Scan(&r.id, &r.rowState, &r.resultRaw, &r.guardRaw) != nil {
			continue
		}
		r.receipt, _ = parseAutomationIntentReceipt(r.resultRaw)
		_ = json.Unmarshal([]byte(r.guardRaw), &r.guard)
		intents = append(intents, &r)
	}
	if len(intents) == 0 {
		return nil
	}

	origins := make(map[string]*NativeTurnOrigin)
	type turnUserMeta struct {
		turn       NativeTurn
		userMsgID  string
		userText   string
		singleUser bool
	}
	turnMetas := make([]turnUserMeta, len(turns))
	for i, turn := range turns {
		meta := turnUserMeta{turn: turn}
		userCount := 0
		for _, item := range turn.Items {
			if item.Type == "user_message" {
				meta.userMsgID = strings.TrimSpace(item.ItemID)
				meta.userText = item.Text
				userCount++
			}
		}
		meta.singleUser = userCount == 1
		turnMetas[i] = meta
		if turn.TurnID == "" {
			continue
		}
		for _, in := range intents {
			if in.receipt.TurnID != "" && in.receipt.TurnID == turn.TurnID {
				origins[turn.TurnID] = buildTurnOriginFromIntent(in.id, in.rowState, in.resultRaw, in.guardRaw, &turnMetas[i].turn)
				in.claimed = true
				break
			}
			if meta.singleUser && meta.userMsgID != "" && in.receipt.UserMessageID == meta.userMsgID {
				origins[turn.TurnID] = buildTurnOriginFromIntent(in.id, in.rowState, in.resultRaw, in.guardRaw, &turnMetas[i].turn)
				in.claimed = true
				break
			}
		}
	}

	// Pass 2: unique correlated intent.ID fallback when ACK lost (no user_message_id and no turn_id yet).
	for _, in := range intents {
		if in.claimed || in.receipt.UserMessageID != "" || in.receipt.TurnID != "" {
			continue
		}
		var matches []int
		for i, meta := range turnMetas {
			if meta.turn.TurnID == "" || origins[meta.turn.TurnID] != nil || !meta.singleUser {
				continue
			}
			if in.guard.ExpectedTurnID != "" && meta.turn.TurnID == in.guard.ExpectedTurnID {
				continue
			}
			if token, ok := extractKeepAliveIntentToken(meta.userText); ok && token == in.id {
				matches = append(matches, i)
			}
		}
		if len(matches) == 1 {
			idx := matches[0]
			origins[turnMetas[idx].turn.TurnID] = buildTurnOriginFromIntent(in.id, in.rowState, in.resultRaw, in.guardRaw, &turnMetas[idx].turn)
			in.claimed = true
		} else if len(matches) > 1 {
			for _, idx := range matches {
				origins[turnMetas[idx].turn.TurnID] = &NativeTurnOrigin{
					Kind:          "keepalive_probe",
					IntentID:      in.id,
					LeaseID:       firstNonEmpty(in.receipt.LeaseID, in.guard.LeaseID),
					State:         keepAliveUnknown,
					Anomalous:     true,
					AnomalyReason: "ambiguous_attribution",
				}
			}
		}
	}
	return origins
}
