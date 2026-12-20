package extproto

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"
)

// ---------- 4. Gemini API ⇄ OpenAI Chat Completions ----------

func geminiEndpoint(baseURL, upstreamModel string, stream bool) string {
	trimmed := strings.TrimRight(strings.TrimSpace(baseURL), "/")
	model := strings.TrimPrefix(strings.TrimSpace(upstreamModel), "models/")
	if stream {
		return trimmed + "/models/" + url.PathEscape(model) + ":streamGenerateContent?alt=sse"
	}
	return trimmed + "/models/" + url.PathEscape(model) + ":generateContent"
}

func (h Handler) serveGemini(w http.ResponseWriter, r *http.Request, target Target, payload map[string]any, stream bool) {
	endpoint := geminiEndpoint(target.BaseURL, target.UpstreamModel, stream)
	if err := ValidateEndpoint(endpoint); err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadGateway, "invalid_endpoint", err.Error())
		return
	}
	gemBody, err := toGeminiChatRequest(payload)
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadRequest, "invalid_request_error", err.Error())
		return
	}
	encoded, err := json.Marshal(gemBody)
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusInternalServerError, "encode_error", "构造 Gemini 请求失败。")
		return
	}
	upReq, err := http.NewRequestWithContext(r.Context(), http.MethodPost, endpoint, bytes.NewReader(encoded))
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusInternalServerError, "encode_error", "构造 Gemini 请求失败。")
		return
	}
	upReq.ContentLength = int64(len(encoded))
	h.applyHeaders(upReq, target, stream)

	resp, err := h.httpClient().Do(upReq)
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadGateway, "upstream_unreachable", "连接 Gemini 上游失败："+err.Error())
		return
	}
	defer resp.Body.Close()

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		rawErr, _ := io.ReadAll(io.LimitReader(resp.Body, 512<<10))
		msg := extractUpstreamErrorMessage(rawErr, fmt.Sprintf("Gemini 上游返回 HTTP %d", resp.StatusCode))
		writeExtBridgeOpenAIError(w, resp.StatusCode, "upstream_error", msg)
		return
	}

	if !stream {
		raw, err := io.ReadAll(io.LimitReader(resp.Body, 16<<20))
		if err != nil {
			writeExtBridgeOpenAIError(w, http.StatusBadGateway, "upstream_read_error", "读取 Gemini 响应失败。")
			return
		}
		out, err := fromGeminiChatResponse(raw, target.ModelKey)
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

	streamGeminiAsOpenAI(w, resp.Body, target.ModelKey)
}

func toGeminiChatRequest(payload map[string]any) (map[string]any, error) {
	rawMsgs, _ := payload["messages"].([]any)
	if len(rawMsgs) == 0 {
		return nil, errors.New("messages 不能为空")
	}
	var sysParts []string
	var contents []any
	callNameByID := map[string]string{}

	for _, raw := range rawMsgs {
		msg, _ := raw.(map[string]any)
		if msg == nil {
			continue
		}
		role := stringVal(msg["role"])
		switch role {
		case "system", "developer":
			if txt := extractChatContentText(msg["content"]); txt != "" {
				sysParts = append(sysParts, txt)
			}
		case "user":
			parts := chatContentToGeminiParts(msg["content"])
			if len(parts) == 0 {
				parts = []any{map[string]any{"text": ""}}
			}
			contents = append(contents, map[string]any{"role": "user", "parts": parts})
		case "assistant":
			parts := chatContentToGeminiParts(msg["content"])
			if tcs, ok := msg["tool_calls"].([]any); ok {
				for _, rawTC := range tcs {
					tc, _ := rawTC.(map[string]any)
					fn, _ := tc["function"].(map[string]any)
					name := stringVal(fn["name"])
					if name == "" {
						continue
					}
					if id := stringVal(tc["id"]); id != "" {
						callNameByID[id] = name
					}
					argsObj := map[string]any{}
					if argsStr := stringVal(fn["arguments"]); strings.TrimSpace(argsStr) != "" {
						_ = json.Unmarshal([]byte(argsStr), &argsObj)
					}
					parts = append(parts, map[string]any{
						"functionCall": map[string]any{
							"name": name,
							"args": argsObj,
						},
					})
				}
			}
			if len(parts) > 0 {
				contents = append(contents, map[string]any{"role": "model", "parts": parts})
			}
		case "tool":
			callID := stringVal(msg["tool_call_id"])
			name := firstNonEmpty(stringVal(msg["name"]), callNameByID[callID], "tool")
			contents = append(contents, map[string]any{
				"role": "user",
				"parts": []any{
					map[string]any{
						"functionResponse": map[string]any{
							"name":     name,
							"response": map[string]any{"result": extractChatContentText(msg["content"])},
						},
					},
				},
			})
		}
	}

	body := map[string]any{"contents": contents}
	if len(sysParts) > 0 {
		body["systemInstruction"] = map[string]any{
			"parts": []any{map[string]any{"text": strings.Join(sysParts, "\n\n")}},
		}
	}
	genCfg := map[string]any{}
	if n, ok := jsonNumberInt64(payload["max_completion_tokens"]); ok && n > 0 {
		genCfg["maxOutputTokens"] = n
	} else if n, ok := jsonNumberInt64(payload["max_tokens"]); ok && n > 0 {
		genCfg["maxOutputTokens"] = n
	}
	if temp, ok := jsonNumberFloat(payload["temperature"]); ok {
		genCfg["temperature"] = temp
	}
	if topP, ok := jsonNumberFloat(payload["top_p"]); ok {
		genCfg["topP"] = topP
	}
	if stops := openaiStopToStrings(payload["stop"]); len(stops) > 0 {
		genCfg["stopSequences"] = stops
	}
	if effort := strings.ToLower(strings.TrimSpace(stringVal(payload["reasoning_effort"]))); effort != "" && effort != "none" && effort != "off" {
		genCfg["thinkingConfig"] = map[string]any{"includeThoughts": true}
	}
	if len(genCfg) > 0 {
		body["generationConfig"] = genCfg
	}
	if rawTools, ok := payload["tools"].([]any); ok && len(rawTools) > 0 {
		var decls []any
		for _, item := range rawTools {
			t, _ := item.(map[string]any)
			fn, _ := t["function"].(map[string]any)
			if fn == nil || stringVal(fn["name"]) == "" {
				continue
			}
			decl := map[string]any{"name": stringVal(fn["name"])}
			if desc := stringVal(fn["description"]); desc != "" {
				decl["description"] = desc
			}
			if params, ok := fn["parameters"].(map[string]any); ok {
				decl["parameters"] = params
			}
			decls = append(decls, decl)
		}
		if len(decls) > 0 {
			body["tools"] = []any{map[string]any{"functionDeclarations": decls}}
		}
	}
	return body, nil
}

func chatContentToGeminiParts(content any) []any {
	switch v := content.(type) {
	case string:
		if v == "" {
			return nil
		}
		return []any{map[string]any{"text": v}}
	case []any:
		var out []any
		for _, item := range v {
			part, _ := item.(map[string]any)
			if part == nil {
				continue
			}
			switch stringVal(part["type"]) {
			case "text", "input_text":
				if txt := stringVal(part["text"]); txt != "" {
					out = append(out, map[string]any{"text": txt})
				}
			case "image_url", "input_image":
				if u := extractImageURL(part); u != "" {
					if mime, b64, ok := parseDataURL(u); ok {
						out = append(out, map[string]any{
							"inlineData": map[string]any{
								"mimeType": mime,
								"data":     b64,
							},
						})
					}
				}
			}
		}
		return out
	default:
		return nil
	}
}

func fromGeminiChatResponse(raw []byte, modelKey string) (map[string]any, error) {
	var doc map[string]any
	dec := json.NewDecoder(bytes.NewReader(raw))
	dec.UseNumber()
	if err := dec.Decode(&doc); err != nil || doc == nil {
		return nil, errors.New("Gemini 返回了无效 JSON")
	}
	var text strings.Builder
	var reasoning strings.Builder
	var toolCalls []any
	finish := "stop"
	if cands, ok := doc["candidates"].([]any); ok && len(cands) > 0 {
		cand, _ := cands[0].(map[string]any)
		if content, ok := cand["content"].(map[string]any); ok {
			if parts, ok := content["parts"].([]any); ok {
				for idx, rawPart := range parts {
					p, _ := rawPart.(map[string]any)
					if p == nil {
						continue
					}
					if fc, ok := p["functionCall"].(map[string]any); ok {
						argsBytes, _ := json.Marshal(fc["args"])
						toolCalls = append(toolCalls, map[string]any{
							"id":   fmt.Sprintf("call_gem_%d", idx),
							"type": "function",
							"function": map[string]any{
								"name":      stringVal(fc["name"]),
								"arguments": string(argsBytes),
							},
						})
						continue
					}
					if txt := stringVal(p["text"]); txt != "" {
						if thought, _ := p["thought"].(bool); thought {
							reasoning.WriteString(txt)
						} else {
							text.WriteString(txt)
						}
					}
				}
			}
		}
		if len(toolCalls) > 0 {
			finish = "tool_calls"
		} else if stringVal(cand["finishReason"]) == "MAX_TOKENS" {
			finish = "length"
		}
	}
	msg := map[string]any{"role": "assistant", "content": text.String()}
	if reasoning.Len() > 0 {
		msg["reasoning_content"] = reasoning.String()
	}
	if len(toolCalls) > 0 {
		msg["tool_calls"] = toolCalls
	}
	out := map[string]any{
		"id":      fmt.Sprintf("chatcmpl-gem-%d", time.Now().UnixNano()),
		"object":  "chat.completion",
		"created": time.Now().Unix(),
		"model":   modelKey,
		"choices": []any{
			map[string]any{"index": 0, "message": msg, "finish_reason": finish},
		},
	}
	if u := geminiUsageToOpenAI(doc["usageMetadata"]); u != nil {
		out["usage"] = u
	}
	return out, nil
}

func geminiUsageToOpenAI(raw any) map[string]any {
	u, ok := raw.(map[string]any)
	if !ok || u == nil {
		return nil
	}
	inTok, _ := jsonNumberInt64(u["promptTokenCount"])
	outTok, _ := jsonNumberInt64(u["candidatesTokenCount"])
	total, ok := jsonNumberInt64(u["totalTokenCount"])
	if !ok || total == 0 {
		total = inTok + outTok
	}
	return map[string]any{
		"prompt_tokens":     inTok,
		"completion_tokens": outTok,
		"total_tokens":      total,
	}
}

func streamGeminiAsOpenAI(w http.ResponseWriter, body io.Reader, modelKey string) {
	flusher := startSSEHeaders(w)
	created := time.Now().Unix()
	msgID := fmt.Sprintf("chatcmpl-gem-%d", time.Now().UnixNano())
	sentRole := false
	finishReason := "stop"
	toolCount := 0
	var finalUsage map[string]any

	emitDelta := func(delta map[string]any) {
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
				map[string]any{"index": 0, "delta": delta, "finish_reason": nil},
			},
		})
	}

	readSSEEvents(body, func(_ string, data string) bool {
		if data == "" || data == "[DONE]" {
			return true
		}
		var doc map[string]any
		dec := json.NewDecoder(strings.NewReader(data))
		dec.UseNumber()
		if err := dec.Decode(&doc); err != nil || doc == nil {
			return true
		}
		if u := geminiUsageToOpenAI(doc["usageMetadata"]); u != nil {
			finalUsage = u
		}
		cands, ok := doc["candidates"].([]any)
		if !ok || len(cands) == 0 {
			return true
		}
		cand, _ := cands[0].(map[string]any)
		if content, ok := cand["content"].(map[string]any); ok {
			if parts, ok := content["parts"].([]any); ok {
				for _, rawPart := range parts {
					p, _ := rawPart.(map[string]any)
					if p == nil {
						continue
					}
					if fc, ok := p["functionCall"].(map[string]any); ok {
						argsBytes, _ := json.Marshal(fc["args"])
						tIdx := toolCount
						toolCount++
						finishReason = "tool_calls"
						emitDelta(map[string]any{
							"tool_calls": []any{
								map[string]any{
									"index": tIdx,
									"id":    fmt.Sprintf("call_gem_%d", tIdx),
									"type":  "function",
									"function": map[string]any{
										"name":      stringVal(fc["name"]),
										"arguments": string(argsBytes),
									},
								},
							},
						})
						continue
					}
					if txt := stringVal(p["text"]); txt != "" {
						if thought, _ := p["thought"].(bool); thought {
							emitDelta(map[string]any{"reasoning_content": txt})
						} else {
							emitDelta(map[string]any{"content": txt})
						}
					}
				}
			}
		}
		if stringVal(cand["finishReason"]) == "MAX_TOKENS" && finishReason != "tool_calls" {
			finishReason = "length"
		}
		return true
	})

	finalChunk := map[string]any{
		"id":      msgID,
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
