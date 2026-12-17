package plugins

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"enhancedkimi/internal/storage"
)

type localSource struct {
	root     string
	reviewed bool
}

func saveLocalSource(ctx context.Context, db recordWriter, id string, source localSource) error {
	_, err := db.ExecContext(ctx, `INSERT INTO plugin_local_sources(plugin_id,root,reviewed) VALUES(?,?,?)
		ON CONFLICT(plugin_id) DO UPDATE SET root=excluded.root,reviewed=excluded.reviewed`, id, source.root, source.reviewed)
	return err
}

func (m *Manager) saveLocalInstall(ctx context.Context, item record, root string) error {
	return storage.Transaction(ctx, m.db, func(tx *sql.Tx) error {
		if err := saveRecord(ctx, tx, item); err != nil {
			return err
		}
		return saveLocalSource(ctx, tx, item.id, localSource{root: root, reviewed: true})
	})
}

func (m *Manager) localSource(ctx context.Context, id string) (localSource, error) {
	var source localSource
	err := m.db.QueryRowContext(ctx, `SELECT root,reviewed FROM plugin_local_sources WHERE plugin_id=?`, id).Scan(&source.root, &source.reviewed)
	if errors.Is(err, sql.ErrNoRows) {
		return localSource{}, nil
	}
	if err != nil {
		return localSource{}, apiError(http.StatusInternalServerError, "PLUGIN_STATE_UNAVAILABLE", "无法读取本地更新来源")
	}
	return source, nil
}

func suitePluginDirs(executable string) []string {
	bin := filepath.Dir(executable)
	var edition string
	switch filepath.Base(bin) {
	case "发行":
		edition = filepath.Dir(bin)
	case "bin":
		edition = filepath.Clean(filepath.Join(bin, "..", "..", ".."))
		if filepath.Join(edition, "源码", "work", "bin") != bin {
			return nil
		}
	default:
		return nil
	}
	if filepath.Base(edition) != "Kimi code+修改版" {
		return nil
	}
	return []string{filepath.Join(edition, "源码", "plugins"), filepath.Join(filepath.Dir(edition), "kimi++增强插件")}
}

func localManifestID(dir string) (string, error) {
	root, err := openPluginRoot(dir)
	if err != nil {
		return "", err
	}
	defer root.Close()
	file, _, err := openPluginFile(root, "plugin.json")
	if err != nil {
		return "", err
	}
	defer file.Close()
	data, err := readBoundedBytes(file, unpackFileLimit)
	if err != nil {
		return "", err
	}
	var header struct {
		ID string `json:"id"`
	}
	if err := json.Unmarshal(data, &header); err != nil || header.ID == "" {
		return "", errors.New("无效的插件清单")
	}
	return header.ID, nil
}

func discoverLocalSources(dirs []string) (map[string][]string, []string) {
	found := make(map[string][]string)
	var warnings []string
	for _, dir := range dirs {
		entries, err := os.ReadDir(dir)
		if os.IsNotExist(err) {
			continue
		}
		if err != nil {
			warnings = append(warnings, "无法读取插件目录："+dir)
			continue
		}
		for _, child := range entries {
			if !child.IsDir() || strings.HasPrefix(child.Name(), ".") || child.Name() == "动态工具兼容" {
				continue
			}
			root := filepath.Join(dir, child.Name())
			if _, err := os.Lstat(filepath.Join(root, "plugin.json")); os.IsNotExist(err) {
				continue
			}
			id, err := localManifestID(root)
			if err != nil {
				warnings = append(warnings, fmt.Sprintf("无法读取 %s 的插件清单", child.Name()))
				continue
			}
			found[id] = append(found[id], root)
		}
	}
	return found, warnings
}

func (m *Manager) bindLocalSource(ctx context.Context, id string, revision int64, root string) error {
	if m.safe() {
		return apiError(http.StatusConflict, "SAFE_MODE", "安全模式不允许更改本地来源")
	}
	preview, err := m.Preview(ctx, root)
	if err != nil {
		return err
	}
	if preview.ID != id {
		return localIDMismatch()
	}
	abs, err := filepath.Abs(strings.TrimSpace(root))
	if err != nil {
		return apiError(http.StatusBadRequest, "PLUGIN_SOURCE_INVALID", "无法定位插件来源")
	}
	m.installMu.Lock()
	defer m.installMu.Unlock()
	item, err := m.localTarget(id, revision)
	if err != nil {
		return err
	}
	source, err := m.localSource(ctx, id)
	if err != nil {
		return err
	}
	if abs != source.root || !source.reviewed {
		source = localSource{root: abs, reviewed: item.source == SourceLocal && preview.PackageDigest == item.installDigest}
	}
	if err := saveLocalSource(ctx, m.db, id, source); err != nil {
		return apiError(http.StatusInternalServerError, "PLUGIN_STATE_UNAVAILABLE", "无法保存本地更新来源")
	}
	return nil
}
