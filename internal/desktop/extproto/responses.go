package extproto

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

// ---------- 3. OpenAI Responses API ⇄ OpenAI Chat Completions ----------

func (h Handler) serveResponses(w http.ResponseWriter, r *http.Request, target Target, payload map[string]any, stream bool) {
	endpoint := target.BaseURL
	if !strings.HasSuffix(endpoint, "/responses") {
		endpoint += "/responses"
	}
	if err := ValidateEndpoint(endpoint); err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadGateway, "invalid_endpoint", err.Error())
		return
	}
	respBody, err := toResponsesChatRequest(payload, target.UpstreamModel, stream)
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadRequest, "invalid_request_error", err.Error())
		return
	}
	encoded, err := json.Marshal(respBody)
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusInternalServerError, "encode_error", "构造 Responses 请求失败。")
		return
	}
	upReq, err := http.NewRequestWithContext(r.Context(), http.MethodPost, endpoint, bytes.NewReader(encoded))
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusInternalServerError, "encode_error", "构造 Responses 请求失败。")
		return
	}
	upReq.ContentLength = int64(len(encoded))
	h.applyHeaders(upReq, target, stream)

	resp, err := h.httpClient().Do(upReq)
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadGateway, "upstream_unreachable", "连接 Responses 上游失败："+err.Error())
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		rawErr, _ := io.ReadAll(io.LimitReader(resp.Body, 512<<10))
		msg := extractUpstreamErrorMessage(rawErr, fmt.Sprintf("Responses 上游返回 HTTP %d", resp.StatusCode))
		writeExtBridgeOpenAIError(w, resp.StatusCode, "upstream_error", msg)
		return
	}

	if !stream {
		raw, err := io.ReadAll(io.LimitReader(resp.Body, 16<<20))
		if err != nil {
			writeExtBridgeOpenAIError(w, http.StatusBadGateway, "upstream_read_error", "读取 Responses 响应失败。")
			return
		}
		out, err := fromResponsesChatResponse(raw, target.ModelKey)
		if err != nil {
			writeExtBridgeOpenAIError(w, http.StatusBadGateway, "upstream_invalid_json", err.Error())
			return
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		w.WriteHeader(http.StatusOK)
		_ = json.NewEncoder(w).Encode(out)
		return
	}

	streamResponsesAsOpenAI(w, resp.Body, target.ModelKey)
}

func toResponsesChatRequest(payload map[string]any, upstreamModel string, stream bool) (map[string]any, error) {
	rawMsgs, _ := payload["messages"].([]any)
	if len(rawMsgs) == 0 {
		return nil, errors.New("messages 不能为空")
	}
	var instructions []string
	var inputItems []any
	for _, raw := range rawMsgs {
		msg, _ := raw.(map[string]any)
		if msg == nil {
			continue
		}
		role := stringVal(msg["role"])
		switch role {
		case "system", "developer":
			if txt := extractChatContentText(msg["content"]); txt != "" {
				instructions = append(instructions, txt)
			}
		case "user":
			parts := chatContentToResponsesParts(msg["content"], true)
			if len(parts) == 0 {
				parts = []any{map[string]any{"type": "input_text", "text": ""}}
			}
			inputItems = append(inputItems, map[string]any{
				"type":    "message",
				"role":    "user",
				"content": parts,
			})
		case "assistant":
			if parts := chatContentToResponsesParts(msg["content"], false); len(parts) > 0 {
				inputItems = append(inputItems, map[string]any{
					"type":    "message",
					"role":    "assistant",
					"content": parts,
				})
			}
			if tcs, ok := msg["tool_calls"].([]any); ok {
				for idx, rawTC := range tcs {
					tc, _ := rawTC.(map[string]any)
					if tc == nil {
						continue
					}
					fn, _ := tc["function"].(map[string]any)
					name := stringVal(fn["name"])
					if name == "" {
						continue
					}
					callID := stringVal(tc["id"])
					if callID == "" {
						callID = fmt.Sprintf("call_%d", idx)
					}
					args := stringVal(fn["arguments"])
					if args == "" {
						args = "{}"
					}
					inputItems = append(inputItems, map[string]any{
						"type":      "function_call",
						"call_id":   callID,
						"name":      name,
						"arguments": args,
					})
				}
			}
		case "tool":
			callID := stringVal(msg["tool_call_id"])
			if callID == "" {
				callID = "call_0"
			}
			inputItems = append(inputItems, map[string]any{
				"type":    "function_call_output",
				"call_id": callID,
				"output":  extractChatContentText(msg["content"]),
			})
		}
	}

	body := map[string]any{
		"model":  upstreamModel,
		"input":  inputItems,
		"store":  false,
		"stream": stream,
	}
	if len(instructions) > 0 {
		body["instructions"] = strings.Join(instructions, "\n\n")
	}
	if n, ok := jsonNumberInt64(payload["max_completion_tokens"]); ok && n > 0 {
		body["max_output_tokens"] = n
	} else if n, ok := jsonNumberInt64(payload["max_tokens"]); ok && n > 0 {
		body["max_output_tokens"] = n
	}
	if temp, ok := jsonNumberFloat(payload["temperature"]); ok {
		body["temperature"] = temp
	}
	if topP, ok := jsonNumberFloat(payload["top_p"]); ok {
		body["top_p"] = topP
	}
	if effort := strings.ToLower(strings.TrimSpace(stringVal(payload["reasoning_effort"]))); effort != "" && effort != "none" && effort != "off" {
		body["reasoning"] = map[string]any{"effort": effort, "summary": "auto"}
	}
	if rawTools, ok := payload["tools"].([]any); ok && len(rawTools) > 0 {
		var tools []any
		for _, item := range rawTools {
			t, _ := item.(map[string]any)
			fn, _ := t["function"].(map[string]any)
			if fn == nil || stringVal(fn["name"]) == "" {
				continue
			}
			entry := map[string]any{
				"type": "function",
				"name": stringVal(fn["name"]),
			}
			if desc := stringVal(fn["description"]); desc != "" {
				entry["description"] = desc
			}
			if params, ok := fn["parameters"].(map[string]any); ok {
				entry["parameters"] = params
			}
			tools = append(tools, entry)
		}
		if len(tools) > 0 {
			body["tools"] = tools
		}
	}
	if tc, exists := payload["tool_choice"]; exists && tc != nil {
		switch v := tc.(type) {
		case string:
			body["tool_choice"] = v
		case map[string]any:
			if fn, ok := v["function"].(map[string]any); ok && stringVal(fn["name"]) != "" {
				body["tool_choice"] = map[string]any{"type": "function", "name": stringVal(fn["name"])}
			}
		}
	}
	return body, nil
}

func chatContentToResponsesParts(content any, isUser bool) []any {
	textType := "output_text"
	if isUser {
		textType = "input_text"
	}
	switch v := content.(type) {
	case string:
		if v == "" {
			return nil
		}
		return []any{map[string]any{"type": textType, "text": v}}
	case []any:
		var out []any
		for _, item := range v {
			part, _ := item.(map[string]any)
			if part == nil {
				continue
			}
			switch stringVal(part["type"]) {
			case "text", "input_text", "output_text":
				if txt := stringVal(part["text"]); txt != "" {
					out = append(out, map[string]any{"type": textType, "text": txt})
				}
			case "image_url", "input_image":
				if u := extractImageURL(part); u != "" && isUser {
					out = append(out, map[string]any{"type": "input_image", "image_url": u})
				}
			}
		}
		return out
	default:
		return nil
	}
}

func fromResponsesChatResponse(raw []byte, modelKey string) (map[string]any, error) {
	var doc map[string]any
	dec := json.NewDecoder(bytes.NewReader(raw))
	dec.UseNumber()
	if err := dec.Decode(&doc); err != nil || doc == nil {
		return nil, errors.New("Responses 上游返回了无效 JSON")
	}
	id := stringVal(doc["id"])
	if id == "" {
		id = fmt.Sprintf("chatcmpl-resp-%d", time.Now().UnixNano())
	}
	var text strings.Builder
	var reasoning strings.Builder
	var toolCalls []any
	if outputs, ok := doc["output"].([]any); ok {
		for idx, rawItem := range outputs {
			item, _ := rawItem.(map[string]any)
			if item == nil {
				continue
			}
			switch stringVal(item["type"]) {
			case "message":
				if parts, ok := item["content"].([]any); ok {
					for _, rawPart := range parts {
						p, _ := rawPart.(map[string]any)
						if p == nil {
							continue
						}
						if t := stringVal(p["text"]); t != "" {
							text.WriteString(t)
						}
					}
				}
			case "reasoning":
				if summaries, ok := item["summary"].([]any); ok {
					for _, s := range summaries {
						if sm, ok := s.(map[string]any); ok {
							if t := stringVal(sm["text"]); t != "" {
								reasoning.WriteString(t)
							}
						}
					}
				}
			case "function_call":
				callID := firstNonEmpty(stringVal(item["call_id"]), stringVal(item["id"]), fmt.Sprintf("call_%d", idx))
				toolCalls = append(toolCalls, map[string]any{
					"id":   callID,
					"type": "function",
					"function": map[string]any{
						"name":      stringVal(item["name"]),
						"arguments": stringVal(item["arguments"]),
					},
				})
			}
		}
	}
	if text.Len() == 0 {
		if ot := stringVal(doc["output_text"]); ot != "" {
			text.WriteString(ot)
		}
	}
	finish := "stop"
	if len(toolCalls) > 0 {
		finish = "tool_calls"
	} else if stringVal(doc["status"]) == "incomplete" {
		finish = "length"
	}
	msg := map[string]any{"role": "assistant", "content": text.String()}
	if reasoning.Len() > 0 {
		msg["reasoning_content"] = reasoning.String()
	}
	if len(toolCalls) > 0 {
		msg["tool_calls"] = toolCalls
	}
	out := map[string]any{
		"id":      id,
		"object":  "chat.completion",
		"created": time.Now().Unix(),
		"model":   modelKey,
		"choices": []any{
			map[string]any{"index": 0, "message": msg, "finish_reason": finish},
		},
	}
	if u := responsesUsageToOpenAI(doc["usage"]); u != nil {
		out["usage"] = u
	}
	return out, nil
}

func responsesUsageToOpenAI(raw any) map[string]any {
	u, ok := raw.(map[string]any)
	if !ok || u == nil {
		return nil
	}
	inTok, _ := jsonNumberInt64(u["input_tokens"])
	outTok, _ := jsonNumberInt64(u["output_tokens"])
	total, ok := jsonNumberInt64(u["total_tokens"])
	if !ok || total == 0 {
		total = inTok + outTok
	}
	return map[string]any{
		"prompt_tokens":     inTok,
		"completion_tokens": outTok,
		"total_tokens":      total,
	}
}

func streamResponsesAsOpenAI(w http.ResponseWriter, body io.Reader, modelKey string) {
	flusher := startSSEHeaders(w)
	created := time.Now().Unix()
	respID := fmt.Sprintf("chatcmpl-resp-%d", time.Now().UnixNano())
	sentRole := false
	finishReason := "stop"
	toolCount := 0
	toolIndexByItem := map[string]int{}
	var finalUsage map[string]any

	emitDelta := func(delta map[string]any) {
		if !sentRole {
			delta["role"] = "assistant"
			sentRole = true
		}
		_ = writeSSEChunk(w, flusher, map[string]any{
			"id":      respID,
			"object":  "chat.completion.chunk",
			"created": created,
			"model":   modelKey,
			"choices": []any{
				map[string]any{"index": 0, "delta": delta, "finish_reason": nil},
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
		case "response.created":
			if resp, ok := doc["response"].(map[string]any); ok {
				if id := stringVal(resp["id"]); id != "" {
					respID = id
				}
			}
		case "response.output_item.added":
			if item, ok := doc["item"].(map[string]any); ok && stringVal(item["type"]) == "function_call" {
				itemID := firstNonEmpty(stringVal(item["id"]), stringVal(item["call_id"]))
				callID := firstNonEmpty(stringVal(item["call_id"]), itemID, fmt.Sprintf("call_%d", toolCount))
				tIdx := toolCount
				toolCount++
				if itemID != "" {
					toolIndexByItem[itemID] = tIdx
				}
				finishReason = "tool_calls"
				emitDelta(map[string]any{
					"tool_calls": []any{
						map[string]any{
							"index": tIdx,
							"id":    callID,
							"type":  "function",
							"function": map[string]any{
								"name":      stringVal(item["name"]),
								"arguments": stringVal(item["arguments"]),
							},
						},
					},
				})
			}
		case "response.output_text.delta":
			if d := stringVal(doc["delta"]); d != "" {
				emitDelta(map[string]any{"content": d})
			}
		case "response.reasoning_summary_text.delta", "response.reasoning_text.delta":
			if d := stringVal(doc["delta"]); d != "" {
				emitDelta(map[string]any{"reasoning_content": d})
			}
		case "response.function_call_arguments.delta":
			if d := stringVal(doc["delta"]); d != "" {
				itemID := stringVal(doc["item_id"])
				tIdx, ok := toolIndexByItem[itemID]
				if !ok && toolCount > 0 {
					tIdx = toolCount - 1
				}
				emitDelta(map[string]any{
					"tool_calls": []any{
						map[string]any{
							"index":    tIdx,
							"function": map[string]any{"arguments": d},
						},
					},
				})
			}
		case "response.completed", "response.incomplete":
			if resp, ok := doc["response"].(map[string]any); ok {
				if u := responsesUsageToOpenAI(resp["usage"]); u != nil {
					finalUsage = u
				}
				if typ == "response.incomplete" && finishReason != "tool_calls" {
					finishReason = "length"
				}
			}
			return false
		case "response.failed":
			return false
		}
		return true
	})

	finalChunk := map[string]any{
		"id":      respID,
		"object":  "chat.completion.chunk",
		"created": created,
		"model":   modelKey,
		"choices": []any{
			map[string]any{"index": 0, "delta": map[string]any{}, "finish_reason": finishReason},
		},
	}
	if finalUsage != nil {
		finalChunk["usage"] = finalUsage
	}
	_ = writeSSEChunk(w, flusher, finalChunk)
	writeSSEDone(w, flusher)
}
