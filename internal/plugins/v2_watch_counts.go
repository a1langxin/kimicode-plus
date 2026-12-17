package plugins

import "strings"

// Only a first watch or last unwatch reaches the core. Every local handle
// change still participates in rollback if any part of the request fails.
func (m *Manager) adjustSessionTargetsLocked(id, sid string, targets sessionWatchTargets, watch bool) (forward, changed sessionWatchTargets) {
	if targets.main {
		forward.main, changed.main = m.adjustSessionWatchLocked(id, sid, watch)
	}
	if len(targets.subs) > 0 {
		forward.subs, changed.subs = m.adjustSessionAgentWatchLocked(id, sid, targets.subs, watch)
	}
	return forward, changed
}

func (m *Manager) adjustSessionAgentWatch(id, sessionID string, agentIDs []string, watch bool) ([]string, []string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.adjustSessionAgentWatchLocked(id, sessionID, agentIDs, watch)
}

func (m *Manager) adjustSessionAgentWatchLocked(id, sessionID string, agentIDs []string, watch bool) (transitioned []string, changed []string) {
	if m.sessionAgentWatches == nil {
		m.sessionAgentWatches = map[string]map[string]map[string]int{}
	}
	bySession := m.sessionAgentWatches[id]
	if bySession == nil && watch {
		bySession = map[string]map[string]int{}
		m.sessionAgentWatches[id] = bySession
	}
	if bySession == nil {
		return nil, nil
	}
	held := bySession[sessionID]
	if held == nil && watch {
		held = map[string]int{}
		bySession[sessionID] = held
	}
	if held == nil {
		return nil, nil
	}
	for _, aid := range agentIDs {
		switch {
		case watch:
			if held[aid] == 0 {
				transitioned = append(transitioned, aid)
			}
			held[aid] += 1
			changed = append(changed, aid)
		case held[aid] > 1:
			held[aid] -= 1
			changed = append(changed, aid)
		case held[aid] == 1:
			delete(held, aid)
			transitioned = append(transitioned, aid)
			changed = append(changed, aid)
		}
	}
	if len(held) == 0 {
		delete(bySession, sessionID)
	}
	if len(bySession) == 0 {
		delete(m.sessionAgentWatches, id)
	}
	return transitioned, changed
}

// dropSessionAgentWatchHandlesLocked removes every local handle one plugin
// holds on one agent lease, without producing a transition. It is how an
// expired multi-handle lease is retired wholesale so no later unwatch can hit
// zero and forward a cancellation for a subscription this plugin no longer owns.
func (m *Manager) dropSessionAgentWatchHandlesLocked(id, sessionID, agentID string) {
	bySession := m.sessionAgentWatches[id]
	if bySession == nil {
		return
	}
	held := bySession[sessionID]
	if held == nil {
		return
	}
	delete(held, agentID)
	if len(held) == 0 {
		delete(bySession, sessionID)
	}
	if len(bySession) == 0 {
		delete(m.sessionAgentWatches, id)
	}
}

// adjustSessionWatch applies one handle change and reports whether it is the
// plugin-wide transition that has to reach the core and whether the local count
// actually changed. It is also how a failed forward is rolled back, which is
// why it takes the direction rather than assuming a watch.
func (m *Manager) adjustSessionWatch(id, sessionID string, watch bool) (bool, bool) {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.adjustSessionWatchLocked(id, sessionID, watch)
}

func (m *Manager) adjustSessionWatchLocked(id, sessionID string, watch bool) (forward bool, changed bool) {
	if m.sessionWatches == nil {
		m.sessionWatches = map[string]map[string]int{}
	}
	held := m.sessionWatches[id]
	if held == nil {
		if !watch {
			return false, false
		}
		held = map[string]int{}
		m.sessionWatches[id] = held
	}
	switch {
	case watch:
		forward = held[sessionID] == 0
		held[sessionID] += 1
		changed = true
	case held[sessionID] > 1:
		held[sessionID] -= 1
		changed = true
	case held[sessionID] == 1:
		delete(held, sessionID)
		forward = true
		changed = true
	}
	if len(held) == 0 {
		delete(m.sessionWatches, id)
	}
	return forward, changed
}

func (m *Manager) dropSessionWatchLocked(sid string, targets []string) {
	dropMain := false
	for _, aid := range targets {
		if strings.TrimSpace(aid) == "main" {
			dropMain = true
			break
		}
	}
	if dropMain {
		for pluginID, held := range m.sessionWatches {
			delete(held, sid)
			if len(held) == 0 {
				delete(m.sessionWatches, pluginID)
			}
		}
		for pluginID, held := range m.sessionWatchGens {
			delete(held, sid)
			if len(held) == 0 {
				delete(m.sessionWatchGens, pluginID)
			}
		}
	}
	for pluginID, bySession := range m.sessionAgentWatches {
		held := bySession[sid]
		if held == nil {
			continue
		}
		for _, aid := range targets {
			delete(held, strings.TrimSpace(aid))
		}
		if len(held) == 0 {
			delete(bySession, sid)
		}
		if len(bySession) == 0 {
			delete(m.sessionAgentWatches, pluginID)
		}
	}
	for pluginID, bySession := range m.sessionAgentWatchGens {
		held := bySession[sid]
		if held == nil {
			continue
		}
		for _, aid := range targets {
			delete(held, strings.TrimSpace(aid))
		}
		if len(held) == 0 {
			delete(bySession, sid)
		}
		if len(bySession) == 0 {
			delete(m.sessionAgentWatchGens, pluginID)
		}
	}
}

func (m *Manager) storedSessionWatchGenLocked(id, sid, aid string) uint64 {
	if aid == "" || aid == "main" {
		return m.sessionWatchGens[id][sid]
	}
	return m.sessionAgentWatchGens[id][sid][aid]
}

func (m *Manager) dropPluginSessionWatchHandlesLocked(id, sessionID string) {
	held := m.sessionWatches[id]
	if held == nil {
		return
	}
	delete(held, sessionID)
	if len(held) == 0 {
		delete(m.sessionWatches, id)
	}
}

// An empty plugin ID clears the generation for all plugins on this target.
func (m *Manager) dropSessionWatchGenLocked(id, sid, aid string) {
	if aid == "main" {
		for pluginID, held := range m.sessionWatchGens {
			if id != "" && pluginID != id {
				continue
			}
			delete(held, sid)
			if len(held) == 0 {
				delete(m.sessionWatchGens, pluginID)
			}
		}
		return
	}
	for pluginID, bySession := range m.sessionAgentWatchGens {
		if id != "" && pluginID != id {
			continue
		}
		held := bySession[sid]
		if held == nil {
			continue
		}
		delete(held, aid)
		if len(held) == 0 {
			delete(bySession, sid)
		}
		if len(bySession) == 0 {
			delete(m.sessionAgentWatchGens, pluginID)
		}
	}
}

// pruneSessionWatchGensLocked removes generation leases older than curGen
// across all plugins for one key, keeping leases that already match the live
// subscription generation (a lease taken by the native panel, for instance).
func (m *Manager) pruneSessionWatchGensLocked(sid, aid string, curGen uint64) {
	if aid == "main" {
		for pluginID, held := range m.sessionWatchGens {
			if stored := held[sid]; stored != 0 && stored != curGen {
				delete(held, sid)
				m.dropPluginSessionWatchHandlesLocked(pluginID, sid)
			}
			if len(held) == 0 {
				delete(m.sessionWatchGens, pluginID)
			}
		}
		return
	}
	for pluginID, bySession := range m.sessionAgentWatchGens {
		held := bySession[sid]
		if held == nil {
			continue
		}
		if stored := held[aid]; stored != 0 && stored != curGen {
			delete(held, aid)
			m.dropSessionAgentWatchHandlesLocked(pluginID, sid, aid)
		}
		if len(held) == 0 {
			delete(bySession, sid)
		}
		if len(bySession) == 0 {
			delete(m.sessionAgentWatchGens, pluginID)
		}
	}
}

func (m *Manager) recordSessionWatchGenLocked(id, sid, aid string, gen uint64) {
	if gen == 0 {
		m.dropSessionWatchGenLocked(id, sid, aid)
		return
	}
	if aid == "main" {
		if m.sessionWatchGens == nil {
			m.sessionWatchGens = map[string]map[string]uint64{}
		}
		if m.sessionWatchGens[id] == nil {
			m.sessionWatchGens[id] = map[string]uint64{}
		}
		m.sessionWatchGens[id][sid] = gen
		return
	}
	if m.sessionAgentWatchGens == nil {
		m.sessionAgentWatchGens = map[string]map[string]map[string]uint64{}
	}
	if m.sessionAgentWatchGens[id] == nil {
		m.sessionAgentWatchGens[id] = map[string]map[string]uint64{}
	}
	if m.sessionAgentWatchGens[id][sid] == nil {
		m.sessionAgentWatchGens[id][sid] = map[string]uint64{}
	}
	m.sessionAgentWatchGens[id][sid][aid] = gen
}
