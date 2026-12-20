package extbridge

import (
	"bytes"
	"context"
	"encoding/json"
	"io"
	"net"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"
)

func (m *Manager) forwardUpstream(w http.ResponseWriter, r *http.Request, bufferedBody []byte) {
	upReq, err := m.buildUpstreamRequest(r, bufferedBody, false)
	if err != nil {
		http.Error(w, "bad gateway", http.StatusBadGateway)
		return
	}
	resp, err := m.upstreamClient().Do(upReq)
	if err != nil {
		http.Error(w, "upstream unreachable", http.StatusBadGateway)
		return
	}
	defer resp.Body.Close()

	copyResponseHeaders(w.Header(), resp.Header, false)
	w.WriteHeader(resp.StatusCode)

	flusher, canFlush := w.(http.Flusher)
	isStream := strings.Contains(strings.ToLower(resp.Header.Get("Content-Type")), "text/event-stream")
	if !isStream || !canFlush {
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

func (m *Manager) buildUpstreamRequest(r *http.Request, bufferedBody []byte, stripAcceptEncoding bool) (*http.Request, error) {
	targetURL := m.targetOrigin + r.URL.RequestURI()
	var body io.Reader
	if bufferedBody != nil {
		body = bytes.NewReader(bufferedBody)
	} else if r.Body != nil {
		body = r.Body
	}
	upReq, err := http.NewRequestWithContext(r.Context(), r.Method, targetURL, body)
	if err != nil {
		return nil, err
	}
	if bufferedBody != nil {
		upReq.ContentLength = int64(len(bufferedBody))
	} else if r.ContentLength >= 0 {
		upReq.ContentLength = r.ContentLength
	}
	copyRequestHeaders(upReq.Header, r.Header, stripAcceptEncoding)
	return upReq, nil
}

func (m *Manager) wrapTransport(tr *http.Transport) *http.Transport {
	if tr.Proxy == nil {
		return tr
	}
	baseProxy := tr.Proxy
	tr.Proxy = func(req *http.Request) (*url.URL, error) {
		u, err := baseProxy(req)
		if err != nil || u == nil {
			return u, err
		}
		if m.isSelfURL(u) {
			return nil, nil
		}
		return u, nil
	}
	return tr
}

func (m *Manager) upstreamClient() *http.Client {
	tr := m.defaultTrans
	if m.opts.UpstreamTransport != nil {
		if base := m.opts.UpstreamTransport(); base != nil {
			tr = m.wrapTransport(base.Clone())
		}
	}
	return &http.Client{
		Transport: tr,
		CheckRedirect: func(*http.Request, []*http.Request) error {
			return http.ErrUseLastResponse
		},
	}
}

func (m *Manager) isSelfURL(u *url.URL) bool {
	if u == nil {
		return false
	}
	host := u.Hostname()
	port := u.Port()
	if port == "" {
		if strings.EqualFold(u.Scheme, "https") {
			port = "443"
		} else {
			port = "80"
		}
	}
	return m.isSelfHostPort(host, port)
}

func (m *Manager) isSelfHostPort(host, portStr string) bool {
	_, _, listenPort := m.currentListen()
	if listenPort <= 0 {
		return false
	}
	port, err := strconv.Atoi(portStr)
	if err != nil || port != listenPort {
		return false
	}
	lower := strings.ToLower(strings.TrimSpace(host))
	if lower == "localhost" {
		return true
	}
	ip := net.ParseIP(lower)
	return ip != nil && ip.IsLoopback()
}

func (m *Manager) listModels(ctx context.Context) []GatewayModel {
	if m.opts.ListModels == nil {
		return nil
	}
	return m.opts.ListModels(ctx)
}

func (m *Manager) hasModel(ctx context.Context, id string) bool {
	for _, gm := range m.listModels(ctx) {
		if gm.ID == id {
			return true
		}
	}
	return false
}

func (m *Manager) recordSuccess(modelID string) {
	m.telemetryMu.Lock()
	m.lastModel = modelID
	m.lastError = ""
	m.lastAt = time.Now().UnixMilli()
	m.telemetryMu.Unlock()
}

func (m *Manager) recordError(msg string) {
	m.telemetryMu.Lock()
	m.lastError = msg
	m.lastAt = time.Now().UnixMilli()
	m.telemetryMu.Unlock()
}


func (m *Manager) writeOpenAIError(w http.ResponseWriter, origin string, status int, code, msg string) {
	WriteOpenAIError(w, origin, m.profile.ErrorType, status, code, msg)
}

// WriteOpenAIError writes an OpenAI-shaped JSON error response with extension
// CORS headers when origin belongs to a Chrome/Edge extension.
func WriteOpenAIError(w http.ResponseWriter, origin, errType string, status int, code, msg string) {
	if strings.TrimSpace(errType) == "" {
		errType = KimiCodeProfile().ErrorType
	}
	if isExtensionOrigin(origin) {
		writeCORSHeaders(w, origin, "")
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(map[string]any{
		"error": map[string]any{
			"message": msg,
			"type":    errType,
			"code":    code,
		},
	})
}

var hopByHopHeaders = map[string]struct{}{
	"Connection":          {},
	"Proxy-Connection":    {},
	"Keep-Alive":          {},
	"Proxy-Authenticate":  {},
	"Proxy-Authorization": {},
	"Te":                  {},
	"Trailer":             {},
	"Transfer-Encoding":   {},
	"Upgrade":             {},
}

func copyRequestHeaders(dst, src http.Header, stripAcceptEncoding bool) {
	for k, vals := range src {
		ck := http.CanonicalHeaderKey(k)
		if _, hop := hopByHopHeaders[ck]; hop {
			continue
		}
		if ck == "Host" {
			continue
		}
		if stripAcceptEncoding && (ck == "Accept-Encoding" || ck == "If-None-Match" || ck == "If-Modified-Since") {
			continue
		}
		for _, v := range vals {
			dst.Add(k, v)
		}
	}
}

func copyResponseHeaders(dst, src http.Header, rewrittenBody bool) {
	for k, vals := range src {
		ck := http.CanonicalHeaderKey(k)
		if _, hop := hopByHopHeaders[ck]; hop {
			continue
		}
		if rewrittenBody && (ck == "Content-Length" || ck == "Content-Encoding" || ck == "Etag" || ck == "Last-Modified") {
			continue
		}
		for _, v := range vals {
			dst.Add(k, v)
		}
	}
}
