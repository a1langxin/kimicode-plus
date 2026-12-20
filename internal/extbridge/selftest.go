package extbridge

import (
	"bufio"
	"context"
	"crypto/tls"
	"encoding/json"
	"fmt"
	"io"
	"net"
	"net/http"
	"strings"
	"time"
)

// SelfTest executes a real loopback CONNECT + TLS handshake + /coding/v1/models
// check against the running relay without touching external servers.
func (m *Manager) SelfTest(ctx context.Context) SelfTestResult {
	started := time.Now()
	running, addr, _ := m.currentListen()
	cert := m.certInfo(ctx, true)
	res := SelfTestResult{
		ProxyRunning: running,
		CertExists:   cert.Exists,
		CertTrusted:  cert.Trusted,
		ListenAddr:   addr,
	}
	defer func() {
		res.DurationMS = time.Since(started).Milliseconds()
	}()
	if !running || addr == "" {
		res.Error = "ext_bridge_not_running"
		return res
	}
	pool, err := m.ca.certPool()
	if err != nil {
		res.Error = err.Error()
		return res
	}
	dialCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	dialer := &net.Dialer{Timeout: 3 * time.Second}
	rawConn, err := dialer.DialContext(dialCtx, "tcp4", addr)
	if err != nil {
		res.Error = "proxy_connect_failed: " + err.Error()
		return res
	}
	defer rawConn.Close()
	_ = rawConn.SetDeadline(time.Now().Add(5 * time.Second))

	connectReq := fmt.Sprintf("CONNECT %s:443 HTTP/1.1\r\nHost: %s:443\r\n\r\n", TargetHost, TargetHost)
	if _, err := io.WriteString(rawConn, connectReq); err != nil {
		res.Error = "connect_write_failed: " + err.Error()
		return res
	}
	br := bufio.NewReader(rawConn)
	connectResp, err := http.ReadResponse(br, &http.Request{Method: http.MethodConnect})
	if err != nil || connectResp.StatusCode != http.StatusOK {
		if err != nil {
			res.Error = "connect_response_failed: " + err.Error()
		} else {
			res.Error = fmt.Sprintf("connect_status_%d", connectResp.StatusCode)
		}
		return res
	}

	tlsConn := tls.Client(&bufferedConn{Conn: rawConn, r: br}, &tls.Config{
		ServerName: TargetHost,
		RootCAs:    pool,
		MinVersion: tls.VersionTLS12,
	})
	if err := tlsConn.HandshakeContext(dialCtx); err != nil {
		res.Error = "tls_handshake_failed: " + err.Error()
		return res
	}
	res.TLSHandshakeOK = true

	httpReq := fmt.Sprintf(
		"GET /coding/v1/models HTTP/1.1\r\n"+
			"Host: %s\r\n"+
			"Origin: %s\r\n"+
			"%s: %s\r\n"+
			"Connection: close\r\n\r\n",
		TargetHost, m.profile.SelfTestOrigin, m.profile.SelfTestHeader, m.selfTestNonce,
	)
	if _, err := io.WriteString(tlsConn, httpReq); err != nil {
		res.Error = "models_write_failed: " + err.Error()
		return res
	}
	resp, err := http.ReadResponse(bufio.NewReader(tlsConn), &http.Request{Method: http.MethodGet})
	if err != nil {
		res.Error = "models_read_failed: " + err.Error()
		return res
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
	if err != nil || resp.StatusCode != http.StatusOK {
		if err != nil {
			res.Error = "models_body_failed: " + err.Error()
		} else {
			res.Error = fmt.Sprintf("models_status_%d", resp.StatusCode)
		}
		return res
	}
	var doc struct {
		Data []struct {
			ID string `json:"id"`
		} `json:"data"`
	}
	if err := json.Unmarshal(body, &doc); err != nil {
		res.Error = "models_invalid_json"
		return res
	}
	injected := 0
	for _, item := range doc.Data {
		if strings.HasPrefix(item.ID, m.profile.ModelPrefix) {
			injected++
		}
	}
	res.ModelsEndpointOK = true
	res.InjectedModelCount = injected
	res.OK = res.ProxyRunning && res.TLSHandshakeOK && res.ModelsEndpointOK && res.CertTrusted
	if !res.CertTrusted && res.Error == "" {
		res.Error = "cert_not_trusted"
	}
	return res
}
