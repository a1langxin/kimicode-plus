package desktop

import (
	"context"
	"encoding/json"
	"fmt"
	"runtime"
	"strings"
	"testing"
	"time"
	"unicode/utf8"
)

func TestPaired(t *testing.T) {
	for _, c := range []struct {
		name, shape          string
		n, size, frames, gap int
	}{
		{"tool20000", "string", 32, 20000, 128, 0}, {"tool20001", "string", 32, 20001, 128, 0},
		{"msg20000", "message", 32, 20000, 128, 0}, {"msg20001", "message", 32, 20001, 128, 0},
		{"chinese", "string", 32, 20001, 128, 0}, {"large", "string", 32, 1048576, 128, 0},
		{"structured", "object", 160, 8192, 128, 0}, {"continuous", "string", 32, 20001, 128, 5},
		{"sparse", "string", 32, 20001, 12, 95}, {"long", "object", 10, 8192, 4050, 0},
	} {
		t.Run(c.name, func(t *testing.T) {
			s := probeSession(c.n, c.size, c.shape)
			cache := s.cache["s"]
			items := cache.turns[0].Items
			want := strings.Repeat("A", min(20000, c.size))
			if c.name == "chinese" {
				want = strings.Repeat("中", 6666)
				for i := 0; i < c.n; i++ {
					items[i].Output = want + "文"
				}
			}
			if c.size > 20000 {
				want += "\n…（内容已截断）"
			}
			if c.shape == "object" {
				want = `{"text":"` + want + `","type":"text"}`
			}
			if c.n >= 16 {
				cache.turns = nil
				for i := 0; i < c.n; i += c.n / 16 {
					j := i + c.n/16
					cache.turns = append(cache.turns, NativeTurn{TurnID: fmt.Sprintf("past_%d", i), Status: "ended", Items: items[i:j:j]})
				}
				cache.turns = append(cache.turns, NativeTurn{TurnID: "turn", Status: "running", Items: items[c.n:]})
			}
			s.cache["s"] = cache
			expected := strings.Repeat("abcd", c.frames)
			var cursor int64
			var encoded, events, received int
			var first, tail, work time.Duration
			var last time.Time
			base := probeStats()
			start := time.Now()
			read := func(wait time.Duration) {
				now := time.Now()
				page := s.bus.Poll(context.Background(), cursor, []string{"session:s"}, wait)
				if wait > 0 {
					now = time.Now()
				}
				if page.Reset || page.Next < cursor {
					t.Fatal("unexpected reset")
				}
				if len(page.Events) > 0 {
					b, err := json.Marshal(page)
					if err != nil {
						t.Fatal(err)
					}
					encoded += len(b)
					at := time.Now()
					for _, e := range page.Events {
						if e.Sequence <= cursor {
							t.Fatal("sequence")
						}
						cursor = e.Sequence
						v := e.Value.(SessionView)
						if len(v.Messages) != c.n+1 {
							t.Fatal("missing messages")
						}
						txt := v.Messages[c.n].Text
						if len(txt) <= received || !strings.HasPrefix(expected, txt) {
							t.Fatal("invalid stream prefix")
						}
						if events == 0 {
							first = at.Sub(start)
							if txt != "abcd" {
								t.Fatal("missing first delta")
							}
						}
						events++
						received = len(txt)
						if txt == expected {
							tail = at.Sub(last)
						}
						m := v.Messages[0]
						if m.Text != want || !utf8.ValidString(m.Text) {
							t.Fatal("text changed")
						}
						if c.shape == "string" && m.ToolCalls[0].Output != want {
							t.Fatal("tool detail changed")
						}
						if c.shape == "object" && m.ToolCalls[0].Output.(map[string]any)["type"] != "text" {
							t.Fatal("object lost")
						}
					}
				}
				cursor = page.Next
				work += time.Since(now)
			}
			for i := 0; i < c.frames; i++ {
				if i > 0 && c.gap > 0 {
					time.Sleep(time.Duration(c.gap) * time.Millisecond)
				}
				last = time.Now()
				probeDelta(s)
				work += time.Since(last)
				read(0)
			}
			for received != len(expected) && time.Since(last) < time.Second {
				read(100 * time.Millisecond)
			}
			if received != len(expected) || tail > time.Second {
				t.Fatal("tail lost")
			}
			elapsed := time.Since(start)
			live := probeStats()
			s.mu.Lock()
			s.deleteSessionCacheLocked("s")
			s.mu.Unlock()
			for range 2001 {
				s.bus.Publish("other", 0)
			}
			roll := probeStats()
			runtime.KeepAlive(s)
			ms := func(d time.Duration) float64 { return float64(d) / 1e6 }
			fmt.Printf("RESULT %s %d %d %.3f %.3f %.3f %.3f %.3f %.3f %.3f %.3f\n", c.name, c.frames, events, probeLive(live, base), float64(live.TotalAlloc-base.TotalAlloc)/(1<<20), float64(encoded)/(1<<20), ms(elapsed), ms(work), ms(first), ms(tail), probeLive(roll, base))
		})
	}
}
