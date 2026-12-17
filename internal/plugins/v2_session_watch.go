package plugins

import (
	"context"
	"encoding/json"
	"net/http"
	"sort"
	"strings"
)

func parseAgentIDs(raw any) ([]string, error) {
	if raw == nil {
		return nil, nil
	}
	list, ok := raw.([]any)
	if !ok {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "agentIds 必须是字符串数组")
	}
	if len(list) > 32 {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "单次最多订阅 32 个子代理")
	}
	seen := make(map[string]bool, len(list))
	out := make([]string, 0, len(list))
	for _, item := range list {
		text, ok := item.(string)
		if !ok {
			return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "agentIds 必须全部为非空字符串")
		}
		trimmed := strings.TrimSpace(text)
		if trimmed == "" || len(trimmed) > 200 || strings.ContainsAny(trimmed, "\x00\r\n") {
			return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "agentIds 包含无效代理 ID")
		}
		if !seen[trimmed] {
			seen[trimmed] = true
			out = append(out, trimmed)
		}
	}
	sort.Strings(out)
	return out, nil
}

func (m *Manager) watchActiveLocked(id, token string) error {
	if m.closed {
		return m.closedError()
	}
	if m.safe() {
		return apiError(http.StatusConflict, "SAFE_MODE", "安全模式下插件订阅不可用")
	}
	item := m.entries[id]
	if item == nil || item.state != StateEnabled {
		return apiError(http.StatusConflict, "PLUGIN_DISABLED", "插件未启用")
	}
	if token != "" && !subtleEqual(m.tokens[id], token) {
		return apiError(http.StatusConflict, "PLUGIN_DISABLED", "插件会话凭据已失效")
	}
	return nil
}

type watchActiveChecker interface {
	WatchActive(kind, sessionID, agentID, taskID string) bool
}

// A new generation replaces the subscription under the same key. An old lease
// must not cancel someone else's subscription after a reconnect.
type watchGenChecker interface {
	WatchGen(kind, sessionID, agentID, taskID string) uint64
}

type sessionWatchTargets struct {
	main bool
	subs []string
}

func normalizeSessionWatchTargets(agentIDs []string) sessionWatchTargets {
	var targets sessionWatchTargets
	seen := make(map[string]bool, len(agentIDs))
	for _, raw := range agentIDs {
		aid := strings.TrimSpace(raw)
		switch {
		case aid == "main":
			targets.main = true
		case aid != "" && !seen[aid]:
			seen[aid] = true
			targets.subs = append(targets.subs, aid)
		}
	}
	if len(targets.subs) == 0 {
		targets.main = true
	}
	sort.Strings(targets.subs)
	return targets
}

func (t sessionWatchTargets) ids() []string {
	if t.main {
		return append([]string{"main"}, t.subs...)
	}
	return t.subs
}

func (t sessionWatchTargets) payload(sid string, explicit bool) json.RawMessage {
	body := map[string]any{"id": sid}
	if explicit || len(t.subs) > 0 {
		body["agentIds"] = t.ids()
	}
	payload, _ := json.Marshal(body)
	return payload
}

// sessionWatchMu serializes the count change, core call and possible rollback.
// Otherwise a second pane could keep a subscription the core refused to open.
func (m *Manager) sessionWatch(ctx context.Context, id, token, sessionID string, agentIDs []string, watch bool) (map[string]any, error) {
	sessionID = strings.TrimSpace(sessionID)
	if sessionID == "" || len(sessionID) > 200 || strings.ContainsAny(sessionID, "\x00\r\n") {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_SESSION_REQUIRED", "缺少会话 ID")
	}
	explicit := len(agentIDs) > 0
	targets := normalizeSessionWatchTargets(agentIDs)
	m.sessionWatchMu.Lock()
	defer m.sessionWatchMu.Unlock()
	m.mu.Lock()
	if watch {
		if err := m.watchActiveLocked(id, token); err != nil {
			m.mu.Unlock()
			return nil, err
		}
	}
	core := m.core
	if watch {
		m.refreshSessionWatchesLocked(core, id, sessionID, targets.ids())
	}
	forward, changed := m.adjustSessionTargetsLocked(id, sessionID, targets, watch)
	if gen, ok := core.(watchGenChecker); ok && !watch {
		m.excludeStaleUnwatchesLocked(gen, id, sessionID, targets, &forward, &changed)
	}
	m.mu.Unlock()
	if !forward.main && len(forward.subs) == 0 {
		return map[string]any{"sessionId": sessionID, "watching": watch, "forwarded": false}, nil
	}

	// A refused request undoes all changed counts, including extra local panes.
	rollbackLocal := func() {
		if changed.main {
			m.adjustSessionWatch(id, sessionID, !watch)
		}
		if len(changed.subs) > 0 {
			m.adjustSessionAgentWatch(id, sessionID, changed.subs, !watch)
		}
	}
	if core == nil {
		rollbackLocal()
		return nil, apiError(http.StatusServiceUnavailable, "PLUGIN_CORE_UNAVAILABLE", "核心服务尚未就绪，无法执行该动作")
	}
	action := "sessions.unwatch"
	if watch {
		action = "sessions.watch"
	}
	value, err := core.Action(ctx, action, forward.payload(sessionID, explicit))
	if err != nil {
		rollbackLocal()
		return nil, coreFailure(action, err)
	}
	if watch {
		m.mu.Lock()
		staleErr := m.watchActiveLocked(id, token)
		if staleErr != nil {
			undo, _ := m.adjustSessionTargetsLocked(id, sessionID, changed, false)
			m.mu.Unlock()
			if undo.main || len(undo.subs) > 0 {
				undoAcceptedWatch(core, "sessions.unwatch", undo.payload(sessionID, explicit))
			}
			return nil, staleErr
		}
		if gen, ok := core.(watchGenChecker); ok {
			for _, aid := range targets.ids() {
				m.recordSessionWatchGenLocked(id, sessionID, aid, gen.WatchGen("session", sessionID, aid, ""))
			}
		}
		m.mu.Unlock()
	}
	if result, ok := value.(map[string]any); ok {
		result["forwarded"] = true
		return result, nil
	}
	return map[string]any{"sessionId": sessionID, "watching": watch, "forwarded": true}, nil
}

func (m *Manager) refreshSessionWatchesLocked(core Core, id, sid string, agents []string) {
	if checker, ok := core.(watchActiveChecker); ok {
		var dead []string
		for _, aid := range agents {
			if !checker.WatchActive("session", sid, aid, "") {
				dead = append(dead, aid)
			}
		}
		if len(dead) > 0 {
			m.dropSessionWatchLocked(sid, dead)
		}
	}
	gen, ok := core.(watchGenChecker)
	if !ok {
		return
	}
	for _, aid := range agents {
		current := gen.WatchGen("session", sid, aid, "")
		if m.storedSessionWatchGenLocked(id, sid, aid) == current {
			continue
		}
		if current == 0 {
			m.dropSessionWatchLocked(sid, []string{aid})
		} else {
			m.pruneSessionWatchGensLocked(sid, aid, current)
		}
	}
}

// Discard all handles for each expired lease, but still forward the current
// targets in a mixed batch. A later failure must not restore expired handles.
func (m *Manager) excludeStaleUnwatchesLocked(gen watchGenChecker, id, sid string, targets sessionWatchTargets, forward, changed *sessionWatchTargets) {
	stale := make(map[string]bool)
	for _, aid := range targets.ids() {
		stored := m.storedSessionWatchGenLocked(id, sid, aid)
		if stored == 0 || stored == gen.WatchGen("session", sid, aid, "") {
			continue
		}
		if aid == "main" {
			m.dropPluginSessionWatchHandlesLocked(id, sid)
			m.dropSessionWatchGenLocked(id, sid, aid)
			forward.main, changed.main = false, false
		} else {
			stale[aid] = true
			m.dropSessionWatchGenLocked(id, sid, aid)
			m.dropSessionAgentWatchHandlesLocked(id, sid, aid)
		}
	}
	if len(stale) > 0 {
		for _, group := range []*sessionWatchTargets{forward, changed} {
			kept := group.subs[:0]
			for _, aid := range group.subs {
				if !stale[aid] {
					kept = append(kept, aid)
				}
			}
			group.subs = kept
		}
	}
}
