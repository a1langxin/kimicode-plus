package extbridge

import (
	"crypto/subtle"
	"crypto/tls"
	"encoding/json"
	"io"
	"net"
	"net/http"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

func (m *Manager) handleProxy(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodConnect {
		m.handleConnect(w, r)
		return
	}
	if r.Method == http.MethodGet || r.Method == http.MethodHead {
		if m.profile.MatchesPACPath(r.URL.Path) {
			w.Header().Set("Content-Type", "application/x-ns-proxy-autoconfig; charset=utf-8")
			w.Header().Set("Cache-Control", "no-store")
			w.WriteHeader(http.StatusOK)
			if r.Method != http.MethodHead {
				_, _ = io.WriteString(w, m.PACScript(r.Context()))
			}
			return
		}
		if r.URL.Path == "/health" {
			running, addr, port := m.currentListen()
			w.Header().Set("Content-Type", "application/json; charset=utf-8")
			w.Header().Set("Cache-Control", "no-store")
			w.WriteHeader(http.StatusOK)
			if r.Method != http.MethodHead {
				_ = json.NewEncoder(w).Encode(map[string]any{
					"ok":          running,
					"appId":       m.profile.AppID,
					"appName":     m.profile.AppName,
					"targetHost":  TargetHost,
					"listenAddr":  addr,
					"port":        port,
					"pacPath":     m.profile.CanonicalPACPath,
					"modelPrefix": m.profile.ModelPrefix,
				})
			}
			return
		}
	}
	http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
}

func (m *Manager) handleConnect(w http.ResponseWriter, r *http.Request) {
	host, port, err := splitHostPortDefault(r.Host, "443")
	if err != nil || host == "" {
		http.Error(w, "bad host", http.StatusBadRequest)
		return
	}
	if m.isSelfHostPort(host, port) {
		http.Error(w, "loop prevented", http.StatusBadGateway)
		return
	}
	if strings.EqualFold(host, TargetHost) && port == "443" {
		m.handleTargetConnect(w)
		return
	}
	m.handleBlindTunnel(w, net.JoinHostPort(host, port))
}

func (m *Manager) handleTargetConnect(w http.ResponseWriter) {
	leafCert, _, err := m.ca.targetLeaf()
	if err != nil {
		m.recordError("leaf_cert_error: " + err.Error())
		http.Error(w, "certificate error", http.StatusInternalServerError)
		return
	}
	hj, ok := w.(http.Hijacker)
	if !ok {
		http.Error(w, "hijack unsupported", http.StatusInternalServerError)
		return
	}
	rawConn, bufRW, err := hj.Hijack()
	if err != nil {
		return
	}
	if _, err := io.WriteString(rawConn, "HTTP/1.1 200 Connection Established\r\n\r\n"); err != nil {
		_ = rawConn.Close()
		return
	}
	var baseConn net.Conn = rawConn
	if bufRW != nil && bufRW.Reader.Buffered() > 0 {
		baseConn = &bufferedConn{Conn: rawConn, r: bufRW.Reader}
	}
	tlsConn := tls.Server(baseConn, &tls.Config{
		Certificates: []tls.Certificate{*leafCert},
		MinVersion:   tls.VersionTLS12,
		NextProtos:   []string{"http/1.1"},
	})
	tracked := m.trackConn(tlsConn)
	inner := &http.Server{
		Handler:           http.HandlerFunc(m.handleTargetHTTP),
		ReadHeaderTimeout: 15 * time.Second,
		IdleTimeout:       90 * time.Second,
	}
	_ = inner.Serve(newSingleConnListener(tracked))
}

func (m *Manager) handleBlindTunnel(w http.ResponseWriter, targetAddr string) {
	upstream, err := net.DialTimeout("tcp", targetAddr, 15*time.Second)
	if err != nil {
		http.Error(w, "upstream dial failed", http.StatusBadGateway)
		return
	}
	hj, ok := w.(http.Hijacker)
	if !ok {
		_ = upstream.Close()
		http.Error(w, "hijack unsupported", http.StatusInternalServerError)
		return
	}
	clientRaw, bufRW, err := hj.Hijack()
	if err != nil {
		_ = upstream.Close()
		return
	}
	if _, err := io.WriteString(clientRaw, "HTTP/1.1 200 Connection Established\r\n\r\n"); err != nil {
		_ = upstream.Close()
		_ = clientRaw.Close()
		return
	}
	var clientConn net.Conn = clientRaw
	if bufRW != nil && bufRW.Reader.Buffered() > 0 {
		clientConn = &bufferedConn{Conn: clientRaw, r: bufRW.Reader}
	}
	trackedClient := m.trackConn(clientConn)
	trackedUpstream := m.trackConn(upstream)

	var wg sync.WaitGroup
	wg.Add(2)
	go func() {
		defer wg.Done()
		_, _ = io.Copy(trackedUpstream, trackedClient)
		closeWrite(upstream)
	}()
	go func() {
		defer wg.Done()
		_, _ = io.Copy(trackedClient, trackedUpstream)
		closeWrite(clientRaw)
	}()
	wg.Wait()
	_ = trackedClient.Close()
	_ = trackedUpstream.Close()
}

func (m *Manager) handleTargetHTTP(w http.ResponseWriter, r *http.Request) {
	origin := r.Header.Get("Origin")
	if r.Method == http.MethodOptions && isExtensionOrigin(origin) {
		writeCORSHeaders(w, origin, r.Header.Get("Access-Control-Request-Headers"))
		w.WriteHeader(http.StatusNoContent)
		return
	}

	if !m.isExtensionRequest(r) {
		m.passthrough.Add(1)
		m.forwardUpstream(w, r, nil)
		return
	}

	switch {
	case r.Method == http.MethodGet && r.URL.Path == "/coding/v1/models":
		reqRev := m.modelsConfigRev.Load()
		cfg := m.currentConfig()
		m.handleModels(w, r, cfg, reqRev)
	case r.Method == http.MethodPost && r.URL.Path == "/coding/v1/chat/completions":
		m.handleChatCompletions(w, r)
	default:
		m.passthrough.Add(1)
		m.forwardUpstream(w, r, nil)
	}
}

func (m *Manager) isSelfTest(r *http.Request) bool {
	got := r.Header.Get(m.profile.SelfTestHeader)
	if got == "" || m.selfTestNonce == "" {
		return false
	}
	return subtle.ConstantTimeCompare([]byte(got), []byte(m.selfTestNonce)) == 1
}

func (m *Manager) isExtensionRequest(r *http.Request) bool {
	if m.isSelfTest(r) {
		return true
	}
	if isExtensionOrigin(r.Header.Get("Origin")) {
		return true
	}
	if r.Header.Get("X-Msh-Track-Id") != "" && r.Header.Get("X-Kimi-Chat-Id") != "" {
		return true
	}
	if r.Method == http.MethodGet && r.URL.Path == "/coding/v1/models" &&
		r.Header.Get("X-Language") != "" && !strings.Contains(r.UserAgent(), "Electron/") {
		return true
	}
	return false
}

func isExtensionOrigin(origin string) bool {
	lower := strings.ToLower(strings.TrimSpace(origin))
	return strings.HasPrefix(lower, "chrome-extension://") ||
		strings.HasPrefix(lower, "moz-extension://") ||
		strings.HasPrefix(lower, "safari-web-extension://") ||
		strings.HasPrefix(lower, "extension://")
}

func writeCORSHeaders(w http.ResponseWriter, origin, reqHeaders string) {
	if !isExtensionOrigin(origin) {
		return
	}
	h := w.Header()
	h.Set("Access-Control-Allow-Origin", origin)
	h.Set("Access-Control-Allow-Credentials", "true")
	h.Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	if reqHeaders != "" {
		h.Set("Access-Control-Allow-Headers", reqHeaders)
	} else {
		h.Set("Access-Control-Allow-Headers", "Authorization, Content-Type, X-Language, X-Msh-Track-Id, X-Kimi-Chat-Id, X-Kimi-Message-Id")
	}
	h.Add("Vary", "Origin")
}

func (m *Manager) trackConn(c net.Conn) net.Conn {
	tc := &trackedConn{Conn: c, m: m}
	m.connsMu.Lock()
	m.conns[tc] = struct{}{}
	m.connsMu.Unlock()
	return tc
}

func (m *Manager) untrackConn(c net.Conn) {
	m.connsMu.Lock()
	delete(m.conns, c)
	m.connsMu.Unlock()
}

func (m *Manager) closeAllConns() {
	m.connsMu.Lock()
	all := make([]net.Conn, 0, len(m.conns))
	for c := range m.conns {
		all = append(all, c)
	}
	m.conns = make(map[net.Conn]struct{})
	m.connsMu.Unlock()
	for _, c := range all {
		_ = c.Close()
	}
}

type trackedConn struct {
	net.Conn
	m    *Manager
	once sync.Once
}

func (t *trackedConn) Close() error {
	var err error
	t.once.Do(func() {
		t.m.untrackConn(t)
		err = t.Conn.Close()
	})
	return err
}

type bufferedConn struct {
	net.Conn
	r io.Reader
}

func (b *bufferedConn) Read(p []byte) (int, error) {
	return b.r.Read(p)
}

type singleConnListener struct {
	conn   net.Conn
	served atomic.Bool
	closed atomic.Bool
}

func newSingleConnListener(conn net.Conn) *singleConnListener {
	return &singleConnListener{conn: conn}
}

func (l *singleConnListener) Accept() (net.Conn, error) {
	if l.closed.Load() || !l.served.CompareAndSwap(false, true) {
		return nil, net.ErrClosed
	}
	return l.conn, nil
}

func (l *singleConnListener) Close() error {
	l.closed.Store(true)
	return nil
}

func (l *singleConnListener) Addr() net.Addr {
	return l.conn.LocalAddr()
}

func splitHostPortDefault(raw, defaultPort string) (string, string, error) {
	if strings.Contains(raw, ":") {
		return net.SplitHostPort(raw)
	}
	return raw, defaultPort, nil
}

func closeWrite(c net.Conn) {
	if cw, ok := c.(interface{ CloseWrite() error }); ok {
		_ = cw.CloseWrite()
	}
}
