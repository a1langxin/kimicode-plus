package desktop

import (
	"context"
	"errors"
	"strings"
	"time"
)

func (s *NativeService) ensureSessionCache(id string) bool {
	if id == "" {
		return false
	}
	s.mu.Lock()
	_, ok := s.cache[id]
	if !ok {
		s.cache[id] = cachedSession{session: NativeSession{ID: id}, lastAccess: time.Now().UTC()}
	}
	s.mu.Unlock()
	return !ok
}

// WatchSession adds one consumer of a session's official event stream. The KAP
// watch is sent only for the first consumer, and each holder must release with
// exactly one UnwatchSession: another pane, plugin or automation watching the
// same session keeps it alive.
//
// The whole transition is serialized. Two concurrent first watches would
// otherwise both see a zero count, both answer success, and the loser's rollback
// would leave a reference for a stream nobody subscribed to — a caller told it
// is watching while no frame ever arrives.
func (s *NativeService) WatchSession(id string) error {
	return s.WatchSessionAgents(id, nil)
}

func (s *NativeService) WatchSessionAgents(id string, agentIDs []string) error {
	if id == "" {
		return errors.New("缺少会话 ID")
	}
	targets := normalizeAgentIDs(agentIDs)
	if len(targets) == 0 {
		targets = []string{"main"}
	}
	s.watchOpMu.Lock()
	defer s.watchOpMu.Unlock()
	s.watchMu.Lock()
	if s.watchRefs == nil {
		s.watchRefs = map[string]int{}
	}
	if s.agentWatchRefs == nil {
		s.agentWatchRefs = map[string]map[string]int{}
	}
	if s.agentWatchRefs[id] == nil {
		s.agentWatchRefs[id] = map[string]int{}
	}
	var addedAgents []string
	for _, aid := range targets {
		held := s.agentWatchRefs[id][aid] > 0 || (aid == "main" && s.internalWatches[id])
		if held && s.kap != nil && !s.kap.HasSessionAgentWatch(id, aid) {
			if old := s.agentWatchRefs[id][aid]; old > 0 {
				if cur := s.watchRefs[id]; cur > old {
					s.watchRefs[id] = cur - old
				} else {
					delete(s.watchRefs, id)
				}
				delete(s.agentWatchRefs[id], aid)
			}
			if aid == "main" {
				delete(s.internalWatches, id)
			}
			held = false
		}
		if !held {
			addedAgents = append(addedAgents, aid)
		}
		s.agentWatchRefs[id][aid] += 1
		s.watchRefs[id] += 1
	}
	s.watchMu.Unlock()

	if len(addedAgents) == 0 {
		s.ensureSessionCache(id)
		return nil
	}
	// Seed the cache before sending subscribe so initial snapshot frames
	// (turns, task.list, agent) arriving immediately after ACK are never dropped.
	createdCache := s.ensureSessionCache(id)
	subscribeTargets := addedAgents
	if len(subscribeTargets) == 1 && subscribeTargets[0] == "main" {
		subscribeTargets = nil
	}
	if err := s.kap.WatchAgents(id, subscribeTargets); err != nil {
		s.watchMu.Lock()
		for _, aid := range targets {
			if s.agentWatchRefs[id][aid] <= 1 {
				delete(s.agentWatchRefs[id], aid)
			} else {
				s.agentWatchRefs[id][aid] -= 1
			}
			if s.watchRefs[id] <= 1 {
				delete(s.watchRefs, id)
			} else {
				s.watchRefs[id] -= 1
			}
		}
		if len(s.agentWatchRefs[id]) == 0 {
			delete(s.agentWatchRefs, id)
		}
		s.watchMu.Unlock()
		if createdCache {
			s.watchMu.Lock()
			s.clearReleasedAgentsLocked(id, addedAgents)
			s.watchMu.Unlock()
		}
		return err
	}
	s.watchMu.Lock()
	if s.agentWatchGens == nil {
		s.agentWatchGens = map[string]map[string]uint64{}
	}
	gens := s.agentWatchGens[id]
	if gens == nil {
		gens = map[string]uint64{}
		s.agentWatchGens[id] = gens
	}
	for _, aid := range addedAgents {
		if gen := s.kap.SessionAgentWatchGen(id, aid); gen != 0 {
			gens[aid] = gen
		} else {
			delete(gens, aid)
		}
	}
	if len(gens) == 0 {
		delete(s.agentWatchGens, id)
	}
	s.watchMu.Unlock()
	return nil
}

// UnwatchSession releases one consumer. The official unsubscribe is sent only
// when the last one leaves and no internal module is still listening, so closing
// one pane cannot stop another's updates and a plugin cannot silence automation.
// Releasing an id that was never watched is a no-op, which makes teardown safe
// to run on every path.
func (s *NativeService) UnwatchSession(id string) {
	s.UnwatchSessionAgents(id, nil)
}

func (s *NativeService) UnwatchSessionAgents(id string, agentIDs []string) {
	if id == "" {
		return
	}
	targets := normalizeAgentIDs(agentIDs)
	if len(targets) == 0 {
		targets = []string{"main"}
	}
	s.watchOpMu.Lock()
	defer s.watchOpMu.Unlock()
	s.watchMu.Lock()
	var droppedAgents []string
	released := 0
	if agents := s.agentWatchRefs[id]; agents != nil {
		for _, aid := range targets {
			if refs := agents[aid]; refs > 1 {
				agents[aid] = refs - 1
				released++
			} else if refs == 1 {
				delete(agents, aid)
				if !(aid == "main" && s.internalWatches[id]) {
					droppedAgents = append(droppedAgents, aid)
					delete(s.agentWatchGens[id], aid)
				}
				released++
			}
		}
		if len(agents) == 0 {
			delete(s.agentWatchRefs, id)
		}
	}
	if released > 0 {
		if refs := s.watchRefs[id]; refs > released {
			s.watchRefs[id] = refs - released
		} else {
			delete(s.watchRefs, id)
		}
	}
	if len(s.agentWatchGens[id]) == 0 {
		delete(s.agentWatchGens, id)
	}
	empty := s.watchRefs[id] == 0 && !s.internalWatches[id]
	if released > 0 {
		s.clearReleasedAgentsLocked(id, droppedAgents)
	}
	s.watchMu.Unlock()
	if released == 0 {
		return
	}
	if empty {
		s.kap.Unwatch(id)
	} else if len(droppedAgents) > 0 {
		s.kap.UnwatchAgents(id, droppedAgents)
	}
}

// releaseRef drops one reference and, when nothing holds the session any more,
// sends the official unsubscribe. Callers hold watchOpMu. A release with no
// reference to drop is a no-op: it must neither send a frame nor make an
// unrelated module's subscription look ended.
func (s *NativeService) releaseRef(id string, internal bool) {
	s.watchMu.Lock()
	held := false
	dropMain := false
	if internal {
		if s.internalWatches[id] {
			held = true
			delete(s.internalWatches, id)
			delete(s.internalWatchGens, id)
			if s.agentWatchRefs[id]["main"] == 0 {
				dropMain = true
			}
		}
	} else if agents := s.agentWatchRefs[id]; agents != nil && agents["main"] > 0 {
		held = true
		if agents["main"] > 1 {
			agents["main"] -= 1
		} else {
			delete(agents, "main")
			if len(agents) == 0 {
				delete(s.agentWatchRefs, id)
			}
			if !s.internalWatches[id] {
				dropMain = true
			}
		}
		if s.watchRefs[id] > 1 {
			s.watchRefs[id] -= 1
		} else {
			delete(s.watchRefs, id)
		}
	}
	empty := s.watchRefs[id] == 0 && !s.internalWatches[id]
	if dropMain {
		delete(s.agentWatchGens[id], "main")
		if len(s.agentWatchGens[id]) == 0 {
			delete(s.agentWatchGens, id)
		}
		s.clearReleasedAgentsLocked(id, []string{"main"})
	}
	s.watchMu.Unlock()
	if !held {
		return
	}
	if empty {
		s.kap.Unwatch(id)
	} else if dropMain {
		s.kap.UnwatchAgents(id, []string{"main"})
	}
}

func (s *NativeService) WatchTask(ctx context.Context, sessionID, agentID, taskID string, sinceOffset, tailBytes *int64) (*NativeTask, error) {
	sid := strings.TrimSpace(sessionID)
	tid := strings.TrimSpace(taskID)
	if sid == "" || tid == "" {
		return nil, errors.New("缺少会话 ID 或任务 ID")
	}
	aid := strings.TrimSpace(agentID)
	if aid == "" {
		aid = "main"
	}
	key := watchedTaskKey{sessionID: sid, agentID: aid, taskID: tid}
	s.watchOpMu.Lock()
	defer s.watchOpMu.Unlock()
	s.watchMu.Lock()
	if s.taskWatchRefs == nil {
		s.taskWatchRefs = map[watchedTaskKey]int{}
	}
	first := s.taskWatchRefs[key] == 0
	if !first && s.kap != nil && s.kap.TaskWatchGen(sid, aid, tid) == 0 {
		s.taskWatchRefs[key] = 0
		first = true
	}
	s.taskWatchRefs[key] += 1
	s.watchMu.Unlock()
	if !first {
		return nil, nil
	}
	createdCache := s.ensureSessionCache(sid)
	task, err := s.kap.WatchTask(ctx, sid, aid, tid, sinceOffset, tailBytes)
	if err != nil {
		s.watchMu.Lock()
		if s.taskWatchRefs[key] <= 1 {
			delete(s.taskWatchRefs, key)
		} else {
			s.taskWatchRefs[key] -= 1
		}
		if createdCache {
			s.clearReleasedTaskLocked(key)
		}
		s.watchMu.Unlock()
		return nil, err
	}
	s.watchMu.Lock()
	if s.taskWatchGens == nil {
		s.taskWatchGens = map[watchedTaskKey]uint64{}
	}
	if gen := s.kap.TaskWatchGen(sid, aid, tid); gen != 0 {
		s.taskWatchGens[key] = gen
	} else {
		delete(s.taskWatchGens, key)
	}
	s.watchMu.Unlock()
	return task, nil
}

func (s *NativeService) UnwatchTask(sessionID, agentID, taskID string) {
	sid := strings.TrimSpace(sessionID)
	tid := strings.TrimSpace(taskID)
	if sid == "" || tid == "" {
		return
	}
	aid := strings.TrimSpace(agentID)
	if aid == "" {
		aid = "main"
	}
	key := watchedTaskKey{sessionID: sid, agentID: aid, taskID: tid}
	s.watchOpMu.Lock()
	defer s.watchOpMu.Unlock()
	s.watchMu.Lock()
	refs := s.taskWatchRefs[key]
	if refs <= 0 {
		s.watchMu.Unlock()
		return
	}
	if refs > 1 {
		s.taskWatchRefs[key] = refs - 1
		s.watchMu.Unlock()
		return
	}
	delete(s.taskWatchRefs, key)
	delete(s.taskWatchGens, key)
	s.clearReleasedTaskLocked(key)
	s.watchMu.Unlock()
	s.kap.UnwatchTask(sid, aid, tid)
}

// WatchSessionInternal records an internal module's lasting interest in a
// session and subscribes when nothing else holds it. The interest is a set
// member, not a reference: automation re-asserts it every tick and never
// releases it, so counting it would grow until the process exits. The
// subscription therefore survives the last plugin unwatch, and the reconnecting
// event loop re-subscribes it from `kap.watched` like any other.
func (s *NativeService) WatchSessionInternal(id string) error {
	if id == "" {
		return errors.New("缺少会话 ID")
	}
	s.watchOpMu.Lock()
	defer s.watchOpMu.Unlock()
	s.watchMu.Lock()
	if s.internalWatches == nil {
		s.internalWatches = map[string]bool{}
	}
	mainHeld := s.internalWatches[id] || s.agentWatchRefs[id]["main"] > 0
	if mainHeld && s.kap != nil && !s.kap.HasSessionAgentWatch(id, "main") {
		if old := s.agentWatchRefs[id]["main"]; old > 0 {
			if cur := s.watchRefs[id]; cur > old {
				s.watchRefs[id] = cur - old
			} else {
				delete(s.watchRefs, id)
			}
			delete(s.agentWatchRefs[id], "main")
		}
		mainHeld = false
	}
	s.internalWatches[id] = true
	s.watchMu.Unlock()
	if mainHeld {
		s.ensureSessionCache(id)
		return nil
	}
	createdCache := s.ensureSessionCache(id)
	if err := s.kap.Watch(id); err != nil {
		s.watchMu.Lock()
		delete(s.internalWatches, id)
		if createdCache {
			s.clearReleasedAgentsLocked(id, []string{"main"})
		}
		s.watchMu.Unlock()
		return err
	}
	s.watchMu.Lock()
	if s.internalWatchGens == nil {
		s.internalWatchGens = map[string]uint64{}
	}
	if gen := s.kap.SessionAgentWatchGen(id, "main"); gen != 0 {
		s.internalWatchGens[id] = gen
	} else {
		delete(s.internalWatchGens, id)
	}
	s.watchMu.Unlock()
	return nil
}
