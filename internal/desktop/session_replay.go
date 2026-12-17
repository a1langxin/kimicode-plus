package desktop

import (
	"strings"
)

// WatchActive reports whether the underlying KAP client currently tracks an
// active subscription for the given session agent or background task.
func (s *NativeService) WatchActive(kind, sessionID, agentID, taskID string) bool {
	return s != nil && s.kap != nil && s.kap.watchActive(kind, sessionID, agentID, taskID)
}

// WatchGen reports the replay generation of the given subscription (0 when not
// tracked), so callers can tell a fresh subscribe from an older one that a
// reconnect replay may still be rejecting.
func (s *NativeService) WatchGen(kind, sessionID, agentID, taskID string) uint64 {
	if s == nil || s.kap == nil {
		return 0
	}
	switch kind {
	case "task":
		return s.kap.TaskWatchGen(sessionID, agentID, taskID)
	case "session":
		return s.kap.SessionAgentWatchGen(sessionID, agentID)
	default:
		return 0
	}
}

func (s *NativeService) handleReplayRejected(kind, sessionID string, agentIDs []string, taskID string) {
	// Only the KAP replay loop knows which generation the official side
	// actually rejected; this signature has no generation, so it falls back to
	// the KAP view: entries still tracked by the client are treated as live and
	// survive, entries the client already dropped are cleaned up here.
	s.handleReplayRejectedGens(kind, sessionID, agentIDs, taskID, nil)
}

// handleReplayRejectedGens is the internal form the KAP client calls with the
// rejected replay generations. Cleanup only clears entries still recorded at
// that generation; a holder that re-subscribed with a newer generation keeps its
// counts. The onWatchDropped notification fires for every rejection regardless,
// because a plugin's DropWatch releases leases by generation and must learn
// that the official side discarded the old one.
func (s *NativeService) handleReplayRejectedGens(kind, sessionID string, agentIDs []string, taskID string, droppedGens map[string]uint64) {
	sid := strings.TrimSpace(sessionID)
	if sid == "" {
		return
	}
	s.watchOpMu.Lock()
	var droppedAgents []string
	shouldNotify := false
	s.watchMu.Lock()
	switch kind {
	case "task":
		tid := strings.TrimSpace(taskID)
		aid := "main"
		if len(agentIDs) > 0 && strings.TrimSpace(agentIDs[0]) != "" {
			aid = strings.TrimSpace(agentIDs[0])
		}
		key := watchedTaskKey{sessionID: sid, agentID: aid, taskID: tid}
		curGen := uint64(0)
		if s.kap != nil {
			curGen = s.kap.TaskWatchGen(sid, aid, tid)
		}
		storedGen := s.taskWatchGens[key]
		if tid != "" && (curGen == 0 || curGen == droppedGens[aid]) && (droppedGens == nil || storedGen == droppedGens[aid] || storedGen == 0) {
			delete(s.taskWatchRefs, key)
			delete(s.taskWatchGens, key)
			s.clearReleasedTaskLocked(key)
			droppedAgents = []string{aid}
			shouldNotify = true
		}
	case "session":
		targets := agentIDs
		if len(targets) == 0 {
			targets = []string{"main"}
		}
		gens := s.agentWatchGens[sid]
		for _, rawAid := range targets {
			aid := strings.TrimSpace(rawAid)
			if aid == "" {
				continue
			}
			// Three signals must agree before counts are cleared: the replay
			// frame named this generation, the KAP client still tracks it, and
			// the recorded ref generation matches. A holder that re-subscribed
			// with a newer generation survives a stale replay rejection.
			storedGen := gens[aid]
			curGen := uint64(0)
			if s.kap != nil {
				curGen = s.kap.SessionAgentWatchGen(sid, aid)
			}
			if droppedGens[aid] != 0 {
				if storedGen != 0 && storedGen != droppedGens[aid] {
					continue
				}
				if curGen != 0 && curGen != droppedGens[aid] {
					continue
				}
			} else if curGen != 0 {
				// The generation is unknown on this path. The client still
				// tracks this agent, so the rejection may belong to an older
				// replayed subscription; the live counts stay.
				continue
			}
			droppedAgents = append(droppedAgents, aid)
			delete(gens, aid)
		}
		if len(gens) == 0 {
			delete(s.agentWatchGens, sid)
		}
		if len(droppedAgents) > 0 {
			shouldNotify = true
			if agents := s.agentWatchRefs[sid]; agents != nil {
				removedRefs := 0
				for _, aid := range droppedAgents {
					if n := agents[aid]; n > 0 {
						removedRefs += n
						delete(agents, aid)
					}
					if aid == "main" {
						delete(s.internalWatches, sid)
						delete(s.internalWatchGens, sid)
					}
				}
				if len(agents) == 0 {
					delete(s.agentWatchRefs, sid)
				}
				if removedRefs > 0 {
					if cur := s.watchRefs[sid]; cur > removedRefs {
						s.watchRefs[sid] = cur - removedRefs
					} else {
						delete(s.watchRefs, sid)
					}
				}
			} else {
				for _, aid := range droppedAgents {
					if aid == "main" {
						delete(s.internalWatches, sid)
						delete(s.internalWatchGens, sid)
					}
				}
			}
		}
	}
	cb := s.onWatchDropped
	if kind == "session" && len(droppedAgents) > 0 {
		s.clearReleasedAgentsLocked(sid, droppedAgents)
	}
	s.watchMu.Unlock()
	s.watchOpMu.Unlock()
	if shouldNotify && cb != nil {
		cb(kind, sid, droppedAgents, taskID)
	}
}

// WatchedSessions reports the reference count per session. It is the observable
// proof that a release actually dropped the KAP subscription.
func (s *NativeService) WatchedSessions() map[string]int {
	s.watchMu.Lock()
	defer s.watchMu.Unlock()
	out := make(map[string]int, len(s.watchRefs))
	for id, refs := range s.watchRefs {
		out[id] = refs
	}
	return out
}

// HeldSessions reports every session with an open official subscription,
// counting the internal modules' standing interest as one holder each. It is
// what tells a release whether the stream still has a consumer.
func (s *NativeService) HeldSessions() map[string]int {
	s.watchMu.Lock()
	defer s.watchMu.Unlock()
	out := make(map[string]int, len(s.watchRefs))
	for id, refs := range s.watchRefs {
		out[id] = refs
	}
	for id := range s.internalWatches {
		out[id] += 1
	}
	return out
}

// sessionHeld reports whether anything still needs a session's event stream.
func (s *NativeService) sessionHeld(id string) bool {
	s.watchMu.Lock()
	defer s.watchMu.Unlock()
	return s.watchRefs[id] > 0 || s.internalWatches[id]
}

// mainAgentHeld reports whether the main agent's event stream (which carries
// primary approval interaction frames) is currently subscribed.
func (s *NativeService) mainAgentHeld(id string) bool {
	s.watchMu.Lock()
	defer s.watchMu.Unlock()
	return s.mainAgentHeldLocked(id)
}

func (s *NativeService) mainAgentHeldLocked(id string) bool {
	return s.internalWatches[id] || s.agentWatchRefs[id]["main"] > 0
}

func (s *NativeService) cacheHeldLocked(id string) bool {
	if s.watchRefs[id] > 0 || s.internalWatches[id] {
		return true
	}
	for key := range s.taskWatchRefs {
		if key.sessionID == id {
			return true
		}
	}
	return false
}

func (s *NativeService) invalidateConnection(epoch uint64) {
	s.mu.Lock()
	for id, cache := range s.cache {
		if epoch == 0 || cache.liveEpoch != epoch {
			continue
		}
		s.finishStreamLocked(id)
		clearMainLiveState(&cache)
		cache.liveEpoch = 0
		cache.tasks, cache.tasksKnown = nil, nil
		cache.subagentTurns = nil
		cache.todos, cache.notices = nil, nil
		cache.revision++
		cache.session.UpdatedAt = ""
		reduceSessionState(&cache)
		s.cache[id] = cache
		s.publishViewLocked(id)
	}
	s.mu.Unlock()
	s.wakeAutomation()
}
