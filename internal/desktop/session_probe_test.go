package desktop

import (
	"fmt"
	"runtime"
	"strings"
)

func probeStats() runtime.MemStats {
	runtime.GC()
	runtime.GC()
	var stats runtime.MemStats
	runtime.ReadMemStats(&stats)
	return stats
}
func probeLive(m, base runtime.MemStats) float64 {
	return float64(int64(m.HeapAlloc)-int64(base.HeapAlloc)) / (1 << 20)
}
func probeSession(n, size int, shape string) *NativeService {
	h := NativeTurn{TurnID: "turn", Status: "running"}
	for i := 0; i < n; i++ {
		text := strings.Repeat("A", size)
		var output any = text
		if shape == "object" {
			output = map[string]any{"text": text, "type": "text"}
		}
		it := NativeItem{Type: "tool_call", ItemID: fmt.Sprintf("tool_%d", i), Status: "ended", Name: "tool", Output: output, Input: map[string]any{"i": i}}
		if shape == "message" {
			it = NativeItem{Type: "assistant_message", ItemID: it.ItemID, Status: "ended", Text: text}
		}
		h.Items = append(h.Items, it)
	}
	h.Items = append(h.Items, NativeItem{ItemID: "live", Type: "assistant_message", Status: "streaming"})
	c := cachedSession{session: NativeSession{ID: "s"}, turns: []NativeTurn{h}, turnsKnown: true}
	return &NativeService{bus: NewEventBus(), cache: map[string]cachedSession{"s": c}, agentWatchRefs: map[string]map[string]int{"s": {"main": 1}}}
}
func probeDelta(s *NativeService) {
	s.applyFrame(NativeFrame{Type: "item.delta", SessionID: "s", AgentID: "main", TurnID: "turn", ItemID: "live", Field: "text", Delta: "abcd", epoch: 1})
}
