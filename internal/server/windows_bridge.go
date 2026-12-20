package server

import (
	"bytes"
	"crypto/subtle"
	"encoding/base64"
	"encoding/json"
	"enhancedkimi/internal/httpx"
	"enhancedkimi/internal/plugins"
	"enhancedkimi/internal/security"
	"errors"
	"io"
	"net/http"
	"net/http/httptest"
	"net/url"
	"regexp"
	"strings"
	"sync"
	"time"
)

var bridgeActionPattern = regexp.MustCompile(`^(?:[a-z]+\.){0,4}[a-zA-Z][a-zA-Z0-9]*$`)

const (
	windowsBridgeRequestsPerSecond = 120
	windowsBridgeTTL               = 12 * time.Hour
	windowsBridgeRenewWindow       = 3 * time.Hour
)

type windowsBridgeSession struct {
	key          string
	sessionToken string
	nativeToken  string
	expiresAt    time.Time
}

type windowsBridge struct {
	mu         sync.Mutex
	sessions   map[string]windowsBridgeSession
	dialogMu   sync.Mutex
	rateWindow time.Time
	rateCount  int
	// ttl, renewWindow and now are the lifecycle knobs. They are fields rather
	// than constants so a test can drive twelve hours of use in microseconds;
	// zero values fall back to the production defaults.
	ttl         time.Duration
	renewWindow time.Duration
	now         func() time.Time
}

func newWindowsBridge() *windowsBridge {
	return &windowsBridge{sessions: map[string]windowsBridgeSession{}}
}

func (b *windowsBridge) clock() time.Time {
	if b.now != nil {
		return b.now()
	}
	return time.Now()
}

func (b *windowsBridge) lifetime() time.Duration {
	if b.ttl > 0 {
		return b.ttl
	}
	return windowsBridgeTTL
}

func (b *windowsBridge) renewalWindow() time.Duration {
	if b.renewWindow > 0 {
		return b.renewWindow
	}
	return windowsBridgeRenewWindow
}

var windowsBridgeFetchPermissions = []string{"core:read", "settings:write", "models:read", "usage:read", "usage:write", "tasks:read", "tasks:write", "adapter:write", "plugins:read", "plugins:write", "chat:read", "chat:write", "update:read", "update:write"}
var windowsBridgeNativePermissions = []string{"core:read", "settings:write", "models:read", "models:write", "tasks:read", "tasks:write", "usage:read", "credentials:read", "credentials:write", "adapter:write", "plugins:write", "update:read", "update:write"}

func (b *windowsBridge) allowRequest() bool {
	b.mu.Lock()
	defer b.mu.Unlock()
	now := b.clock()
	if now.Sub(b.rateWindow) >= time.Second {
		b.rateWindow = now
		b.rateCount = 0
	}
	if b.rateCount >= windowsBridgeRequestsPerSecond {
		return false
	}
	b.rateCount++
	return true
}

func (s windowsBridgeSession) revoke(guard *security.Guard) {
	guard.RevokeSessionToken(s.sessionToken)
	guard.RevokeSessionToken(s.nativeToken)
}

func (b *windowsBridge) issue(guard *security.Guard) (string, time.Time) {
	b.mu.Lock()
	defer b.mu.Unlock()
	now := b.clock()
	for k, s := range b.sessions {
		if !now.Before(s.expiresAt) {
			s.revoke(guard)
			delete(b.sessions, k)
		}
	}
	if len(b.sessions) >= 32 {
		// Evict the oldest session so repeated re-attaches never exhaust the table.
		var oldestKey string
		var oldestAt time.Time
		for k, s := range b.sessions {
			if oldestKey == "" || s.expiresAt.Before(oldestAt) {
				oldestKey = k
				oldestAt = s.expiresAt
			}
		}
		if oldestKey != "" {
			b.sessions[oldestKey].revoke(guard)
			delete(b.sessions, oldestKey)
		}
	}
	key := security.Random()
	sessionToken := guard.IssueSessionToken(windowsBridgeFetchPermissions)
	expiresAt := now.Add(b.lifetime())
	b.sessions[key] = windowsBridgeSession{
		key:          key,
		sessionToken: sessionToken,
		nativeToken:  guard.IssueSessionToken(windowsBridgeNativePermissions),
		expiresAt:    expiresAt,
	}
	return key, expiresAt
}

// lookup resolves a bridge key and slides its session forward. A compatible
// client keeps one bridge key for as long as the core runs, so a fixed expiry
// made every compatible-mode request fail at the twelve-hour mark even though
// nothing had actually changed; renewing inside the last three hours keeps a
// long-running client connected without ever handing out an expired token.
func (b *windowsBridge) lookup(key string, guard *security.Guard) (windowsBridgeSession, bool) {
	if len(key) < 32 {
		return windowsBridgeSession{}, false
	}
	b.mu.Lock()
	defer b.mu.Unlock()
	now := b.clock()
	for candidate, sess := range b.sessions {
		if subtle.ConstantTimeCompare([]byte(candidate), []byte(key)) == 1 {
			if now.After(sess.expiresAt) {
				delete(b.sessions, candidate)
				return windowsBridgeSession{}, false
			}
			if sess.expiresAt.Sub(now) < b.renewalWindow() {
				sess.revoke(guard)
				sess.sessionToken = guard.IssueSessionToken(windowsBridgeFetchPermissions)
				sess.nativeToken = guard.IssueSessionToken(windowsBridgeNativePermissions)
				sess.expiresAt = now.Add(b.lifetime())
				b.sessions[candidate] = sess
			}
			return sess, true
		}
	}
	return windowsBridgeSession{}, false
}

func (a *App) registerWindowsBridgeRoutes(mux *http.ServeMux, guard *security.Guard) {
	if a.winBridge == nil {
		a.winBridge = newWindowsBridge()
	}
	mux.HandleFunc("POST /enhance/v1/desktop/bridge-session", func(w http.ResponseWriter, r *http.Request) {
		key, expiresAt := a.winBridge.issue(guard)
		httpx.JSON(w, 200, map[string]any{
			"bridgeKey": key,
			"expiresAt": expiresAt.UTC().Format(time.RFC3339),
		})
	})
}

func (a *App) wrapWindowsBridge(guard *security.Guard, coreHandler http.Handler) http.Handler {
	if a.winBridge == nil {
		a.winBridge = newWindowsBridge()
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/ekd/native/v1" {
			coreHandler.ServeHTTP(w, r)
			return
		}
		a.handleWindowsBridgeRPC(w, r, guard, coreHandler)
	})
}

func writeBridgeJSON(w http.ResponseWriter, status int, origin string, value any) {
	if origin == "" {
		origin = "null"
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.Header().Set("Access-Control-Allow-Origin", origin)
	w.Header().Set("Access-Control-Allow-Headers", "content-type,x-ekd-bridge")
	w.Header().Set("Access-Control-Allow-Methods", "POST, OPTIONS")
	w.Header().Set("Access-Control-Allow-Private-Network", "true")
	w.Header().Set("Vary", "Origin")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(value)
}

func bridgeFailure(w http.ResponseWriter, status int, origin, code, message string) {
	writeBridgeJSON(w, status, origin, map[string]any{"error": map[string]any{"code": code, "message": message}})
}

func allowedBridgeOrigin(origin, host string) bool {
	if origin == "" || origin == "app://renderer" || origin == "http://"+host {
		return true
	}
	return false
}

func (a *App) handleWindowsBridgeRPC(w http.ResponseWriter, r *http.Request, guard *security.Guard, coreHandler http.Handler) {
	origin := r.Header.Get("Origin")
	if r.Host != guard.Host() {
		bridgeFailure(w, http.StatusForbidden, "null", "HOST_DENIED", "本地服务 Host 不匹配")
		return
	}
	trustedOrigin := allowedBridgeOrigin(origin, guard.Host())
	if trustedOrigin && !a.winBridge.allowRequest() {
		bridgeFailure(w, http.StatusTooManyRequests, origin, "RATE_LIMIT", "增强桥请求过于频繁，请稍后再试")
		return
	}
	if r.Method == http.MethodOptions {
		if !trustedOrigin {
			writeBridgeJSON(w, http.StatusForbidden, "null", map[string]any{})
			return
		}
		writeBridgeJSON(w, http.StatusNoContent, origin, map[string]any{})
		return
	}
	// A request from a page that is not the renderer is refused before its
	// credential is looked at: the answer must not confirm whether a key exists.
	if !trustedOrigin {
		bridgeFailure(w, http.StatusForbidden, origin, "ORIGIN_DENIED", "增强桥来源未获授权")
		return
	}
	if r.Method != http.MethodPost {
		bridgeFailure(w, http.StatusMethodNotAllowed, origin, "METHOD_DENIED", "增强桥只接受 POST 请求")
		return
	}
	sess, ok := a.winBridge.lookup(r.Header.Get("X-EKD-Bridge"), guard)
	if !ok {
		// The bridge table lives in this process, so a core restart empties it
		// while the page keeps its key. Answering a renewable condition as
		// RPC_DENIED left the client retrying a credential that can never work;
		// this code tells it to fetch a fresh bridge session instead.
		bridgeFailure(w, http.StatusUnauthorized, origin, "BRIDGE_SESSION_EXPIRED", "增强桥会话已失效，正在等待重新接入")
		return
	}
	bodyBytes, err := io.ReadAll(io.LimitReader(r.Body, 36*1024*1024+1))
	if err != nil || len(bodyBytes) > 36*1024*1024 {
		writeBridgeJSON(w, 413, origin, map[string]any{"error": map[string]any{"code": "RPC_TOO_LARGE", "message": "RPC 请求过大"}})
		return
	}
	var req struct {
		Protocol int             `json:"protocol"`
		ID       string          `json:"id"`
		Action   string          `json:"action"`
		Payload  json.RawMessage `json:"payload"`
	}
	if err := json.Unmarshal(bodyBytes, &req); err != nil {
		writeBridgeJSON(w, 200, origin, map[string]any{"protocol": 1, "id": "", "error": map[string]any{"code": "NATIVE_RPC", "message": "增强桥请求格式无效"}})
		return
	}
	if req.Protocol != 1 || req.ID == "" || len(req.ID) > 100 || req.Action == "" || len(req.Action) > 80 || !bridgeActionPattern.MatchString(req.Action) {
		writeBridgeJSON(w, 200, origin, map[string]any{"protocol": 1, "id": req.ID, "error": map[string]any{"code": "NATIVE_RPC", "message": "增强桥请求格式无效"}})
		return
	}
	result, rpcCode, rpcErr := a.dispatchWindowsBridge(w, r, guard, coreHandler, sess, req.Action, req.Payload)
	if rpcErr != nil {
		if rpcCode == "" {
			rpcCode = "NATIVE_RPC"
		}
		writeBridgeJSON(w, 200, origin, map[string]any{
			"protocol": 1,
			"id":       req.ID,
			"error":    map[string]any{"code": rpcCode, "message": rpcErr.Error()},
		})
		return
	}
	writeBridgeJSON(w, 200, origin, map[string]any{
		"protocol": 1,
		"id":       req.ID,
		"result":   result,
	})
}

func (a *App) dispatchWindowsBridge(
	w http.ResponseWriter,
	orig *http.Request,
	guard *security.Guard,
	coreHandler http.Handler,
	session windowsBridgeSession,
	action string,
	payload json.RawMessage,
) (any, string, error) {
	if len(payload) == 0 {
		payload = json.RawMessage(`{}`)
	}
	switch action {
	case "core.fetch":
		var input struct {
			Path       string            `json:"path"`
			Method     string            `json:"method"`
			Headers    map[string]string `json:"headers"`
			BodyBase64 string            `json:"bodyBase64"`
		}
		if err := json.Unmarshal(payload, &input); err != nil {
			return nil, "NATIVE_RPC", errors.New("核心请求参数无效")
		}
		method := strings.ToUpper(strings.TrimSpace(input.Method))
		if method == "" {
			method = http.MethodGet
		}
		if !allowedWindowsBridgeFetch(method, input.Path) {
			return nil, "BRIDGE_ROUTE_DENIED", errors.New("核心请求路径或方法不被允许")
		}
		var body []byte
		if input.BodyBase64 != "" {
			decoded, err := base64.StdEncoding.DecodeString(input.BodyBase64)
			if err != nil {
				return nil, "NATIVE_RPC", errors.New("核心请求体编码无效")
			}
			if len(decoded) > 24*1024*1024 {
				return nil, "NATIVE_RPC", errors.New("核心请求体过大")
			}
			body = decoded
		}
		innerReq, err := http.NewRequestWithContext(orig.Context(), method, "http://"+guard.Host()+input.Path, bytes.NewReader(body))
		if err != nil {
			return nil, "BRIDGE_ROUTE_DENIED", errors.New("核心请求路径无效")
		}
		innerReq.Host = guard.Host()
		innerReq.Header.Set("Accept", "application/json")
		innerReq.Header.Set("Authorization", "Bearer "+session.sessionToken)
		for k, v := range input.Headers {
			switch strings.ToLower(k) {
			case "accept", "content-type", "idempotency-key", "x-attachment-sha256", "x-attachment-type":
				innerReq.Header.Set(k, v)
			}
		}
		if len(body) > 0 && innerReq.Header.Get("Content-Type") == "" {
			innerReq.Header.Set("Content-Type", "application/json")
		}
		rec := httptest.NewRecorder()
		coreHandler.ServeHTTP(rec, innerReq)
		res := rec.Result()
		defer res.Body.Close()
		respBytes, _ := io.ReadAll(res.Body)
		ct := res.Header.Get("Content-Type")
		if ct == "" {
			ct = "application/json"
		}
		return map[string]any{
			"status":     res.StatusCode,
			"headers":    [][]string{{"Content-Type", ct}},
			"bodyBase64": base64.StdEncoding.EncodeToString(respBytes),
		}, "", nil

	case "host.syncOverlayEntries":
		return windowsFeatureUnavailable(plugins.FeatureNativeOverlay)
	case "plugin.window.open", "window.close":
		return windowsFeatureUnavailable(plugins.FeaturePopout)
	case "browser.view.open", "browser.view.navigate", "browser.view.history", "browser.view.external",
		"browser.view.bounds", "browser.view.extract", "browser.view.adapter", "browser.view.close":
		return windowsFeatureUnavailable(plugins.FeatureBrowserView)
	case "window.ensureWidth":
		return map[string]any{}, "", nil
	case "host.pickDirectory", "host.pickFiles":
		// The dialog is interactive and can legitimately stay open for minutes.
		// Without extending the deadline the server's write timeout would answer
		// the RPC with a broken pipe long before the user picks anything.
		_ = ExtendWriteDeadline(w, 4*time.Minute)
		return a.winBridge.pickPaths(orig.Context(), action == "host.pickDirectory", payload)
	default:
		if !allowedWindowsBridgeAction(action) {
			return nil, "BRIDGE_ACTION_DENIED", errors.New("增强桥动作未获授权")
		}
		if action == "extbridge.takeover" || strings.HasPrefix(action, "extbridge.cert.") || strings.HasPrefix(action, "extbridge.sysproxy.") {
			_ = ExtendWriteDeadline(w, 3*time.Minute)
		}
		innerReq := httptest.NewRequest(http.MethodPost, "http://"+guard.Host()+"/enhance/v1/desktop/actions/"+action, bytes.NewReader(payload)).WithContext(orig.Context())
		innerReq.Host = guard.Host()
		innerReq.Header.Set("Accept", "application/json")
		innerReq.Header.Set("Content-Type", "application/json")
		innerReq.Header.Set("Authorization", "Bearer "+session.nativeToken)
		rec := httptest.NewRecorder()
		coreHandler.ServeHTTP(rec, innerReq)
		res := rec.Result()
		defer res.Body.Close()
		var body struct {
			Value any `json:"value"`
			Error *struct {
				Code    string `json:"code"`
				Message string `json:"message"`
			} `json:"error"`
		}
		_ = json.NewDecoder(res.Body).Decode(&body)
		if res.StatusCode >= 400 || body.Error != nil {
			code := "CORE_ERROR"
			msg := "核心请求失败"
			if body.Error != nil {
				if body.Error.Code != "" {
					code = body.Error.Code
				}
				if body.Error.Message != "" {
					msg = body.Error.Message
				}
			}
			return nil, code, errors.New(msg)
		}
		return body.Value, "", nil
	}
}

func allowedWindowsBridgeAction(action string) bool {
	switch action {
	case "bootstrap", "features.get", "features.set", "events.poll", "sessions.list", "sessions.watch", "sessions.unwatch", "sessions.prompts", "sessions.wait", "sessions.continue", "sessions.compact",
		"tools.list", "mcp.servers", "mcp.test", "tasks.list", "tasks.stop", "tasks.watch", "tasks.unwatch",
		"session.view", "session.watch", "session.unwatch", "session.create", "session.send", "session.abort", "session.reply", "handoff",
		"keepalive.session.get", "keepalive.session.set", "keepalive.list", "config.get", "config.save", "providers.updateModel", "providers.updateModels", "providers.modelSuggestion",
		"providers.catalogStatus", "providers.catalogRefresh", "providers.resolveModelPreview", "providers.discoverModels", "providers.saveOfficialForm", "attach.status", "attach.enable", "attach.disable", "attach.reopen",
		"diagnostics.get", "contracts.status", "contracts.report", "update.status", "update.check", "update.apply",
		"hostui.status", "hostui.check", "hostui.apply", "hostui.reset",
		"cache.summary", "cache.sessions", "cache.history", "cache.retention", "cache.receipts", "cache.turns", "automation.get", "automation.set", "recovery.get", "recovery.set", "recovery.watch", "recovery.unwatch", "recovery.check", "managed.usage", "quota.balances",
		"accounts.list", "accounts.saveCurrent", "accounts.beginAdd", "accounts.completeAdd", "accounts.rename", "accounts.delete", "accounts.refreshQuotas", "accounts.switchPreflight", "accounts.switch", "accounts.cancelPending", "accounts.resetVault",
		"plugin.command.register", "plugin.command.unregister", "plugin.command.invoke",
		"extbridge.status", "extbridge.save", "extbridge.takeover", "extbridge.cert.install", "extbridge.cert.uninstall", "extbridge.sysproxy.apply", "extbridge.sysproxy.restore", "extbridge.test":
		return true
	}
	return false
}

func allowedWindowsBridgeFetch(method, target string) bool {
	parsed, err := url.ParseRequestURI(target)
	if err != nil || parsed.IsAbs() || parsed.Host != "" || strings.ContainsAny(parsed.Path, "\\\x00") || strings.Contains(target, "#") {
		return false
	}
	escaped := strings.ToLower(parsed.EscapedPath())
	if strings.Contains(escaped, "%2f") || strings.Contains(escaped, "%5c") {
		return false
	}
	path, ok := strings.CutPrefix(parsed.Path, "/enhance/v1/")
	if !ok {
		return false
	}
	parts := strings.Split(path, "/")
	for _, part := range parts {
		if part == "" || part == "." || part == ".." {
			return false
		}
	}
	switch method + " " + path {
	case "GET health", "GET settings", "PUT settings", "GET gateways", "GET usage", "GET usage/summary", "GET quotas", "POST usage", "POST usage/demo", "POST usage/demo/clear",
		"GET adapter", "PUT adapter", "GET sessions",
		"GET host-ui/status", "POST host-ui/check", "POST host-ui/apply", "POST host-ui/reset",
		"GET plugins", "GET plugins/updates", "POST plugins/updates/check", "POST plugins/updates/local", "POST plugins/updates/local-source", "POST plugins/updates/local-apply", "GET plugins/dev-watch", "POST plugins/preview", "POST plugins/install", "GET kct/migration", "POST kct/migration/confirm", "GET plugins/monitor/migration", "POST plugins/monitor/migration/confirm",
		"GET chat/sources", "POST chat/sources", "GET chat/threads", "POST chat/threads":
		return true
	}
	switch parts[0] {
	case "plugin-runtime":
		return method == http.MethodPost && len(parts) == 2 && bridgeActionPattern.MatchString(parts[1])
	case "plugins":
		if len(parts) < 2 || parts[1] == "updates" || parts[1] == "dev-watch" {
			return false
		}
		if len(parts) == 2 {
			return method == http.MethodGet
		}
		if parts[2] == "assets" {
			return method == http.MethodGet && len(parts) >= 4
		}
		if len(parts) != 3 {
			return false
		}
		switch method + " " + parts[2] {
		case "GET activity", "GET legal", "POST enable", "POST disable", "POST uninstall", "POST restore", "POST force-enable", "POST update", "POST install-official", "POST token", "POST dev-watch", "DELETE dev-watch":
			return true
		}
	case "chat":
		return len(parts) >= 3 && parts[1] == "threads" && (method == http.MethodGet && len(parts) == 3 || method == http.MethodPost && len(parts) == 4 && parts[3] == "messages")
	}
	return false
}

func windowsFeatureUnavailable(feature string) (any, string, error) {
	limitation := plugins.CheckPlatformFeature("windows", feature)
	return nil, limitation.Code, errors.New(limitation.Message)
}
