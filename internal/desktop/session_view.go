package desktop

import (
	"encoding/json"
	"fmt"
	"slices"
	"unicode/utf8"
)

func sessionViewFromCache(cache cachedSession) SessionView {
	return sessionViewFromCacheWithOrigins(cache, nil)
}

func (s *NativeService) sessionViewWithOrigins(cache cachedSession) SessionView {
	if s == nil || s.db == nil || cache.session.ID == "" || len(cache.turns) == 0 {
		return sessionViewFromCache(cache)
	}
	return sessionViewFromCacheWithOrigins(cache, s.loadSessionTurnOrigins(cache.session.ID, cache.turns))
}

func sessionViewFromCacheWithOrigins(cache cachedSession, origins map[string]*NativeTurnOrigin) SessionView {
	return assembleSessionView(cache, origins, nil)
}

func assembleSessionView(cache cachedSession, origins map[string]*NativeTurnOrigin, projections []turnProjection) SessionView {
	if cache.baseState == nil {
		reduceSessionState(&cache)
	}
	count := 0
	for _, turn := range cache.turns {
		count += len(turn.Items)
	}
	messages := make([]NativeMessage, 0, count)
	turns := make([]NativeTurnMeta, 0, len(cache.turns))
	for index, turn := range cache.turns {
		origin := origins[turn.TurnID]
		var memo *turnProjection
		if projections != nil {
			memo = &projections[index]
		}
		start := len(messages)
		messages = appendTurnMessages(messages, turn, memo)
		for i := start; i < len(messages); i++ {
			messages[i].Origin = origin
			if index != len(cache.turns)-1 || !cache.session.MainTurnActive {
				messages[i].Streaming = false
			}
		}
		if turn.Error != nil {
			messages = append(messages, NativeMessage{ID: turn.TurnID + "-error", TurnID: turn.TurnID, Role: "error", Text: turn.Error.Message, ErrorCode: turn.Error.Code, Origin: origin})
		}
		turns = append(turns, NativeTurnMeta{
			TurnID:       turn.TurnID,
			Ordinal:      turn.Ordinal,
			Kind:         turn.Kind,
			Status:       turn.Status,
			Outcome:      turn.Outcome,
			EndReason:    turn.EndReason,
			Continuation: turn.Continuation,
			StartedAt:    turn.StartedAt,
			EndedAt:      turn.EndedAt,
			DurationMS:   turn.DurationMS,
			Error:        turn.Error,
			Usage:        turn.Usage,
			Steps:        turn.Steps,
			Retry:        turn.Retry,
			Origin:       origin,
		})
	}
	return SessionView{
		Session:    cache.session,
		Phase:      cache.session.Phase,
		Messages:   messages,
		Approvals:  cache.approvals,
		Goal:       cache.goal,
		Turns:      turns,
		Tasks:      sortedTasks(cache.tasks),
		Agent:      cache.agent,
		Todos:      cache.todos,
		Notices:    cache.notices,
		TurnsError: cache.turnsError,
	}
}

func boundedText(value any, limit int) string {
	text := ""
	switch typed := value.(type) {
	case string:
		text = typed
	case nil:
	default:
		data, _ := json.Marshal(value)
		text = string(data)
	}
	if len(text) > limit {
		for limit > 0 && !utf8.RuneStart(text[limit]) {
			limit--
		}
		return text[:limit] + "\n…（内容已截断）"
	}
	return text
}

func turnMessages(turn NativeTurn) []NativeMessage {
	return appendTurnMessages([]NativeMessage{}, turn, nil)
}

func appendTurnMessages(messages []NativeMessage, turn NativeTurn, memo *turnProjection) []NativeMessage {
	if memo != nil && !memo.matches(turn) {
		*memo = turnProjection{id: turn.TurnID, items: turn.Items, messages: make([]NativeMessage, len(turn.Items))}
	}
	for index, item := range turn.Items {
		if memo != nil && memo.messages[index].Role != "" {
			messages = append(messages, memo.messages[index])
			continue
		}
		id := item.ItemID
		if id == "" {
			id = fmt.Sprintf("%s-item-%d", turn.TurnID, index)
		}
		message := NativeMessage{ID: id, TurnID: turn.TurnID, At: item.CreatedAt}
		reasoning := item.reasoningText()
		switch item.Type {
		case "user", "user_message", "assistant_message":
			message.Role = "user"
			if item.Type == "assistant_message" {
				message.Role = "assistant"
			}
			message.Text = boundedText(item.Text, 20000)
			message.Attachments = item.Attachments
			message.ToolCalls = item.ToolCalls
		case "reasoning", "thinking":
			message.Role = "assistant"
		case "tool_call":
			message.Role, message.Tool = "tool", item.Name
			if item.Error != nil {
				message.Text = "错误：" + boundedText(item.Error, 4000)
			} else {
				message.Text = boundedText(item.Output, 20000)
				// Reuse the exact clipped string in the detail pane. Small
				// structured values retain their original JSON shape.
				if _, text := item.Output.(string); text || len(message.Text) > 20000 {
					item.Output = message.Text
				}
			}
			if message.Text == "" {
				message.Text = "（" + item.Stage + "）"
			}
			message.ToolCalls = []NativeToolCall{toolCallWithBoundedOutput(id, item)}
		case "notification":
			message.Role, message.Text = "system", boundedText(item.Text, 4000)
		default:
			continue
		}
		message.Reasoning = boundedText(reasoning, 20000)
		message.Streaming = reasoning != "" && item.Status != "ended"
		if memo != nil {
			memo.messages[index] = message
		}
		messages = append(messages, message)
	}
	return messages
}

func toolCallWithBoundedOutput(id string, item NativeItem) NativeToolCall {
	status := item.Status
	switch {
	case item.Stage == "awaiting_approval" && item.Status != "ended":
		status = "waiting"
	case item.Outcome != "":
		status = item.Outcome
	case item.Error != nil:
		status = "failed"
	case item.Status == "ended":
		status = "completed"
	case status == "":
		status = "running"
	}
	input, output := item.Input, item.Output
	if input == nil && item.InputText != "" {
		input = item.InputText
	}
	if item.Error != nil {
		output = boundedToolValue(item.Error)
	}
	return NativeToolCall{
		ID:        id,
		Name:      item.Name,
		Status:    status,
		Input:     boundedToolValue(input),
		Output:    output,
		Duration:  item.Duration,
		StartedAt: item.StartedAt,
		EndedAt:   item.EndedAt,
		TaskID:    item.TaskID,
	}
}

func boundedToolValue(value any) any {
	const limit = 20000
	if text, ok := value.(string); ok {
		return boundedText(text, limit)
	}
	if data, err := json.Marshal(value); err == nil && len(data) > limit {
		return boundedText(string(data), limit)
	}
	return value
}

func hasActiveLiveInteractions(interactions map[string]NativeInteraction) bool {
	for _, item := range interactions {
		if item.Status != "ended" {
			return true
		}
	}
	return false
}

func retainEndedInteractions(interactions map[string]NativeInteraction) map[string]NativeInteraction {
	if len(interactions) == 0 {
		return nil
	}
	var ended map[string]NativeInteraction
	for id, item := range interactions {
		if item.Status == "ended" {
			if ended == nil {
				ended = make(map[string]NativeInteraction)
			}
			ended[id] = item
		}
	}
	return ended
}

func turnApprovals(turns []NativeTurn) []NativeApproval {
	return turnApprovalsWithInteractions(turns, nil, false)
}

func turnApprovalsWithInteractions(turns []NativeTurn, interactions map[string]NativeInteraction, liveAuthoritative bool) []NativeApproval {
	approvals := []NativeApproval{}
	seen := map[string]bool{}
	for _, turn := range turns {
		if terminalTurn(turn) {
			continue
		}
		for _, item := range turn.Items {
			if item.Type != "tool_call" || item.InteractionID == "" || terminalItem(item) || seen[item.InteractionID] {
				continue
			}
			interaction, hasLive := interactions[item.InteractionID]
			if liveAuthoritative && !hasLive {
				continue
			}
			if interaction.Status == "ended" || interaction.Kind == "question" {
				continue
			}
			approval := nativeApproval(item.InteractionID, item.Name, boundedText(item.Input, 4000), item.Display)
			if item.Stage != "awaiting_approval" && !approval.pendingPlan {
				continue
			}
			if item.InputText != "" && !approval.pendingPlan {
				approval.Detail = item.InputText
				if item.Input != nil {
					approval.Detail = boundedText(item.InputText, 4000)
				}
			}
			approval.ToolCallID = item.ItemID
			approval.ToolName = item.Name
			approval.ToolInput = item.Input
			seen[item.InteractionID] = true
			approvals = append(approvals, approval.NativeApproval)
		}
	}
	ids := make([]string, 0, len(interactions))
	for id := range interactions {
		ids = append(ids, id)
	}
	slices.Sort(ids)
	for _, id := range ids {
		item := interactions[id]
		if seen[id] || item.Status == "ended" {
			continue
		}
		switch item.Kind {
		case "question":
			if len(item.Request.Questions) > 0 {
				approvals = append(approvals, NativeApproval{ID: id, Title: "需要你的回答", Questions: item.Request.Questions})
			}
		case "approval":
			entry := nativeApproval(id, item.Request.ToolName, item.Request.Action, item.Request.Display).NativeApproval
			entry.ToolName = item.Request.ToolName
			approvals = append(approvals, entry)
		}
	}
	return approvals
}

type approvalDisplay struct {
	NativeApproval
	pendingPlan bool
}

func nativeApproval(id, title, detail string, raw json.RawMessage) approvalDisplay {
	var display struct {
		Kind   string `json:"kind"`
		Plan   string `json:"plan"`
		Review struct {
			State string `json:"state"`
		} `json:"review"`
		Options []NativeOption `json:"options"`
	}
	_ = json.Unmarshal(raw, &display)
	approval := NativeApproval{ID: id, Title: title, Detail: detail}
	if display.Kind == "plan_review" {
		approval.Detail = boundedText(display.Plan, 4000)
	}
	for _, option := range display.Options {
		if option.Label == "" {
			continue
		}
		if option.Value == "" {
			option.Value = option.Label
		}
		if option.Decision == "" && display.Kind == "plan_review" {
			switch option.Value {
			case "Revise", "Reject and Exit":
				option.Decision = "rejected"
			}
		}
		approval.Options = append(approval.Options, option)
	}
	if len(approval.Options) == 0 {
		approval.Options = []NativeOption{{Label: "批准", Value: "approved"}, {Label: "拒绝", Value: "rejected"}}
	}
	return approvalDisplay{NativeApproval: approval, pendingPlan: display.Kind == "plan_review" && display.Review.State == "pending"}
}
