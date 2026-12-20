package extproto

import (
	"bufio"
	"encoding/json"
	"io"
	"math"
	"strings"
)

// ---------- Shared SSE & JSON helpers ----------

func readSSEEvents(r io.Reader, handle func(eventName, data string) bool) {
	scanner := bufio.NewScanner(r)
	scanner.Buffer(make([]byte, 0, 64*1024), 4<<20)
	var eventName string
	var dataBuf strings.Builder
	flush := func() bool {
		if dataBuf.Len() == 0 {
			eventName = ""
			return true
		}
		ev := eventName
		payload := dataBuf.String()
		eventName = ""
		dataBuf.Reset()
		return handle(ev, payload)
	}
	for scanner.Scan() {
		line := strings.TrimSuffix(scanner.Text(), "\r")
		if line == "" {
			if !flush() {
				return
			}
			continue
		}
		if strings.HasPrefix(line, ":") {
			continue
		}
		if strings.HasPrefix(line, "event:") {
			eventName = strings.TrimSpace(strings.TrimPrefix(line, "event:"))
			continue
		}
		if strings.HasPrefix(line, "data:") {
			val := strings.TrimPrefix(line, "data:")
			val = strings.TrimPrefix(val, " ")
			if dataBuf.Len() > 0 {
				dataBuf.WriteByte('\n')
			}
			dataBuf.WriteString(val)
		}
	}
	_ = flush()
}

func stringVal(v any) string {
	s, _ := v.(string)
	return s
}

func jsonNumberInt64(v any) (int64, bool) {
	switch n := v.(type) {
	case json.Number:
		if i, err := n.Int64(); err == nil {
			return i, true
		}
		if f, err := n.Float64(); err == nil {
			return int64(f), true
		}
	case float64:
		return int64(n), true
	case int64:
		return n, true
	case int:
		return int64(n), true
	}
	return 0, false
}

func jsonNumberFloat(v any) (float64, bool) {
	switch n := v.(type) {
	case json.Number:
		if f, err := n.Float64(); err == nil && !math.IsNaN(f) && !math.IsInf(f, 0) {
			return f, true
		}
	case float64:
		if !math.IsNaN(n) && !math.IsInf(n, 0) {
			return n, true
		}
	case int64:
		return float64(n), true
	case int:
		return float64(n), true
	}
	return 0, false
}

func extractChatContentText(content any) string {
	switch v := content.(type) {
	case string:
		return v
	case []any:
		var b strings.Builder
		for _, item := range v {
			part, _ := item.(map[string]any)
			if part == nil {
				continue
			}
			if t := stringVal(part["text"]); t != "" {
				b.WriteString(t)
			}
		}
		return b.String()
	default:
		return ""
	}
}

func extractImageURL(part map[string]any) string {
	if raw, ok := part["image_url"]; ok {
		switch v := raw.(type) {
		case string:
			return strings.TrimSpace(v)
		case map[string]any:
			return strings.TrimSpace(stringVal(v["url"]))
		}
	}
	if u := stringVal(part["url"]); u != "" {
		return strings.TrimSpace(u)
	}
	return ""
}

func parseDataURL(raw string) (mimeType, base64Data string, ok bool) {
	if !strings.HasPrefix(raw, "data:") {
		return "", "", false
	}
	rest := strings.TrimPrefix(raw, "data:")
	meta, data, found := strings.Cut(rest, ",")
	if !found || !strings.Contains(strings.ToLower(meta), ";base64") {
		return "", "", false
	}
	mime := strings.TrimSpace(strings.Split(meta, ";")[0])
	if mime == "" {
		mime = "image/png"
	}
	return mime, strings.TrimSpace(data), true
}

func openaiStopToStrings(raw any) []string {
	switch v := raw.(type) {
	case string:
		if v != "" {
			return []string{v}
		}
	case []any:
		out := make([]string, 0, len(v))
		for _, item := range v {
			if s, ok := item.(string); ok && s != "" {
				out = append(out, s)
			}
		}
		return out
	}
	return nil
}

func extractUpstreamErrorMessage(raw []byte, fallback string) string {
	var doc map[string]any
	if json.Unmarshal(raw, &doc) == nil && doc != nil {
		if errObj, ok := doc["error"].(map[string]any); ok {
			if msg := strings.TrimSpace(stringVal(errObj["message"])); msg != "" {
				return msg
			}
		}
		if msg := strings.TrimSpace(stringVal(doc["message"])); msg != "" {
			return msg
		}
	}
	return fallback
}
