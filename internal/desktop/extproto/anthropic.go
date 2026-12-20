package extproto

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"math"
	"net/http"
	"strings"
	"time"
)

// ---------- 2. Anthropic Messages ⇄ OpenAI Chat Completions ----------

func anthropicMessagesEndpoint(baseURL string) string {
	trimmed := strings.TrimRight(strings.TrimSpace(baseURL), "/")
	if strings.HasSuffix(trimmed, "/v1") {
		return trimmed + "/messages"
	}
	if strings.HasSuffix(trimmed, "/messages") {
		return trimmed
	}
	return trimmed + "/v1/messages"
}

func (h Handler) serveAnthropic(w http.ResponseWriter, r *http.Request, target Target, payload map[string]any, stream bool) {
	endpoint := anthropicMessagesEndpoint(target.BaseURL)
	if err := ValidateEndpoint(endpoint); err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadGateway, "invalid_endpoint", err.Error())
		return
	}
	anthBody, err := toAnthropicChatRequest(payload, target.UpstreamModel, target.Model, stream)
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadRequest, "invalid_request_error", err.Error())
		return
	}
	encoded, err := json.Marshal(anthBody)
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusInternalServerError, "encode_error", "构造 Anthropic 请求失败。")
		return
	}
	upReq, err := http.NewRequestWithContext(r.Context(), http.MethodPost, endpoint, bytes.NewReader(encoded))
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusInternalServerError, "encode_error", "构造 Anthropic 请求失败。")
		return
	}
	upReq.ContentLength = int64(len(encoded))
	h.applyHeaders(upReq, target, stream)

	resp, err := h.httpClient().Do(upReq)
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadGateway, "upstream_unreachable", "连接 Anthropic 上游失败："+err.Error())
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		rawErr, _ := io.ReadAll(io.LimitReader(resp.Body, 512<<10))
		msg := extractUpstreamErrorMessage(rawErr, fmt.Sprintf("Anthropic 上游返回 HTTP %d", resp.StatusCode))
		writeExtBridgeOpenAIError(w, resp.StatusCode, "upstream_error", msg)
		return
	}

	if !stream {
		raw, err := io.ReadAll(io.LimitReader(resp.Body, 16<<20))
		if err != nil {
			writeExtBridgeOpenAIError(w, http.StatusBadGateway, "upstream_read_error", "读取 Anthropic 响应失败。")
			return
		}
		out, err := fromAnthropicChatResponse(raw, target.ModelKey)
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

	streamAnthropicAsOpenAI(w, resp.Body, target.ModelKey)
}

func toAnthropicChatRequest(payload map[string]any, upstreamModel string, mc ModelSpec, stream bool) (map[string]any, error) {
	rawMsgs, _ := payload["messages"].([]any)
	if len(rawMsgs) == 0 {
		return nil, errors.New("messages 不能为空")
	}
	var systemParts []string
	var outMsgs []map[string]any
	var pendingToolResults []map[string]any

	flushToolResults := func() {
		if len(pendingToolResults) == 0 {
			return
		}
		blocks := make([]any, len(pendingToolResults))
		for i, b := range pendingToolResults {
			blocks[i] = b
		}
		outMsgs = append(outMsgs, map[string]any{"role": "user", "content": blocks})
		pendingToolResults = nil
	}

	appendMsg := func(role string, blocks []any) {
		if len(blocks) == 0 {
			return
		}
		if len(outMsgs) > 0 && outMsgs[len(outMsgs)-1]["role"] == role {
			if prev, ok := outMsgs[len(outMsgs)-1]["content"].([]any); ok {
				outMsgs[len(outMsgs)-1]["content"] = append(prev, blocks...)
				return
			}
		}
		outMsgs = append(outMsgs, map[string]any{"role": role, "content": blocks})
	}

	for _, raw := range rawMsgs {
		msg, _ := raw.(map[string]any)
		if msg == nil {
			continue
		}
		role, _ := msg["role"].(string)
		switch role {
		case "system", "developer":
			if t := extractChatContentText(msg["content"]); t != "" {
				systemParts = append(systemParts, t)
			}
		case "tool":
			callID, _ := msg["tool_call_id"].(string)
			if callID == "" {
				callID = "tool_call"
			}
			pendingToolResults = append(pendingToolResults, map[string]any{
				"type":        "tool_result",
				"tool_use_id": callID,
				"content":     extractChatContentText(msg["content"]),
			})
		case "user":
			flushToolResults()
			blocks := chatContentToAnthropicBlocks(msg["content"])
			if len(blocks) == 0 {
				blocks = []any{map[string]any{"type": "text", "text": ""}}
			}
			appendMsg("user", blocks)
		case "assistant":
			flushToolResults()
			blocks := chatContentToAnthropicBlocks(msg["content"])
			if tcs, ok := msg["tool_calls"].([]any); ok {
				for idx, rawTC := range tcs {
					tc, _ := rawTC.(map[string]any)
					if tc == nil {
						continue
					}
					fn, _ := tc["function"].(map[string]any)
					name, _ := fn["name"].(string)
					if name == "" {
						continue
					}
					id, _ := tc["id"].(string)
					if id == "" {
						id = fmt.Sprintf("toolu_%d", idx)
					}
					argsStr, _ := fn["arguments"].(string)
					inputObj := map[string]any{}
					if strings.TrimSpace(argsStr) != "" {
						_ = json.Unmarshal([]byte(argsStr), &inputObj)
					}
					blocks = append(blocks, map[string]any{
						"type":  "tool_use",
						"id":    id,
						"name":  name,
						"input": inputObj,
					})
				}
			}
			if len(blocks) > 0 {
				appendMsg("assistant", blocks)
			}
		}
	}
	flushToolResults()
	if len(outMsgs) == 0 {
		return nil, errors.New("未包含可转发的对话消息")
	}

	maxTokens := int64(8192)
	if mc.MaxOutputSize != nil && *mc.MaxOutputSize > 0 {
		maxTokens = *mc.MaxOutputSize
	}
	if n, ok := jsonNumberInt64(payload["max_completion_tokens"]); ok && n > 0 {
		maxTokens = n
	} else if n, ok := jsonNumberInt64(payload["max_tokens"]); ok && n > 0 {
		maxTokens = n
	}

	body := map[string]any{
		"model":      upstreamModel,
		"max_tokens": maxTokens,
		"messages":   outMsgs,
	}
	if stream {
		body["stream"] = true
	}
	if len(systemParts) > 0 {
		body["system"] = strings.Join(systemParts, "\n\n")
	}
	if tools := openaiToolsToAnthropic(payload["tools"]); len(tools) > 0 {
		body["tools"] = tools
		if choice := openaiToolChoiceToAnthropic(payload["tool_choice"]); choice != nil {
			body["tool_choice"] = choice
		}
	}
	if stops := openaiStopToStrings(payload["stop"]); len(stops) > 0 {
		body["stop_sequences"] = stops
	}
	if temp, ok := jsonNumberFloat(payload["temperature"]); ok {
		body["temperature"] = math.Min(1, math.Max(0, temp))
	}
	if topP, ok := jsonNumberFloat(payload["top_p"]); ok {
		body["top_p"] = math.Min(1, math.Max(0, topP))
	}
	if effort := strings.ToLower(strings.TrimSpace(stringVal(payload["reasoning_effort"]))); effort != "" && effort != "none" && effort != "off" {
		if mc.AdaptiveThinking != nil && *mc.AdaptiveThinking {
			body["thinking"] = map[string]any{"type": "adaptive"}
			switch effort {
			case "low", "medium", "high", "xhigh", "max":
				body["output_config"] = map[string]any{"effort": effort}
			}
		} else {
			budget := int64(4096)
			switch effort {
			case "low", "minimal":
				budget = 2048
			case "medium":
				budget = 4096
			case "high":
				budget = 8192
			case "xhigh", "max":
				budget = 16384
			}
			if maxTokens <= budget {
				maxTokens = budget + 4096
				body["max_tokens"] = maxTokens
			}
			body["thinking"] = map[string]any{"type": "enabled", "budget_tokens": budget}
		}
		delete(body, "temperature")
		delete(body, "top_p")
	}
	return body, nil
}

func chatContentToAnthropicBlocks(content any) []any {
	switch v := content.(type) {
	case string:
		if v == "" {
			return nil
		}
		return []any{map[string]any{"type": "text", "text": v}}
	case []any:
		var out []any
		for _, item := range v {
			part, _ := item.(map[string]any)
			if part == nil {
				continue
			}
			typ, _ := part["type"].(string)
			switch typ {
			case "text", "input_text":
				if txt, _ := part["text"].(string); txt != "" {
					out = append(out, map[string]any{"type": "text", "text": txt})
				}
			case "image_url", "input_image":
				u := extractImageURL(part)
				if u == "" {
					continue
				}
				if mime, b64, ok := parseDataURL(u); ok {
					out = append(out, map[string]any{
						"type": "image",
						"source": map[string]any{
							"type":       "base64",
							"media_type": mime,
							"data":       b64,
						},
					})
				} else if strings.HasPrefix(u, "https://") || strings.HasPrefix(u, "http://") {
					out = append(out, map[string]any{
						"type":   "image",
						"source": map[string]any{"type": "url", "url": u},
					})
				}
			}
		}
		return out
	default:
		return nil
	}
}

func openaiToolsToAnthropic(raw any) []any {
	arr, ok := raw.([]any)
	if !ok || len(arr) == 0 {
		return nil
	}
	out := make([]any, 0, len(arr))
	for _, item := range arr {
		tool, _ := item.(map[string]any)
		if tool == nil {
			continue
		}
		fn, _ := tool["function"].(map[string]any)
		if fn == nil {
			continue
		}
		name, _ := fn["name"].(string)
		if name == "" {
			continue
		}
		schema, _ := fn["parameters"].(map[string]any)
		if schema == nil {
			schema = map[string]any{"type": "object", "properties": map[string]any{}}
		}
		entry := map[string]any{
			"name":         name,
			"input_schema": schema,
		}
		if desc, _ := fn["description"].(string); desc != "" {
			entry["description"] = desc
		}
		out = append(out, entry)
	}
	return out
}

func openaiToolChoiceToAnthropic(raw any) any {
	switch v := raw.(type) {
	case string:
		switch v {
		case "auto":
			return map[string]any{"type": "auto"}
		case "required":
			return map[string]any{"type": "any"}
		case "none":
			return map[string]any{"type": "none"}
		}
	case map[string]any:
		if fn, ok := v["function"].(map[string]any); ok {
			if name, _ := fn["name"].(string); name != "" {
				return map[string]any{"type": "tool", "name": name}
			}
		}
	}
	return nil
}

func mapAnthropicStopReason(reason string) string {
	switch reason {
	case "end_turn", "stop_sequence", "pause_turn":
		return "stop"
	case "max_tokens":
		return "length"
	case "tool_use":
		return "tool_calls"
	case "refusal":
		return "content_filter"
	default:
		if reason == "" {
			return "stop"
		}
		return reason
	}
}

func fromAnthropicChatResponse(raw []byte, modelKey string) (map[string]any, error) {
	var doc map[string]any
	dec := json.NewDecoder(bytes.NewReader(raw))
	dec.UseNumber()
	if err := dec.Decode(&doc); err != nil || doc == nil {
		return nil, errors.New("Anthropic 返回了无效 JSON")
	}
	id := stringVal(doc["id"])
	if id == "" {
		id = fmt.Sprintf("chatcmpl-anth-%d", time.Now().UnixNano())
	}
	var text strings.Builder
	var reasoning strings.Builder
	var toolCalls []any
	if blocks, ok := doc["content"].([]any); ok {
		for idx, rawBlock := range blocks {
			b, _ := rawBlock.(map[string]any)
			if b == nil {
				continue
			}
			switch stringVal(b["type"]) {
			case "text":
				text.WriteString(stringVal(b["text"]))
			case "thinking":
				reasoning.WriteString(stringVal(b["thinking"]))
			case "tool_use":
				callID := stringVal(b["id"])
				if callID == "" {
					callID = fmt.Sprintf("call_%d", idx)
				}
				argsBytes, _ := json.Marshal(b["input"])
				toolCalls = append(toolCalls, map[string]any{
					"id":   callID,
					"type": "function",
					"function": map[string]any{
						"name":      stringVal(b["name"]),
						"arguments": string(argsBytes),
					},
				})
			}
		}
	}
	msg := map[string]any{
		"role":    "assistant",
		"content": text.String(),
	}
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
			map[string]any{
				"index":         0,
				"message":       msg,
				"finish_reason": mapAnthropicStopReason(stringVal(doc["stop_reason"])),
			},
		},
	}
	if usage := anthropicUsageToOpenAI(doc["usage"]); usage != nil {
		out["usage"] = usage
	}
	return out, nil
}

func anthropicUsageToOpenAI(raw any) map[string]any {
	u, ok := raw.(map[string]any)
	if !ok || u == nil {
		return nil
	}
	inTok, _ := jsonNumberInt64(u["input_tokens"])
	cacheRead, _ := jsonNumberInt64(u["cache_read_input_tokens"])
	cacheCreate, _ := jsonNumberInt64(u["cache_creation_input_tokens"])
	outTok, _ := jsonNumberInt64(u["output_tokens"])
	prompt := inTok + cacheRead + cacheCreate
	return map[string]any{
		"prompt_tokens":     prompt,
		"completion_tokens": outTok,
		"total_tokens":      prompt + outTok,
	}
}
