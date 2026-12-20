package plugins

import "strings"

func (m *Manager) resolvedGrants(item entry) Grants {
	if item.source == SourceBundled {
		if !m.officialForEntry(item, nil) {
			return item.grants.WithoutPrivileged()
		}
		return item.grants
	}
	return m.effectiveGrants(item)
}

// PluginHasCapability reports whether the installed plugin id currently holds
// the given capability under its effective/verified grants, regardless of
// whether the plugin is enabled, disabled, or safe-mode blocked.
func (m *Manager) PluginHasCapability(id, capability string) bool {
	if m == nil || strings.TrimSpace(id) == "" || strings.TrimSpace(capability) == "" {
		return false
	}
	m.mu.Lock()
	item, ok := m.entries[id]
	if !ok {
		m.mu.Unlock()
		return false
	}
	snapshot := *item
	m.mu.Unlock()
	return m.resolvedGrants(snapshot).Has(capability)
}

// PluginGrantedCapability reports whether an installed plugin carries the
// stored grant, including while it is stopped, faulted or has lost integrity.
// It is intended for teardown decisions, never for authorizing plugin actions.
func (m *Manager) PluginGrantedCapability(id, capability string) bool {
	if m == nil || strings.TrimSpace(id) == "" || strings.TrimSpace(capability) == "" {
		return false
	}
	m.mu.Lock()
	item, ok := m.entries[id]
	if !ok {
		m.mu.Unlock()
		return false
	}
	granted := item.grants.Has(capability)
	m.mu.Unlock()
	return granted
}

// HasCapabilityInStates reports whether any installed plugin in one of the
// given lifecycle states holds capability under its effective/verified grants.
func (m *Manager) HasCapabilityInStates(capability string, states ...string) bool {
	return m.anyCapability(capability, func(item *entry) bool { return contains(states, item.state) })
}

func (m *Manager) HasEnabledCapability(capability string) bool {
	return m.HasCapabilityInStates(capability, StateEnabled)
}

// Gate failures remain blocked. Only a previous safe-mode pause can resume.
func (m *Manager) HasCapabilityAfterSafeMode(capability string) bool {
	if m == nil || (m.safe != nil && m.safe()) {
		return false
	}
	return m.anyCapability(capability, func(item *entry) bool {
		return item.state == StateEnabled || (item.state == StateBlocked && item.safeModeBlocked)
	})
}

func (m *Manager) anyCapability(capability string, eligible func(*entry) bool) bool {
	if m == nil || strings.TrimSpace(capability) == "" {
		return false
	}
	m.mu.Lock()
	var candidates []entry
	for _, item := range m.entries {
		if item.grants.Has(capability) && eligible(item) {
			candidates = append(candidates, *item)
		}
	}
	m.mu.Unlock()
	for _, item := range candidates {
		if m.resolvedGrants(item).Has(capability) {
			return true
		}
	}
	return false
}
