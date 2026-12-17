package desktop

import (
	"encoding/json"
	"maps"
	"net/http"
	"strings"
)

func (s *NativeService) applyFrame(frame NativeFrame) {
	switch frame.Type {
	case "session.removed", "session.deleted", "session.archived":
		if id := removedSessionID(&frame); id != "" {
			s.markSessionExplicitlyRemoved(id)
		}
	}
	id := frame.SessionID
	if id == "" {
		return
	}
	switch frame.Type {
	case "turn.started", "turn.ended", "turns", "turns.removed", "task", "task.list", "task.output",
		"agent", "context", "interaction", "goal", "compaction.completed", "compaction.cancelled", "compaction.blocked":
		defer s.wakeAutomation()
	}
	if frame.Type == "task.output" {
		s.mu.Lock()
		s.finishStreamLocked(id)
		s.mu.Unlock()
		s.publishTaskOutput(&frame)
		return
	}

	// Read watch ownership and cache state in the same critical section.
	isSubagent := frame.AgentID != "" && frame.AgentID != "main"
	s.watchMu.Lock()
	s.mu.Lock()
	aid := firstNonEmpty(frame.AgentID, "main")
	wanted := frame.epoch == 0 || s.agentWatchRefs[id][aid] > 0 ||
		(aid == "main" && s.internalWatches[id]) ||
		(frame.Type == "task" && s.taskWatchRefs[watchedTaskKey{id, aid, frame.AsTask().TaskID}] > 0)
	s.watchMu.Unlock()

	key := textStream(frame)
	if st := s.streams[id]; st != nil && st.key != key {
		s.finishStreamLocked(id)
	}
	// Removal and subagent tracking use the original IDs, including whitespace.
	rawTurnID := frame.TurnID
	if rawTurnID == "" {
		rawTurnID = frame.Turn.TurnID
	}
	if !isSubagent && frame.Type == "turns.removed" {
		s.recordRemovedTurnsLocked(id, frame.TurnIDs)
	} else if s.isTurnRemovedLocked(id, rawTurnID) {
		s.mu.Unlock()
		return
	}

	cache, exists := s.cache[id]
	if isSubagent {
		if exists && wanted {
			s.applySubagentFrameLocked(&cache, &frame, aid, rawTurnID)
		}
		// Even a late end for a previous subagent turn carries activity.
		s.publishActivity(frame)
		s.mu.Unlock()
		return
	}

	// Attribution uses the envelope ID before merging the embedded turn.
	turnID := firstNonEmpty(frame.TurnID, frame.Turn.TurnID)
	if exists && wanted {
		version := s.turnOriginVersion.Load()
		s.recordFrameActivity(&cache, frame)
		s.updateSessionLocked(&cache, &frame, aid, version)
		reduceSessionState(&cache)
		s.cache[id] = cache
		s.publishMainFrameLocked(&frame, turnID, key, &cache, version)
	} else {
		s.publishActivityWithOrigin(frame, s.inFlightKeepAliveProbeOrigin(id, turnID))
	}
	s.mu.Unlock()

	switch frame.Type {
	case "compaction.completed", "compaction.cancelled", "compaction.blocked":
		s.finishCompaction(frame)
	}
	s.noteUserMessageFromFrame(frame)
	if exists && frame.Type == "turn.ended" && frame.Turn.Error != nil && frame.Turn.Error.StatusCode == http.StatusTooManyRequests {
		s.handleTurnRateLimit(id, firstNonEmpty(frame.Turn.TurnID, frame.TurnID))
	}
}

func removedSessionID(frame *NativeFrame) string {
	if id := strings.TrimSpace(frame.SessionID); id != "" {
		return id
	}
	var extra struct {
		ID        string `json:"id"`
		SessionID string `json:"session_id"`
		Session   struct {
			ID string `json:"id"`
		} `json:"session"`
	}
	if len(frame.Raw) == 0 || json.Unmarshal(frame.Raw, &extra) != nil {
		return ""
	}
	return firstNonEmpty(extra.SessionID, extra.ID, extra.Session.ID)
}

func (s *NativeService) applySubagentFrameLocked(cache *cachedSession, frame *NativeFrame, aid, turnID string) {
	switch frame.Type {
	case "turn.started":
		if cache.subagentTurns == nil {
			cache.subagentTurns = map[string]string{}
		} else {
			cache.subagentTurns = maps.Clone(cache.subagentTurns)
		}
		cache.subagentTurns[aid] = turnID
	case "turn.ended":
		if current := cache.subagentTurns[aid]; current != "" && turnID != "" && current != turnID {
			return
		}
		clearForegroundTasks(cache, aid)
	case "task", "task.list":
		*frame = applyTaskFrameToCache(cache, *frame)
	default:
		return
	}
	s.recordFrameActivity(cache, *frame)
	if frame.Type == "turn.started" {
		s.cache[frame.SessionID] = *cache
		return
	}
	reduceSessionState(cache)
	s.cache[frame.SessionID] = *cache
	s.publishViewLocked(frame.SessionID)
}

func (cache *cachedSession) needsTurnOrigins(frame *NativeFrame, version int64) bool {
	if len(cache.turns) == 0 {
		return false
	}
	if cache.turnOriginsVersion != version || cache.turnOriginsRevision != cache.turnsRevision {
		return true
	}
	switch frame.Type {
	case "turns", "turn.started", "turn.ended":
		return true
	case "item.started", "item.ended":
		return frame.Item.Type == "user_message"
	}
	return false
}

// The caller owns mu on entry and return. A database lookup releases it, so
// only the same revision may receive the loaded origins and publish a view.
func (s *NativeService) publishMainFrameLocked(frame *NativeFrame, turnID string, key streamKey, snap *cachedSession, version int64) {
	id := frame.SessionID
	refresh := s.db != nil && snap.needsTurnOrigins(frame, version)
	origins := snap.turnOrigins
	publish := true
	var fallback map[string]*NativeTurnOrigin
	if refresh {
		s.mu.Unlock()
		origins = s.loadSessionTurnOrigins(id, snap.turns)
		// An in-flight probe can be visible before its receipt reaches the database.
		if len(snap.turnOrigins) > 0 {
			if origins == nil {
				origins = map[string]*NativeTurnOrigin{}
			}
			for tid, orig := range snap.turnOrigins {
				if _, exists := origins[tid]; !exists && orig != nil && orig.Kind == "keepalive_probe" {
					origins[tid] = orig
				}
			}
		}
		s.mu.Lock()
		current, exists := s.cache[id]
		publish = exists && current.turnsRevision == snap.turnsRevision
		if publish {
			current.turnOrigins = origins
			current.turnOriginsRevision = snap.turnsRevision
			current.turnOriginsVersion = version
			reduceSessionState(&current)
			s.cache[id] = current
		} else {
			fallback = current.turnOrigins
		}
	}

	var origin *NativeTurnOrigin
	if turnID != "" {
		origin = origins[turnID]
		if origin == nil {
			origin = fallback[turnID]
		}
		if origin == nil {
			origin = s.inFlightKeepAliveProbeOrigin(id, turnID)
		}
	}
	if !refresh {
		s.streamViewLocked(id, key)
	} else if publish {
		s.publishViewLocked(id)
	}
	if !refresh || !s.isTurnRemovedLocked(id, turnID) {
		s.publishActivityWithOrigin(*frame, origin)
	}
}
