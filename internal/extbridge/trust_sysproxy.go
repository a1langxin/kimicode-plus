package extbridge

import (
	"context"
	"strings"
	"time"
)

func isMachineErrCode(s string) bool {
	if s == "" || !strings.Contains(s, "_") {
		return false
	}
	for i := 0; i < len(s); i++ {
		c := s[i]
		if (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '_' {
			continue
		}
		return false
	}
	return true
}

// ShortErrCode extracts a leading snake_case machine error code (such as
// "cert_install_failed: ...") while preserving arbitrary error strings that
// merely contain colons (such as "listen tcp 127.0.0.1:18080: bind: ...").
func ShortErrCode(err error) string {
	if err == nil {
		return ""
	}
	raw := strings.TrimSpace(err.Error())
	if idx := strings.Index(raw, ": "); idx > 0 {
		prefix := strings.TrimSpace(raw[:idx])
		if isMachineErrCode(prefix) {
			return prefix
		}
	}
	return raw
}

func (m *Manager) sharedLeasePath() string {
	if strings.TrimSpace(m.opts.SharedLeasePath) != "" {
		return strings.TrimSpace(m.opts.SharedLeasePath)
	}
	return DefaultSharedLeasePath()
}

func (m *Manager) isOwnConfiguredPAC(raw string) bool {
	lease, _ := ReadSharedLease(m.sharedLeasePath())
	return ClassifyPACURLWithProfile(m.profile, raw, 0, &lease).Kind == PACOwnerSelf
}

func (m *Manager) runApplySysProxy(ctx context.Context, pacURL string) error {
	fn := m.opts.ApplySysProxy
	if fn == nil {
		fn = func(ctx context.Context, stateDir, pacURL string) error {
			return applySystemProxy(ctx, m.profile, stateDir, pacURL)
		}
	}
	if err := fn(ctx, m.opts.StateDir, pacURL); err != nil {
		return err
	}
	if m.opts.SharedLeasePath != "" {
		_, port, _ := parseLoopbackPACURL(pacURL)
		claimSharedLeaseOwnership(m.sharedLeasePath(), m.profile, port, pacURL)
	}
	return nil
}

func (m *Manager) runRestoreSysProxy(ctx context.Context, port int) error {
	fn := m.opts.RestoreSysProxy
	if fn == nil {
		fn = func(ctx context.Context, stateDir string, port int) error {
			return restoreSystemProxy(ctx, m.profile, stateDir, port)
		}
	}
	if err := fn(ctx, m.opts.StateDir, port); err != nil {
		return err
	}
	if m.opts.SharedLeasePath != "" {
		releaseSharedLeaseOwnership(m.sharedLeasePath(), m.profile, true)
	}
	return nil
}

func (m *Manager) runInstallAndApply(ctx context.Context, caCertPath, pacURL string) (bool, error) {
	fn := m.opts.InstallAndApply
	if fn == nil {
		fn = func(ctx context.Context, caCertPath, stateDir, pacURL string) (bool, error) {
			return installCATrustAndApplySystemProxy(ctx, m.profile, caCertPath, stateDir, pacURL)
		}
	}
	conflict, err := fn(ctx, caCertPath, m.opts.StateDir, pacURL)
	if err == nil && !conflict && m.opts.SharedLeasePath != "" {
		_, port, _ := parseLoopbackPACURL(pacURL)
		claimSharedLeaseOwnership(m.sharedLeasePath(), m.profile, port, pacURL)
	}
	return conflict, err
}

func (m *Manager) runRestoreAndUninstall(ctx context.Context, caCertPath, sha1Hex string, port int) error {
	if m.opts.RestoreAndUninstall != nil {
		return m.opts.RestoreAndUninstall(ctx, caCertPath, sha1Hex, m.opts.StateDir, port)
	}
	if m.opts.UninstallTrust != nil {
		curSys := m.sysProxyInfo(ctx, port, true)
		if m.ownsProxy(curSys) {
			if err := m.runRestoreSysProxy(ctx, port); err != nil {
				return err
			}
		}
		return m.opts.UninstallTrust(ctx, caCertPath, sha1Hex)
	}
	return restoreSystemProxyAndUninstallCATrust(ctx, m.profile, caCertPath, sha1Hex, m.opts.StateDir, port)
}

// InstallCA ensures the scoped CA exists and installs it in the OS trust store.
func (m *Manager) InstallCA(ctx context.Context) (CertInfo, error) {
	if _, _, _, err := m.ca.ensureCA(); err != nil {
		return CertInfo{}, err
	}
	installer := m.opts.InstallTrust
	if installer == nil {
		installer = installCATrust
	}
	if err := installer(ctx, m.ca.certPath()); err != nil {
		m.invalidateTrustCache()
		return m.certInfo(ctx, true), err
	}
	m.invalidateTrustCache()
	return m.certInfo(ctx, true), nil
}

// UninstallCA restores any active KimiCode+ OS PAC first (never touching a
// sibling's PAC) and removes our local CA from the OS trust store.
func (m *Manager) UninstallCA(ctx context.Context) (CertInfo, error) {
	unlock, lockErr := m.lockPAC()
	if lockErr != nil {
		return CertInfo{}, lockErr
	}
	defer unlock()
	_, _, port := m.currentListen()
	if port == 0 {
		port = m.currentConfig().Port
	}
	cert, _, _, err := m.ca.loadExisting()
	if err != nil {
		m.invalidateTrustCache()
		m.invalidateSysProxyCache()
		return CertInfo{Exists: false, Trusted: false}, nil
	}
	_, sha1Hex := certFingerprints(cert)
	if err := m.runRestoreAndUninstall(ctx, m.ca.certPath(), sha1Hex, port); err != nil {
		m.invalidateTrustCache()
		m.invalidateSysProxyCache()
		return m.certInfo(ctx, true), err
	}
	m.invalidateTrustCache()
	m.invalidateSysProxyCache()
	return m.certInfo(ctx, true), nil
}

func (m *Manager) invalidateTrustCache() {
	m.mu.Lock()
	m.trustChecked = time.Time{}
	m.trustValue = false
	m.trustError = ""
	m.trustCertSHA1 = ""
	m.mu.Unlock()
}

func (m *Manager) invalidateSysProxyCache() {
	m.mu.Lock()
	m.sysProxyChecked = time.Time{}
	m.sysProxyPort = 0
	m.sysProxyValue = SystemProxyStatus{}
	m.mu.Unlock()
}

func (m *Manager) sysProxyInfo(ctx context.Context, port int, forceRefresh bool) SystemProxyStatus {
	if port == 0 {
		port = m.profile.DefaultPort
	}
	m.mu.Lock()
	if !forceRefresh && m.sysProxyPort == port && !m.sysProxyChecked.IsZero() && time.Since(m.sysProxyChecked) < sysProxyCacheTTL {
		cached := m.sysProxyValue
		m.mu.Unlock()
		return cached
	}
	m.mu.Unlock()

	if ctx == nil {
		ctx = context.Background()
	}
	checkCtx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()
	inspector := m.opts.InspectSysProxy
	if inspector == nil {
		inspector = func(ctx context.Context, port int) SystemProxyStatus {
			return inspectSystemProxy(ctx, m.profile, port)
		}
	}
	st := inspector(checkCtx, port)
	st = m.enrichSystemProxyWithLease(checkCtx, st, port)

	m.mu.Lock()
	m.sysProxyChecked = time.Now()
	m.sysProxyPort = port
	m.sysProxyValue = st
	m.mu.Unlock()
	return st
}

func (m *Manager) certInfo(ctx context.Context, forceRefresh bool) CertInfo {
	cert, _, _, err := m.ca.loadExisting()
	if err != nil {
		return CertInfo{Exists: false, Trusted: false}
	}
	sha256Hex, sha1Hex := certFingerprints(cert)
	info := CertInfo{
		Exists:            true,
		CertPath:          m.ca.certPath(),
		FingerprintSHA256: sha256Hex,
		FingerprintSHA1:   sha1Hex,
		ExpiresAt:         cert.NotAfter.UTC().Format(time.RFC3339),
	}

	m.mu.Lock()
	if !forceRefresh && m.trustCertSHA1 == sha1Hex && !m.trustChecked.IsZero() && time.Since(m.trustChecked) < trustCacheTTL {
		info.Trusted = m.trustValue
		info.TrustCheckError = m.trustError
		m.mu.Unlock()
		return info
	}
	m.mu.Unlock()

	_, leafPEM, leafErr := m.ca.targetLeaf()
	if leafErr != nil {
		info.TrustCheckError = leafErr.Error()
		return info
	}
	verifier := m.opts.VerifyTrust
	if verifier == nil {
		verifier = func(ctx context.Context, caCertPath string, leafPEM []byte, sha1Hex string) (bool, error) {
			return verifyCertTrusted(ctx, m.profile, caCertPath, leafPEM, sha1Hex)
		}
	}
	checkCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	trusted, checkErr := verifier(checkCtx, info.CertPath, leafPEM, sha1Hex)
	errStr := ""
	if checkErr != nil {
		errStr = checkErr.Error()
	}

	m.mu.Lock()
	m.trustChecked = time.Now()
	m.trustValue = trusted
	m.trustError = errStr
	m.trustCertSHA1 = sha1Hex
	m.mu.Unlock()

	info.Trusted = trusted
	info.TrustCheckError = errStr
	return info
}
