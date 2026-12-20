package plugins

import (
	"archive/zip"
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"enhancedkimi/internal/pluginpackage"
	"enhancedkimi/internal/redact"
	"errors"
	"fmt"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

const (
	unpackFileLimit  = pluginpackage.MaxArchiveFileBytes
	unpackTotalLimit = pluginpackage.MaxArchiveExtractedBytes
	zipLimit         = pluginpackage.MaxArchiveBytes
)

// InstallRequest is what the plugin page sends. Root is a folder or a zip on
// disk that the user picked; the core never downloads anything.
//
// Capabilities is the set the user confirmed. It is a pointer so the core can
// tell "the user confirmed exactly these capabilities" from "the user confirmed
// nothing", which would otherwise be indistinguishable from an omitted field and
// would silently grant everything the manifest asks for.
type InstallRequest struct {
	Root              string    `json:"root"`
	PackageDigest     string    `json:"packageDigest"`
	Capabilities      *[]string `json:"capabilities"`
	ConfirmPrivileged bool      `json:"confirmPrivileged,omitempty"`
}

// PackagePreview is what the plugin page shows before asking for consent. It
// validates the package and reports the declared capabilities without installing
// anything, so a user decides from what the plugin actually asked for.
type PackagePreview struct {
	PlatformLimitations    []PlatformLimitation `json:"platformLimitations,omitempty"`
	PackageDigest          string               `json:"packageDigest"`
	ID                     string               `json:"id"`
	Name                   string               `json:"name"`
	Version                string               `json:"version"`
	Description            string               `json:"description,omitempty"`
	Author                 string               `json:"author,omitempty"`
	License                string               `json:"license,omitempty"`
	HostVersions           []string             `json:"hostVersions"`
	Capabilities           []string             `json:"capabilities"`
	Compatible             bool                 `json:"compatible"`
	Installed              bool                 `json:"installed"`
	Source                 string               `json:"source"`
	Upstream               string               `json:"upstream,omitempty"`
	APIVersion             int                  `json:"apiVersion"`
	PrivilegedCapabilities []string             `json:"privilegedCapabilities,omitempty"`
	HasNotice              bool                 `json:"hasNotice,omitempty"`
	PluginUpstream
}

// Preview validates a package exactly as Install would, but writes nothing.
func (m *Manager) Preview(ctx context.Context, root string) (PackagePreview, error) {
	staging, err := m.preparePackage(root)
	if err != nil {
		return PackagePreview{}, err
	}
	defer removePluginDir(staging.dir)
	if err := staging.inspectLocal(); err != nil {
		return PackagePreview{}, err
	}
	return m.packagePreview(ctx, staging), nil
}

func (m *Manager) packagePreview(ctx context.Context, staging stagedPackage) PackagePreview {
	manifest := staging.manifest
	m.mu.Lock()
	_, installed := m.entries[manifest.ID]
	compatible := m.compatible(manifest)
	m.mu.Unlock()
	capabilities := manifest.CapabilityNames()
	return PackagePreview{
		PackageDigest: staging.digest, ID: manifest.ID, Name: manifest.Name, Version: manifest.Version,
		Description: manifest.Description, Author: manifest.Author, License: manifest.License,
		HostVersions: manifest.HostVersions, APIVersion: manifest.APIVersion,
		Capabilities: capabilities, PrivilegedCapabilities: privilegedNames(capabilities),
		PlatformLimitations: pluginPlatformLimitations(m.platformFor(ctx), capabilities, manifest.ExecutionMode),
		Compatible:          compatible, Installed: installed, Source: SourceLocal,
		Upstream: upstreamLabel(manifest), PluginUpstream: manifest.upstreamMetadata(),
		HasNotice: hasNotice(staging.pluginDir()),
	}
}

type stagedPackage struct {
	localRoot string
	dir       string
	manifest  Manifest
	data      []byte
	digest    string
}

func (p stagedPackage) pluginDir() string { return filepath.Join(p.dir, "plugin") }

func (m *Manager) preparePackage(root string) (_ stagedPackage, resultErr error) {
	root = strings.TrimSpace(root)
	if root == "" {
		return stagedPackage{}, apiError(http.StatusBadRequest, "PLUGIN_SOURCE_REQUIRED", "请选择插件文件夹或 zip")
	}
	info, err := os.Stat(root)
	if err != nil {
		return stagedPackage{}, apiError(http.StatusBadRequest, "PLUGIN_SOURCE_MISSING", "插件来源不存在或无法读取")
	}
	parent := m.dataDir
	if parent == "" {
		parent = os.TempDir()
	}
	staging, err := os.MkdirTemp(parent, ".plugin-package-*")
	if err != nil {
		return stagedPackage{}, apiError(http.StatusInternalServerError, "PLUGIN_STORAGE_UNAVAILABLE", "无法准备插件暂存目录")
	}
	defer func() {
		if resultErr != nil {
			_ = removePluginDir(staging)
		}
	}()
	abs, err := filepath.Abs(root)
	if err != nil {
		return stagedPackage{}, apiError(http.StatusBadRequest, "PLUGIN_SOURCE_INVALID", "无法定位插件来源")
	}
	pkg := stagedPackage{dir: staging, localRoot: abs}
	if info.IsDir() {
		err = copyTree(root, pkg.pluginDir())
	} else {
		err = extractZip(root, pkg.pluginDir())
	}
	if err != nil {
		var pluginErr *Error
		if errors.As(err, &pluginErr) {
			return stagedPackage{}, pluginErr
		}
		return stagedPackage{}, apiError(http.StatusBadRequest, "PLUGIN_PACKAGE_INVALID", redact.Text(err.Error()))
	}
	return pkg, nil
}

func (pkg *stagedPackage) validate() (err error) {
	pkg.data, err = os.ReadFile(filepath.Join(pkg.pluginDir(), "plugin.json"))
	if err != nil {
		return apiError(http.StatusBadRequest, "PLUGIN_MANIFEST_MISSING", "插件包缺少 plugin.json")
	}
	pkg.manifest, err = ParseManifest(pkg.data)
	if err != nil {
		return apiError(http.StatusBadRequest, "PLUGIN_MANIFEST_INVALID", redact.Text(err.Error()))
	}
	if err = pkg.manifest.ValidateFiles(pkg.pluginDir()); err != nil {
		return apiError(http.StatusBadRequest, "PLUGIN_FILES_INVALID", redact.Text(err.Error()))
	}
	return nil
}

func packageChanged() error {
	return apiError(http.StatusConflict, "PLUGIN_PACKAGE_CHANGED", "插件包在预览后发生了变化，请重新预览")
}

// Install copies a plugin folder or zip into <dataDir>/plugins/<id>, validates
// the copy, and stores the granted capabilities. The capabilities are the set the
// user confirmed after Preview; a request without them is refused rather than
// defaulted, because defaulting would grant whatever the manifest asked for
// without the user ever seeing it.
func (m *Manager) Install(ctx context.Context, request InstallRequest) (Plugin, error) {
	if m.safe() {
		return Plugin{}, apiError(http.StatusConflict, "SAFE_MODE", "安全模式不允许安装插件")
	}
	if request.Capabilities == nil {
		return Plugin{}, apiError(http.StatusBadRequest, "PLUGIN_CONSENT_REQUIRED", "安装前需要先查看并确认插件申请的能力")
	}
	digest, err := hex.DecodeString(request.PackageDigest)
	if err != nil || len(digest) != sha256.Size {
		return Plugin{}, apiError(http.StatusBadRequest, "PLUGIN_PACKAGE_DIGEST_REQUIRED", "安装前需要先预览插件包")
	}
	if m.pluginsDir() == "" {
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_STORAGE_UNAVAILABLE", "没有可用的数据目录，无法安装插件")
	}
	pkg, err := m.preparePackage(request.Root)
	if err != nil {
		var pluginErr *Error
		if errors.As(err, &pluginErr) && pluginErr.Status == http.StatusBadRequest && pluginErr.Code != "PLUGIN_SOURCE_REQUIRED" {
			return Plugin{}, packageChanged()
		}
		return Plugin{}, err
	}
	defer func() { _ = removePluginDir(pkg.dir) }()
	pkg.digest, err = localDirectoryDigest(pkg.pluginDir())
	if err != nil || pkg.digest != strings.ToLower(request.PackageDigest) {
		return Plugin{}, packageChanged()
	}
	if err := pkg.validate(); err != nil {
		return Plugin{}, err
	}
	grants, err := m.confirmLocalGrants(pkg.manifest, request)
	if err != nil {
		return Plugin{}, err
	}
	item, host, err := m.commitLocalInstall(ctx, pkg, grants)
	if err != nil {
		return Plugin{}, err
	}
	_ = recordActivity(ctx, m.db, item.manifest.ID, ActivityInstall, "已从本地安装 "+item.manifest.Name+" "+item.manifest.Version, item.installed)
	m.notifyChange()
	return m.present(item, host), nil
}

func (m *Manager) commitLocalInstall(ctx context.Context, pkg stagedPackage, grants Grants) (entry, string, error) {
	m.installMu.Lock()
	defer m.installMu.Unlock()
	return m.commitLocalInstallLocked(ctx, pkg, grants)
}

// prepareFreshInstall runs under installMu before replacing a tombstone.
// Recovery treats a staged blob directory next to a live install as an
// interrupted uninstall. Never let an older deletion reappear under a new
// install with the same ID. A retained (non-staged) data directory is untouched.
func (m *Manager) prepareFreshInstall(ctx context.Context, id, source, target string) error {
	var tombstone bool
	err := m.db.QueryRowContext(ctx, "SELECT tombstone FROM plugin_installs WHERE id=?", id).Scan(&tombstone)
	if err != nil && !errors.Is(err, sql.ErrNoRows) {
		return apiError(http.StatusInternalServerError, "PLUGIN_STATE_UNAVAILABLE", "无法读取插件卸载状态")
	}
	if err == nil && !tombstone {
		return apiError(http.StatusConflict, "PLUGIN_UNINSTALL_PENDING", "插件仍有安装记录，请重启完成恢复后再安装")
	}
	if err := removePluginDir(uninstallPendingDir(target)); err != nil {
		return apiError(http.StatusInternalServerError, "PLUGIN_UNINSTALL_FAILED", "无法清理上次卸载的插件文件，请解除文件占用后重试")
	}
	if err := cleanInterruptedOfficialInstall(target, id); err != nil {
		return apiError(http.StatusInternalServerError, "PLUGIN_INSTALL_RECOVERY_PENDING", "无法清理中断的插件安装，请解除文件占用后重试："+redact.Text(err.Error()))
	}
	if tombstone {
		if err := clearPendingUpdateFiles(target); err != nil {
			return apiError(http.StatusInternalServerError, "PLUGIN_UNINSTALL_FAILED", "无法清理上次卸载遗留的插件更新记录，请稍后重试")
		}
	}
	if m.dataRoot != nil {
		if err := m.finishPluginBlobDirRemoval(".removing-" + blobScopeDirName(source, id)); err != nil {
			return apiError(http.StatusInternalServerError, "PLUGIN_UNINSTALL_FAILED", "无法清理上次卸载的插件文件存储，请解除文件占用后重试")
		}
	}
	return nil
}

func (m *Manager) commitLocalInstallLocked(ctx context.Context, pkg stagedPackage, grants Grants) (installed entry, host string, installErr error) {
	if m.safe() {
		return entry{}, "", apiError(http.StatusConflict, "SAFE_MODE", "安全模式已阻止安装插件")
	}
	manifest := pkg.manifest
	target := filepath.Join(m.pluginsDir(), manifest.DataDirName())
	if err := os.MkdirAll(m.pluginsDir(), 0o700); err != nil {
		return entry{}, "", apiError(http.StatusInternalServerError, "PLUGIN_STORAGE_UNAVAILABLE", "无法创建插件目录")
	}
	m.mu.Lock()
	live := m.entries[manifest.ID]
	var previous entry
	if live != nil {
		previous = *live
	}
	m.mu.Unlock()
	if previous.uninstalling || previous.uninstallFailed {
		return entry{}, "", apiError(http.StatusConflict, "PLUGIN_UNINSTALL_PENDING", "该插件存在未完成的卸载记录，请先重试卸载后再安装")
	}
	if live == nil {
		if err := m.prepareFreshInstall(ctx, manifest.ID, SourceLocal, target); err != nil {
			return entry{}, "", err
		}
	}
	if previous.pendingUpdate != nil {
		return entry{}, "", apiError(http.StatusConflict, "PLUGIN_UPDATE_PENDING_ACTIVATION", "插件仍有未完成的更新事务，请先完成确认或重启恢复后再安装")
	}
	if err := checkInstallRecovery(target); err != nil {
		return entry{}, "", err
	}
	if previous.state == StateEnabled {
		defer func() {
			if installErr != nil {
				if err := m.resumeFailedLocalInstall(ctx, live, previous); err != nil {
					installErr = errors.Join(installErr, err)
				}
			}
		}()
		if err := m.disableInternal(ctx, manifest.ID, StopReasonUpdate); err != nil {
			return entry{}, "", err
		}
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.closed {
		return entry{}, "", m.closedError()
	}
	if item := m.entries[manifest.ID]; item != nil {
		if item.uninstallFailed {
			return entry{}, "", apiError(http.StatusConflict, "PLUGIN_UNINSTALL_PENDING", "该插件存在未完成的卸载记录，请先重试卸载后再安装")
		}
		if item.state == StateEnabled {
			return entry{}, "", apiError(http.StatusConflict, "PLUGIN_INSTALL_FAILED", "插件正在运行，请先停用后重试安装")
		}
	}
	backup := ""
	if _, err := os.Lstat(target); err == nil {
		backup = target + ".previous"
		if err := renamePluginDir(target, backup); err != nil {
			return entry{}, "", apiError(http.StatusInternalServerError, "PLUGIN_INSTALL_FAILED", "无法替换现有插件文件")
		}
	} else if !os.IsNotExist(err) {
		return entry{}, "", apiError(http.StatusInternalServerError, "PLUGIN_INSTALL_FAILED", "无法检查现有插件文件")
	}
	if err := renamePluginDir(pkg.pluginDir(), target); err != nil {
		if backup != "" {
			if restoreErr := restoreLocalInstall(target, backup); restoreErr != nil {
				return entry{}, "", apiError(http.StatusInternalServerError, "PLUGIN_INSTALL_FAILED", "无法写入插件文件，且未能恢复旧版本："+redact.Text(restoreErr.Error()))
			}
		}
		return entry{}, "", apiError(http.StatusInternalServerError, "PLUGIN_INSTALL_FAILED", "无法写入插件文件")
	}
	digest, err := localDirectoryDigest(target)
	if err != nil {
		if restoreErr := restoreLocalInstall(target, backup); restoreErr != nil {
			return entry{}, "", apiError(http.StatusInternalServerError, "PLUGIN_INSTALL_FAILED", "无法校验安装后的插件文件，且未能恢复旧版本："+redact.Text(restoreErr.Error()))
		}
		return entry{}, "", apiError(http.StatusInternalServerError, "PLUGIN_INSTALL_FAILED", "无法校验安装后的插件文件")
	}

	if digest != pkg.digest {
		if restoreErr := restoreLocalInstall(target, backup); restoreErr != nil {
			return entry{}, "", apiError(http.StatusInternalServerError, "PLUGIN_INSTALL_FAILED", "插件包在预览后发生了变化，且未能恢复旧版本："+redact.Text(restoreErr.Error()))
		}
		return entry{}, "", packageChanged()
	}

	now := m.now()
	item := entry{
		manifest: manifest, grants: grants, declared: manifest.CapabilityNames(),
		source: SourceLocal, dir: target, installDigest: digest, state: StateDisabled, updated: now, installed: now,
	}
	stored := record{
		id: manifest.ID, name: manifest.Name, version: manifest.Version,
		manifest: pkg.data, capabilities: grants.Names(), source: SourceLocal, installDigest: digest,
		state: StateDisabled, installedAt: now, updatedAt: now,
	}
	if err := m.saveLocalInstall(ctx, stored, pkg.localRoot); err != nil {
		if restoreErr := restoreLocalInstall(target, backup); restoreErr != nil {
			return entry{}, "", apiError(http.StatusInternalServerError, "PLUGIN_INSTALL_FAILED", "无法保存插件安装状态，且未能恢复旧版本："+redact.Text(restoreErr.Error()))
		}
		return entry{}, "", apiError(http.StatusInternalServerError, "PLUGIN_STATE_UNAVAILABLE", "无法保存插件安装状态")
	}
	if backup != "" {
		if err := removePluginDir(backup); err != nil {
			_ = recordActivity(ctx, m.db, manifest.ID, ActivityError, "旧插件备份未能清理："+redact.Text(err.Error()), now)
		}
	}
	item.revision = m.nextRevisionLocked()
	m.entries[manifest.ID] = &item
	if !contains(m.order, manifest.ID) {
		m.order = append(m.order, manifest.ID)
		sortStrings(m.order)
	}
	return item, m.host, nil
}

func checkInstallRecovery(target string) error {
	for _, path := range []string{updateTxPath(target), target + ".previous"} {
		if _, err := os.Lstat(path); err == nil {
			return apiError(http.StatusConflict, "PLUGIN_INSTALL_RECOVERY_PENDING", "检测到待恢复的插件文件，请重启完成恢复后重试")
		} else if !os.IsNotExist(err) {
			return apiError(http.StatusInternalServerError, "PLUGIN_INSTALL_FAILED", "无法检查待恢复的插件文件")
		}
	}
	return nil
}

func (m *Manager) resumeFailedLocalInstall(ctx context.Context, live *entry, previous entry) error {
	if m.safe() || !m.privilegeIntact(previous) {
		return nil
	}
	m.mu.Lock()
	unchanged := m.entries[previous.manifest.ID] == live && !m.closed && live.state == StateDisabled
	m.mu.Unlock()
	if !unchanged {
		return nil
	}
	restoreCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), 5*time.Second)
	defer cancel()
	if _, err := m.enable(restoreCtx, previous.manifest.ID, previous.forced); err != nil {
		return fmt.Errorf("重新启用原插件失败：%w", err)
	}
	return nil
}

func restoreLocalInstall(target, backup string) error {
	if backup != "" {
		return replacePluginDirWithBackup(target, backup)
	}
	return removePluginDir(target)
}

func sortStrings(list []string) {
	for i := 1; i < len(list); i++ {
		for j := i; j > 0 && list[j] < list[j-1]; j-- {
			list[j], list[j-1] = list[j-1], list[j]
		}
	}
}

// resolveGrants narrows the manifest declaration to what the user accepted. A
// capability the user did not confirm is not silently granted, and a capability
// that is not declared at all cannot be granted.
func (m *Manager) resolveGrants(manifest Manifest, accepted []string) (Grants, error) {
	declared, err := ParseCapabilities(manifest.Capabilities)
	if err != nil {
		return Grants{}, apiError(http.StatusBadRequest, "PLUGIN_MANIFEST_INVALID", redact.Text(err.Error()))
	}
	// An explicitly empty list is a real decision: the user installed the plugin
	// but granted nothing, so it can mount only what needs no capability.
	granted, err := ParseCapabilities(accepted)
	if err != nil {
		return Grants{}, apiError(http.StatusBadRequest, "PLUGIN_CAPABILITY_INVALID", redact.Text(err.Error()))
	}
	for _, name := range granted.Names() {
		if !contains(declared.Names(), name) {
			return Grants{}, apiError(http.StatusBadRequest, "PLUGIN_CAPABILITY_UNDECLARED", "插件清单没有声明 "+name+"，不能授予")
		}
	}
	return granted, nil
}

// copyTree copies a plugin folder. Symbolic links are refused: a link would let
// the package point outside its own directory after installation.
func copyTree(source, target string) error {
	var total int64
	return filepath.WalkDir(source, func(current string, entry os.DirEntry, err error) error {
		if err != nil {
			return err
		}
		relative, err := filepath.Rel(source, current)
		if err != nil {
			return err
		}
		if relative == "." {
			return os.MkdirAll(target, 0o700)
		}
		if strings.HasPrefix(entry.Name(), ".") && entry.IsDir() {
			return filepath.SkipDir
		}
		destination := filepath.Join(target, relative)
		if entry.IsDir() {
			return os.MkdirAll(destination, 0o700)
		}
		if entry.Type()&os.ModeSymlink != 0 {
			return fmt.Errorf("插件包不能包含符号链接：%s", relative)
		}
		if !entry.Type().IsRegular() {
			return fmt.Errorf("插件包包含非普通文件：%s", relative)
		}
		info, err := entry.Info()
		if err != nil {
			return err
		}
		if info.Size() > unpackFileLimit {
			return fmt.Errorf("文件 %s 超过 %d 字节", relative, unpackFileLimit)
		}
		total += info.Size()
		if total > unpackTotalLimit {
			return fmt.Errorf("插件包超过 %d 字节", unpackTotalLimit)
		}
		return copyFile(current, destination)
	})
}

func copyFile(source, target string) error {
	in, err := os.Open(source)
	if err != nil {
		return err
	}
	defer in.Close()
	return writeStagedFile(target, io.LimitReader(in, unpackFileLimit+1))
}

func writeStagedFile(target string, in io.Reader) error {
	out, err := os.OpenFile(target, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0600)
	if err != nil {
		return err
	}
	n, err := io.Copy(out, in)
	if closeErr := out.Close(); err == nil {
		err = closeErr
	}
	if n > unpackFileLimit {
		return fmt.Errorf("文件超过 %d 字节", unpackFileLimit)
	}
	return err
}

func extractZip(source, target string) error {
	file, err := os.Open(source)
	if err != nil {
		return err
	}
	defer file.Close()
	info, err := file.Stat()
	if err != nil {
		return err
	}
	if info.Size() > zipLimit {
		return fmt.Errorf("zip 超过 %d 字节", zipLimit)
	}
	reader, err := zip.NewReader(file, info.Size())
	if err != nil {
		return errors.New("无法读取 zip：文件损坏或不是 zip 格式")
	}
	return pluginpackage.WalkZip(reader, func(name string, r io.Reader) error {
		relative, err := filepath.Localize(name)
		if err != nil {
			return err
		}
		dst := filepath.Join(target, relative)
		if err := os.MkdirAll(filepath.Dir(dst), 0700); err != nil {
			return err
		}
		return writeStagedFile(dst, r)
	})
}
