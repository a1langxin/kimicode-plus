package desktop

import (
	"reflect"
	"slices"
	"strings"
)

const (
	historyCount  = 2000
	historyBudget = 32 << 20 // per class, so large snapshots don't displace task.output
)

// Estimate retained Go data rather than encoding an entire view to measure it.
// Shared storage is charged each time. Count slices by capacity and bound the
// traversal of arbitrary JSON payloads. This is a budget, not a process RSS cap.
func eventFootprint(scope string, value any) int {
	return 64 + len(scope) + eventWeight(value)
}

func eventWeight(value any) int {
	if sized, ok := value.(interface{ EventByteSize() int }); ok {
		return sized.EventByteSize()
	}
	if value == nil {
		return 0
	}
	v := reflect.ValueOf(value)
	return int(v.Type().Size()) + referencedBytes(v, 0)
}

func referencedBytes(v reflect.Value, depth int) int {
	if depth > 80 {
		return historyBudget + 1
	}
	n := 0
	switch v.Kind() {
	case reflect.String:
		return v.Len()
	case reflect.Interface, reflect.Pointer:
		if !v.IsNil() {
			return int(v.Elem().Type().Size()) + referencedBytes(v.Elem(), depth+1)
		}
	case reflect.Struct:
		for i := 0; i < v.NumField() && n <= historyBudget; i++ {
			n += referencedBytes(v.Field(i), depth+1)
		}
	case reflect.Slice, reflect.Array:
		n = v.Cap() * int(v.Type().Elem().Size())
		if v.Type().Elem().Kind() != reflect.Uint8 {
			for i := 0; i < v.Len() && n <= historyBudget; i++ {
				n += referencedBytes(v.Index(i), depth+1)
			}
		}
	case reflect.Map:
		n = v.Len() * (48 + int(v.Type().Key().Size()+v.Type().Elem().Size()))
		it := v.MapRange()
		for n <= historyBudget && it.Next() {
			n += referencedBytes(it.Key(), depth+1) + referencedBytes(it.Value(), depth+1)
		}
	}
	return n
}

type snapshotDomain uint8

const (
	orderedEvent snapshotDomain = iota
	boundarySnapshot
	streamSnapshot
	replaceableSnapshot
)

type snapshotKey struct {
	scope  string
	domain snapshotDomain
}

func eventClass(e Event) int {
	if _, ok := e.Value.(SessionView); ok || e.domain != orderedEvent {
		return 1
	}
	return 0
}

func (b *EventBus) retain(e Event) {
	if b.events == nil {
		b.events = make([]Event, historyCount)
	}
	slot := e.Sequence % historyCount
	key := snapshotKey{e.Scope, e.domain}
	if e.domain == boundarySnapshot {
		delete(b.latest, snapshotKey{e.Scope, streamSnapshot})
	}
	if previous := b.latest[key]; previous != 0 {
		b.release(previous % historyCount)
	}
	if b.events[slot].Sequence != 0 {
		b.evict(slot)
	}
	if e.weight > historyBudget {
		b.recordLoss(e)
		return
	}
	class := eventClass(e)
	seq := max(b.evictedThrough[class], e.Sequence-historyCount)
	for b.bytes[class]+int(e.weight) > historyBudget {
		seq++
		i := seq % historyCount
		if b.events[i].Sequence == seq && eventClass(b.events[i]) == class {
			b.evict(i)
		}
	}
	b.bytes[class] += int(e.weight)
	b.events[slot] = e
	if e.domain >= streamSnapshot {
		if b.latest == nil {
			b.latest = make(map[snapshotKey]int64)
		}
		b.latest[key] = e.Sequence
	}
}

func (b *EventBus) release(i int64) Event {
	e := b.events[i]
	b.bytes[eventClass(e)] -= int(e.weight)
	key := snapshotKey{e.Scope, e.domain}
	if b.latest[key] == e.Sequence {
		delete(b.latest, key)
	}
	b.events[i] = Event{}
	return e
}

func (b *EventBus) evict(i int64) {
	e := b.release(i)
	class := eventClass(e)
	b.evictedThrough[class] = max(b.evictedThrough[class], e.Sequence)
	b.recordLoss(e)
}

func (b *EventBus) recordLoss(e Event) {
	if b.lost == nil {
		b.lost = make(map[string]int64)
	}
	if len(b.lost) >= historyCount && b.lost[e.Scope] == 0 {
		// Bound even the scope metadata when thousands of distinct scopes churn.
		for _, seq := range b.lost {
			b.floor = max(b.floor, seq)
		}
		clear(b.lost)
	}
	b.lost[e.Scope] = max(b.lost[e.Scope], e.Sequence)
}

func (b *EventBus) pageLocked(after int64, allowed map[string]bool) EventPage {
	p := EventPage{Events: []Event{}, Next: b.next, BootID: b.bootID, Reset: after > b.next}
	for scope := range allowed {
		// Non-session clients (notably planner) also use the original global
		// expiry signal to refresh state independently of matching events.
		if after < b.lost[scope] || (!strings.HasPrefix(scope, "session:") && after < max(b.floor, b.next-historyCount)) {
			p.Reset = true
		}
	}
	if after >= b.next {
		return p
	}
	for seq := max(after, b.next-historyCount) + 1; seq <= b.next; seq++ {
		event := b.events[seq%historyCount]
		if event.Sequence == seq && allowed[event.Scope] {
			event.weight = 0
			event.domain = orderedEvent
			p.Events = append(p.Events, event)
		}
	}
	return p
}

// Poll is shared by the native and plugin transports. Neither can assume that
// an evicted session snapshot will be followed by another frame. Reconstruct
// only missing views, outside the bus lock, at their real sequence numbers.
func (s *NativeService) recoverViews(p *EventPage, after int64, allowed map[string]bool) {
	if after > p.Next {
		after = 0
	}
	seen := map[string]bool{}
	for _, e := range p.Events {
		if _, ok := e.Value.(SessionView); ok {
			seen[e.Scope] = true
		}
	}
	s.mu.Lock()
	defer s.mu.Unlock()
	for scope := range allowed {
		id, ok := strings.CutPrefix(scope, "session:")
		if !ok || seen[scope] {
			continue
		}
		c, ok := s.cache[id]
		if !ok || c.viewSequence <= after || c.viewSequence > p.Next {
			continue
		}
		p.Reset = true
		view := sessionViewFromCacheWithOrigins(c, c.turnOrigins)
		if eventFootprint(scope, view) <= historyBudget {
			p.Events = append(p.Events, Event{Sequence: c.viewSequence, Scope: scope, Value: view})
		}
	}
	slices.SortFunc(p.Events, func(a, b Event) int { return int(a.Sequence - b.Sequence) })
}
