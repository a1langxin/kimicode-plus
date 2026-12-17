package desktop

import (
	"encoding/json"
	"maps"
	"slices"
	"strings"
	"time"
)

type cachedSession struct {
	session NativeSession
	turns   []NativeTurn
	// Used only by the event publisher while holding NativeService.mu.
	projections             []turnProjection
	viewSequence            int64
	turnsKnown              bool
	turnsRevision           uint64
	turnOrigins             map[string]*NativeTurnOrigin
	turnOriginsRevision     uint64
	turnOriginsVersion      int64
	interactions            map[string]NativeInteraction
	tasks                   map[string]NativeTask
	tasksKnown              map[string]bool
	subagentTurns           map[string]string
	baseState               *sessionState
	liveForeground          string
	liveEpoch               uint64
	ignoreTurnActivity      bool
	approvals               []NativeApproval
	agent                   *NativeAgentState
	todos                   []NativeTodoItem
	notices                 []NativeNotice
	turnsError              string
	goal                    json.RawMessage
	goalKnown               bool
	revision                uint64
	interactionRevision     uint64
	liveInteractionsCurrent bool
	lastActivity            time.Time
	lastAccess              time.Time
}

func (s *NativeService) recordRemovedTurnsLocked(sessionID string, turnIDs []string) {
	if sessionID == "" || len(turnIDs) == 0 {
		return
	}
	if s.removedTurns == nil {
		s.removedTurns = map[string]map[string]bool{}
	}
	set := s.removedTurns[sessionID]
	if set == nil {
		if len(s.removedTurns) >= 1024 {
			for sid := range s.removedTurns {
				if _, active := s.cache[sid]; !active && sid != sessionID {
					delete(s.removedTurns, sid)
					if len(s.removedTurns) < 1024 {
						break
					}
				}
			}
		}
		set = map[string]bool{}
		s.removedTurns[sessionID] = set
	}
	for _, tid := range turnIDs {
		if tid != "" {
			set[tid] = true
		}
	}
}

func (s *NativeService) isTurnRemovedLocked(sessionID, turnID string) bool {
	if sessionID == "" || turnID == "" || s.removedTurns == nil {
		return false
	}
	return s.removedTurns[sessionID][turnID]
}

func copyRetainedTurns(turns []NativeTurn, removed map[string]bool) []NativeTurn {
	kept := make([]NativeTurn, 0, len(turns))
	for _, turn := range turns {
		if !removed[turn.TurnID] {
			kept = append(kept, turn)
		}
	}
	return kept
}

func (s *NativeService) filterRemovedTurnsLocked(sessionID string, turns []NativeTurn) []NativeTurn {
	removed := s.removedTurns[sessionID]
	if len(removed) == 0 || len(turns) == 0 {
		return turns
	}
	return copyRetainedTurns(turns, removed)
}

func (s *NativeService) beginSessionReadLocked(id string) uint64 {
	s.nextSessionViewSeq++
	if s.sessionReads == nil {
		s.sessionReads = map[string]int{}
	}
	s.sessionReads[id]++
	return s.nextSessionViewSeq
}

func (s *NativeService) endSessionRead(id string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.sessionReads[id] > 1 {
		s.sessionReads[id]--
		return
	}
	delete(s.sessionReads, id)
	delete(s.releasedInteractions, id)
	if _, exists := s.cache[id]; !exists {
		delete(s.sessionViewSeq, id)
	}
}

func (s *NativeService) storeSessionViewSeqLocked(id string, seq uint64) {
	if s.sessionViewSeq == nil {
		s.sessionViewSeq = map[string]uint64{}
	}
	s.sessionViewSeq[id] = seq
}

func (s *NativeService) deleteSessionCacheLocked(id string) {
	s.finishStreamLocked(id)
	if s.sessionReads[id] > 0 {
		if ended := retainEndedInteractions(s.cache[id].interactions); len(ended) > 0 {
			if s.releasedInteractions == nil {
				s.releasedInteractions = map[string]map[string]NativeInteraction{}
			}
			if saved := s.releasedInteractions[id]; saved != nil {
				maps.Copy(saved, ended)
			} else {
				s.releasedInteractions[id] = ended
			}
		}
	} else {
		delete(s.sessionViewSeq, id)
	}
	delete(s.cache, id)
}

const (
	unheldSessionTTL   = 15 * time.Minute
	unheldSessionLimit = 256
)

// pruneSessionCacheLocked requires watchMu and mu, in that order.
func (s *NativeService) pruneSessionCacheLocked(now time.Time, listed map[string]bool) {
	unheld := make([]string, 0, len(s.cache))
	for id, cache := range s.cache {
		if s.cacheHeldLocked(id) || s.sessionReads[id] > 0 {
			continue
		}
		if listed != nil && !listed[id] || !cache.lastAccess.IsZero() && now.Sub(cache.lastAccess) >= unheldSessionTTL {
			s.deleteSessionCacheLocked(id)
			continue
		}
		unheld = append(unheld, id)
	}
	if len(unheld) <= unheldSessionLimit {
		return
	}
	slices.SortFunc(unheld, func(a, b string) int {
		if order := s.cache[a].lastAccess.Compare(s.cache[b].lastAccess); order != 0 {
			return order
		}
		return strings.Compare(a, b)
	})
	for _, id := range unheld[:len(unheld)-unheldSessionLimit] {
		s.deleteSessionCacheLocked(id)
	}
}

func clearMainLiveState(cache *cachedSession) {
	state := sessionState{status: "idle", activity: "idle", pending: "none"}
	if cache.baseState != nil {
		state.lastTurnReason = cache.session.LastTurnReason
	}
	if sessionIsArchivedOrDone(cache.session) {
		state.status = cache.session.Status
	}
	cache.baseState = &state
	cache.agent = nil
	cache.projections = nil
	cache.turnsError = ""
	cache.liveForeground = ""
	cache.ignoreTurnActivity = true
	cache.liveInteractionsCurrent = false
	cache.interactions = retainEndedInteractions(cache.interactions)
}

func (s *NativeService) clearReleasedAgentsLocked(id string, agents []string) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if !s.cacheHeldLocked(id) {
		s.deleteSessionCacheLocked(id)
		return
	}
	if slices.Contains(agents, "main") {
		s.finishStreamLocked(id)
	}
	cache, exists := s.cache[id]
	if !exists || len(agents) == 0 {
		return
	}
	cache.tasks = maps.Clone(cache.tasks)
	cache.tasksKnown = maps.Clone(cache.tasksKnown)
	cache.subagentTurns = maps.Clone(cache.subagentTurns)
	for _, aid := range agents {
		delete(cache.tasksKnown, aid)
		delete(cache.subagentTurns, aid)
		for key, task := range cache.tasks {
			if taskAgentID(task) == aid {
				delete(cache.tasks, key)
			}
		}
		if aid == "main" {
			clearMainLiveState(&cache)
		}
	}
	cache.revision++
	reduceSessionState(&cache)
	s.cache[id] = cache
}

func (s *NativeService) clearReleasedTaskLocked(key watchedTaskKey) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if !s.cacheHeldLocked(key.sessionID) {
		s.deleteSessionCacheLocked(key.sessionID)
		return
	}
	if s.agentWatchRefs[key.sessionID][key.agentID] > 0 || key.agentID == "main" && s.internalWatches[key.sessionID] {
		return
	}
	if cache, ok := s.cache[key.sessionID]; ok {
		cache.tasks = maps.Clone(cache.tasks)
		delete(cache.tasks, key.taskID)
		cache.revision++
		reduceSessionState(&cache)
		s.cache[key.sessionID] = cache
	}
}

const archivedSessionRetention = 15 * time.Minute

func (s *NativeService) markSessionExplicitlyRemoved(ids ...string) {
	now := time.Now().UTC()
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.archivedSessions == nil {
		s.archivedSessions = map[string]time.Time{}
	}
	for id, at := range s.archivedSessions {
		if now.Sub(at) > archivedSessionRetention {
			delete(s.archivedSessions, id)
		}
	}
	for _, raw := range ids {
		if id := strings.TrimSpace(raw); id != "" {
			s.archivedSessions[id] = now
		}
	}
	if len(s.archivedSessions) > 512 {
		cutoff := now.Add(-time.Minute)
		for id, at := range s.archivedSessions {
			if at.Before(cutoff) {
				delete(s.archivedSessions, id)
			}
		}
	}
}

func (s *NativeService) explicitlyRemovedSessionsSnapshot(now time.Time) map[string]bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	out := make(map[string]bool, len(s.archivedSessions))
	for id, at := range s.archivedSessions {
		if now.Sub(at) <= archivedSessionRetention {
			out[id] = true
		} else {
			delete(s.archivedSessions, id)
		}
	}
	return out
}

func (s *NativeService) recordFrameActivity(cache *cachedSession, frame NativeFrame) {
	cache.revision++
	cache.lastActivity = time.Now().UTC()
	cache.lastAccess = cache.lastActivity
	if frame.epoch != 0 {
		cache.liveEpoch = frame.epoch
	}
}
