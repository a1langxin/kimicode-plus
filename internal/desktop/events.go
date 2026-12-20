package desktop

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"sync"
	"time"
)

type Event struct {
	weight   int32
	domain   snapshotDomain
	Sequence int64  `json:"sequence"`
	Scope    string `json:"scope"`
	Value    any    `json:"value"`
}

type EventPage struct {
	Events []Event `json:"events"`
	Next   int64   `json:"next"`
	Reset  bool    `json:"reset,omitempty"`
	BootID string  `json:"bootId,omitempty"`
}

type EventBus struct {
	bytes          [2]int
	evictedThrough [2]int64
	lost           map[string]int64
	latest         map[snapshotKey]int64
	floor          int64
	recoverViews   func(*EventPage, int64, map[string]bool)
	mu             sync.Mutex
	bootID         string
	next           int64
	events         []Event
	notify         chan struct{}
	closed         chan struct{}
	once           sync.Once
}

func newEventBusBootID() string {
	var raw [8]byte
	if _, err := rand.Read(raw[:]); err != nil {
		return fmt.Sprintf("boot-%d", time.Now().UnixNano())
	}
	return "boot-" + hex.EncodeToString(raw[:])
}

func NewEventBus() *EventBus {
	return &EventBus{
		bootID: newEventBusBootID(),
		notify: make(chan struct{}),
		closed: make(chan struct{}),
	}
}

// Close releases every pending Poll. Event long-polling waits up to the client
// timeout (8-10s), so shutdown must end those waits instead of letting the
// process sit idle until the deadline expires.
func (b *EventBus) Close() {
	b.once.Do(func() {
		b.mu.Lock()
		close(b.closed)
		b.mu.Unlock()
	})
}

// Publish appends one event and returns its sequence. Existing callers use it as
// a statement, so the return value is optional; an activity event that must name
// its own sequence uses it.
func (b *EventBus) Publish(scope string, value any) int64 {
	return b.publish(scope, value, orderedEvent)
}

func (b *EventBus) PublishSnapshot(scope string, value any) int64 {
	return b.publish(scope, value, replaceableSnapshot)
}

func (b *EventBus) publish(scope string, value any, domain snapshotDomain) int64 {
	weight := int32(min(eventFootprint(scope, value), historyBudget+1))
	b.mu.Lock()
	defer b.mu.Unlock()
	b.next++
	sequence := b.next
	b.retain(Event{Sequence: sequence, Scope: scope, Value: value, weight: weight, domain: domain})
	close(b.notify)
	b.notify = make(chan struct{})
	return sequence
}

func (b *EventBus) Poll(ctx context.Context, after int64, scopes []string, wait time.Duration) EventPage {
	allowed := make(map[string]bool, len(scopes))
	for _, scope := range scopes {
		allowed[scope] = true
	}
	var timer *time.Timer
	for {
		b.mu.Lock()
		if after < 0 {
			after = b.next
		}
		page := b.pageLocked(after, allowed)
		// If scope bookkeeping itself rolled over, consult active session
		// sequences before signaling loss. An unrelated session can be idle.
		checkViews := page.Reset || after < b.floor
		notify := b.notify
		closed := b.closed
		b.mu.Unlock()
		if checkViews {
			if b.recoverViews != nil {
				b.recoverViews(&page, after, allowed)
			} else {
				page.Reset = true
			}
		}
		if len(page.Events) > 0 || page.Reset || wait <= 0 {
			return page
		}
		select {
		case <-closed:
			return page
		default:
		}
		if timer == nil {
			timer = time.NewTimer(wait)
			defer timer.Stop()
		}
		select {
		case <-ctx.Done():
			return page
		case <-closed:
			return page
		case <-notify:
			after = page.Next
		case <-timer.C:
			return page
		}
	}
}
