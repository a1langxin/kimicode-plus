package desktop

import (
	"encoding/json"
	"maps"
	"slices"
	"strings"
	"unicode/utf8"
)

const (
	sessionViewTurnLimit   = 50
	cachedItemDisplayLimit = 20000
	cachedItemRawMaxBytes  = cachedItemDisplayLimit + 8
)

func (c *cachedSession) trimLiveTurns() {
	start := len(c.turns) - sessionViewTurnLimit
	if start <= 0 {
		return
	}
	firstDrop := slices.IndexFunc(c.turns[:start], terminalTurn)
	if firstDrop < 0 {
		return
	}
	kept := make([]NativeTurn, 0, len(c.turns)-1)
	kept = append(kept, c.turns[:firstDrop]...)
	c.turnOrigins = maps.Clone(c.turnOrigins)
	for _, turn := range c.turns[firstDrop:start] {
		if terminalTurn(turn) {
			delete(c.turnOrigins, turn.TurnID)
		} else {
			kept = append(kept, turn)
		}
	}
	kept = append(kept, c.turns[start:]...)
	if len(c.projections) != 0 {
		projected := make([]turnProjection, len(kept))
		out := 0
		for i, turn := range c.turns {
			if i >= start || !terminalTurn(turn) {
				if i < len(c.projections) {
					projected[out] = c.projections[i]
				}
				out++
			}
		}
		c.projections = projected
	}
	c.turns = kept
}

func (s *NativeService) keepEarlierOpenTurns(id string, previous, newest []NativeTurn) []NativeTurn {
	if len(newest) < sessionViewTurnLimit || len(previous) == 0 {
		return newest
	}
	ids := make(map[string]bool, len(newest))
	for _, turn := range newest {
		ids[turn.TurnID] = true
	}
	first := newest[0].Ordinal
	firstShared := slices.IndexFunc(previous, func(turn NativeTurn) bool { return ids[turn.TurnID] })
	var older []NativeTurn
	for i, turn := range previous {
		if terminalTurn(turn) || ids[turn.TurnID] || s.isTurnRemovedLocked(id, turn.TurnID) {
			continue
		}
		if first != nil && turn.Ordinal != nil {
			if *turn.Ordinal >= *first {
				continue
			}
		} else if firstShared >= 0 && i >= firstShared {
			continue
		}
		older = append(older, turn)
	}
	if len(older) == 0 {
		return newest
	}
	return append(older, newest...)
}

func clipRawUTF8(text string, maxBytes int) string {
	if len(text) <= maxBytes {
		return text
	}
	return strings.Clone(text[:utf8Cut(text, maxBytes)])
}

func utf8Cut(text string, cut int) int {
	for cut > 0 && cut < len(text) && !utf8.RuneStart(text[cut]) {
		cut--
	}
	return cut
}

func appendStreamDelta(buffer *strings.Builder, current, delta string, limit int) string {
	if limit > 0 {
		remaining := limit - len(current)
		if remaining < utf8.UTFMax {
			return current
		}
		if len(delta) > remaining {
			delta = delta[:utf8Cut(delta, remaining)]
			if buffer == nil && current == "" {
				return strings.Clone(delta)
			}
		}
	}
	if delta == "" {
		return current
	}
	if buffer == nil {
		return current + delta
	}
	if buffer.String() != current {
		buffer.Reset()
		buffer.WriteString(current)
	}
	buffer.WriteString(delta)
	return buffer.String()
}

func (item NativeItem) isUserPrompt() bool {
	return item.Type == "user_message" || item.Type == "user"
}

func (item NativeItem) canNeedOriginalInput() bool {
	return item.isUserPrompt() || (item.Type == "tool_call" && !terminalItem(item) &&
		(item.Stage == "" || item.Stage == "input" || item.Stage == "awaiting_approval" || item.InteractionID != ""))
}

func terminalItem(item NativeItem) bool {
	switch item.Status {
	case "ended", "completed", "failed", "error", "cancelled", "canceled", "interrupted", "aborted":
		return true
	}
	return item.EndedAt != "" || item.Outcome != ""
}

func compactCachedTurn(turn *NativeTurn) {
	terminal := terminalTurn(*turn)
	turn.Items = slices.Clone(turn.Items)
	for i := range turn.Items {
		compactCachedItem(&turn.Items[i], terminal)
	}
}

func compactCachedTurns(turns []NativeTurn) []NativeTurn {
	turns = slices.Clone(turns)
	for i := range turns {
		compactCachedTurn(&turns[i])
	}
	return turns
}

func compactCachedItem(item *NativeItem, turnTerminal bool) {
	ended := turnTerminal || terminalItem(*item)
	item.Reasoning = clipRawUTF8(item.Reasoning, cachedItemRawMaxBytes)
	item.Thinking = clipRawUTF8(item.Thinking, cachedItemRawMaxBytes)
	if !item.isUserPrompt() {
		item.Text = clipRawUTF8(item.Text, cachedItemRawMaxBytes)
		if ended || !item.canNeedOriginalInput() {
			item.InputText = clipRawUTF8(item.InputText, cachedItemRawMaxBytes)
		}
	}
	item.Output = compactToolValue(item.Output, ended)
	item.Error = compactToolValue(item.Error, ended)
	if ended {
		item.Display = nil
		item.Input = compactToolValue(item.Input, true)
	}
}

func compactToolValue(value any, ended bool) any {
	if text, ok := value.(string); ok {
		return clipRawUTF8(text, cachedItemRawMaxBytes)
	}
	if ended && value != nil {
		if data, err := json.Marshal(value); err == nil && len(data) > cachedItemDisplayLimit {
			if len(data) > cachedItemRawMaxBytes {
				cut := cachedItemRawMaxBytes
				for cut > 0 && !utf8.RuneStart(data[cut]) {
					cut--
				}
				data = data[:cut]
			}
			return string(data)
		}
	}
	return value
}

func (item *NativeItem) appendDelta(field, delta string, buffer *strings.Builder) {
	limit := cachedItemRawMaxBytes
	switch field {
	case "text", "thinking", "reasoning":
		if item.Type == "reasoning" || item.Type == "thinking" {
			item.Text = appendStreamDelta(buffer, item.reasoningText(), delta, limit)
		} else if field != "text" {
			item.Reasoning = appendStreamDelta(buffer, item.reasoningText(), delta, limit)
		} else {
			if item.isUserPrompt() {
				limit = 0
			}
			item.Text = appendStreamDelta(buffer, item.Text, delta, limit)
		}
	case "input_text":
		if item.canNeedOriginalInput() {
			limit = 0
		}
		item.InputText = appendStreamDelta(buffer, item.InputText, delta, limit)
	case "output":
		if output, ok := item.Output.(string); ok || item.Output == nil {
			item.Output = appendStreamDelta(buffer, output, delta, limit)
		}
	}
}
