package plugins

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strconv"
	"strings"

	"enhancedkimi/internal/redact"
)

// ReleaseBundled installs or upgrades the plugins embedded in the binary. Three
// rules make it safe to run on every start:
//
//   - a tombstone wins: a bundled plugin the user uninstalled is never released;
//   - a newer embedded version replaces an older bundled install, keeping the
//     granted capabilities and the private storage, and restoring the old files
//     if the replacement fails;
//   - an existing install at the same or a newer version is left alone, so a
//     user's edits are not overwritten on every launch.
func (m *Manager) ReleaseBundled(ctx context.Context, bundled map[string]map[string][]byte) error {
	if m.pluginsDir() == "" {
		return nil
	}
	m.installMu.Lock()
	defer m.installMu.Unlock()
	tombstones, err := m.tombstones(ctx)
	if err != nil {
		return err
	}
	if err = os.MkdirAll(m.pluginsDir(), 0o700); err != nil {
		return err
	}
	var upgradeErr error
	for id, files := range bundled {
		target := filepath.Join(m.pluginsDir(), id)
		if tombstones[id] {
			_ = removePluginDir(uninstallPendingDir(target))
			continue
		}
		m.mu.Lock()
		existingEntry := m.entries[id]
		local := existingEntry != nil && existingEntry.source == SourceLocal
		pendingUninstall := existingEntry != nil && existingEntry.uninstallFailed
		// A faulted, corrupt or mid-activation install keeps whatever the update
		// transaction left on disk. Rewriting it here would delete a rollback
		// backup or re-enable a version the renderer just failed to activate.
		faulted := existingEntry != nil && (existingEntry.state == StateFaulted || existingEntry.state == StateCorrupt || existingEntry.pendingUpdate != nil)
		txInterrupted := false
		if _, txErr := os.Lstat(updateTxPath(target)); txErr == nil {
			txInterrupted = true
		}
		m.mu.Unlock()
		if local || pendingUninstall || faulted || txInterrupted {
			continue
		}
		manifest, err := bundledManifest(id, files)
		if err != nil {
			return err
		}
		targetExists := false
		if _, statErr := os.Stat(target); statErr == nil {
			targetExists = true
		} else if !os.IsNotExist(statErr) {
			return fmt.Errorf("inspect bundled plugin %s: %w", id, statErr)
		}
		if targetExists {
			existing, versionErr := readInstalledVersion(target)
			if versionErr != nil {
				// A directory the core cannot read is the user's to inspect, not
				// ours to overwrite: it is marked corrupt and left in place.
				if err = m.adopt(ctx, id, target, SourceBundled); err != nil {
					return err
				}
				continue
			}
			if !newerVersion(manifest.Version, existing) {
				if existingEntry != nil && existingEntry.manifest.Version == existing {
					continue
				}
				digest := m.matchBundledBuild(manifest, ContentDigest(files), target)
				if err = m.adoptWithDigest(ctx, id, target, SourceBundled, digest, true); err != nil {
					return err
				}
				continue
			}
			if err = m.upgradeBundled(ctx, id, target, manifest, files); err != nil {
				m.markUpgradeFailure(id, err)
				upgradeErr = errors.Join(upgradeErr, fmt.Errorf("upgrade bundled plugin %s: %w", id, err))
			}
			continue
		}
		if err = writeBundle(target, files); err != nil {
			_ = removePluginDir(target)
			return fmt.Errorf("release bundled plugin %s: %w", id, err)
		}
		if err = m.adoptWithDigest(ctx, id, target, SourceBundled, ContentDigest(files), true); err != nil {
			_ = removePluginDir(target)
			return err
		}
	}
	return upgradeErr
}

func bundledManifest(id string, files map[string][]byte) (Manifest, error) {
	data, ok := files["plugin.json"]
	if !ok {
		return Manifest{}, fmt.Errorf("bundled plugin %s has no plugin.json", id)
	}
	manifest, err := ParseManifest(data)
	if err != nil {
		return Manifest{}, fmt.Errorf("bundled plugin %s: %w", id, err)
	}
	return manifest, nil
}

// readInstalledVersion reports the version a directory currently holds. A missing
// manifest is reported as an error so the caller falls through to a fresh write.
func readInstalledVersion(dir string) (string, error) {
	data, err := os.ReadFile(filepath.Join(dir, "plugin.json"))
	if err != nil {
		return "", err
	}
	if bytes.HasPrefix(data, utf8BOM) {
		data = data[len(utf8BOM):]
	}
	var header struct {
		Version string `json:"version"`
	}
	if err := json.Unmarshal(data, &header); err != nil || header.Version == "" {
		return "", errors.New("installed manifest is unreadable")
	}
	return header.Version, nil
}

// newerVersion reports whether candidate is strictly newer than current. The
// comparison is numeric per component, so 1.0.10 is newer than 1.0.9.
func newerVersion(candidate, current string) bool {
	left := strings.Split(candidate, ".")
	right := strings.Split(current, ".")
	for index := 0; index < len(left) || index < len(right); index++ {
		var a, b int
		if index < len(left) {
			a, _ = strconv.Atoi(left[index])
		}
		if index < len(right) {
			b, _ = strconv.Atoi(right[index])
		}
		if a != b {
			return a > b
		}
	}
	return false
}

// RestoreBundled clears the tombstone of a plugin the user uninstalled and
// releases the embedded copy again. It is the explicit path behind "恢复预装插件".
func (m *Manager) RestoreBundled(ctx context.Context, id string, files map[string][]byte) (Plugin, error) {
	if m.pluginsDir() == "" {
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_STORAGE_UNAVAILABLE", "没有可用的数据目录")
	}
	m.installMu.Lock()
	defer m.installMu.Unlock()
	manifest, err := bundledManifest(id, files)
	if err != nil || manifest.ID != id {
		return Plugin{}, apiError(http.StatusNotFound, "PLUGIN_NOT_BUNDLED", "没有这个预装插件")
	}
	if _, live := m.Get(manifest.ID); live {
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_ALREADY_INSTALLED", "插件已经安装")
	}
	target := filepath.Join(m.pluginsDir(), id)
	if err := m.prepareFreshInstall(ctx, id, SourceBundled, target); err != nil {
		return Plugin{}, err
	}
	for _, path := range []string{updateTxPath(target), target + ".previous"} {
		if _, err := os.Lstat(path); !os.IsNotExist(err) {
			return Plugin{}, apiError(http.StatusConflict, "PLUGIN_INSTALL_RECOVERY_PENDING", "插件存在待恢复的更新记录，请重启后再恢复预装插件")
		}
	}
	if err := removePluginDir(target); err != nil {
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_RESTORE_FAILED", "无法清理旧文件")
	}
	if err := writeBundle(target, files); err != nil {
		_ = removePluginDir(target)
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_RESTORE_FAILED", "无法写入预装插件文件")
	}
	if err := manifest.ValidateFiles(target); err != nil {
		_ = removePluginDir(target)
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_FILES_INVALID", redact.Text(err.Error()))
	}
	if err := m.adoptWithDigest(ctx, id, target, SourceBundled, ContentDigest(files), false); err != nil {
		_ = removePluginDir(target)
		return Plugin{}, err
	}
	_ = recordActivity(ctx, m.db, id, ActivityRestore, "已恢复预装插件", m.now())
	return m.Get2(id), nil
}

// adopt records a plugin directory the core found on disk. A file that fails
// validation is kept and marked corrupt rather than deleted, because deleting a
// user's files to tidy a scan is not the core's decision to make.

func writeBundle(target string, files map[string][]byte) error {
	for name, data := range files {
		cleaned := path.Clean(strings.ReplaceAll(name, "\\", "/"))
		if strings.HasPrefix(cleaned, "..") || path.IsAbs(cleaned) {
			return fmt.Errorf("bundle entry escapes plugin directory: %s", name)
		}
		destination := filepath.Join(target, filepath.FromSlash(cleaned))
		if err := os.MkdirAll(filepath.Dir(destination), 0o700); err != nil {
			return err
		}
		if err := os.WriteFile(destination, data, 0o600); err != nil {
			return err
		}
	}
	return nil
}

func (m *Manager) tombstones(ctx context.Context) (map[string]bool, error) {
	rows, err := m.db.QueryContext(ctx, `SELECT id FROM plugin_installs WHERE tombstone=1`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := map[string]bool{}
	for rows.Next() {
		var id string
		if err := rows.Scan(&id); err != nil {
			return nil, err
		}
		out[id] = true
	}
	return out, rows.Err()
}
