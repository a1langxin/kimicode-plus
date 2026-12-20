package extproto

import (
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

func streamAnthropicAsOpenAI(w http.ResponseWriter, body io.Reader, modelKey string) {
	flusher := startSSEHeaders(w)
	created := time.Now().Unix()
	msgID := fmt.Sprintf("chatcmpl-anth-%d", time.Now().UnixNano())
	finishReason := "stop"
	sentRole := false
	toolIndexByBlock := map[int]int{}
	toolCount := 0
	usageMap := map[string]any{}

	emitDelta := func(delta map[string]any, finish any) {
		if !sentRole {
			delta["role"] = "assistant"
			sentRole = true
		}
		_ = writeSSEChunk(w, flusher, map[string]any{
			"id":      msgID,
			"object":  "chat.completion.chunk",
			"created": created,
			"model":   modelKey,
			"choices": []any{
				map[string]any{
					"index":         0,
					"delta":         delta,
					"finish_reason": finish,
				},
			},
		})
	}

	readSSEEvents(body, func(eventName, data string) bool {
		if data == "" || data == "[DONE]" {
			return true
		}
		var doc map[string]any
		dec := json.NewDecoder(strings.NewReader(data))
		dec.UseNumber()
		if err := dec.Decode(&doc); err != nil || doc == nil {
			return true
		}
		typ := eventName
		if typ == "" {
			typ = stringVal(doc["type"])
		}
		switch typ {
		case "message_start":
			if msg, ok := doc["message"].(map[string]any); ok {
				if id := stringVal(msg["id"]); id != "" {
					msgID = id
				}
				if u, ok := msg["usage"].(map[string]any); ok {
					for k, v := range u {
						usageMap[k] = v
					}
				}
			}
		case "content_block_start":
			idx, _ := jsonNumberInt64(doc["index"])
			block, _ := doc["content_block"].(map[string]any)
			if block == nil {
				return true
			}
			switch stringVal(block["type"]) {
			case "tool_use":
				tIdx := toolCount
				toolCount++
				toolIndexByBlock[int(idx)] = tIdx
				callID := stringVal(block["id"])
				if callID == "" {
					callID = fmt.Sprintf("call_%d", tIdx)
				}
				argsStr := ""
				if inp, ok := block["input"].(map[string]any); ok && len(inp) > 0 {
					if b, err := json.Marshal(inp); err == nil {
						argsStr = string(b)
					}
				}
				emitDelta(map[string]any{
					"tool_calls": []any{
						map[string]any{
							"index": tIdx,
							"id":    callID,
							"type":  "function",
							"function": map[string]any{
								"name":      stringVal(block["name"]),
								"arguments": argsStr,
							},
						},
					},
				}, nil)
			case "text":
				if txt := stringVal(block["text"]); txt != "" {
					emitDelta(map[string]any{"content": txt}, nil)
				}
			case "thinking":
				if th := stringVal(block["thinking"]); th != "" {
					emitDelta(map[string]any{"reasoning_content": th}, nil)
				}
			}
		case "content_block_delta":
			idx, _ := jsonNumberInt64(doc["index"])
			delta, _ := doc["delta"].(map[string]any)
			if delta == nil {
				return true
			}
			switch stringVal(delta["type"]) {
			case "text_delta":
				if txt := stringVal(delta["text"]); txt != "" {
					emitDelta(map[string]any{"content": txt}, nil)
				}
			case "thinking_delta":
				if th := stringVal(delta["thinking"]); th != "" {
					emitDelta(map[string]any{"reasoning_content": th}, nil)
				}
			case "input_json_delta":
				if partial := stringVal(delta["partial_json"]); partial != "" {
					tIdx := toolIndexByBlock[int(idx)]
					emitDelta(map[string]any{
						"tool_calls": []any{
							map[string]any{
								"index": tIdx,
								"function": map[string]any{
									"arguments": partial,
								},
							},
						},
					}, nil)
				}
			}
		case "message_delta":
			if d, ok := doc["delta"].(map[string]any); ok {
				if sr := stringVal(d["stop_reason"]); sr != "" {
					finishReason = mapAnthropicStopReason(sr)
				}
			}
			if u, ok := doc["usage"].(map[string]any); ok {
				for k, v := range u {
					usageMap[k] = v
				}
			}
		case "message_stop":
			return false
		}
		return true
	})

	finalChunk := map[string]any{
		"id":      msgID,
		"object":  "chat.completion.chunk",
		"created": created,
		"model":   modelKey,
		"choices": []any{
			map[string]any{
				"index":         0,
				"delta":         map[string]any{},
				"finish_reason": finishReason,
			},
		},
	}
	if len(usageMap) > 0 {
		if u := anthropicUsageToOpenAI(usageMap); u != nil {
			finalChunk["usage"] = u
		}
	}
	_ = writeSSEChunk(w, flusher, finalChunk)
	writeSSEDone(w, flusher)
}
