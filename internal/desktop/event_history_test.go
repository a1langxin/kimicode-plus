package desktop

import (
	"encoding/json"
	"net/http"
	"testing"
	"time"
)

func TestEventBusMixedHistoryWrap(t *testing.T) {
	bus := NewEventBus()
	defer bus.Close()
	for i := 1; i <= 3*historyCount+7; i++ {
		if i%3 == 0 {
			bus.Publish("session:x", SessionView{})
		} else {
			bus.Publish("activity", i)
		}
	}
	start := bus.next - historyCount
	page := bus.Poll(t.Context(), start, []string{"session:x", "activity"}, 0)
	if page.Reset || len(page.Events) != historyCount {
		t.Fatalf("reset=%v length=%d", page.Reset, len(page.Events))
	}
	for i, e := range page.Events {
		if e.Sequence != start+1+int64(i) {
			t.Fatalf("out of order at %d: %d", i, e.Sequence)
		}
	}
	if p := bus.Poll(t.Context(), start-1, []string{"activity"}, 0); !p.Reset {
		t.Fatal("expired cursor not detected")
	}
}

func TestServiceActionCacheLocalCalendar(t *testing.T) {
	s, _ := newAutomationTestServiceWithHome(t, http.NotFoundHandler(), t.TempDir())
	at := time.Date(2026, 12, 18, 0, 15, 0, 0, time.Local)
	h, err := s.cacheHistory(t.Context(), at.UTC(), "24h")
	if err != nil || len(h.Points) == 0 || h.Points[len(h.Points)-1].Bucket != "2026-12-18T00:00" {
		t.Fatalf("local midnight: %+v, %v", h.Points, err)
	}
	data, err := json.Marshal(h)
	if err != nil {
		t.Fatal(err)
	}
	var response struct {
		TimeBasis string `json:"timeBasis"`
	}
	if err := json.Unmarshal(data, &response); err != nil || response.TimeBasis != "local" {
		t.Fatalf("cache.history timeBasis = %q, want local, error = %v", response.TimeBasis, err)
	}
}

func BenchmarkEventHistoryFull(b *testing.B) {
	bus := NewEventBus()
	defer bus.Close()
	for range historyCount {
		bus.Publish("activity", 1)
	}
	for b.Loop() {
		bus.Publish("activity", 1)
	}
}
