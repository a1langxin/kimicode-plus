package desktop

import (
	"context"
	"errors"
	"maps"
	"slices"
	"strings"
	"time"
	"unicode/utf8"
)

// Offsets count bytes. Empty output still carries the caller's initial offset.
func (s *NativeService) publishTaskOutput(frame *NativeFrame) {
	const maxTaskOutputChunkBytes = 65536
	offset := frame.Offset
	publish := func(text string) {
		s.bus.Publish("session:"+frame.SessionID, map[string]any{
			"type":      "task.output",
			"sessionId": frame.SessionID,
			"agentId":   frame.AgentID,
			"taskId":    frame.TaskID,
			"offset":    offset,
			"text":      text,
		})
		offset += int64(len(text))
	}
	text := frame.Text
	if len(text) <= maxTaskOutputChunkBytes {
		publish(text)
		return
	}
	for len(text) > 0 {
		cut := len(text)
		if cut > maxTaskOutputChunkBytes {
			cut = maxTaskOutputChunkBytes
			for cut > 0 && !utf8.RuneStart(text[cut]) {
				cut--
			}
			if cut == 0 {
				// DecodeRuneInString consumes at least one byte for nonempty input.
				_, cut = utf8.DecodeRuneInString(text)
			}
		}
		// A retained tail chunk must not pin the entire original task output.
		publish(strings.Clone(text[:cut]))
		text = text[cut:]
	}
}

func (s *NativeService) sessionTasks(ctx context.Context, sessionID, statusFilter string) (map[string]any, error) {
	id := strings.TrimSpace(sessionID)
	if id == "" {
		return nil, errors.New("缺少会话 ID")
	}
	s.watchMu.Lock()
	s.mu.Lock()
	cached := s.cache[id]
	complete := cached.tasksKnown["main"] && (cached.liveEpoch == 0 || cached.liveEpoch == s.kap.connectionEpoch())
	for aid := range s.agentWatchRefs[id] {
		complete = complete && cached.tasksKnown[aid]
	}
	for key := range s.taskWatchRefs {
		if key.sessionID == id {
			complete = complete && cached.tasksKnown[key.agentID]
		}
	}
	for _, task := range cached.tasks {
		complete = complete && cached.tasksKnown[taskAgentID(task)]
	}
	s.mu.Unlock()
	s.watchMu.Unlock()
	var tasks []NativeTask
	if complete {
		tasks = sortedTasks(cached.tasks)
	} else {
		legacy, err := s.kap.LegacySessionTasks(ctx, id, statusFilter)
		if err != nil {
			return nil, err
		}
		s.mu.Lock()
		latest := s.cache[id]
		if latest.liveEpoch != 0 && latest.liveEpoch != s.kap.connectionEpoch() {
			latest.tasks, latest.tasksKnown = nil, nil
		}
		s.mu.Unlock()
		merged := make(map[string]NativeTask, len(legacy)+len(latest.tasks))
		for _, task := range legacy {
			if !latest.tasksKnown[taskAgentID(task)] {
				merged[task.TaskID] = preserveTaskDetached(task, latest.tasks[task.TaskID])
			}
		}
		for key, task := range latest.tasks {
			if latest.tasksKnown[taskAgentID(task)] || task != cached.tasks[key] {
				merged[key] = task
			}
		}
		tasks = sortedTasks(merged)
	}
	if filter := strings.TrimSpace(statusFilter); filter != "" {
		tasks = slices.DeleteFunc(tasks, func(task NativeTask) bool { return task.Status != filter })
	}
	if tasks == nil {
		tasks = []NativeTask{}
	}
	return map[string]any{"items": tasks, "tasks": tasks, "total": len(tasks)}, nil
}

func (s *NativeService) stopSessionTask(ctx context.Context, sessionID, agentID, taskID string) (any, error) {
	sid := strings.TrimSpace(sessionID)
	tid := strings.TrimSpace(taskID)
	if sid == "" || tid == "" {
		return nil, errors.New("缺少会话 ID 或任务 ID")
	}
	aid := strings.TrimSpace(agentID)
	if aid == "" {
		s.mu.Lock()
		if cached, ok := s.cache[sid]; ok {
			if existing, found := cached.tasks[tid]; found && existing.AgentID != "" {
				aid = existing.AgentID
			}
		}
		s.mu.Unlock()
	}
	if aid == "" {
		aid = "main"
	}
	task, wsErr := s.kap.StopTaskWS(ctx, sid, aid, tid)
	if wsErr == nil {
		if task != nil {
			s.mu.Lock()
			if cached, ok := s.cache[sid]; ok {
				if cached.tasks == nil {
					cached.tasks = map[string]NativeTask{}
				} else {
					cached.tasks = maps.Clone(cached.tasks)
				}
				cached.tasks[tid] = *task
				s.cache[sid] = cached
			}
			s.mu.Unlock()
		}
		return map[string]any{"stopped": true, "task": task}, nil
	}
	var native *NativeError
	if errors.As(wsErr, &native) {
		return nil, wsErr
	}
	legacy, legacyErr := s.kap.LegacyCancelTask(ctx, sid, tid)
	if legacyErr == nil {
		s.mu.Lock()
		if cached, ok := s.cache[sid]; ok {
			cached.tasks = maps.Clone(cached.tasks)
			cached.tasksKnown = maps.Clone(cached.tasksKnown)
			delete(cached.tasks, tid)
			delete(cached.tasksKnown, aid)
			cached.revision++
			reduceSessionState(&cached)
			s.cache[sid] = cached
		}
		s.mu.Unlock()
		return legacy, nil
	}
	return nil, wsErr
}

func taskStartTime(task NativeTask) time.Time {
	started, _ := time.Parse(time.RFC3339Nano, task.StartedAt)
	return started
}

func sortedTasks(taskMap map[string]NativeTask) []NativeTask {
	if len(taskMap) == 0 {
		return nil
	}
	ids := make([]string, 0, len(taskMap))
	for id := range taskMap {
		ids = append(ids, id)
	}
	slices.SortFunc(ids, func(a, b string) int {
		taskA, taskB := taskMap[a], taskMap[b]
		if activeA, activeB := activeTask(taskA), activeTask(taskB); activeA != activeB {
			if activeA {
				return -1
			}
			return 1
		}
		if order := taskStartTime(taskA).Compare(taskStartTime(taskB)); order != 0 {
			return order
		}
		return strings.Compare(a, b)
	})
	out := make([]NativeTask, 0, len(ids))
	for _, id := range ids {
		out = append(out, taskMap[id])
	}
	return out
}

type sessionState struct {
	status, activity, pending, lastTurnReason string
	busy, main                                bool
}

func stateFromSession(session NativeSession) *sessionState {
	return &sessionState{
		status: session.Status, activity: session.Activity, pending: session.PendingInteraction,
		lastTurnReason: session.LastTurnReason, busy: session.Busy, main: session.MainTurnActive,
	}
}

func taskAgentID(task NativeTask) string {
	return firstNonEmpty(task.AgentID, "main")
}

func preserveTaskDetached(task, previous NativeTask) NativeTask {
	if task.Detached == nil && taskAgentID(previous) == taskAgentID(task) {
		task.Detached = previous.Detached
	}
	return task
}

func activeTask(task NativeTask) bool {
	if task.Detached != nil && !*task.Detached {
		return false
	}
	switch task.Status {
	case "queued", "pending", "running", "stopping":
		return true
	}
	return false
}

func activeState(status string) bool {
	return status == "running" || status == "turn"
}

func terminalTurn(turn NativeTurn) bool {
	if turn.EndedAt != "" || turn.Outcome != "" || turn.EndReason != "" || turn.Error != nil {
		return true
	}
	switch turn.Status {
	case "ended", "completed", "failed", "error", "cancelled", "canceled", "interrupted", "aborted":
		return true
	}
	return false
}

func reduceSessionState(cache *cachedSession) {
	if cache.baseState == nil {
		cache.baseState = stateFromSession(cache.session)
	}
	base := cache.baseState
	session := &cache.session
	background := base.activity == "background" || base.status == "background"
	if cache.tasksKnown["main"] {
		background = false
	}
	for _, task := range cache.tasks {
		background = background || activeTask(task)
	}
	legacyBusy := base.activity != "" && base.activity != "idle" && !activeState(base.activity) && base.activity != "background"
	running := base.main || activeState(base.activity) || activeState(base.status) ||
		(base.busy && !legacyBusy && base.activity != "background" && base.status != "background")
	reason := base.lastTurnReason
	turnEnded := false
	lastWasProbe := false
	if !cache.ignoreTurnActivity && len(cache.turns) > 0 {
		last := cache.turns[len(cache.turns)-1]
		turnEnded = terminalTurn(last)
		if origin := cache.turnOrigins[last.TurnID]; origin != nil && origin.Kind == "keepalive_probe" {
			lastWasProbe = true
		}
		switch {
		case turnEnded:
			running = false
			if !lastWasProbe {
				reason = turnEndState(last)
			} else {
				// Terminal keepalive probe must not overwrite LastTurnReason or force Phase="error".
				reason = ""
				for i := len(cache.turns) - 2; i >= 0; i-- {
					t := cache.turns[i]
					if o := cache.turnOrigins[t.TurnID]; o != nil && o.Kind == "keepalive_probe" {
						continue
					}
					if terminalTurn(t) {
						reason = turnEndState(t)
						break
					}
				}
			}
		case activeState(last.Status):
			running = true
		}
	}
	if cache.liveForeground != "" {
		running = cache.liveForeground == "running"
	}

	pending := base.pending
	if cache.liveInteractionsCurrent {
		pending = "none"
	}
	for _, interaction := range cache.interactions {
		if interaction.Status == "ended" {
			continue
		}
		if interaction.Kind == "approval" || pending == "" || pending == "none" {
			pending = interaction.Kind
		}
	}
	var approvals []NativeApproval
	if pending != "none" || hasActiveLiveInteractions(cache.interactions) {
		approvals = turnApprovalsWithInteractions(cache.turns, cache.interactions, cache.liveInteractionsCurrent)
	}
	if approvals == nil {
		approvals = []NativeApproval{}
	}
	if len(approvals) > 0 && pending == "" {
		pending = "approval"
	}
	if len(approvals) == 0 && pending != "none" && len(cache.turns) > 0 && !hasActiveLiveInteractions(cache.interactions) {
		for _, item := range cache.turns[len(cache.turns)-1].Items {
			if cache.interactions[item.InteractionID].Status == "ended" || turnEnded && item.Stage == "awaiting_approval" {
				pending = "none"
				break
			}
		}
	}
	cache.approvals = approvals
	session.PendingInteraction = firstNonEmpty(pending, "none")
	session.MainTurnActive = running
	session.Busy = running || background || legacyBusy && !turnEnded && cache.liveForeground == ""
	session.LastTurnReason = reason
	session.Status, session.Activity = base.status, base.activity
	if running {
		session.Status, session.Activity = "running", "turn"
		if base.status == "turn" && cache.liveForeground == "" {
			session.Status = "turn"
		}
	} else if background {
		session.Status, session.Activity = "background", "background"
	} else if !session.Busy {
		if session.Status == "" || activeState(session.Status) || session.Status == "background" {
			session.Status = "idle"
		}
		if session.Activity != "" || cache.liveForeground != "" {
			session.Activity = "idle"
		}
	}
	if cache.agent != nil {
		agent := *cache.agent
		agent.Status = "idle"
		if running {
			agent.Status = "running"
		}
		cache.agent = &agent
	}
	switch {
	case session.PendingInteraction != "none":
		session.Phase = "awaiting_approval"
	case running:
		session.Phase = "running"
	case background:
		session.Phase = "background"
	case cache.turnsError != "" || reason == "failed" || reason == "error" ||
		(!lastWasProbe && (session.Status == "failed" || session.Status == "error") && reason == ""):
		session.Phase = "error"
	default:
		session.Phase = "idle"
	}
}

func clearForegroundTasks(cache *cachedSession, agentID string) {
	cache.tasks = maps.Clone(cache.tasks)
	for key, task := range cache.tasks {
		if taskAgentID(task) == agentID && task.Detached != nil && !*task.Detached {
			delete(cache.tasks, key)
		}
	}
}

func applyTaskFrameToCache(cache *cachedSession, frame NativeFrame) NativeFrame {
	agentID := firstNonEmpty(frame.AgentID, "main")
	previous := cache.tasks
	if previous == nil {
		cache.tasks = map[string]NativeTask{}
	} else {
		cache.tasks = maps.Clone(previous)
	}
	store := func(task NativeTask) NativeTask {
		if task.TaskID == "" {
			return task
		}
		task.SessionID = firstNonEmpty(task.SessionID, frame.SessionID)
		task.AgentID = firstNonEmpty(task.AgentID, agentID)
		task = preserveTaskDetached(task, previous[task.TaskID])
		cache.tasks[task.TaskID] = task
		return task
	}
	switch frame.Type {
	case "task.list":
		if cache.tasksKnown == nil {
			cache.tasksKnown = map[string]bool{}
		} else {
			cache.tasksKnown = maps.Clone(cache.tasksKnown)
		}
		cache.tasksKnown[agentID] = true
		for id, existing := range previous {
			if taskAgentID(existing) == agentID {
				delete(cache.tasks, id)
			}
		}
		frame.Tasks = slices.Clone(frame.Tasks)
		for i, task := range frame.Tasks {
			frame.Tasks[i] = store(task)
		}
	case "task":
		frame.Detached = store(frame.AsTask()).Detached
	}
	return frame
}
