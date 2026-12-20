package extbridge

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"net"
	"net/http"
	"strings"
	"time"
)

// NewManager creates an idle extension bridge Manager. Call Configure to start.
func NewManager(opts Options) *Manager {
	profile := opts.Profile.Normalize()
	origin := strings.TrimRight(strings.TrimSpace(opts.TargetOrigin), "/")
	if origin == "" {
		origin = "https://" + TargetHost
	}
	nonceBytes := make([]byte, 16)
	_, _ = rand.Read(nonceBytes)
	m := &Manager{
		profile:       profile,
		opts:          opts,
		ca:            newCAStore(opts.StateDir, profile),
		targetOrigin:  origin,
		selfTestNonce: hex.EncodeToString(nonceBytes),
		cfg:           profile.DefaultConfig(),
		conns:         make(map[net.Conn]struct{}),
	}
	m.modelsConfigRev.Store(1)
	// Direct dial (Proxy: nil) prevents both self-loops and indirect
	// Clash/Mihomo/ZeroOmega -> extbridge -> Clash loops for agent-gw.kimi.com.
	m.defaultTrans = &http.Transport{
		Proxy: nil,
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
	return m
}

// Profile returns the normalized app profile bound to this Manager.
func (m *Manager) Profile() Profile {
	return m.profile
}

// PACScript returns the live Proxy Auto-Config script for the relay, chaining
// any active OS manual proxy (and bypass rules) for non-target hosts.
func (m *Manager) PACScript(ctx context.Context) string {
	running, _, port := m.currentListen()
	if port == 0 {
		port = m.currentConfig().Port
	}
	if port == 0 {
		port = m.profile.DefaultPort
	}
	chain := m.detectChain(ctx, port)
	return PACScriptWithChain(port, running, chain)
}

func (m *Manager) detectChain(ctx context.Context, selfPort int) SystemProxyChain {
	if ctx == nil {
		ctx = context.Background()
	}
	if m.opts.DetectChain != nil {
		return sanitizeChain(m.opts.DetectChain(ctx, selfPort), selfPort)
	}
	return detectSystemProxyChain(ctx, selfPort)
}

func (m *Manager) isSilentSysProxy() bool {
	if m.opts.SilentSysProxy != nil {
		return *m.opts.SilentSysProxy
	}
	return systemProxySilentLifecycle()
}

func cloneConfig(cfg Config) Config {
	if len(cfg.SelectedModelIDs) > 0 {
		cfg.SelectedModelIDs = append([]string(nil), cfg.SelectedModelIDs...)
	} else {
		cfg.SelectedModelIDs = nil
	}
	return cfg
}

func modelsCatalogConfigEqual(a, b Config) bool {
	if a.Enabled != b.Enabled ||
		a.InjectModels != b.InjectModels ||
		a.HideOfficialModels != b.HideOfficialModels ||
		a.ModelSyncMode != b.ModelSyncMode ||
		a.OverrideOfficial != b.OverrideOfficial ||
		a.TargetModelID != b.TargetModelID ||
		len(a.SelectedModelIDs) != len(b.SelectedModelIDs) {
		return false
	}
	for i := range a.SelectedModelIDs {
		if a.SelectedModelIDs[i] != b.SelectedModelIDs[i] {
			return false
		}
	}
	return true
}

func (m *Manager) resetModelsSyncState() {
	m.telemetryMu.Lock()
	m.modelsSyncedRev = 0
	m.modelsSyncedAt = 0
	m.telemetryMu.Unlock()
}

func (m *Manager) recordModelsSynced(rev int64) {
	now := time.Now().Unix()
	m.telemetryMu.Lock()
	changed := m.modelsSyncedAt == 0 || rev > m.modelsSyncedRev
	if rev > m.modelsSyncedRev {
		m.modelsSyncedRev = rev
	}
	m.modelsSyncedAt = now
	m.telemetryMu.Unlock()
	if changed && m.opts.OnModelsSynced != nil {
		go m.opts.OnModelsSynced()
	}
}

// Configure applies updated Config. When enabled on the same port, routing
// options update live without restarting the listener.
func (m *Manager) Configure(cfg Config) error {
	cfg = m.profile.NormalizeConfig(cloneConfig(cfg))
	if cfg.Port < 1024 || cfg.Port > 65535 {
		return errors.New("invalid_ext_bridge_port")
	}

	m.mu.Lock()
	prevCfg := m.cfg
	catalogChanged := !modelsCatalogConfigEqual(prevCfg, cfg)
	if !cfg.Enabled {
		m.cfg = cloneConfig(cfg)
		if catalogChanged {
			m.modelsConfigRev.Add(1)
		}
		srv, ln := m.detachLocked()
		m.mu.Unlock()
		m.resetModelsSyncState()
		m.shutdownServer(srv, ln)
		return nil
	}

	if m.running && m.listenPort == cfg.Port {
		m.cfg = cloneConfig(cfg)
		if catalogChanged {
			m.modelsConfigRev.Add(1)
		}
		m.mu.Unlock()
		return nil
	}
	m.mu.Unlock()

	if _, _, _, err := m.ca.ensureCA(); err != nil {
		return err
	}
	ln, err := net.Listen("tcp4", fmt.Sprintf("127.0.0.1:%d", cfg.Port))
	if err != nil {
		return errors.New("ext_bridge_port_in_use")
	}
	srv := &http.Server{
		Handler:           http.HandlerFunc(m.handleProxy),
		ReadHeaderTimeout: 15 * time.Second,
		IdleTimeout:       90 * time.Second,
	}

	m.mu.Lock()
	oldSrv, oldLn := m.detachLocked()
	catalogChanged = !modelsCatalogConfigEqual(m.cfg, cfg)
	m.cfg = cloneConfig(cfg)
	if catalogChanged || !prevCfg.Enabled {
		m.modelsConfigRev.Add(1)
	}
	m.running = true
	m.listenAddr = ln.Addr().String()
	if tcp, ok := ln.Addr().(*net.TCPAddr); ok {
		m.listenPort = tcp.Port
	} else {
		m.listenPort = cfg.Port
	}
	m.server = srv
	m.listener = ln
	m.mu.Unlock()

	m.shutdownServer(oldSrv, oldLn)
	go func() {
		_ = srv.Serve(ln)
	}()
	return nil
}

// Close shuts down the listener and any active hijacked tunnels. On platforms
// that support silent per-user PAC cleanup (Windows HKCU), it also restores
// AutoConfigURL when live OS PAC belongs to KimiCode+ (never touching a sibling).
func (m *Manager) Close() error {
	ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
	defer cancel()
	err := m.StopAndRestoreIfSelf(ctx, true)
	if m.defaultTrans != nil {
		m.defaultTrans.CloseIdleConnections()
	}
	return err
}

// StopAndRestoreIfSelf never prompts during background pauses. An explicit
// disable still stops the listener if the user cancels system cleanup.
func (m *Manager) StopAndRestoreIfSelf(ctx context.Context, silentOnly bool) error {
	if ctx == nil {
		ctx = context.Background()
	}
	var err error
	if !silentOnly || m.isSilentSysProxy() {
		_, err = m.RestoreSystemProxy(ctx)
	}
	cfg := m.currentConfig()
	cfg.Enabled = false
	return errors.Join(err, m.Configure(cfg))
}

func (m *Manager) detachLocked() (*http.Server, net.Listener) {
	srv := m.server
	ln := m.listener
	m.running = false
	m.listenAddr = ""
	m.listenPort = 0
	m.server = nil
	m.listener = nil
	return srv, ln
}

func (m *Manager) shutdownServer(srv *http.Server, ln net.Listener) {
	if srv != nil {
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
		_ = srv.Shutdown(ctx)
		cancel()
	}
	if ln != nil {
		_ = ln.Close()
	}
	m.closeAllConns()
}

func (m *Manager) currentConfig() Config {
	m.mu.Lock()
	defer m.mu.Unlock()
	return cloneConfig(m.cfg)
}

func (m *Manager) currentListen() (bool, string, int) {
	m.mu.Lock()
	defer m.mu.Unlock()
	return m.running, m.listenAddr, m.listenPort
}

// ListenPort returns the active listener port without probing OS trust or
// system proxy state. Returns 0 when the relay is not currently listening.
func (m *Manager) ListenPort() int {
	running, _, port := m.currentListen()
	if !running {
		return 0
	}
	return port
}

// Status returns runtime, certificate, and telemetry state. Trust checks are
// cached briefly so frequent UI state polls do not spawn OS tools every second.
func (m *Manager) Status(ctx context.Context) Status {
	running, addr, port := m.currentListen()
	cfg := m.currentConfig()
	if port == 0 {
		port = cfg.Port
	}
	if port == 0 {
		port = m.profile.DefaultPort
	}
	cert := m.certInfo(ctx, false)
	sysProxy := m.sysProxyInfo(ctx, port, false)
	m.telemetryMu.RLock()
	lastModel := m.lastModel
	lastErr := m.lastError
	lastAt := m.lastAt
	syncedRev := m.modelsSyncedRev
	syncedAt := m.modelsSyncedAt
	m.telemetryMu.RUnlock()

	pacURL := ""
	if running && addr != "" {
		pacURL = "http://" + addr + m.profile.CanonicalPACPath
	}
	return Status{
		Running:             running,
		ListenAddr:          addr,
		Port:                port,
		PACURL:              pacURL,
		TargetHost:          TargetHost,
		Cert:                cert,
		SystemProxy:         sysProxy,
		InterceptedRequests: m.intercepted.Load(),
		PassthroughRequests: m.passthrough.Load(),
		LastModel:           lastModel,
		LastError:           lastErr,
		LastAt:              lastAt,
		ModelsConfigRev:     m.modelsConfigRev.Load(),
		ModelsSyncedRev:     syncedRev,
		ModelsSyncedAt:      syncedAt,
	}
}

// SyncSilentSystemProxy applies or restores OS PAC silently on platforms that
// require no elevation prompt (Windows HKCU). On macOS it is a no-op so startup
// or background sync never pops an unexpected password dialog.
func (m *Manager) SyncSilentSystemProxy(ctx context.Context) {
	if !m.isSilentSysProxy() {
		return
	}
	if ctx == nil {
		ctx = context.Background()
	}
	unlock, err := m.lockPAC()
	if err != nil {
		return
	}
	defer unlock()
	_ = m.syncProxy(ctx)
}

func (m *Manager) ownsProxy(st SystemProxyStatus) bool {
	return st.OwnService || st.SiblingOwner == nil && !st.ConflictPAC && (st.Active || m.isOwnConfiguredPAC(st.ConfiguredURL))
}

// Ordinary edits and startup yield to other apps. Only takeover may switch owners.
func (m *Manager) syncProxy(ctx context.Context) error {
	running, addr, port := m.currentListen()
	cfg := m.currentConfig()
	if port == 0 {
		port = cfg.Port
	}
	st := m.sysProxyInfo(ctx, port, true)
	if st.CheckError != "" {
		return errors.New(st.CheckError)
	}
	if !running || !cfg.Enabled || !cfg.AutoSystemProxy {
		if !m.ownsProxy(st) {
			return nil
		}
		defer m.invalidateSysProxyCache()
		return m.runRestoreSysProxy(ctx, port)
	}
	if st.Active || st.SiblingOwner != nil || st.ConflictPAC {
		return nil
	}
	if !m.certInfo(ctx, true).Trusted {
		if m.ownsProxy(st) {
			return errors.New("cert_not_trusted")
		}
		return nil
	}
	defer m.invalidateSysProxyCache()
	return m.runApplySysProxy(ctx, "http://"+addr+m.profile.CanonicalPACPath)
}
