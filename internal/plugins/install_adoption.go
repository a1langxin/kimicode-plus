package plugins

import (
	"context"
	"net/http"
	"os"
	"path/filepath"

	"enhancedkimi/internal/redact"
)

func (m *Manager) adopt(ctx context.Context, id, dir, source string) error {
	return m.adoptWithDigest(ctx, id, dir, source, "", false)
}

func (m *Manager) adoptWithDigest(ctx context.Context, id, dir, source, trustedDigest string, autoEnable bool) error {
	data, err := os.ReadFile(filepath.Join(dir, "plugin.json"))
	if err != nil {
		return m.markCorrupt(ctx, id, dir, source, "插件目录缺少 plugin.json")
	}
	manifest, err := ParseManifest(data)
	if err != nil {
		return m.markCorrupt(ctx, id, dir, source, err.Error())
	}
	if manifest.ID != id {
		return m.markCorrupt(ctx, id, dir, source, "目录名与清单 id 不一致")
	}
	if err = manifest.ValidateFiles(dir); err != nil {
		return m.markCorrupt(ctx, id, dir, source, err.Error())
	}
	// The persisted install is the authority on what the user granted and asked
	// for. Rebuilding either from the manifest would re-widen a grant the user
	// narrowed and drop an enable decision every time a bundled copy is released.
	persisted, persistedErr := m.persistedInstall(ctx, id)
	if persistedErr != nil {
		return persistedErr
	}
	grants, err := ParseCapabilities(manifest.Capabilities)
	if err != nil {
		return m.markCorrupt(ctx, id, dir, source, err.Error())
	}
	desired := false
	state := StateDisabled
	var blockedReason string
	if autoEnable && persisted == nil && trustedDigest != "" && m.officialCatalogEntry(id).DefaultInstalled &&
		contains(m.officialCandidates(manifest, source), trustedDigest) && digestMatches(dir, trustedDigest, nil) {
		if m.safe() {
			state, blockedReason = StateBlocked, "安全模式已阻止插件启动。"
		} else if code, reason := m.checkEnableGates(ctx, id); code != "" {
			state, blockedReason = StateBlocked, reason
		} else {
			desired = true
		}
	}
	installDigest := trustedDigest
	var officialManifest []byte
	if persisted != nil {
		if source == SourceLocal && persisted.source == source {
			installDigest = persisted.installDigest
		} else if source == SourceBundled && persisted.source == SourceBundled && persisted.version == manifest.Version {
			if len(persisted.officialManifest) > 0 {
				installDigest = persisted.installDigest
				officialManifest = persisted.officialManifest
			} else if installDigest == "" {
				installDigest = persisted.installDigest
			}
		}
		if stored, storedErr := ParseCapabilities(persisted.capabilities); storedErr == nil {
			grants = stored
		}
		desired = persisted.desired
	}

	m.mu.Lock()
	existing := m.entries[id]
	if existing != nil && existing.state == StateEnabled {
		// A rescan must not disturb a running plugin.
		m.mu.Unlock()
		return nil
	}
	now := m.now()
	item := &entry{
		manifest: manifest, grants: grants, declared: manifest.CapabilityNames(),
		source: source, dir: dir, installDigest: installDigest, officialManifest: officialManifest,
		state: state, errText: blockedReason, enabled: desired,
		forced:  desired && !m.compatible(manifest),
		updated: now, installed: now,
	}
	if existing != nil {
		item.installed = existing.installed
		if existing.state != StateDisabled {
			item.state = existing.state
			item.errText = existing.errText
		}
		// A faulted or corrupt entry must never come back enabled from a rescan,
		// and a pending update transaction still owns its rollback backup: keep
		// both, or the next launch re-enables the version that just failed.
		if existing.pendingUpdate != nil {
			item.pendingUpdate = existing.pendingUpdate
		}
		if existing.state == StateFaulted || existing.state == StateCorrupt {
			desired = false
			item.state = existing.state
			item.errText = existing.errText
			item.enabled = false
			item.forced = false
		}
	}
	// A plugin the user enabled goes back to running after a rescan, because that
	// is what the persisted record says and nothing about the rescan changed it.
	if desired && item.state != StateFaulted && item.state != StateCorrupt {
		if m.safe() {
			item.state, item.errText = StateBlocked, "安全模式已阻止插件启动。"
			item.enabled, item.forced = false, false
		} else {
			item.state = StateEnabled
			item.errText = ""
		}
	}

	stored := record{
		id: manifest.ID, name: manifest.Name, version: manifest.Version,
		manifest: data, capabilities: grants.Names(), source: source, installDigest: installDigest,
		officialManifest: officialManifest,
		desired:          item.state == StateEnabled, state: item.state, err: item.errText,
		installedAt: item.installed, updatedAt: now,
	}
	if item.pendingUpdate != nil && existing != nil && existing.pendingUpdate != nil {
		// The persisted record must not advertise an enable intent while an update
		// transaction is still deciding whether the new version or the old one
		// wins, or a restart would rebuild the entry as enabled and discard the
		// backup the transaction is protecting.
		stored.desired = false
	}
	if err := saveRecord(ctx, m.db, stored); err != nil {
		m.mu.Unlock()
		return err
	}
	item.revision = m.nextRevisionLocked()
	if item.state == StateEnabled {
		m.registerDeclarativeCommandsLocked(item)
	}
	m.entries[id] = item
	if !contains(m.order, id) {
		m.order = append(m.order, id)
		sortStrings(m.order)
	}
	m.mu.Unlock()
	return nil
}

// persistedInstall reads the record for one plugin. A missing record is not an
// error: it is what a first release of a bundled plugin looks like.
func (m *Manager) persistedInstall(ctx context.Context, id string) (*record, error) {
	records, err := loadRecords(ctx, m.db)
	if err != nil {
		return nil, apiError(http.StatusInternalServerError, "PLUGIN_STATE_UNAVAILABLE", "无法读取插件记录")
	}
	for index := range records {
		if records[index].id == id && !records[index].tombstone {
			return &records[index], nil
		}
	}
	return nil, nil
}

func (m *Manager) markCorrupt(ctx context.Context, id, dir, source, reason string) error {
	message := redact.Text(reason)
	// A corrupt directory is a file problem, not a permission decision. The
	// stored grant and the enable intent are carried over so fixing the files
	// restores what the user had agreed to, instead of silently widening it to
	// the manifest declaration on the next successful adopt.
	persisted, persistedErr := m.persistedInstall(ctx, id)
	desired := false
	capabilities := []string{}
	var grants Grants
	var installDigest string
	var officialManifest []byte
	if persistedErr == nil && persisted != nil && persisted.source == source {
		installDigest = persisted.installDigest
		desired = persisted.desired
		capabilities = persisted.capabilities
		// The signed official manifest is version-agnostic evidence about the
		// install channel; a corrupt directory says nothing against it, and
		// dropping it here would permanently demote an official plugin to
		// unprivileged after one unreadable file.
		officialManifest = persisted.officialManifest
		if parsed, parseErr := ParseCapabilities(persisted.capabilities); parseErr == nil {
			grants = parsed
		}
	}
	if grants.fixed == nil {
		grants = Grants{fixed: make(map[string]bool)}
	}
	m.mu.Lock()
	now := m.now()
	item := m.entries[id]
	if item == nil {
		item = &entry{manifest: Manifest{ID: id, Name: id}, dir: dir, installed: now}
		m.entries[id] = item
		if !contains(m.order, id) {
			m.order = append(m.order, id)
			sortStrings(m.order)
		}
	}
	item.grants = grants
	item.installDigest = installDigest
	item.officialManifest = officialManifest
	item.state = StateCorrupt
	item.enabled = desired
	item.errText = message
	item.source = source
	item.updated = now
	delete(m.tokens, id)
	m.mu.Unlock()
	_ = saveRecord(ctx, m.db, record{
		id: id, name: id, version: "0.0.0", manifest: mustJSON(map[string]any{"id": id}), capabilities: capabilities,
		source: source, installDigest: installDigest, officialManifest: officialManifest,
		desired: desired, state: StateCorrupt, err: message, installedAt: now, updatedAt: now,
	})
	_ = recordActivity(ctx, m.db, id, ActivityCorrupt, "插件异常已停用："+message, now)
	return nil
}
