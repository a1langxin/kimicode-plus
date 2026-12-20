package desktop

import (
	"strings"
	"time"
)

// NativeService.mu owns these entries. Turns and item slices are copy-on-write.
// The identity check also covers a replay or refresh with identical IDs. Never
// expose memo.messages directly: origin and streaming belong to each snapshot.
type turnProjection struct {
	id       string
	items    []NativeItem
	messages []NativeMessage
}

func (p turnProjection) matches(t NativeTurn) bool {
	return p.id == t.TurnID && len(p.items) == len(t.Items) && (len(t.Items) == 0 || &p.items[0] == &t.Items[0])
}

// Carry over the unchanged items of a live turn when the frame replaces one
// element in its cloned slice. Structural edits invalidate the whole turn.
func (c *cachedSession) changedItem(turn, item int, previous NativeTurn) {
	if turn >= len(c.projections) {
		return
	}
	p := &c.projections[turn]
	next := c.turns[turn].Items
	if !p.matches(previous) || len(next) != len(previous.Items) || item < 0 {
		*p = turnProjection{}
		return
	}
	p.items = next
	p.messages[item] = NativeMessage{}
}

func (s *NativeService) publishViewLocked(id string) {
	s.publishView(id, boundarySnapshot)
}

func (s *NativeService) publishView(id string, domain snapshotDomain) {
	c, ok := s.cache[id]
	if !ok {
		return
	}
	if len(c.projections) != len(c.turns) {
		entries := make([]turnProjection, len(c.turns))
		copy(entries, c.projections)
		c.projections = entries
	}
	view := assembleSessionView(c, c.turnOrigins, c.projections)
	c.viewSequence = s.bus.publish("session:"+id, view, domain)
	s.cache[id] = c
}

// Only the projection is delayed. The authoritative cache, revisions and
// automation/activity handlers still receive every frame synchronously.
const streamInterval = 40 * time.Millisecond

type streamKey struct {
	turn, item, field string
	epoch             uint64
}

type viewStream struct {
	key   streamKey
	due   time.Time
	timer *time.Timer
	text  strings.Builder
}

// Streaming and item updates must agree on the field when it is implicit.
func (f *NativeFrame) deltaField() string {
	switch f.Type {
	case "reasoning.delta", "thinking.delta":
		if f.Field == "" {
			return strings.TrimSuffix(f.Type, ".delta")
		}
		return f.Field
	case "item.delta":
		return f.Field
	}
	return ""
}

func textStream(f NativeFrame) streamKey {
	if f.AgentID != "" && f.AgentID != "main" {
		return streamKey{}
	}
	field := f.deltaField()
	switch field {
	case "text", "reasoning", "thinking", "output", "input_text":
		return streamKey{f.TurnID, firstNonEmpty(f.ItemID, f.Item.ItemID), field, f.epoch}
	}
	return streamKey{}
}

// Called before a state boundary and on last release. A callback that already
// woke up must win the identity check under mu before it may publish anything.
func (s *NativeService) finishStreamLocked(id string) {
	st := s.streams[id]
	if st == nil {
		return
	}
	delete(s.streams, id)
	if st.timer != nil {
		if st.timer.Stop() {
			s.wg.Done()
		}
		s.publishViewLocked(id)
	}
}

func (s *NativeService) streamViewLocked(id string, key streamKey) {
	if s.streamClosed {
		return
	}
	if key.field == "" {
		s.publishViewLocked(id)
		return
	}
	if s.streams == nil {
		s.streams = make(map[string]*viewStream)
	}
	st := s.streams[id]
	now := time.Now()
	if st == nil {
		s.streams[id] = &viewStream{key: key, due: now.Add(streamInterval)}
		s.publishViewLocked(id)
		return
	}
	if st.timer != nil {
		return
	}
	if !now.Before(st.due) {
		st.due = now.Add(streamInterval)
		s.publishView(id, streamSnapshot)
		return
	}
	s.wg.Add(1)
	st.timer = time.AfterFunc(st.due.Sub(now), func() {
		defer s.wg.Done()
		s.mu.Lock()
		defer s.mu.Unlock()
		if s.streams[id] != st {
			return
		}
		st.timer = nil
		st.due = time.Now().Add(streamInterval)
		s.publishView(id, streamSnapshot)
	})
}
