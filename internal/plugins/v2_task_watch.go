package plugins

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"
)

type pluginTaskWatchKey struct {
	sessionID string
	agentID   string
	taskID    string
}

// Offsets belong only to the initial watch. Cancellation and release send
// just the key, even when the original request included offsets.
func (key pluginTaskWatchKey) payload(sinceOffset, tailBytes *int64) json.RawMessage {
	body := map[string]any{"id": key.sessionID, "agentId": key.agentID, "taskId": key.taskID}
	if sinceOffset != nil && *sinceOffset >= 0 {
		body["sinceOffset"] = *sinceOffset
	}
	if tailBytes != nil && *tailBytes > 0 {
		body["tailBytes"] = *tailBytes
	}
	payload, _ := json.Marshal(body)
	return payload
}

func (m *Manager) taskWatch(ctx context.Context, id, token, sessionID, agentID, taskID string, sinceOffset, tailBytes *int64, watch bool) (any, error) {
	sid := strings.TrimSpace(sessionID)
	tid := strings.TrimSpace(taskID)
	if sid == "" {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_SESSION_REQUIRED", "缺少会话 ID")
	}
	if tid == "" {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_TASK_REQUIRED", "缺少任务 ID")
	}
	aid := strings.TrimSpace(agentID)
	if aid == "" {
		aid = "main"
	}
	m.sessionWatchMu.Lock()
	defer m.sessionWatchMu.Unlock()
	key := pluginTaskWatchKey{sessionID: sid, agentID: aid, taskID: tid}

	m.mu.Lock()
	if watch {
		if err := m.watchActiveLocked(id, token); err != nil {
			m.mu.Unlock()
			return nil, err
		}
	}
	core := m.core
	if core == nil {
		m.mu.Unlock()
		return nil, apiError(http.StatusServiceUnavailable, "PLUGIN_CORE_UNAVAILABLE", "核心服务尚未就绪，无法执行该动作")
	}
	forward := m.transitionTaskWatchLocked(core, id, key, watch)
	m.mu.Unlock()
	if !forward {
		return map[string]any{"watching": watch, "sessionId": sid, "agentId": aid, "taskId": tid}, nil
	}
	action := "tasks.watch"
	if !watch {
		action = "tasks.unwatch"
		sinceOffset, tailBytes = nil, nil
	}
	value, err := core.Action(ctx, action, key.payload(sinceOffset, tailBytes))
	if err != nil {
		m.adjustTaskWatch(id, key, !watch)
		return nil, coreFailure(action, err)
	}
	if watch {
		m.mu.Lock()
		if staleErr := m.watchActiveLocked(id, token); staleErr != nil {
			undo := m.adjustTaskWatchLocked(id, key, false)
			m.mu.Unlock()
			if undo {
				undoAcceptedWatch(core, "tasks.unwatch", key.payload(nil, nil))
			}
			return nil, staleErr
		}
		if gen, ok := core.(watchGenChecker); ok {
			m.recordTaskWatchGenLocked(id, key, gen.WatchGen("task", sid, aid, tid))
		}
		m.mu.Unlock()
	}
	return value, nil
}

func (m *Manager) transitionTaskWatchLocked(core Core, id string, key pluginTaskWatchKey, watch bool) bool {
	if checker, ok := core.(watchActiveChecker); watch && ok && !checker.WatchActive("task", key.sessionID, key.agentID, key.taskID) {
		m.dropTaskWatchLocked(key)
		m.dropTaskWatchGenLocked(key)
	}
	gen, ok := core.(watchGenChecker)
	if !ok {
		return m.adjustTaskWatchLocked(id, key, watch)
	}
	current := gen.WatchGen("task", key.sessionID, key.agentID, key.taskID)
	stored := m.taskWatchGens[id][key]
	if !watch {
		forward := m.adjustTaskWatchLocked(id, key, false)
		if stored != 0 && stored != current {
			// Preserve the existing key-wide local reset. Never send a stale
			// cancellation to the core, where the new stream has another owner.
			m.dropTaskWatchLocked(key)
			m.dropTaskWatchGenLocked(key)
			return false
		}
		return forward
	}
	if stored != current {
		m.pruneTaskWatchesLocked(key, current)
		if m.taskWatches[id][key] > 0 {
			// An existing handle with no generation has historically gained an
			// extra count here before the ordinary watch adjustment below.
			m.taskWatches[id][key]++
		}
	}
	return m.adjustTaskWatchLocked(id, key, true)
}

// Called on both reconnect and subscription. Until a generation is known,
// preserve the plugin's count unless the core reports the stream is gone.
func (m *Manager) pruneTaskWatchesLocked(key pluginTaskWatchKey, current uint64) {
	if current == 0 {
		m.dropTaskWatchLocked(key)
		m.dropTaskWatchGenLocked(key)
		return
	}
	for pluginID, held := range m.taskWatches {
		stored := m.taskWatchGens[pluginID][key]
		if held[key] <= 0 || stored == 0 || stored == current {
			continue
		}
		delete(held, key)
		delete(m.taskWatchGens[pluginID], key)
		if len(held) == 0 {
			delete(m.taskWatches, pluginID)
		}
		if len(m.taskWatchGens[pluginID]) == 0 {
			delete(m.taskWatchGens, pluginID)
		}
	}
}

func (m *Manager) recordTaskWatchGenLocked(id string, key pluginTaskWatchKey, current uint64) {
	if current == 0 {
		m.dropTaskWatchGenLocked(key)
		return
	}
	if m.taskWatchGens == nil {
		m.taskWatchGens = map[string]map[pluginTaskWatchKey]uint64{}
	}
	if m.taskWatchGens[id] == nil {
		m.taskWatchGens[id] = map[pluginTaskWatchKey]uint64{}
	}
	m.taskWatchGens[id][key] = current
}

func (m *Manager) dropTaskWatchLocked(key pluginTaskWatchKey) {
	for pluginID, held := range m.taskWatches {
		delete(held, key)
		if len(held) == 0 {
			delete(m.taskWatches, pluginID)
		}
	}
}

func (m *Manager) dropTaskWatchGenLocked(key pluginTaskWatchKey) {
	for pluginID, held := range m.taskWatchGens {
		delete(held, key)
		if len(held) == 0 {
			delete(m.taskWatchGens, pluginID)
		}
	}
}

func (m *Manager) adjustTaskWatch(id string, key pluginTaskWatchKey, watch bool) bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.adjustTaskWatchLocked(id, key, watch)
}

func (m *Manager) adjustTaskWatchLocked(id string, key pluginTaskWatchKey, watch bool) bool {
	if m.taskWatches == nil {
		m.taskWatches = map[string]map[pluginTaskWatchKey]int{}
	}
	held := m.taskWatches[id]
	if held == nil {
		held = map[pluginTaskWatchKey]int{}
		m.taskWatches[id] = held
	}
	forward := false
	switch {
	case watch:
		forward = held[key] == 0
		held[key] += 1
	case held[key] > 1:
		held[key] -= 1
	case held[key] == 1:
		delete(held, key)
		forward = true
	}
	if len(held) == 0 {
		delete(m.taskWatches, id)
	}
	return forward
}
