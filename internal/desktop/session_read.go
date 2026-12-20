package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"maps"
	"net/http"
	"net/url"
	"sync"
	"time"
)

func (s *NativeService) nativeTurns(ctx context.Context, id string, count int) ([]NativeTurn, error) {
	raw, err := s.kap.Request(ctx, http.MethodGet, fmt.Sprintf("/sessions/%s/agents/main/turns?page_size=%d", url.PathEscape(id), count), nil)
	if err != nil {
		return nil, err
	}
	page, err := decodeNative[struct {
		Turns []NativeTurn `json:"turns"`
	}](raw, "会话轮次")
	return page.Turns, err
}

// sessionHistory reads one page of an agent's turns with the official ordinal
// cursor. Unlike sessionView it is not capped at the newest 50 turns and does not
// fill the live cache: history is read-only paging, and mixing it into the cache
// would make the next event frame replace the newest page with an older one.
func (s *NativeService) sessionHistory(ctx context.Context, input map[string]any) (any, error) {
	id := stringInput(input, "id")
	if id == "" {
		return nil, errors.New("缺少会话 ID")
	}
	agent := stringInput(input, "agentId")
	if agent == "" {
		agent = "main"
	}
	size := intInput(input, "size", 50)
	if size < 1 {
		size = 1
	}
	if size > 100 {
		size = 100
	}
	query := fmt.Sprintf("/sessions/%s/agents/%s/turns?page_size=%d", url.PathEscape(id), url.PathEscape(agent), size)
	before := intInput(input, "before", 0)
	if before > 0 {
		query += fmt.Sprintf("&before_ordinal=%d", before)
	}
	raw, err := s.kap.Request(ctx, http.MethodGet, query, nil)
	if err != nil {
		return nil, err
	}
	page, err := decodeNative[struct {
		Turns   []NativeTurn `json:"turns"`
		HasMore bool         `json:"has_more"`
	}](raw, "会话历史")
	if err != nil {
		return nil, err
	}
	origins := s.loadSessionTurnOrigins(id, page.Turns)
	messages := []NativeMessage{}
	for _, turn := range page.Turns {
		origin := origins[turn.TurnID]
		turnMsgs := turnMessages(turn)
		for i := range turnMsgs {
			turnMsgs[i].Origin = origin
		}
		messages = append(messages, turnMsgs...)
		if turn.Error != nil {
			messages = append(messages, NativeMessage{ID: turn.TurnID + "-error", TurnID: turn.TurnID, Role: "error", Text: turn.Error.Message, ErrorCode: turn.Error.Code, Origin: origin})
		}
	}
	var nextBefore *int64
	for _, turn := range page.Turns {
		if turn.Ordinal == nil {
			continue
		}
		if nextBefore == nil || *turn.Ordinal < *nextBefore {
			value := *turn.Ordinal
			nextBefore = &value
		}
	}
	return map[string]any{
		"sessionId":  id,
		"agentId":    agent,
		"messages":   messages,
		"approvals":  turnApprovals(page.Turns),
		"hasMore":    page.HasMore,
		"nextBefore": nextBefore,
		"pageSize":   size,
	}, nil
}

func (s *NativeService) readSession(ctx context.Context, id string) (cachedSession, error) {
	reqCtx, cancel := context.WithCancel(ctx)
	defer cancel()

	var (
		session    NativeSession
		sessionErr error
		turns      []NativeTurn
		turnsErr   error
		goal       json.RawMessage
		goalKnown  bool
		wg         sync.WaitGroup
	)
	wg.Add(3)
	go func() {
		defer wg.Done()
		raw, err := s.kap.Request(reqCtx, http.MethodGet, "/sessions/"+id, nil)
		if err != nil {
			sessionErr = err
			cancel()
			return
		}
		session, sessionErr = decodeNativeSession(raw)
		if sessionErr != nil {
			cancel()
		}
	}()
	go func() {
		defer wg.Done()
		turns, turnsErr = s.nativeTurns(reqCtx, id, sessionViewTurnLimit)
		if turnsErr != nil {
			cancel()
		}
	}()
	go func() {
		defer wg.Done()
		if raw, goalErr := s.kap.Request(reqCtx, http.MethodGet, "/sessions/"+id+"/goal", nil); goalErr == nil {
			goalKnown = true
			if string(raw) != "null" {
				goal = raw
			}
		}
	}()
	wg.Wait()
	if sessionErr != nil {
		return cachedSession{}, sessionErr
	}
	if turnsErr != nil {
		return cachedSession{}, turnsErr
	}
	turns = compactCachedTurns(turns)
	origins := s.loadSessionTurnOrigins(id, turns)
	loaded := cachedSession{
		session:            session,
		turns:              turns,
		turnsKnown:         true,
		turnOrigins:        origins,
		turnOriginsVersion: s.turnOriginVersion.Load(),
		goal:               goal,
		goalKnown:          goalKnown,
	}
	reduceSessionState(&loaded)
	return loaded, nil
}

func sessionActivityTime(session NativeSession, fallback time.Time) time.Time {
	if updated, err := time.Parse(time.RFC3339Nano, session.UpdatedAt); err == nil {
		return updated
	}
	return fallback
}

func (s *NativeService) mergeColdSession(loaded *cachedSession, prev cachedSession, keepLive bool) {
	s.finishStreamLocked(loaded.session.ID)
	loaded.viewSequence = max(prev.viewSequence, s.cache[loaded.session.ID].viewSequence)
	loaded.lastAccess = prev.lastAccess
	loaded.lastActivity = prev.lastActivity
	loaded.interactionRevision = prev.interactionRevision
	loaded.turnsRevision = prev.turnsRevision
	if len(prev.turns) > 0 && !prev.ignoreTurnActivity {
		last := prev.turns[len(prev.turns)-1]
		if len(loaded.turns) == 0 && prev.liveForeground == "idle" && terminalTurn(last) && loaded.session.UpdatedAt == prev.session.UpdatedAt {
			loaded.turns = prev.turns
		} else if i := len(loaded.turns) - 1; i >= 0 && loaded.turns[i].TurnID == last.TurnID && terminalTurn(last) && !terminalTurn(loaded.turns[i]) {
			loaded.turns[i] = last
		}
	}
	loaded.interactions = retainEndedInteractions(prev.interactions)
	loaded.todos, loaded.notices = prev.todos, prev.notices
	if prev.liveEpoch != 0 && s.kap.connectionEpoch() == prev.liveEpoch {
		loaded.liveEpoch = prev.liveEpoch
		loaded.tasks, loaded.tasksKnown = prev.tasks, prev.tasksKnown
		loaded.subagentTurns = prev.subagentTurns
	}
	if keepLive {
		if loaded.session.PendingInteraction != "none" {
			loaded.interactions = prev.interactions
		}
		loaded.liveInteractionsCurrent = prev.liveInteractionsCurrent &&
			(loaded.session.PendingInteraction == "none" || hasActiveLiveInteractions(prev.interactions))
		if prev.agent != nil && loaded.liveEpoch != 0 {
			agent := *prev.agent
			if loaded.session.Model != "" {
				agent.Model = loaded.session.Model
			}
			agent.Status = ""
			loaded.agent = &agent
		}
	}
}

func (s *NativeService) projectSessionList(sessions []NativeSession) []NativeSession {
	s.mu.Lock()
	defer s.mu.Unlock()
	epoch := s.kap.connectionEpoch()
	if epoch == 0 {
		return sessions
	}
	for i, session := range sessions {
		cached := s.cache[session.ID]
		if cached.liveEpoch != epoch || cached.session.UpdatedAt != "" && cached.session.UpdatedAt != session.UpdatedAt {
			continue
		}
		cached.session = session
		cached.baseState = stateFromSession(session)
		reduceSessionState(&cached)
		sessions[i] = cached.session
	}
	return sessions
}

func backfillSession(session *NativeSession, loaded NativeSession) {
	session.ID = firstNonEmpty(session.ID, loaded.ID)
	session.Title = firstNonEmpty(session.Title, loaded.Title)
	session.CWD = firstNonEmpty(session.CWD, loaded.CWD)
	session.Model = firstNonEmpty(session.Model, loaded.Model)
	session.UpdatedAt = firstNonEmpty(session.UpdatedAt, loaded.UpdatedAt)
	session.ParentSessionID = firstNonEmpty(session.ParentSessionID, loaded.ParentSessionID)
	session.Archived = session.Archived || loaded.Archived
	session.ArchivedAt = firstNonEmpty(session.ArchivedAt, loaded.ArchivedAt)
	if session.Metadata == nil {
		session.Metadata = loaded.Metadata
	}
	if session.AgentConfig == nil {
		session.AgentConfig = loaded.AgentConfig
	}
	if session.Usage == nil {
		session.Usage = loaded.Usage
	}
}

func (s *NativeService) sessionView(ctx context.Context, id string) (SessionView, error) {
	if id == "" {
		return SessionView{}, errors.New("缺少会话 ID")
	}
	s.mu.Lock()
	mySeq := s.beginSessionReadLocked(id)
	start := s.cache[id]
	s.mu.Unlock()
	defer s.endSessionRead(id)
	loaded, err := s.readSession(ctx, id)
	if err != nil {
		return SessionView{}, err
	}
	return s.sessionViewWithOrigins(s.mergeSessionView(id, mySeq, start, loaded)), nil
}

func (s *NativeService) mergeSessionView(id string, mySeq uint64, start, loaded cachedSession) cachedSession {
	now := time.Now().UTC()
	s.watchMu.Lock()
	defer s.watchMu.Unlock()
	s.mu.Lock()
	defer s.mu.Unlock()
	previous, hasPrevious := s.cache[id]
	if s.sessionViewSeq[id] > mySeq && hasPrevious {
		previous.lastAccess = now
		backfillSession(&previous.session, loaded.session)
		reduceSessionState(&previous)
		s.cache[id] = previous
		return previous
	}
	loaded.turns = s.filterRemovedTurnsLocked(id, loaded.turns)
	if s.sessionViewSeq[id] > mySeq {
		loaded.interactions = s.releasedInteractions[id]
		reduceSessionState(&loaded)
		return loaded
	}
	s.storeSessionViewSeqLocked(id, mySeq)
	held := s.mainAgentHeldLocked(id)
	disconnected := start.liveEpoch != 0 && previous.liveEpoch == 0
	if held && !disconnected && previous.revision != start.revision {
		backfillSession(&previous.session, loaded.session)
		if previous.baseState == nil || previous.baseState.status == "" {
			previous.baseState = loaded.baseState
		}
		if !previous.goalKnown && loaded.goalKnown {
			previous.goal, previous.goalKnown = loaded.goal, true
		}
		if loaded.turnsKnown && previous.turnsRevision == start.turnsRevision {
			previous.turnsError = ""
			if !previous.turnsKnown && len(previous.turns) == 0 {
				previous.turns, previous.turnsKnown = loaded.turns, true
			}
		}
		previous.lastAccess = now
		reduceSessionState(&previous)
		s.cache[id] = previous
		return previous
	}
	s.mergeColdSession(&loaded, previous, held)
	loaded.turns = s.keepEarlierOpenTurns(id, previous.turns, loaded.turns)
	loaded.trimLiveTurns()
	if ended := s.releasedInteractions[id]; len(ended) > 0 {
		if loaded.interactions == nil {
			loaded.interactions = ended
		} else {
			loaded.interactions = maps.Clone(loaded.interactions)
			for key, item := range ended {
				if _, seen := loaded.interactions[key]; !seen {
					loaded.interactions[key] = item
				}
			}
		}
	}
	loaded.revision = previous.revision + 1
	if loaded.lastActivity.IsZero() {
		loaded.lastActivity = sessionActivityTime(loaded.session, now)
	}
	loaded.lastAccess = now
	reduceSessionState(&loaded)
	s.cache[id] = loaded
	s.pruneSessionCacheLocked(now, nil)
	if !hasPrevious || previous.session.UpdatedAt != loaded.session.UpdatedAt || previous.session.Phase != loaded.session.Phase {
		s.wakeAutomation()
	}
	return loaded
}
