package plugins

import (
	"bytes"
	"context"
	"encoding/json"
	"os"
	"path/filepath"
	"sort"
	"strings"
)

func (m *Manager) load() error {
	ctx := context.Background()
	records, err := loadRecords(ctx, m.db)
	if err != nil {
		return err
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	known := make(map[string]bool, len(records))
	for _, item := range records {
		known[item.id] = true
		if item.tombstone {
			if m.pluginsDir() != "" {
				dir := filepath.Join(m.pluginsDir(), item.id)
				if err := removePluginDir(uninstallPendingDir(dir)); err == nil {
					if err := cleanInterruptedOfficialInstall(dir, item.id); err == nil {
						_ = clearPendingUpdateFiles(dir)
					}
				}
			}
			continue
		}
		var manifest Manifest
		if err := json.Unmarshal(bytes.TrimPrefix(item.manifest, utf8BOM), &manifest); err != nil {
			manifest = Manifest{ID: item.id, Name: item.name, Version: item.version}
		}
		grants, grantErr := ParseCapabilities(item.capabilities)
		if grantErr != nil {
			grants = Grants{fixed: make(map[string]bool)}
		}
		// The persisted record is the user's intent, not a claim that the plugin is
		// running. `desired` is that intent and survives shutdown, while `state`
		// records why the plugin is not running (blocked, incompatible, corrupt).
		// Restoring from `state` alone would lose the enable decision, because a
		// clean shutdown writes DISABLED for every plugin it stopped. Only the
		// running/stopped pair follows `desired`: a recorded reason to stay down
		// still wins over a desire to run.
		state := item.state
		if state == "" {
			state = StateDisabled
		}
		if state == StateEnabled || state == StateDisabled {
			if item.desired {
				state = StateEnabled
			} else {
				state = StateDisabled
			}
		}
		dir := filepath.Join(m.pluginsDir(), manifest.DataDirName())
		uninstallFailed := false
		if pendingDir := uninstallPendingDir(dir); pendingDir != "" {
			if _, statErr := os.Stat(pendingDir); statErr == nil {
				uninstallFailed = true
				state = StateDisabled
				item.desired = false
				item.err = uninstallPendingMessage
			}
		}
		revision := m.nextRevisionLocked()
		var tx *updateTransaction
		if !uninstallFailed && m.pluginsDir() != "" {
			var recoveryErr string
			tx, manifest, grants, state, recoveryErr = m.recoverUpdateTransactionOnLoad(ctx, &item, dir, manifest, grants, state, revision)
			if recoveryErr != "" {
				item.err = recoveryErr
			}
		}
		m.entries[item.id] = &entry{
			manifest: manifest, grants: grants, declared: manifest.CapabilityNames(),
			source: item.source, dir: dir, installDigest: item.installDigest,
			officialManifest: item.officialManifest,
			revision:         revision,
			pendingUpdate:    tx,
			state:            state, errText: item.err, enabled: item.desired,
			uninstallFailed: uninstallFailed,
			safeModeBlocked: state == StateBlocked && item.err == safeModeBlockedMessage,
			forced:          item.desired && !m.compatible(manifest),
			installed:       item.installedAt, updated: item.updatedAt,
		}
		m.order = append(m.order, item.id)
	}
	sort.Strings(m.order)
	// A plugin restored as ENABLED was running before the restart. Register the
	// static commands its manifest declares right away, so onCommand:* plugins
	// are discoverable through commands.list and adoptable without a re-enable
	// just because the core process was restarted between activations.
	if m.commands == nil {
		m.commands = map[string]command{}
	}
	for _, item := range m.entries {
		if item.state == StateEnabled {
			m.registerDeclarativeCommandsLocked(item)
		}
	}
	if pdir := m.pluginsDir(); pdir != "" {
		if entries, readErr := os.ReadDir(pdir); readErr == nil {
			const txSuffix = ".update-tx.json"
			for _, ent := range entries {
				name := ent.Name()
				if strings.HasPrefix(name, ".install-stage-") || strings.HasPrefix(name, ".update-stage-") {
					_ = removePluginDir(filepath.Join(pdir, name))
					continue
				}
				if !strings.HasSuffix(name, txSuffix) {
					continue
				}
				base := strings.TrimSuffix(name, txSuffix)
				if idPattern.MatchString(base) && !known[base] {
					_ = cleanInterruptedOfficialInstall(filepath.Join(pdir, base), base)
				}
			}
		}
	}
	return nil
}
