package extbridge

import (
	"context"
	"errors"
	"fmt"
)

// EditMode separates ordinary saves and activation from an explicit switch
// away from a sibling app. Only the switch action can replace its PAC.
type EditMode uint8

const (
	SaveSettings EditMode = iota
	EnableOrDisable
	SwitchOwner
)

// Only an explicit switch can replace a sibling detected again at write time.
type handoverKey struct{}

func handoverAllowed(ctx context.Context) bool {
	allowed, _ := ctx.Value(handoverKey{}).(bool)
	return allowed
}

// CommitSettings checks the listener before persisting, and only changes the
// system PAC after the store accepts the edit. The undo callback must restore
// the old revision without overwriting a concurrent edit.
func (m *Manager) CommitSettings(ctx context.Context, cfg Config, mode EditMode, persist func() (undo func() error, err error)) (TakeoverResult, error) {
	if ctx == nil {
		ctx = context.Background()
	}
	prev := m.currentConfig()
	takeover := mode != SaveSettings
	changeProxy := takeover || prev.Port != cfg.Port || prev.Enabled != cfg.Enabled || prev.AutoSystemProxy != cfg.AutoSystemProxy
	if changeProxy {
		unlock, err := m.lockPAC()
		if err != nil {
			return TakeoverResult{}, err
		}
		defer unlock()
	}
	// Changing the listener while another service prevents PAC updates
	// would leave our own service pointing at the old port.
	if prev.Enabled && cfg.Enabled && cfg.AutoSystemProxy && prev.Port != cfg.Port {
		st := m.sysProxyInfo(ctx, prev.Port, true)
		if st.CheckError != "" {
			return TakeoverResult{}, errors.New(st.CheckError)
		}
		if m.ownsProxy(st) {
			if st.ConflictPAC {
				return TakeoverResult{}, errors.New("sysproxy_conflict_pac")
			}
			if st.SiblingOwner != nil && mode != SwitchOwner {
				return TakeoverResult{}, errors.New("sysproxy_owner_changed")
			}
		}
	}
	if mode == SwitchOwner {
		ctx = context.WithValue(ctx, handoverKey{}, true)
	} else if takeover && cfg.Enabled && cfg.AutoSystemProxy {
		if st := m.sysProxyInfo(ctx, prev.Port, true); st.SiblingOwner != nil {
			return TakeoverResult{}, errors.New("sysproxy_owner_changed")
		}
	}
	if err := m.Configure(cfg); err != nil {
		return TakeoverResult{}, err
	}
	undo, err := persist()
	res := TakeoverResult{}
	if err == nil {
		if takeover {
			res, err = m.takeover(ctx, cfg)
			if err == nil && !res.OK {
				err = errors.New("cert_not_trusted")
			}
		} else if changeProxy {
			err = m.syncProxy(ctx)
		}
	}
	if err != nil {
		rollbackErr := m.Configure(prev)
		if undo != nil {
			rollbackErr = errors.Join(rollbackErr, undo())
		}
		if rollbackErr != nil {
			return res, fmt.Errorf("ext_bridge_rollback_failed: %w", errors.Join(err, rollbackErr))
		}
	}
	return res, err
}

// ApplySystemProxy configures the OS automatic proxy (PAC) to point at the
// running relay. Refuses to enable OS PAC unless our local CA is trusted.
func (m *Manager) ApplySystemProxy(ctx context.Context) (SystemProxyStatus, error) {
	unlock, lockErr := m.lockPAC()
	if lockErr != nil {
		return SystemProxyStatus{}, lockErr
	}
	defer unlock()
	running, addr, port := m.currentListen()
	if !running || addr == "" {
		return m.sysProxyInfo(ctx, port, true), errors.New("ext_bridge_not_running")
	}
	st := m.sysProxyInfo(ctx, port, true)
	if st.CheckError != "" {
		return st, errors.New(st.CheckError)
	}
	if st.SiblingOwner != nil {
		return st, errors.New("sysproxy_owner_changed")
	}
	if st.ConflictPAC {
		return st, errors.New("sysproxy_conflict_pac")
	}
	cert := m.certInfo(ctx, true)
	if !cert.Trusted {
		return st, errors.New("cert_not_trusted")
	}
	pacURL := "http://" + addr + m.profile.CanonicalPACPath
	if err := m.runApplySysProxy(ctx, pacURL); err != nil {
		m.invalidateSysProxyCache()
		return m.sysProxyInfo(ctx, port, true), err
	}
	m.invalidateSysProxyCache()
	return m.sysProxyInfo(ctx, port, true), nil
}

// RestoreSystemProxy removes KimiCode+'s OS automatic proxy (PAC) entry if
// currently active (never touching a sibling), restoring any backed-up user setting.
func (m *Manager) RestoreSystemProxy(ctx context.Context) (SystemProxyStatus, error) {
	unlock, lockErr := m.lockPAC()
	if lockErr != nil {
		return SystemProxyStatus{}, lockErr
	}
	defer unlock()
	_, _, port := m.currentListen()
	if port == 0 {
		port = m.currentConfig().Port
	}
	curSys := m.sysProxyInfo(ctx, port, true)
	if curSys.CheckError != "" {
		return curSys, errors.New(curSys.CheckError)
	}
	if !m.ownsProxy(curSys) {
		return curSys, nil
	}
	if err := m.runRestoreSysProxy(ctx, port); err != nil {
		m.invalidateSysProxyCache()
		return m.sysProxyInfo(ctx, port, true), err
	}
	m.invalidateSysProxyCache()
	return m.sysProxyInfo(ctx, port, true), nil
}

// OneClickTakeover executes the end-to-end enable/disable takeover flow:
//   - When enabling: starts the relay, ensures CA exists, validates the OS PAC
//     plan, installs CA trust (in the active GUI session on macOS) + applies OS
//     PAC (rolling back CA trust if applying PAC fails), and returns live cert
//     & OS proxy status.
//   - When disabling: restores OS PAC if currently ours (never touching a
//     sibling and never trapping disable if macOS prompt is cancelled) and
//     stops the relay.
func (m *Manager) OneClickTakeover(ctx context.Context, cfg Config) (TakeoverResult, error) {
	return m.CommitSettings(ctx, cfg, SwitchOwner, func() (func() error, error) { return nil, nil })
}

func (m *Manager) takeover(ctx context.Context, cfg Config) (TakeoverResult, error) {
	if !cfg.Enabled {
		_, _, port := m.currentListen()
		if port == 0 {
			port = cfg.Port
		}
		if port == 0 {
			port = m.profile.DefaultPort
		}
		curSys := m.sysProxyInfo(ctx, port, true)
		if curSys.CheckError != "" {
			return TakeoverResult{}, errors.New(curSys.CheckError)
		}
		if m.ownsProxy(curSys) {
			if err := m.runRestoreSysProxy(ctx, port); err != nil {
				m.invalidateSysProxyCache()
				return TakeoverResult{}, err
			}
			m.invalidateSysProxyCache()
		}
		cert := m.certInfo(ctx, false)
		return TakeoverResult{
			OK:          true,
			CertTrusted: cert.Trusted,
			SystemProxy: m.sysProxyInfo(ctx, port, true),
		}, nil
	}

	_, addr, port := m.currentListen()
	pacURL := "http://" + addr + m.profile.CanonicalPACPath

	cert := m.certInfo(ctx, true)
	sysProxy := m.sysProxyInfo(ctx, port, true)
	res := TakeoverResult{
		CertTrusted: cert.Trusted,
		SystemProxy: sysProxy,
	}

	if sysProxy.CheckError != "" {
		return res, errors.New(sysProxy.CheckError)
	}
	if !cfg.AutoSystemProxy && m.ownsProxy(sysProxy) {
		err := m.runRestoreSysProxy(ctx, port)
		m.invalidateSysProxyCache()
		res.SystemProxy = m.sysProxyInfo(ctx, port, true)
		if err != nil {
			return res, err
		}
	}
	switch {
	case !cert.Trusted && cfg.AutoSystemProxy:
		pacConflict, err := m.runInstallAndApply(ctx, m.ca.certPath(), pacURL)
		m.invalidateTrustCache()
		m.invalidateSysProxyCache()
		cert = m.certInfo(ctx, true)
		sysProxy = m.sysProxyInfo(ctx, port, true)
		res.CertInstalled = cert.Trusted
		res.CertTrusted = cert.Trusted
		res.SystemProxy = sysProxy
		res.CombinedPrompted = true
		if err != nil {
			return res, err
		}
		if pacConflict || sysProxy.ConflictPAC {
			res.Warning = "sysproxy_conflict_pac"
		}
		res.OK = cert.Trusted
		return res, nil

	case !cert.Trusted && !cfg.AutoSystemProxy:
		cert, err := m.InstallCA(ctx)
		res.CertInstalled = cert.Trusted
		res.CertTrusted = cert.Trusted
		res.SystemProxy = m.sysProxyInfo(ctx, port, true)
		if err != nil {
			return res, err
		}
		res.OK = cert.Trusted
		return res, nil

	case cert.Trusted && cfg.AutoSystemProxy && (!sysProxy.Active || sysProxy.SiblingOwner != nil || sysProxy.ConflictPAC):
		if sysProxy.ConflictPAC {
			res.Warning = "sysproxy_conflict_pac"
			res.OK = true
			return res, nil
		}
		if err := m.runApplySysProxy(ctx, pacURL); err != nil {
			m.invalidateSysProxyCache()
			res.SystemProxy = m.sysProxyInfo(ctx, port, true)
			if ShortErrCode(err) == "sysproxy_conflict_pac" {
				res.Warning = "sysproxy_conflict_pac"
				res.OK = true
				return res, nil
			}
			return res, err
		}
		m.invalidateSysProxyCache()
		res.SystemProxy = m.sysProxyInfo(ctx, port, true)
		res.OK = true
		return res, nil

	default:
		res.OK = true
		return res, nil
	}
}
