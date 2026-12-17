package plugins

import (
	"context"
	"errors"
	"net/http"
	"os"
	"strings"
	"time"

	"enhancedkimi/internal/httpx"
	"enhancedkimi/internal/redact"
)

type localUpdate struct {
	ID       string          `json:"id"`
	Name     string          `json:"name"`
	Version  string          `json:"version"`
	Revision int64           `json:"revision"`
	Bundled  bool            `json:"bundled"`
	Enabled  bool            `json:"enabled"`
	Root     string          `json:"root,omitempty"`
	Preview  *PackagePreview `json:"preview,omitempty"`
	Changed  bool            `json:"changed"`
	Review   bool            `json:"review"`
	Granted  []string        `json:"granted,omitempty"`
	Problem  string          `json:"problem,omitempty"`
}

type localUpdateList struct {
	Items    []localUpdate `json:"items"`
	Warnings []string      `json:"warnings,omitempty"`
}

type localUpdateRequest struct {
	ID       string `json:"id"`
	Revision int64  `json:"revision"`
	InstallRequest
}

func (m *Manager) registerLocalRoutes(mux *http.ServeMux) {
	mux.HandleFunc("POST "+APIPrefix+"/plugins/preview", m.handlePreview)
	mux.HandleFunc("POST "+APIPrefix+"/plugins/install", m.handleInstall)
	mux.HandleFunc("POST "+APIPrefix+"/plugins/updates/local", func(w http.ResponseWriter, r *http.Request) {
		exe, err := os.Executable()
		if err != nil {
			httpx.Fail(w, http.StatusInternalServerError, "PLUGIN_SOURCE_INVALID", "无法定位本地套件目录")
			return
		}
		list := m.checkLocalUpdates(r.Context(), suitePluginDirs(exe))
		httpx.JSON(w, http.StatusOK, list)
	})
	mux.HandleFunc("POST "+APIPrefix+"/plugins/updates/local-source", func(w http.ResponseWriter, r *http.Request) {
		var req struct {
			ID       string `json:"id"`
			Revision int64  `json:"revision"`
			Root     string `json:"root"`
		}
		if !httpx.Decode(w, r, &req) {
			return
		}
		if err := m.bindLocalSource(r.Context(), req.ID, req.Revision, req.Root); err != nil {
			fail(w, err)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	})
	mux.HandleFunc("POST "+APIPrefix+"/plugins/updates/local-apply", func(w http.ResponseWriter, r *http.Request) {
		var req localUpdateRequest
		if !httpx.Decode(w, r, &req) {
			return
		}
		plugin, err := m.applyLocalUpdate(r.Context(), req)
		if err != nil {
			fail(w, err)
			return
		}
		httpx.JSON(w, http.StatusOK, m.pluginFor(r.Context(), plugin))
	})
}

func (pkg *stagedPackage) inspectLocal() error {
	if err := pkg.validate(); err != nil {
		return err
	}
	digest, err := localDirectoryDigest(pkg.pluginDir())
	if err != nil {
		return apiError(http.StatusBadRequest, "PLUGIN_PACKAGE_INVALID", redact.Text(err.Error()))
	}
	pkg.digest = digest
	return nil
}

func (m *Manager) confirmLocalGrants(manifest Manifest, request InstallRequest) (Grants, error) {
	if request.Capabilities == nil {
		return Grants{}, apiError(http.StatusBadRequest, "PLUGIN_CONSENT_REQUIRED", "请核对插件来源和申请的权限")
	}
	if !request.ConfirmPrivileged {
		for _, name := range *request.Capabilities {
			if RequiresPrivilege(strings.TrimSpace(name)) {
				return Grants{}, apiError(http.StatusBadRequest, "PLUGIN_PRIVILEGED_CONFIRM_REQUIRED", "授予高权限能力前需要明确确认风险")
			}
		}
	}
	return m.resolveGrants(manifest, *request.Capabilities)
}

func localUpdateRequired() error {
	return apiError(http.StatusConflict, "PLUGIN_LOCAL_UPDATE_UNSUPPORTED", "该插件是本地版，请点击「检查更新」右侧的箭头，选择「本地更新」")
}

func localIDMismatch() error {
	return apiError(http.StatusConflict, "PLUGIN_SOURCE_MISMATCH", "来源中的插件 ID 不匹配，请选择这个插件的文件夹")
}

func (m *Manager) localTarget(id string, revision int64) (entry, error) {
	if m.pluginsDir() == "" {
		return entry{}, apiError(http.StatusConflict, "PLUGIN_STORAGE_UNAVAILABLE", "没有可用的数据目录，无法更新插件")
	}
	if m.safe() {
		return entry{}, apiError(http.StatusConflict, "SAFE_MODE", "安全模式不允许本地更新")
	}
	m.devWatchMu.Lock()
	watching := m.devWatches[id] != nil
	m.devWatchMu.Unlock()
	if watching {
		return entry{}, apiError(http.StatusConflict, "PLUGIN_DEV_WATCH_ACTIVE", "请先停止该插件的开发监听")
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.closed {
		return entry{}, m.closedError()
	}
	item := m.entries[id]
	if item == nil || item.revision != revision || item.uninstalling || item.uninstallFailed || item.pendingUpdate != nil {
		return entry{}, apiError(http.StatusConflict, "PLUGIN_INSTALL_CHANGED", "插件已变更或正在处理其他操作，请重新检查")
	}
	return *item, nil
}

func (m *Manager) checkLocalUpdates(ctx context.Context, dirs []string) localUpdateList {
	found, warnings := discoverLocalSources(dirs)
	m.mu.Lock()
	list := localUpdateList{Items: make([]localUpdate, 0, len(m.order)), Warnings: warnings}
	for _, id := range m.order {
		if item := m.entries[id]; item != nil {
			list.Items = append(list.Items, localUpdate{
				ID: id, Name: item.manifest.Name, Version: item.manifest.Version, Revision: item.revision,
				Bundled: item.source == SourceBundled, Enabled: item.state == StateEnabled,
			})
		}
	}
	m.mu.Unlock()
	for i := range list.Items {
		row := &list.Items[i]
		if ctx.Err() != nil {
			break
		}
		if err := m.inspectUpdate(ctx, row, found[row.ID]); err != nil {
			var apiErr *Error
			if errors.As(err, &apiErr) {
				row.Problem = apiErr.Message
			} else {
				row.Problem = "无法核对插件内容，请检查目录和文件权限"
			}
		}
	}
	return list
}

func (m *Manager) inspectUpdate(ctx context.Context, row *localUpdate, candidates []string) error {
	item, err := m.localTarget(row.ID, row.Revision)
	if err != nil {
		return err
	}
	source, err := m.localSource(ctx, row.ID)
	if err != nil {
		return err
	}
	row.Root = source.root
	if row.Root == "" {
		switch len(candidates) {
		case 0:
			return nil
		case 1:
			row.Root = candidates[0]
		default:
			return apiError(http.StatusConflict, "PLUGIN_SOURCE_AMBIGUOUS", "发现多个同 ID 的插件，请指定来源")
		}
	}
	pkg, err := m.preparePackage(row.Root)
	if err != nil {
		return err
	}
	defer os.RemoveAll(pkg.dir)
	if err := pkg.inspectLocal(); err != nil {
		return err
	}
	if pkg.manifest.ID != row.ID {
		return localIDMismatch()
	}
	preview := m.packagePreview(ctx, pkg)
	row.Preview = &preview
	if err := m.validateLocalVersion(item, pkg.manifest); err != nil {
		return err
	}
	if row.Bundled {
		installed, err := DirDigest(item.dir)
		if err != nil {
			return err
		}
		candidate, err := DirDigest(pkg.pluginDir())
		if err != nil {
			return err
		}
		row.Changed = installed != candidate
	} else {
		row.Changed = pkg.digest != item.installDigest || !m.privilegeIntact(item)
	}
	if !row.Changed {
		return nil
	}
	kept, review, err := m.localReview(item, source, pkg.manifest)
	if err != nil {
		return err
	}
	row.Granted, row.Review = kept.Names(), review
	return nil
}

func (m *Manager) validateLocalVersion(item entry, manifest Manifest) error {
	if newerVersion(item.manifest.Version, manifest.Version) {
		return apiError(http.StatusConflict, "PLUGIN_LOCAL_OLDER", "本地版本较旧，已阻止降级")
	}
	m.mu.Lock()
	compatible := m.compatible(manifest)
	m.mu.Unlock()
	if !compatible {
		return apiError(http.StatusConflict, "PLUGIN_INCOMPATIBLE", "本地版本未声明支持当前宿主")
	}
	if minCore := manifest.MinCoreVersion; minCore != "" && m.updater != nil && m.updater.coreVersion != "" {
		if cmp, ok := compareCoreSemver(m.updater.coreVersion, minCore); !ok || cmp < 0 {
			return apiError(http.StatusConflict, "PLUGIN_INCOMPATIBLE", "请先更新 KimiCode+ 核心至 "+minCore+" 或更高版本")
		}
	}
	return nil
}

func (m *Manager) localReview(item entry, source localSource, manifest Manifest) (Grants, bool, error) {
	if item.source != SourceLocal || !source.reviewed || !m.privilegeIntact(item) || item.manifest.ExecutionMode != manifest.ExecutionMode {
		return Grants{}, true, nil
	}
	added, _ := diffCapabilities(item.declared, manifest.CapabilityNames())
	kept, err := computeUpdatedGrants(item.grants, manifest, false)
	return kept, len(added) != 0, err
}

func (m *Manager) applyLocalUpdate(ctx context.Context, req localUpdateRequest) (Plugin, error) {
	if m.safe() {
		return Plugin{}, apiError(http.StatusConflict, "SAFE_MODE", "安全模式不允许本地更新")
	}
	pkg, err := m.preparePackage(req.Root)
	if err != nil {
		return Plugin{}, err
	}
	defer os.RemoveAll(pkg.dir)
	if err := pkg.inspectLocal(); err != nil {
		return Plugin{}, err
	}
	if pkg.manifest.ID != req.ID {
		return Plugin{}, localIDMismatch()
	}
	if pkg.digest != req.PackageDigest {
		return Plugin{}, packageChanged()
	}
	m.installMu.Lock()
	defer m.installMu.Unlock()
	item, err := m.localTarget(req.ID, req.Revision)
	if err != nil {
		return Plugin{}, err
	}
	if err := m.validateLocalVersion(item, pkg.manifest); err != nil {
		return Plugin{}, err
	}
	source, err := m.localSource(ctx, req.ID)
	if err != nil {
		return Plugin{}, err
	}
	if source.root != "" && source.root != pkg.localRoot {
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_SOURCE_CHANGED", "插件来源已更改，请重新检查")
	}
	grants, review, err := m.localReview(item, source, pkg.manifest)
	if err != nil {
		return Plugin{}, err
	}
	if review || req.Capabilities != nil {
		grants, err = m.confirmLocalGrants(pkg.manifest, req.InstallRequest)
		if err != nil {
			return Plugin{}, err
		}
	}
	if err := ctx.Err(); err != nil {
		return Plugin{}, err
	}
	commit, cancel := context.WithTimeout(context.WithoutCancel(ctx), 30*time.Second)
	defer cancel()
	installed, _, err := m.commitLocalInstallLocked(commit, pkg, grants)
	if err != nil {
		if item.state == StateEnabled && !m.safe() && m.privilegeIntact(item) {
			if _, restoreErr := m.enable(commit, req.ID, item.forced); restoreErr != nil {
				return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_RESTART_FAILED", "更新失败，旧版未能重新启用，请检查插件详情")
			}
		}
		return Plugin{}, err
	}
	_ = recordActivity(commit, m.db, req.ID, ActivityInstall, "已从本地更新至 "+installed.manifest.Version, installed.installed)
	if item.state == StateEnabled {
		if _, err := m.enable(commit, req.ID, false); err != nil {
			m.notifyChange()
			return Plugin{}, apiError(http.StatusConflict, "PLUGIN_RESTART_FAILED", "文件已更新，但插件未能启用，请查看插件详情")
		}
	} else {
		m.notifyChange()
	}
	return m.Get2(req.ID), nil
}
