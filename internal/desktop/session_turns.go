package desktop

import (
	"bytes"
	"encoding/json"
	"fmt"
	"maps"
	"slices"
	"strings"
)

// Update a main-session snapshot under mu. The caller publishes the resulting
// view and uses the normalized turn or task fields for activity and automation.
func (s *NativeService) updateSessionLocked(cache *cachedSession, frame *NativeFrame, aid string, version int64) {
	switch frame.Type {
	case "turns":
		turns := s.filterRemovedTurnsLocked(frame.SessionID, frame.Turns)
		cache.turns = s.keepEarlierOpenTurns(frame.SessionID, cache.turns, compactCachedTurns(turns))
		cache.trimLiveTurns()
		cache.turnsKnown = true
		cache.turnsRevision++
		cache.turnsError = ""
		cache.ignoreTurnActivity = false
	case "turns.failed":
		cache.turnsRevision++
		cache.turnsError = frame.Msg
		if cache.turnsError == "" {
			cache.turnsError = fmt.Sprintf("会话内容加载失败（%d）", frame.CodeInt())
		}
	case "turn.started", "turn.ended":
		cache.applyTurnBoundary(frame, aid)
		if frame.Type == "turn.started" && frame.Turn.TurnID != "" {
			if probe := s.matchInFlightKeepAliveProbe(frame.SessionID, frame.Turn.TurnID); probe != nil {
				if cache.turnOrigins == nil {
					cache.turnOrigins = map[string]*NativeTurnOrigin{}
				} else {
					cache.turnOrigins = maps.Clone(cache.turnOrigins)
				}
				cache.turnOrigins[frame.Turn.TurnID] = probe
			}
		}
	case "turn.updated":
		cache.updateTurnStep(frame)
	case "turns.removed":
		cache.removeTurns(frame.TurnIDs, version)
	case "item.started", "item.ended", "item.updated", "item.delta", "item.removed", "reasoning.delta", "thinking.delta":
		var text *strings.Builder
		if stream := s.streams[frame.SessionID]; stream != nil {
			text = &stream.text
		}
		cache.updateTurnItems(frame, text)
	case "interaction":
		interaction := frame.NativeInteraction
		if interaction.ID == "" || cache.interactions[interaction.ID].Status == "ended" {
			return
		}
		if cache.interactions == nil {
			cache.interactions = make(map[string]NativeInteraction)
		} else {
			cache.interactions = maps.Clone(cache.interactions)
		}
		interaction.turnID = firstNonEmpty(frame.TurnID, frame.Turn.TurnID)
		cache.interactions[interaction.ID] = interaction
		cache.interactionRevision++
		cache.liveInteractionsCurrent = true
	case "task.list", "task":
		*frame = applyTaskFrameToCache(cache, *frame)
	case "agent":
		state := frame.AsAgentState()
		cache.agent = &state
		if state.Model != "" {
			cache.session.Model = state.Model
		}
		switch {
		case activeState(state.Status) || state.Compacting:
			cache.liveForeground = "running"
		case state.Status == "idle":
			cache.liveForeground = "idle"
		}
	case "context":
		if frame.ContextTokens == nil {
			return
		}
		usage := &NativeUsage{ContextTokens: *frame.ContextTokens}
		if frame.MaxContextTokens != nil {
			limit := *frame.MaxContextTokens
			usage.ContextLimit = &limit
		} else if cache.session.Usage != nil {
			usage.ContextLimit = cache.session.Usage.ContextLimit
		}
		cache.session.Usage = usage
	case "todo":
		cache.todos = slices.Clone(frame.TodoItems)
	case "notice":
		previous := cache.notices[max(0, len(cache.notices)-19):]
		notices := make([]NativeNotice, len(previous)+1)
		copy(notices, previous)
		notices[len(previous)] = frame.AsNotice()
		cache.notices = notices
	case "goal":
		cache.goal = frame.Goal
		cache.goalKnown = true
	}
}

func (cache *cachedSession) turnIndex(id string) int {
	for i := range cache.turns {
		if cache.turns[i].TurnID == id {
			return i
		}
	}
	return -1
}

func (cache *cachedSession) applyTurnBoundary(frame *NativeFrame, aid string) {
	frame.Turn.TurnID = firstNonEmpty(frame.Turn.TurnID, frame.TurnID)
	if frame.Type == "turn.started" && frame.Turn.Status == "" {
		frame.Turn.Status = "running"
	} else if frame.Type == "turn.ended" && !terminalTurn(frame.Turn) {
		frame.Turn.Status = "ended"
	}
	cache.ignoreTurnActivity = false
	cache.turns = slices.Clone(cache.turns)
	cache.turnsKnown = true
	cache.turnsRevision++
	if index := cache.turnIndex(frame.Turn.TurnID); index >= 0 {
		// A sparse frame inherits previous data only in the cached turn. Activity
		// and rate-limit handling must still see the fields of this frame alone.
		previous := cache.turns[index]
		updated := frame.Turn
		if len(updated.Items) == 0 {
			updated.Items = previous.Items
		}
		if len(updated.Steps) == 0 {
			updated.Steps = previous.Steps
		}
		if updated.Usage == nil {
			updated.Usage = previous.Usage
		}
		if updated.Error == nil {
			updated.Error = previous.Error
		}
		compactCachedTurn(&updated)
		cache.turns[index] = updated
	} else {
		updated := frame.Turn
		compactCachedTurn(&updated)
		cache.turns = append(cache.turns, updated)
	}
	cache.trimLiveTurns()
	if cache.turns[len(cache.turns)-1].TurnID != frame.Turn.TurnID {
		return
	}
	cache.liveForeground = "running"
	if frame.Type == "turn.ended" {
		cache.liveForeground = "idle"
		cache.interactions = retainEndedInteractions(cache.interactions)
		cache.liveInteractionsCurrent = true
		clearForegroundTasks(cache, aid)
	}
}

func (cache *cachedSession) updateTurnStep(frame *NativeFrame) {
	index := cache.turnIndex(frame.TurnID)
	if index < 0 {
		return
	}
	cache.turns = slices.Clone(cache.turns)
	turn := &cache.turns[index]
	if frame.Step != nil {
		turn.Steps = updatedTurnSteps(turn.Steps, *frame.Step)
	}
	retry := bytes.TrimSpace(frame.Retry)
	if len(retry) == 0 || string(retry) == "null" {
		turn.Retry = nil
	} else {
		turn.Retry = append(json.RawMessage(nil), frame.Retry...)
	}
}

func updatedTurnSteps(previous []NativeTurnStep, step NativeTurnStep) []NativeTurnStep {
	steps := slices.Clone(previous)
	for i := range steps {
		if steps[i].Index == step.Index {
			steps[i] = step
			return steps
		}
	}
	return append(steps, step)
}

func (cache *cachedSession) removeTurns(ids []string, version int64) {
	// Apply only this removal to the current view. The service also remembers
	// older deletions separately to filter late frames and history replays.
	removed := make(map[string]bool, len(ids))
	for _, id := range ids {
		if id != "" {
			removed[id] = true
		}
	}
	cache.turns = copyRetainedTurns(cache.turns, removed)
	cache.turnsKnown = true
	cache.turnsRevision++
	if len(cache.turnOrigins) > 0 {
		cache.turnOrigins = maps.Clone(cache.turnOrigins)
		for id := range removed {
			delete(cache.turnOrigins, id)
		}
	}
	if cache.turnOriginsVersion == version {
		cache.turnOriginsRevision = cache.turnsRevision
	}
	if len(cache.turns) == 0 {
		cache.liveForeground = "idle"
	}
}

func (cache *cachedSession) updateTurnItems(frame *NativeFrame, buffer *strings.Builder) {
	itemID := frame.ItemID
	if itemID == "" {
		itemID = frame.Item.ItemID
	}
	// A replay may contain multiple records for the same turn. Update them all.
	first := cache.turnIndex(frame.TurnID)
	if first < 0 {
		return
	}
	cache.turns = slices.Clone(cache.turns)
	for ti := first; ti < len(cache.turns); ti++ {
		if cache.turns[ti].TurnID != frame.TurnID {
			continue
		}
		previous := cache.turns[ti]
		items := slices.Clone(previous.Items)
		index := -1
		for i := range items {
			if itemID != "" && items[i].ItemID == itemID {
				index = i
				break
			}
		}
		terminal := terminalTurn(previous)
		switch frame.Type {
		case "item.started", "item.ended":
			item := frame.Item
			if frame.Type == "item.ended" && !terminalItem(item) {
				item.Status = "ended"
			}
			compactCachedItem(&item, terminal)
			if index < 0 {
				items = append(items, item)
			} else {
				items[index] = item
			}
		case "item.removed":
			if index >= 0 {
				items = slices.Delete(items, index, index+1)
			}
		case "item.updated":
			if index >= 0 {
				items[index] = patchedTurnItem(items[index], frame.Set)
				compactCachedItem(&items[index], terminal)
			}
		case "item.delta", "reasoning.delta", "thinking.delta":
			if index >= 0 {
				field := frame.deltaField()
				item := &items[index]
				if field != "input_text" || item.Type != "tool_call" || !(terminal || terminalItem(*item)) {
					item.appendDelta(field, frame.Delta, buffer)
				}
			}
		}
		cache.turns[ti].Items = items
		cache.changedItem(ti, index, previous)
	}
}

func patchedTurnItem(item NativeItem, patch json.RawMessage) NativeItem {
	raw, _ := json.Marshal(item)
	var merged, changes map[string]any
	_ = json.Unmarshal(raw, &merged)
	_ = json.Unmarshal(patch, &changes)
	maps.Copy(merged, changes)
	raw, _ = json.Marshal(merged)
	// Decode into fresh storage so earlier published views keep their own slices.
	var updated NativeItem
	if json.Unmarshal(raw, &updated) != nil {
		return item
	}
	return updated
}
