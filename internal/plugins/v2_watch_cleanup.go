package plugins

import (
	"context"
	"encoding/json"
	"fmt"
	"sort"
	"strings"
	"time"
)

// A plugin can lose its authorization while the core is accepting a watch.
// Cancel independently of the caller's context, with sessionWatchMu still held
// and the manager state lock released. The authorization error takes priority.
func undoAcceptedWatch(core Core, action string, payload json.RawMessage) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	_, _ = core.Action(ctx, action, payload)
}

// DropWatch clears plugin-layer watch reference counts when the underlying KAP
// WebSocket replay is rejected by the host, so a consumer's retry forwards a
// fresh subscribe / task.watch instead of short-circuiting on a stale count.
func (m *Manager) DropWatch(kind, sessionID string, agentIDs []string, taskID string) {
	sid := strings.TrimSpace(sessionID)
	if sid == "" {
		return
	}
	m.sessionWatchMu.Lock()
	defer m.sessionWatchMu.Unlock()
	m.mu.Lock()
	defer m.mu.Unlock()
	checker, hasChecker := m.core.(watchActiveChecker)
	gen, hasGen := m.core.(watchGenChecker)
	switch kind {
	case "task":
		tid := strings.TrimSpace(taskID)
		if tid == "" {
			return
		}
		aid := "main"
		if len(agentIDs) > 0 && strings.TrimSpace(agentIDs[0]) != "" {
			aid = strings.TrimSpace(agentIDs[0])
		}
		key := pluginTaskWatchKey{sessionID: sid, agentID: aid, taskID: tid}
		if hasGen {
			m.pruneTaskWatchesLocked(key, gen.WatchGen("task", sid, aid, tid))
		} else if !hasChecker || !checker.WatchActive("task", sid, aid, tid) {
			m.dropTaskWatchLocked(key)
		}
	case "session":
		if len(agentIDs) == 0 {
			agentIDs = []string{"main"}
		}
		var dead []string
		for _, raw := range agentIDs {
			aid := strings.TrimSpace(raw)
			if aid == "" {
				continue
			}
			if hasGen {
				m.dropReplacedSessionLocked(sid, aid, gen.WatchGen("session", sid, aid, ""))
			} else if !hasChecker || !checker.WatchActive("session", sid, aid, "") {
				dead = append(dead, aid)
			}
		}
		if len(dead) > 0 {
			m.dropSessionWatchLocked(sid, dead)
		}
	}
}

// Drop notifications only retire locally held subscriptions when there is a
// replacement. A fresh watch also prunes orphaned generations before counting.
func (m *Manager) dropReplacedSessionLocked(sid, aid string, current uint64) {
	if current == 0 {
		m.dropSessionWatchLocked(sid, []string{aid})
		return
	}
	if aid == "main" {
		for pluginID, held := range m.sessionWatches {
			stored := m.sessionWatchGens[pluginID][sid]
			if held[sid] <= 0 || stored == 0 || stored == current {
				continue
			}
			m.dropPluginSessionWatchHandlesLocked(pluginID, sid)
			delete(m.sessionWatchGens[pluginID], sid)
			if len(m.sessionWatchGens[pluginID]) == 0 {
				delete(m.sessionWatchGens, pluginID)
			}
		}
		return
	}
	for pluginID, bySession := range m.sessionAgentWatches {
		stored := m.sessionAgentWatchGens[pluginID][sid][aid]
		if bySession[sid][aid] == 0 || stored == 0 || stored == current {
			continue
		}
		m.dropSessionAgentWatchHandlesLocked(pluginID, sid, aid)
		byGen := m.sessionAgentWatchGens[pluginID]
		delete(byGen[sid], aid)
		if len(byGen[sid]) == 0 {
			delete(byGen, sid)
		}
		if len(byGen) == 0 {
			delete(m.sessionAgentWatchGens, pluginID)
		}
	}
}

// releaseSessionWatches drops everything a plugin was watching, forwarding one
// unsubscribe per session and task it actually held.
func (m *Manager) releaseSessionWatches(ctx context.Context, id string) error {
	// Taking the transition lock keeps a watch that is already forwarding from
	// re-creating the count after the release read it, which would leave a
	// subscription nothing owns any more.
	m.sessionWatchMu.Lock()
	defer m.sessionWatchMu.Unlock()
	m.mu.Lock()
	held := m.sessionWatches[id]
	heldGens := m.sessionWatchGens[id]
	heldAgents := m.sessionAgentWatches[id]
	heldAgentGens := m.sessionAgentWatchGens[id]
	heldTasks := m.taskWatches[id]
	heldTaskGens := m.taskWatchGens[id]
	core := m.core
	genChecker, hasGenChecker := core.(watchGenChecker)
	if hasGenChecker {
		// A lease whose generation no longer matches the live subscription belongs
		// to whoever re-subscribed after this plugin's stream was dropped, so it is
		// dropped locally and never released at the core.
		filtered := map[string]int{}
		for sid := range held {
			if storedGen := heldGens[sid]; storedGen != 0 && storedGen != genChecker.WatchGen("session", sid, "main", "") {
				continue
			}
			filtered[sid] = held[sid]
		}
		held = filtered
		filteredAgents := map[string]map[string]int{}
		for sid, agents := range heldAgents {
			kept := map[string]int{}
			for aid := range agents {
				if storedGen := heldAgentGens[sid][aid]; storedGen != 0 && storedGen != genChecker.WatchGen("session", sid, aid, "") {
					continue
				}
				kept[aid] = agents[aid]
			}
			if len(kept) > 0 {
				filteredAgents[sid] = kept
			}
		}
		heldAgents = filteredAgents
		filteredTasks := map[pluginTaskWatchKey]int{}
		for key := range heldTasks {
			if storedGen := heldTaskGens[key]; storedGen != 0 && storedGen != genChecker.WatchGen("task", key.sessionID, key.agentID, key.taskID) {
				continue
			}
			filteredTasks[key] = heldTasks[key]
		}
		heldTasks = filteredTasks
	}
	delete(m.sessionWatches, id)
	delete(m.sessionWatchGens, id)
	delete(m.sessionAgentWatches, id)
	delete(m.sessionAgentWatchGens, id)
	delete(m.taskWatches, id)
	delete(m.taskWatchGens, id)
	m.mu.Unlock()
	if (len(held) == 0 && len(heldAgents) == 0 && len(heldTasks) == 0) || core == nil {
		return nil
	}
	var failures []string
	for key := range heldTasks {
		if _, err := core.Action(ctx, "tasks.unwatch", key.payload(nil, nil)); err != nil {
			failures = append(failures, key.sessionID+"/"+key.taskID)
		}
	}
	for sessionID, agents := range heldAgents {
		if len(agents) == 0 {
			continue
		}
		ids := make([]string, 0, len(agents)+1)
		if held[sessionID] > 0 {
			ids = append(ids, "main")
			delete(held, sessionID)
		}
		for aid := range agents {
			ids = append(ids, aid)
		}
		sort.Strings(ids)
		payload, _ := json.Marshal(map[string]any{"id": sessionID, "agentIds": ids})
		if _, err := core.Action(ctx, "sessions.unwatch", payload); err != nil {
			failures = append(failures, sessionID)
		}
	}
	for sessionID := range held {
		payload, _ := json.Marshal(map[string]any{"id": sessionID})
		if _, err := core.Action(ctx, "sessions.unwatch", payload); err != nil {
			failures = append(failures, sessionID)
		}
	}
	if len(failures) > 0 {
		return fmt.Errorf("会话订阅未能全部释放：%s", strings.Join(failures, ", "))
	}
	return nil
}
