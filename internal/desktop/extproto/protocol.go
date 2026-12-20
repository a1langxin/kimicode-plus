package extproto

import (
	"bytes"
	"context"
	"encoding/json"
	"enhancedkimi/internal/extbridge"
	"errors"
	"io"
	"net"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"
)

const ChatTimeout = 5 * time.Minute

// ModelSpec carries the subset of model metadata needed for upstream request
// translation (Anthropic max_tokens and adaptive thinking hints).
type ModelSpec struct {
	MaxOutputSize    *int64
	AdaptiveThinking *bool
}

// Target describes a resolved upstream provider destination for a model key.
type Target struct {
	ModelKey      string
	ProviderID    string
	UpstreamModel string
	Protocol      string
	BaseURL       string
	Secret        string
	CustomHeaders map[string]string
	Model         ModelSpec
	IsManagedKimi bool
}

// Handler translates OpenAI Chat Completions requests from internal/extbridge
// into openai / anthropic / responses / gemini upstream calls and streams or
// buffers OpenAI-compatible responses back to the browser extension.
type Handler struct {
	HTTPClient          func() *http.Client
	ResolveTarget       func(ctx context.Context, modelKey string) (Target, error)
	RefreshManagedToken func(ctx context.Context, currentSecret string) (string, bool)
	MaxBodyBytes        int64
}

// NewHTTPClient creates an HTTP client and transport that respects environment
// proxies while bypassing any proxy pointing back at the local extbridge port.
func NewHTTPClient(listenPort func() int) (*http.Client, *http.Transport) {
	tr := &http.Transport{
		Proxy: func(req *http.Request) (*url.URL, error) {
			u, err := http.ProxyFromEnvironment(req)
			if err != nil || u == nil {
				return u, err
			}
			if listenPort != nil {
				if selfPort := listenPort(); selfPort > 0 && IsSelfProxy(u, selfPort) {
					return nil, nil
				}
			}
			return u, nil
		},
		DialContext: (&net.Dialer{
			Timeout:   15 * time.Second,
			KeepAlive: 30 * time.Second,
		}).DialContext,
		ForceAttemptHTTP2:     true,
		MaxIdleConns:          32,
		IdleConnTimeout:       90 * time.Second,
		TLSHandshakeTimeout:   15 * time.Second,
		ExpectContinueTimeout: 1 * time.Second,
	}
	client := &http.Client{
		Transport: tr,
		Timeout:   ChatTimeout,
		CheckRedirect: func(*http.Request, []*http.Request) error {
			return http.ErrUseLastResponse
		},
	}
	return client, tr
}

// IsSelfProxy reports whether u points to a loopback address on selfPort.
func IsSelfProxy(u *url.URL, selfPort int) bool {
	if u == nil || selfPort <= 0 {
		return false
	}
	p, err := strconv.Atoi(u.Port())
	if err != nil || p != selfPort {
		return false
	}
	h := strings.ToLower(strings.TrimSpace(u.Hostname()))
	if h == "localhost" {
		return true
	}
	ip := net.ParseIP(h)
	return ip != nil && ip.IsLoopback()
}

// ValidateEndpoint restricts upstream provider endpoints to HTTPS or loopback HTTP.
func ValidateEndpoint(rawURL string) error {
	u, err := url.Parse(rawURL)
	if err != nil || u.Hostname() == "" || u.User != nil || u.Fragment != "" {
		return errors.New("供应商接口地址无效")
	}
	if strings.EqualFold(u.Scheme, "https") {
		return nil
	}
	if strings.EqualFold(u.Scheme, "http") {
		h := strings.ToLower(u.Hostname())
		ip := net.ParseIP(h)
		if h == "localhost" || (ip != nil && ip.IsLoopback()) {
			return nil
		}
	}
	return errors.New("供应商接口仅支持 HTTPS 或本机回环 HTTP")
}

func (h Handler) httpClient() *http.Client {
	if h.HTTPClient != nil {
		if c := h.HTTPClient(); c != nil {
			return c
		}
	}
	c, _ := NewHTTPClient(nil)
	return c
}

// ServeChat accepts an OpenAI Chat Completions HTTP request from internal/extbridge
// and forwards it across openai / anthropic / responses / gemini upstreams.
func (h Handler) ServeChat(w http.ResponseWriter, r *http.Request, modelKey string) {
	maxBytes := h.MaxBodyBytes
	if maxBytes <= 0 {
		maxBytes = extbridge.MaxChatBodyBytes
	}
	body, err := io.ReadAll(io.LimitReader(r.Body, maxBytes+1))
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadRequest, "invalid_request_error", "读取请求内容失败。")
		return
	}
	if int64(len(body)) > maxBytes {
		writeExtBridgeOpenAIError(w, http.StatusRequestEntityTooLarge, "request_too_large", "请求体超过大小限制。")
		return
	}
	var payload map[string]any
	dec := json.NewDecoder(bytes.NewReader(body))
	dec.UseNumber()
	if err := dec.Decode(&payload); err != nil || payload == nil {
		writeExtBridgeOpenAIError(w, http.StatusBadRequest, "invalid_request_error", "请求体不是有效 JSON。")
		return
	}
	if h.ResolveTarget == nil {
		writeExtBridgeOpenAIError(w, http.StatusServiceUnavailable, "ext_bridge_target_error", "模型路由服务不可用。")
		return
	}
	target, err := h.ResolveTarget(r.Context(), modelKey)
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadGateway, "ext_bridge_target_error", err.Error())
		return
	}
	stream, _ := payload["stream"].(bool)

	switch target.Protocol {
	case "openai":
		h.serveOpenAI(w, r, target, payload, stream)
	case "anthropic":
		h.serveAnthropic(w, r, target, payload, stream)
	case "responses":
		h.serveResponses(w, r, target, payload, stream)
	case "gemini":
		h.serveGemini(w, r, target, payload, stream)
	default:
		writeExtBridgeOpenAIError(w, http.StatusNotImplemented, "unsupported_protocol", "暂不支持该供应商协议："+target.Protocol)
	}
}

func (h Handler) applyHeaders(req *http.Request, target Target, stream bool) {
	req.Header.Set("Content-Type", "application/json")
	if stream {
		req.Header.Set("Accept", "text/event-stream")
	} else {
		req.Header.Set("Accept", "application/json")
	}
	if target.Secret != "" {
		switch target.Protocol {
		case "anthropic":
			req.Header.Set("x-api-key", target.Secret)
		case "gemini":
			req.Header.Set("x-goog-api-key", target.Secret)
		default:
			req.Header.Set("Authorization", "Bearer "+target.Secret)
		}
	}
	if target.Protocol == "anthropic" {
		req.Header.Set("anthropic-version", "2023-06-01")
	}
	for name, value := range target.CustomHeaders {
		switch http.CanonicalHeaderKey(name) {
		case "Host", "Content-Length", "Transfer-Encoding", "Connection", "Proxy-Authorization", "Accept", "Content-Type", "Authorization", "X-Api-Key", "X-Goog-Api-Key":
			continue
		}
		req.Header.Set(name, value)
	}
}

func writeExtBridgeOpenAIError(w http.ResponseWriter, status int, code, msg string) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(map[string]any{
		"error": map[string]any{
			"message": msg,
			"type":    "kimicode_ext_bridge_error",
			"code":    code,
		},
	})
}

func writeSSEChunk(w http.ResponseWriter, flusher http.Flusher, payload any) error {
	raw, err := json.Marshal(payload)
	if err != nil {
		return err
	}
	if _, err := w.Write([]byte("data: ")); err != nil {
		return err
	}
	if _, err := w.Write(raw); err != nil {
		return err
	}
	if _, err := w.Write([]byte("\n\n")); err != nil {
		return err
	}
	if flusher != nil {
		flusher.Flush()
	}
	return nil
}

func writeSSEDone(w http.ResponseWriter, flusher http.Flusher) {
	_, _ = io.WriteString(w, "data: [DONE]\n\n")
	if flusher != nil {
		flusher.Flush()
	}
}

func startSSEHeaders(w http.ResponseWriter) http.Flusher {
	w.Header().Set("Content-Type", "text/event-stream; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("Connection", "keep-alive")
	w.WriteHeader(http.StatusOK)
	flusher, _ := w.(http.Flusher)
	if flusher != nil {
		flusher.Flush()
	}
	return flusher
}

func firstNonEmpty(values ...string) string {
	for _, v := range values {
		if s := strings.TrimSpace(v); s != "" {
			return s
		}
	}
	return ""
}

// ---------- 1. OpenAI / Kimi native byte-streaming passthrough ----------

func (h Handler) serveOpenAI(w http.ResponseWriter, r *http.Request, target Target, payload map[string]any, stream bool) {
	endpoint := target.BaseURL
	if !strings.HasSuffix(endpoint, "/chat/completions") {
		endpoint += "/chat/completions"
	}
	if err := ValidateEndpoint(endpoint); err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadGateway, "invalid_endpoint", err.Error())
		return
	}
	payload["model"] = target.UpstreamModel
	encoded, err := json.Marshal(payload)
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusInternalServerError, "encode_error", "构造上游请求失败。")
		return
	}

	client := h.httpClient()
	doOnce := func(t Target) (*http.Response, error) {
		upReq, err := http.NewRequestWithContext(r.Context(), http.MethodPost, endpoint, bytes.NewReader(encoded))
		if err != nil {
			return nil, err
		}
		upReq.ContentLength = int64(len(encoded))
		h.applyHeaders(upReq, t, stream)
		return client.Do(upReq)
	}

	resp, err := doOnce(target)
	if err != nil {
		writeExtBridgeOpenAIError(w, http.StatusBadGateway, "upstream_unreachable", "连接上游模型服务失败："+err.Error())
		return
	}

	// Managed Kimi Code 401 guard: NEVER refresh refresh_token directly.
	// If KAP is online, ask official Kimi Code via readOfficialUserInfo once so
	// official client handles token freshness, then re-read access_token and retry once.
	if resp.StatusCode == http.StatusUnauthorized && target.IsManagedKimi {
		_ = resp.Body.Close()
		if h.RefreshManagedToken != nil {
			if refreshed, ok := h.RefreshManagedToken(r.Context(), target.Secret); ok && strings.TrimSpace(refreshed) != "" && strings.TrimSpace(refreshed) != target.Secret {
				target.Secret = strings.TrimSpace(refreshed)
				resp, err = doOnce(target)
				if err != nil {
					writeExtBridgeOpenAIError(w, http.StatusBadGateway, "upstream_unreachable", "连接上游模型服务失败："+err.Error())
					return
				}
			} else {
				writeExtBridgeOpenAIError(w, http.StatusUnauthorized, "kimi_code_auth_expired", "Kimi Code 登录态已过期，请打开 Kimi Code 客户端刷新登录态或改选第三方 API Key 模型。")
				return
			}
		} else {
			writeExtBridgeOpenAIError(w, http.StatusUnauthorized, "kimi_code_auth_expired", "Kimi Code 登录态已过期，请打开 Kimi Code 客户端刷新登录态或改选第三方 API Key 模型。")
			return
		}
	}
	defer resp.Body.Close()

	ct := resp.Header.Get("Content-Type")
	if ct == "" {
		if stream && resp.StatusCode == http.StatusOK {
			ct = "text/event-stream; charset=utf-8"
		} else {
			ct = "application/json; charset=utf-8"
		}
	}
	w.Header().Set("Content-Type", ct)
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(resp.StatusCode)

	flusher, canFlush := w.(http.Flusher)
	isEventStream := strings.Contains(strings.ToLower(ct), "text/event-stream")
	if !isEventStream || !canFlush {
		_, _ = io.Copy(w, resp.Body)
		return
	}
	buf := make([]byte, 4096)
	for {
		n, readErr := resp.Body.Read(buf)
		if n > 0 {
			if _, writeErr := w.Write(buf[:n]); writeErr != nil {
				return
			}
			flusher.Flush()
		}
		if readErr != nil {
			return
		}
	}
}
