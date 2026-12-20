package extbridge

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"strings"
)

func (m *Manager) handleChatCompletions(w http.ResponseWriter, r *http.Request) {
	origin := r.Header.Get("Origin")
	maxBytes := m.profile.MaxChatBodyBytes
	if maxBytes <= 0 {
		maxBytes = MaxChatBodyBytes
	}
	limited := io.LimitReader(r.Body, maxBytes+1)
	body, err := io.ReadAll(limited)
	if err != nil {
		m.writeOpenAIError(w, origin, http.StatusBadRequest, "invalid_request_error", "读取请求内容失败。")
		return
	}
	if int64(len(body)) > maxBytes {
		m.writeOpenAIError(w, origin, http.StatusRequestEntityTooLarge, "request_too_large", "请求体超过本机桥接大小限制。")
		return
	}

	var payload map[string]any
	dec := json.NewDecoder(bytes.NewReader(body))
	dec.UseNumber()
	if err := dec.Decode(&payload); err != nil || payload == nil {
		m.passthrough.Add(1)
		m.forwardUpstream(w, r, body)
		return
	}

	rawModel, _ := payload["model"].(string)
	cfg := m.currentConfig()

	targetModelID := ""
	intercept := false
	if stripped, ok := strings.CutPrefix(rawModel, m.profile.ModelPrefix); ok && strings.TrimSpace(stripped) != "" {
		targetModelID = strings.TrimSpace(stripped)
		intercept = true
	} else if strings.TrimSpace(cfg.TargetModelID) != "" {
		if cfg.OverrideOfficial {
			targetModelID = strings.TrimSpace(cfg.TargetModelID)
			intercept = true
		} else if cfg.OverrideQuickActions && isQuickActionRequest(payload, rawModel) {
			targetModelID = strings.TrimSpace(cfg.TargetModelID)
			intercept = true
		}
	}

	if !intercept {
		m.passthrough.Add(1)
		m.forwardUpstream(w, r, body)
		return
	}

	if m.opts.ListModels != nil && !m.hasModel(r.Context(), targetModelID) {
		msg := m.profile.AppName + " 浏览器扩展目标模型不可用（" + targetModelID + "），请在 " + m.profile.AppName + " 浏览器扩展桥接设置里重新选择已配置的模型。"
		m.recordError(msg)
		m.writeOpenAIError(w, origin, http.StatusConflict, "ext_bridge_model_unavailable", msg)
		return
	}

	if m.opts.ChatHandler == nil {
		msg := m.profile.AppName + " 模型转发服务暂未就绪，请检查 " + m.profile.AppName + " 运行状态。"
		m.recordError(msg)
		m.writeOpenAIError(w, origin, http.StatusServiceUnavailable, "ext_bridge_handler_unavailable", msg)
		return
	}

	payload["model"] = targetModelID
	rewritten, err := json.Marshal(payload)
	if err != nil {
		m.recordError("rewrite_request_failed")
		m.writeOpenAIError(w, origin, http.StatusInternalServerError, "internal_error", "构造本机转发请求失败。")
		return
	}

	internalReq, err := http.NewRequestWithContext(r.Context(), http.MethodPost, "http://127.0.0.1/v1/chat/completions", bytes.NewReader(rewritten))
	if err != nil {
		m.recordError("internal_request_failed")
		m.writeOpenAIError(w, origin, http.StatusInternalServerError, "internal_error", "构造本机转发请求失败。")
		return
	}
	internalReq.ContentLength = int64(len(rewritten))
	internalReq.Header.Set("Content-Type", "application/json")
	if accept := r.Header.Get("Accept"); accept != "" {
		internalReq.Header.Set("Accept", accept)
	}
	if chatID := strings.TrimSpace(r.Header.Get("X-Kimi-Chat-Id")); chatID != "" {
		internalReq.Header.Set("X-Session-Id", chatID)
	}

	if isExtensionOrigin(origin) {
		writeCORSHeaders(w, origin, "")
	}
	m.intercepted.Add(1)
	m.recordSuccess(targetModelID)
	m.opts.ChatHandler(w, internalReq, targetModelID)
}

func isQuickActionRequest(payload map[string]any, rawModel string) bool {
	if rawTools, ok := payload["tools"].([]any); ok && len(rawTools) > 0 {
		return false
	}
	msgs, _ := payload["messages"].([]any)
	if len(msgs) == 0 {
		return false
	}
	hasSelectionMarkers := false
	for _, raw := range msgs {
		msg, _ := raw.(map[string]any)
		if msg == nil {
			continue
		}
		role, _ := msg["role"].(string)
		text := extractPayloadText(msg["content"])
		if text == "" {
			continue
		}
		if role == "system" || role == "developer" {
			trimmed := strings.TrimSpace(text)
			if strings.HasPrefix(trimmed, "Explain the selected page text to help an unfamiliar reader") ||
				strings.HasPrefix(trimmed, "Translate only the selected term into the requested target language") ||
				strings.HasPrefix(trimmed, "You translate a passage the reader selected on a web page.") {
				return true
			}
		}
		if role == "user" && strings.Contains(text, "⟦") && strings.Contains(text, "⟧") {
			hasSelectionMarkers = true
		}
	}
	return hasSelectionMarkers && strings.HasPrefix(strings.ToLower(strings.TrimSpace(rawModel)), "k2d")
}

func extractPayloadText(content any) string {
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
			if t, _ := part["text"].(string); t != "" {
				b.WriteString(t)
			}
		}
		return b.String()
	default:
		return ""
	}
}
