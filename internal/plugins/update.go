package plugins

import (
	"bytes"
	"context"
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"enhancedkimi/internal/httpx"
	"enhancedkimi/internal/redact"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"sync"
	"time"
	"unicode/utf8"
)

const (
	defaultUpdateRepo        = "wssz527/kimicode-plus"
	defaultGitHubReleaseBase = "https://github.com"
	defaultCNBMirrorBase     = "https://cnb.cool"
	pluginCheckPerSourceWait = 8 * time.Second
	pluginDownloadWait       = 60 * time.Second

	UpdateStateIdle     = "idle"
	UpdateStateChecking = "checking"
	UpdateStateReady    = "ready"
	UpdateStateError    = "error"
)

var updateRepoPattern = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9-]*/[a-zA-Z0-9_.-]+$`)

// UpdateOptions configures the official standalone plugin update channel.
// Sources follow the same "CNB mirror first, GitHub fallback" ordering as the
// core updater, using a dedicated non-latest release tag (`plugins-latest`).
type UpdateOptions struct {
	CoreVersion          string
	Repo                 string
	ReleaseBaseURL       string
	MirrorReleaseBaseURL string
	ReleaseTag           string
	AllowInsecureHTTP    bool
	HTTPClient           *http.Client
	OfficialKeys         map[string]ed25519.PublicKey
	AutoCheckDelay       time.Duration
	AutoCheckInterval    time.Duration
}

// WithUpdater attaches online official plugin update settings to the manager.
func WithUpdater(cfg UpdateOptions) Option {
	return func(o *Options) { o.Updater = cfg }
}

// WithOfficialKeys sets the trusted Ed25519 public keys used to verify signed
// official plugin catalogs and persisted official attestations.
func WithOfficialKeys(keys map[string]ed25519.PublicKey) Option {
	return func(o *Options) { o.OfficialKeys = keys }
}

// UpdateItem describes the update availability of one installed official plugin,
// or the first-install availability of one official plugin from the catalog that
// is not installed yet.
type UpdateItem struct {
	PluginID           string   `json:"pluginId"`
	Name               string   `json:"name,omitempty"`
	CurrentVersion     string   `json:"currentVersion"`
	LatestVersion      string   `json:"latestVersion"`
	UpdateAvailable    bool     `json:"updateAvailable"`
	CanApply           bool     `json:"canApply"`
	CannotApplyReason  string   `json:"cannotApplyReason,omitempty"`
	NeedsConsent       bool     `json:"needsConsent"`
	AddedCapabilities  []string `json:"addedCapabilities,omitempty"`
	AddedPrivileged    []string `json:"addedPrivileged,omitempty"`
	ArchiveBytes       int64    `json:"archiveBytes,omitempty"`
	PublishedAt        string   `json:"publishedAt,omitempty"`
	ReleaseNotes       string   `json:"releaseNotes,omitempty"`
	MinCoreVersion     string   `json:"minCoreVersion,omitempty"`
	RequiresCoreUpdate bool     `json:"requiresCoreUpdate"`
	HostCompatible     bool     `json:"hostCompatible"`
	// Installed is false for catalog entries that are not installed (including
	// uninstalled tombstones); those items offer a first online install instead
	// of an update.
	Installed        bool     `json:"installed"`
	InstallAvailable bool     `json:"installAvailable"`
	Description      string   `json:"description,omitempty"`
	Category         string   `json:"category,omitempty"`
	EntryHint        string   `json:"entryHint,omitempty"`
	DefaultInstalled bool     `json:"defaultInstalled,omitempty"`
	Capabilities     []string `json:"capabilities,omitempty"`
	APIVersion       int      `json:"apiVersion,omitempty"`
}

// UpdateStatus is the snapshot returned by GET /plugins/updates and POST /plugins/updates/check.
type UpdateStatus struct {
	State          string                `json:"state"`
	CheckedAt      string                `json:"checkedAt,omitempty"`
	Source         string                `json:"source,omitempty"`
	Error          string                `json:"error,omitempty"`
	AvailableCount int                   `json:"availableCount"`
	Items          map[string]UpdateItem `json:"items"`
}

// UpdateRequest carries optional confirmation flags when applying a plugin update.
type UpdateRequest struct {
	ExpectedVersion     string `json:"expectedVersion,omitempty"`
	InstalledOnly       bool   `json:"installedOnly,omitempty"`
	ConfirmCapabilities bool   `json:"confirmCapabilities,omitempty"`
	ConfirmPrivileged   bool   `json:"confirmPrivileged,omitempty"`
}

type pluginUpdater struct {
	coreVersion       string
	releaseTag        string
	sources           []string
	allowInsecureHTTP bool
	client            http.Client
	configErr         error
	autoCheckDelay    time.Duration
	autoCheckInterval time.Duration

	opMu          sync.Mutex
	mu            sync.RWMutex
	state         string
	checkedAt     time.Time
	activeSource  string
	lastErr       string
	catalog       *OfficialPluginCatalog
	signedRaw     []byte
	autoCheckOnce sync.Once
	stopCtx       context.Context
	stopCancel    context.CancelFunc
}

func newPluginUpdater(cfg UpdateOptions) *pluginUpdater {
	ctx, cancel := context.WithCancel(context.Background())
	u := &pluginUpdater{
		coreVersion:       strings.TrimPrefix(strings.TrimSpace(cfg.CoreVersion), "v"),
		releaseTag:        strings.TrimSpace(cfg.ReleaseTag),
		allowInsecureHTTP: cfg.AllowInsecureHTTP,
		state:             UpdateStateIdle,
		autoCheckDelay:    cfg.AutoCheckDelay,
		autoCheckInterval: cfg.AutoCheckInterval,
		stopCtx:           ctx,
		stopCancel:        cancel,
	}
	if u.releaseTag == "" {
		u.releaseTag = DefaultPluginReleaseTag
	}
	if cfg.HTTPClient != nil {
		u.client = *cfg.HTTPClient
	}
	prevRedirect := u.client.CheckRedirect
	u.client.CheckRedirect = func(req *http.Request, via []*http.Request) error {
		if len(via) >= 10 || !u.validURL(req.URL) {
			return errors.New("插件更新服务重定向地址无效")
		}
		if prevRedirect != nil {
			return prevRedirect(req, via)
		}
		return nil
	}

	repo := strings.TrimSpace(cfg.Repo)
	if repo == "" {
		repo = strings.TrimSpace(os.Getenv("EKD_UPDATE_REPO"))
	}
	if repo == "" {
		repo = defaultUpdateRepo
	}
	releaseBase := strings.TrimRight(strings.TrimSpace(cfg.ReleaseBaseURL), "/")
	if releaseBase == "" {
		releaseBase = defaultGitHubReleaseBase
	}
	mirrorBase := strings.TrimRight(strings.TrimSpace(cfg.MirrorReleaseBaseURL), "/")
	if mirrorBase == "" {
		envMirror := strings.TrimSpace(os.Getenv("EKD_UPDATE_MIRROR_BASE"))
		switch {
		case strings.EqualFold(envMirror, "off"), strings.EqualFold(envMirror, "none"), strings.EqualFold(envMirror, "disabled"):
			mirrorBase = ""
		case envMirror != "":
			mirrorBase = strings.TrimRight(envMirror, "/")
		case cfg.ReleaseBaseURL == "" && repo == defaultUpdateRepo:
			mirrorBase = defaultCNBMirrorBase
		}
	}

	releaseURL, releaseErr := url.Parse(releaseBase)
	var mirrorURL *url.URL
	var mirrorErr error
	if mirrorBase != "" {
		mirrorURL, mirrorErr = url.Parse(mirrorBase)
	}
	switch {
	case !updateRepoPattern.MatchString(repo) || strings.HasSuffix(repo, "/.") || strings.HasSuffix(repo, "/.."):
		u.configErr = errors.New("EKD_UPDATE_REPO 必须使用有效的 owner/repo 格式")
	case mirrorBase != "" && (mirrorErr != nil || !u.validURL(mirrorURL) || mirrorURL.RawQuery != "" || mirrorURL.ForceQuery):
		u.configErr = errors.New("插件更新镜像地址必须是有效的 HTTPS 地址")
	case releaseErr != nil || !u.validURL(releaseURL) || releaseURL.RawQuery != "" || releaseURL.ForceQuery:
		u.configErr = errors.New("插件更新 Release 地址必须是有效的 HTTPS 地址")
	}
	if u.configErr == nil {
		if mirrorBase != "" {
			u.sources = append(u.sources, mirrorBase+"/"+repo+"/-/releases")
		}
		u.sources = append(u.sources, releaseBase+"/"+repo+"/releases")
	}
	return u
}

func (u *pluginUpdater) close() {
	if u == nil {
		return
	}
	u.stopCancel()
}

func (u *pluginUpdater) validURL(parsed *url.URL) bool {
	if parsed == nil || parsed.Hostname() == "" || parsed.User != nil || parsed.Fragment != "" || parsed.Opaque != "" {
		return false
	}
	return parsed.Scheme == "https" || (u.allowInsecureHTTP && parsed.Scheme == "http" &&
		(parsed.Hostname() == "localhost" || net.ParseIP(parsed.Hostname()).IsLoopback()))
}

func (u *pluginUpdater) assetURL(base, filename string) string {
	return base + "/download/" + url.PathEscape(u.releaseTag) + "/" + url.PathEscape(filename)
}

func (u *pluginUpdater) get(ctx context.Context, address, accept string) (*http.Response, error) {
	parsed, err := url.Parse(address)
	if err != nil || !u.validURL(parsed) {
		return nil, errors.New("插件更新地址无效")
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, parsed.String(), nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("Accept", accept)
	req.Header.Set("Cache-Control", "no-cache")
	req.Header.Set("Pragma", "no-cache")
	ua := "KimiCodePlus"
	if u.coreVersion != "" {
		ua += "/" + u.coreVersion
	}
	req.Header.Set("User-Agent", ua)
	return u.client.Do(req)
}

func (u *pluginUpdater) orderedDownloadSources() []string {
	u.mu.RLock()
	active := u.activeSource
	u.mu.RUnlock()
	out := make([]string, 0, len(u.sources))
	if active != "" {
		out = append(out, active)
	}
	for _, base := range u.sources {
		if base == active {
			continue
		}
		out = append(out, base)
	}
	return out
}

// StartAutoUpdateCheck periodically runs silent plugin update checks while the
// manager stays open. Failures never overwrite an already valid check snapshot.
func (m *Manager) StartAutoUpdateCheck() {
	if m.updater == nil || len(m.officialKeys) == 0 {
		return
	}
	m.updater.autoCheckOnce.Do(func() {
		delay := m.updater.autoCheckDelay
		if delay <= 0 {
			delay = 25 * time.Second
		}
		interval := m.updater.autoCheckInterval
		if interval <= 0 {
			interval = 4 * time.Hour
		}
		go func() {
			timer := time.NewTimer(delay)
			defer timer.Stop()
			for {
				select {
				case <-m.updater.stopCtx.Done():
					return
				case <-timer.C:
					_, _ = m.checkUpdatesInternal(m.updater.stopCtx, true)
					timer.Reset(interval)
				}
			}
		}()
	})
}

// UpdateStatus returns the cached plugin update check evaluated against the
// currently installed plugin versions, grants, host version and safe mode.
// Before any online check has succeeded (or when the check failed), the offline
// official catalog entries fill the items map as first-install offers, so the
// page can present every official plugin on demand even with no network.
func (m *Manager) UpdateStatus() UpdateStatus {
	if m.updater == nil {
		return UpdateStatus{State: UpdateStateIdle, Items: map[string]UpdateItem{}}
	}
	m.updater.mu.RLock()
	state := m.updater.state
	checkedAt := m.updater.checkedAt
	source := m.updater.activeSource
	lastErr := m.updater.lastErr
	var catalog *OfficialPluginCatalog
	if m.updater.catalog != nil {
		cp := *m.updater.catalog
		cp.Plugins = append([]OfficialPluginEntry(nil), m.updater.catalog.Plugins...)
		cp.ExtendedPlugins = append([]OfficialPluginEntry(nil), m.updater.catalog.ExtendedPlugins...)
		catalog = &cp
	}
	m.updater.mu.RUnlock()

	out := UpdateStatus{
		State:  state,
		Source: source,
		Error:  lastErr,
		Items:  map[string]UpdateItem{},
	}
	if !checkedAt.IsZero() {
		out.CheckedAt = checkedAt.UTC().Format(time.RFC3339)
	}

	m.mu.Lock()
	host := m.host
	installed := make([]entry, 0, len(m.order))
	for _, id := range m.order {
		if item := m.entries[id]; item != nil {
			installed = append(installed, *item)
		}
	}
	m.mu.Unlock()
	safe := m.safe()
	offlineCatalog := m.OfficialCatalogEntries()

	installedIDs := make(map[string]bool, len(installed))
	for _, item := range installed {
		installedIDs[item.manifest.ID] = true
		if catalog == nil || item.source != SourceBundled {
			continue
		}
		remote, ok := catalog.Find(item.manifest.ID)
		if !ok {
			continue
		}
		evaluated := m.evaluateUpdate(item, remote, host, safe)
		evaluated.Installed = true
		out.Items[item.manifest.ID] = evaluated
		if evaluated.UpdateAvailable {
			out.AvailableCount++
		}
	}
	if catalog != nil {
		// Official plugins that are not installed (including uninstalled
		// tombstones) show up as first-install offers so the page can surface the
		// full catalog.
		for _, remote := range catalog.AllPlugins() {
			if installedIDs[remote.ID] {
				continue
			}
			item := m.evaluateFirstInstall(remote, host, safe)
			out.Items[remote.ID] = item
			if item.InstallAvailable {
				out.AvailableCount++
			}
		}
	}
	// Offline guidance: with no verified online catalog yet, the compiled
	// official catalog offers first installs too. The entries carry no archive
	// metadata, so applying one still requires a signed-catalog check first.
	if catalog == nil || len(catalog.AllPlugins()) == 0 {
		for _, entry := range offlineCatalog {
			if installedIDs[entry.ID] {
				continue
			}
			if _, exists := out.Items[entry.ID]; exists {
				continue
			}
			item := m.evaluateOfflineEntry(entry, host, safe)
			out.Items[entry.ID] = item
		}
	}
	for _, entry := range offlineCatalog {
		if item, ok := out.Items[entry.ID]; ok {
			item.Category = entry.Category
			item.EntryHint = entry.EntryHint
			item.DefaultInstalled = entry.DefaultInstalled
			out.Items[entry.ID] = item
		}
	}
	return out
}

// evaluateOfflineEntry builds the offline guidance offer for one compiled
// catalog entry. The item is always InstallAvailable=false with the guidance
// reason: there is no signed archive to download until the online check lands.
func (m *Manager) evaluateOfflineEntry(entry OfficialCatalogEntry, host string, safe bool) UpdateItem {
	hostOK := host == "" || hostVersionListSupports(entry.HostVersions, host)
	added, addedPriv := diffCapabilities(nil, entry.Capabilities)
	res := UpdateItem{
		PluginID:          entry.ID,
		Name:              entry.Name,
		CurrentVersion:    "",
		LatestVersion:     entry.Version,
		UpdateAvailable:   false,
		NeedsConsent:      len(added) > 0,
		AddedCapabilities: added,
		AddedPrivileged:   addedPriv,
		MinCoreVersion:    entry.MinCoreVersion,
		HostCompatible:    hostOK,
		Installed:         false,
		InstallAvailable:  false,
		Description:       entry.Description,
		Capabilities:      append([]string(nil), entry.Capabilities...),
		APIVersion:        entry.APIVersion,
		CannotApplyReason: "官方插件按需安装需要先联网检查签名目录；请点击检查更新后一键安装",
	}
	_ = safe
	return res
}

// evaluateFirstInstall builds the catalog offer for one not-installed official
// plugin. An empty manifest stands in for the missing install; the grant diff is
// therefore the full declared capability list.
func (m *Manager) evaluateFirstInstall(remote OfficialPluginEntry, host string, safe bool) UpdateItem {
	hostOK := host == "" || hostVersionListSupports(remote.HostVersions, host)
	added, addedPriv := diffCapabilities(nil, remote.Capabilities)
	notes := strings.ToValidUTF8(remote.ReleaseNotes[:min(len(remote.ReleaseNotes), 8<<10)], "")
	res := UpdateItem{
		PluginID:          remote.ID,
		Name:              remote.Name,
		CurrentVersion:    "",
		LatestVersion:     remote.Version,
		UpdateAvailable:   false,
		NeedsConsent:      len(added) > 0,
		AddedCapabilities: added,
		AddedPrivileged:   addedPriv,
		ArchiveBytes:      remote.ArchiveBytes,
		PublishedAt:       remote.PublishedAt,
		ReleaseNotes:      notes,
		MinCoreVersion:    remote.MinCoreVersion,
		HostCompatible:    hostOK,
		Installed:         false,
		InstallAvailable:  false,
		Description:       remote.Description,
		Capabilities:      append([]string(nil), remote.Capabilities...),
		APIVersion:        remote.APIVersion,
	}
	switch {
	case safe:
		res.CannotApplyReason = "安全模式下无法安装插件，请先关闭安全模式"
	case m.pluginsDir() == "":
		res.CannotApplyReason = "没有可用的数据目录，无法安装插件"
	case !hostOK:
		res.CannotApplyReason = fmt.Sprintf("该插件版本未声明支持当前 KimiCode+ 宿主版本（%s），无法在线安装", host)
	case remote.APIVersion > APIVersion:
		res.RequiresCoreUpdate = true
		res.CannotApplyReason = "该插件需要更新版本的插件接口，请先更新 KimiCode+ 核心"
	case remote.MinCoreVersion != "" && m.updater != nil && m.updater.coreVersion != "":
		if cmp, ok := compareCoreSemver(m.updater.coreVersion, remote.MinCoreVersion); ok && cmp < 0 {
			res.RequiresCoreUpdate = true
			res.CannotApplyReason = fmt.Sprintf("该插件版本需要 KimiCode+ v%s 或更高版本，请先更新核心", strings.TrimPrefix(remote.MinCoreVersion, "v"))
		}
	}
	if res.CannotApplyReason == "" {
		res.InstallAvailable = true
		res.CanApply = true
	}
	return res
}

func (m *Manager) evaluateUpdate(item entry, remote OfficialPluginEntry, host string, safe bool) UpdateItem {
	available := newerVersion(remote.Version, item.manifest.Version)
	hostOK := host == "" || hostVersionListSupports(remote.HostVersions, host)
	added, addedPriv := diffCapabilities(item.grants.Names(), remote.Capabilities)
	notes := strings.ToValidUTF8(remote.ReleaseNotes[:min(len(remote.ReleaseNotes), 8<<10)], "")
	res := UpdateItem{
		PluginID:          item.manifest.ID,
		Name:              remote.Name,
		CurrentVersion:    item.manifest.Version,
		LatestVersion:     remote.Version,
		UpdateAvailable:   available,
		NeedsConsent:      len(added) > 0,
		AddedCapabilities: added,
		AddedPrivileged:   addedPriv,
		ArchiveBytes:      remote.ArchiveBytes,
		PublishedAt:       remote.PublishedAt,
		ReleaseNotes:      notes,
		MinCoreVersion:    remote.MinCoreVersion,
		HostCompatible:    hostOK,
	}
	if !available {
		return res
	}
	switch {
	case safe:
		res.CannotApplyReason = "安全模式下无法更新插件，请先关闭安全模式"
	case m.pluginsDir() == "":
		res.CannotApplyReason = "没有可用的数据目录，无法更新插件"
	case !hostOK:
		res.CannotApplyReason = fmt.Sprintf("该插件版本未声明支持当前 KimiCode+ 宿主版本（%s），无法在线更新", host)
	case remote.APIVersion > APIVersion:
		res.RequiresCoreUpdate = true
		res.CannotApplyReason = "该插件需要更新版本的插件接口，请先更新 KimiCode+ 核心"
	case remote.MinCoreVersion != "" && m.updater != nil && m.updater.coreVersion != "":
		if cmp, ok := compareCoreSemver(m.updater.coreVersion, remote.MinCoreVersion); ok && cmp < 0 {
			res.RequiresCoreUpdate = true
			res.CannotApplyReason = fmt.Sprintf("该插件版本需要 KimiCode+ v%s 或更高版本，请先更新核心", strings.TrimPrefix(remote.MinCoreVersion, "v"))
		}
	}
	res.CanApply = res.CannotApplyReason == ""
	return res
}

func hostVersionListSupports(patterns []string, host string) bool {
	return Manifest{HostVersions: patterns}.HostVersionSupported(host)
}

func (m *Manager) verifyUnpackedManifestCompatibility(manifest Manifest, host string) error {
	if !hostCompatible(manifest, host) {
		return apiError(http.StatusBadGateway, "PLUGIN_PACKAGE_MISMATCH",
			fmt.Sprintf("插件包未声明支持当前 KimiCode+ 宿主版本（%s），已拒绝安装", strings.TrimSpace(host)))
	}
	minCore := strings.TrimSpace(manifest.MinCoreVersion)
	if minCore == "" || m.updater == nil {
		return nil
	}
	core := strings.TrimSpace(m.updater.coreVersion)
	if core == "" {
		return nil
	}
	cmp, ok := compareCoreSemver(core, minCore)
	if !ok || cmp < 0 {
		return apiError(http.StatusBadGateway, "PLUGIN_PACKAGE_MISMATCH",
			fmt.Sprintf("插件包要求 KimiCode+ v%s 或更高版本，已拒绝安装", strings.TrimPrefix(minCore, "v")))
	}
	return nil
}

func diffCapabilities(currentGranted, nextDeclared []string) (added []string, addedPrivileged []string) {
	have := make(map[string]bool, len(currentGranted))
	for _, capName := range currentGranted {
		have[capName] = true
	}
	for _, raw := range nextDeclared {
		parsed, err := ParseCapabilities([]string{raw})
		if err != nil {
			continue
		}
		for _, norm := range parsed.Names() {
			if have[norm] {
				continue
			}
			have[norm] = true
			added = append(added, norm)
			if RequiresPrivilege(norm) {
				addedPrivileged = append(addedPrivileged, norm)
			}
		}
	}
	sort.Strings(added)
	sort.Strings(addedPrivileged)
	return added, addedPrivileged
}

// CheckUpdates fetches and verifies the signed official plugin catalog using
// the configured release sources (CNB mirror first, GitHub fallback).
func (m *Manager) CheckUpdates(ctx context.Context) (UpdateStatus, error) {
	return m.checkUpdatesInternal(ctx, false)
}

func (m *Manager) checkUpdatesInternal(ctx context.Context, silent bool) (UpdateStatus, error) {
	if m.updater == nil {
		return m.UpdateStatus(), apiError(http.StatusServiceUnavailable, "PLUGIN_UPDATE_UNCONFIGURED", "当前构建未启用插件在线更新")
	}
	if m.updater.configErr != nil {
		return m.UpdateStatus(), apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_CONFIG_INVALID", m.updater.configErr.Error())
	}
	if len(m.officialKeys) == 0 {
		return m.UpdateStatus(), apiError(http.StatusServiceUnavailable, "PLUGIN_UPDATE_KEY_MISSING", "未配置官方插件签名公钥")
	}
	if !m.updater.opMu.TryLock() {
		return m.UpdateStatus(), apiError(http.StatusConflict, "PLUGIN_UPDATE_BUSY", "正在检查或应用插件更新，请稍候")
	}
	defer m.updater.opMu.Unlock()

	m.updater.mu.RLock()
	prevState := m.updater.state
	prevCheckedAt := m.updater.checkedAt
	prevSource := m.updater.activeSource
	prevCatalog := m.updater.catalog
	prevRaw := m.updater.signedRaw
	m.updater.mu.RUnlock()

	if !silent {
		m.updater.mu.Lock()
		m.updater.state = UpdateStateChecking
		m.updater.lastErr = ""
		m.updater.mu.Unlock()
	}

	overallTimeout := 15 * time.Second
	if len(m.updater.sources) > 1 {
		overallTimeout = 20 * time.Second
	}
	checkCtx, cancel := context.WithTimeout(ctx, overallTimeout)
	defer cancel()
	stop := context.AfterFunc(m.updater.stopCtx, cancel)
	defer stop()

	catalog, raw, source, notPublished, fetchErr := m.fetchCatalogWithFallback(checkCtx)
	now := m.now()

	if fetchErr != nil {
		if silent && (prevState == UpdateStateReady || prevState == UpdateStateIdle) {
			m.updater.mu.Lock()
			m.updater.state = prevState
			m.updater.checkedAt = prevCheckedAt
			m.updater.activeSource = prevSource
			m.updater.catalog = prevCatalog
			m.updater.signedRaw = prevRaw
			m.updater.mu.Unlock()
			return m.UpdateStatus(), fetchErr
		}
		m.updater.mu.Lock()
		m.updater.state = UpdateStateError
		m.updater.checkedAt = now
		m.updater.lastErr = fetchErr.Error()
		m.updater.mu.Unlock()
		return m.UpdateStatus(), apiError(http.StatusBadGateway, "PLUGIN_UPDATE_CHECK_FAILED", fetchErr.Error())
	}

	if notPublished {
		empty := OfficialPluginCatalog{}
		m.updater.mu.Lock()
		m.updater.state = UpdateStateReady
		m.updater.checkedAt = now
		m.updater.activeSource = source
		m.updater.lastErr = ""
		m.updater.catalog = &empty
		m.updater.signedRaw = nil
		m.updater.mu.Unlock()
		return m.UpdateStatus(), nil
	}

	m.updater.mu.Lock()
	m.updater.state = UpdateStateReady
	m.updater.checkedAt = now
	m.updater.activeSource = source
	m.updater.lastErr = ""
	m.updater.catalog = &catalog
	m.updater.signedRaw = raw
	m.updater.mu.Unlock()
	m.backfillOfficialManifests(ctx, &catalog, raw)
	m.notifyUpdateCheck()
	return m.UpdateStatus(), nil
}

// backfillOfficialManifests persists the verified signed catalog into installs
// that predate the manifest channel (a v0.2.14 upgrade) so those official
// plugins regain durable signature evidence. The backfill only fires when the
// recorded version matches the catalog entry and the directory still matches
// the signed content digest; anything else keeps its current state.
func (m *Manager) backfillOfficialManifests(ctx context.Context, catalog *OfficialPluginCatalog, signedRaw []byte) {
	if len(signedRaw) == 0 || m.pluginsDir() == "" {
		return
	}
	m.mu.Lock()
	targets := make([]entry, 0, 4)
	for _, item := range m.entries {
		if item == nil || item.source != SourceBundled || len(item.officialManifest) > 0 {
			continue
		}
		entryMeta, ok := catalog.Find(item.manifest.ID)
		if !ok || entryMeta.Version != item.manifest.Version {
			continue
		}
		targets = append(targets, *item)
	}
	m.mu.Unlock()
	for _, item := range targets {
		digest, err := DirDigest(item.dir)
		if err != nil {
			continue
		}
		entryMeta, _ := catalog.Find(item.manifest.ID)
		if digest != entryMeta.ContentDigest {
			continue
		}
		updated, err := updateOfficialManifestIfUnchanged(ctx, m.db, item.manifest.ID, item.manifest.Version, item.source, signedRaw)
		if err != nil || !updated {
			continue
		}
		m.mu.Lock()
		if cur := m.entries[item.manifest.ID]; cur != nil &&
			cur.revision == item.revision &&
			cur.manifest.Version == item.manifest.Version &&
			cur.source == SourceBundled &&
			len(cur.officialManifest) == 0 {
			cur.officialManifest = append([]byte(nil), signedRaw...)
		}
		m.mu.Unlock()
	}
}

func (m *Manager) fetchCatalogWithFallback(ctx context.Context) (OfficialPluginCatalog, []byte, string, bool, error) {
	var (
		sawNotFound bool
		firstErr    error
		lastErr     error
	)
	for _, base := range m.updater.sources {
		attemptCtx := ctx
		cancel := func() {}
		if len(m.updater.sources) > 1 {
			attemptCtx, cancel = context.WithTimeout(ctx, pluginCheckPerSourceWait)
		}
		catalog, raw, notFound, err := m.fetchCatalogFrom(attemptCtx, base)
		cancel()
		if err == nil && !notFound {
			return catalog, raw, base, false, nil
		}
		if err == nil && notFound {
			sawNotFound = true
			continue
		}
		if firstErr == nil {
			firstErr = err
		}
		lastErr = err
		if ctx.Err() != nil {
			break
		}
	}
	if sawNotFound && firstErr == nil {
		source := ""
		if len(m.updater.sources) > 0 {
			source = m.updater.sources[0]
		}
		return OfficialPluginCatalog{}, nil, source, true, nil
	}
	if sawNotFound && lastErr != nil {
		return OfficialPluginCatalog{}, nil, "", false, lastErr
	}
	return OfficialPluginCatalog{}, nil, "", false, firstErr
}

func (m *Manager) fetchCatalogFrom(ctx context.Context, base string) (OfficialPluginCatalog, []byte, bool, error) {
	address := m.updater.assetURL(base, PluginManifestAssetName)
	res, err := m.updater.get(ctx, address, "application/json")
	if err != nil {
		return OfficialPluginCatalog{}, nil, false, fmt.Errorf("无法连接插件更新服务：%w", err)
	}
	defer res.Body.Close()
	switch res.StatusCode {
	case http.StatusNotFound:
		return OfficialPluginCatalog{}, nil, true, nil
	case http.StatusOK:
	default:
		return OfficialPluginCatalog{}, nil, false, fmt.Errorf("插件更新服务返回 HTTP %d，请稍后重试", res.StatusCode)
	}
	body, err := readBoundedBytes(res.Body, maxPluginManifestBytes)
	if err != nil {
		return OfficialPluginCatalog{}, nil, false, errors.New("无法读取插件更新清单或文件过大")
	}
	catalog, err := VerifySignedPluginManifest(body, m.officialKeys)
	if err != nil {
		return OfficialPluginCatalog{}, nil, false, err
	}
	return catalog, body, false, nil
}

// ApplyUpdate downloads, verifies, and atomically installs a signed official
// plugin update. Running plugins are disabled, swapped, and re-enabled so the
// renderer hot-reloads the new module without restarting Kimi Code.
func (m *Manager) ApplyUpdate(ctx context.Context, id string, req UpdateRequest) (Plugin, error) {
	if m.safe() {
		return Plugin{}, apiError(http.StatusConflict, "SAFE_MODE", "安全模式下无法更新插件")
	}
	if m.updater == nil {
		return Plugin{}, apiError(http.StatusServiceUnavailable, "PLUGIN_UPDATE_UNCONFIGURED", "当前构建未启用插件在线更新")
	}
	if m.updater.configErr != nil {
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_CONFIG_INVALID", m.updater.configErr.Error())
	}
	if len(m.officialKeys) == 0 {
		return Plugin{}, apiError(http.StatusServiceUnavailable, "PLUGIN_UPDATE_KEY_MISSING", "未配置官方插件签名公钥")
	}
	if m.pluginsDir() == "" {
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_STORAGE_UNAVAILABLE", "没有可用的数据目录，无法更新插件")
	}

	m.mu.Lock()
	live, ok := m.entries[id]
	var snapshot entry
	host := m.host
	if ok && live != nil {
		snapshot = *live
	}
	closed := m.closed
	m.mu.Unlock()
	if closed {
		return Plugin{}, m.closedError()
	}
	if req.InstalledOnly && !ok {
		return Plugin{}, apiError(http.StatusNotFound, "PLUGIN_NOT_INSTALLED", "插件已卸载，无法应用更新")
	}
	if ok && snapshot.pendingUpdate != nil {
		// Refuse before any compatibility evaluation or download: a pending
		// activation still owns the rollback backup, and overwriting it would
		// turn a recoverable failure into a lost previous version.
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UPDATE_PENDING_ACTIVATION", "上一轮官方更新尚未完成启动确认，暂不能叠加新的更新")
	}
	if ok && snapshot.source != SourceBundled {
		return Plugin{}, localUpdateRequired()
	}

	m.updater.mu.RLock()
	hasCatalog := m.updater.catalog != nil && len(m.updater.signedRaw) > 0
	m.updater.mu.RUnlock()
	if !hasCatalog {
		if _, err := m.CheckUpdates(ctx); err != nil {
			return Plugin{}, err
		}
	}

	if !m.updater.opMu.TryLock() {
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UPDATE_BUSY", "正在检查或应用插件更新，请稍候")
	}
	defer m.updater.opMu.Unlock()

	m.updater.mu.RLock()
	catalog := m.updater.catalog
	signedRaw := append([]byte(nil), m.updater.signedRaw...)
	m.updater.mu.RUnlock()
	if catalog == nil || len(signedRaw) == 0 {
		return Plugin{}, apiError(http.StatusNotFound, "PLUGIN_UPDATE_UNAVAILABLE", "当前没有可用的官方插件更新")
	}
	remote, found := catalog.Find(id)
	if !found {
		return Plugin{}, apiError(http.StatusNotFound, "PLUGIN_UPDATE_UNAVAILABLE", "官方更新通道中未找到该插件")
	}
	if req.ExpectedVersion != "" && strings.TrimSpace(req.ExpectedVersion) != remote.Version {
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UPDATE_VERSION_CHANGED", "可用插件版本已变化，请重新检查更新")
	}
	var eval UpdateItem
	var previous []string
	if ok {
		eval = m.evaluateUpdate(snapshot, remote, host, m.safe())
		if !eval.UpdateAvailable {
			return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UP_TO_DATE", "插件已是最新版本")
		}
		if !eval.CanApply {
			return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UPDATE_BLOCKED", eval.CannotApplyReason)
		}
		previous = snapshot.grants.Names()
	} else {
		eval = m.evaluateFirstInstall(remote, host, m.safe())
		if !eval.InstallAvailable {
			return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UPDATE_BLOCKED", eval.CannotApplyReason)
		}
	}
	if err := checkUpdateConsent(eval.AddedCapabilities, eval.AddedPrivileged, req); err != nil {
		return Plugin{}, err
	}

	if err := os.MkdirAll(m.pluginsDir(), 0o700); err != nil {
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_STORAGE_UNAVAILABLE", "无法创建插件目录")
	}
	stageDir, err := os.MkdirTemp(m.pluginsDir(), ".update-stage-*")
	if err != nil {
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "无法创建插件更新临时目录")
	}
	defer func() { _ = removePluginDir(stageDir) }()

	zipPath := filepath.Join(stageDir, "package.zip")
	if err := m.downloadPluginArchiveWithFallback(ctx, remote, zipPath); err != nil {
		return Plugin{}, err
	}

	pluginStage := filepath.Join(stageDir, "plugin")
	if err := os.MkdirAll(pluginStage, 0o700); err != nil {
		return Plugin{}, apiError(http.StatusInternalServerError, "PLUGIN_UPDATE_FAILED", "无法准备插件解压目录")
	}
	if err := extractZip(zipPath, pluginStage); err != nil {
		return Plugin{}, apiError(http.StatusBadGateway, "PLUGIN_PACKAGE_INVALID", "插件更新包解压校验失败："+redact.Text(err.Error()))
	}
	manifestBytes, err := os.ReadFile(filepath.Join(pluginStage, "plugin.json"))
	if err != nil {
		return Plugin{}, apiError(http.StatusBadGateway, "PLUGIN_MANIFEST_INVALID", "插件更新包缺少 plugin.json")
	}
	manifest, err := ParseManifest(manifestBytes)
	if err != nil {
		return Plugin{}, apiError(http.StatusBadGateway, "PLUGIN_MANIFEST_INVALID", "插件更新包清单无效："+redact.Text(err.Error()))
	}
	if manifest.ID != id || manifest.Version != remote.Version || manifest.APIVersion != remote.APIVersion {
		return Plugin{}, apiError(http.StatusBadGateway, "PLUGIN_PACKAGE_MISMATCH", "插件更新包元数据与签名清单不一致")
	}
	if err := manifest.ValidateFiles(pluginStage); err != nil {
		return Plugin{}, apiError(http.StatusBadGateway, "PLUGIN_FILES_INVALID", "插件更新包文件校验失败："+redact.Text(err.Error()))
	}
	digest, err := DirDigest(pluginStage)
	if err != nil || digest != remote.ContentDigest {
		return Plugin{}, apiError(http.StatusBadGateway, "PLUGIN_DIGEST_MISMATCH", "插件更新包内容摘要与官方签名不一致，已拒绝安装")
	}
	if err := m.verifyUnpackedManifestCompatibility(manifest, host); err != nil {
		return Plugin{}, err
	}

	// Re-verify capability diff against the actual unpacked manifest.
	actualAdded, actualAddedPriv := diffCapabilities(previous, manifest.Capabilities)
	if err := checkUpdateConsent(actualAdded, actualAddedPriv, req); err != nil {
		return Plugin{}, err
	}

	pkg := stagedPackage{
		dir:      stageDir,
		manifest: manifest,
		data:     manifestBytes,
		digest:   digest,
	}
	if ok {
		return m.commitOfficialUpdate(ctx, pkg, signedRaw, req.ConfirmCapabilities)
	}
	grants, err := ParseCapabilities(manifest.Capabilities)
	if err != nil {
		return Plugin{}, apiError(http.StatusBadGateway, "PLUGIN_MANIFEST_INVALID", "插件安装包能力声明无效："+redact.Text(err.Error()))
	}
	return m.commitOfficialInstall(ctx, pkg, grants, signedRaw)
}

func checkUpdateConsent(added, addedPriv []string, req UpdateRequest) error {
	if len(added) > 0 && !req.ConfirmCapabilities {
		return apiError(http.StatusConflict, "PLUGIN_UPDATE_CONSENT_REQUIRED", "新版本申请了额外权限，需要确认后再更新")
	}
	if len(addedPriv) > 0 && !req.ConfirmPrivileged {
		return apiError(http.StatusConflict, "PLUGIN_PRIVILEGED_CONFIRM_REQUIRED", "新版本申请了高权限能力，需要明确确认风险后再更新")
	}
	return nil
}

func (m *Manager) downloadPluginArchiveWithFallback(ctx context.Context, remote OfficialPluginEntry, destPath string) error {
	sources := m.updater.orderedDownloadSources()
	var lastErr error
	for _, base := range sources {
		attemptCtx, cancel := context.WithTimeout(ctx, pluginDownloadWait)
		stop := context.AfterFunc(m.updater.stopCtx, cancel)
		err := m.downloadPluginArchiveFrom(attemptCtx, base, remote, destPath)
		stop()
		cancel()
		if err == nil {
			return nil
		}
		_ = removePluginFile(destPath)
		lastErr = err
		if ctx.Err() != nil {
			break
		}
	}
	if lastErr == nil {
		return apiError(http.StatusBadGateway, "PLUGIN_DOWNLOAD_FAILED", "没有可用的插件下载源")
	}
	return apiError(http.StatusBadGateway, "PLUGIN_DOWNLOAD_FAILED", lastErr.Error())
}

func (m *Manager) downloadPluginArchiveFrom(ctx context.Context, base string, remote OfficialPluginEntry, destPath string) error {
	address := m.updater.assetURL(base, remote.Archive)
	res, err := m.updater.get(ctx, address, "application/octet-stream")
	if err != nil {
		return fmt.Errorf("无法下载插件包：%w", err)
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return fmt.Errorf("下载插件包失败，HTTP %d", res.StatusCode)
	}
	if res.ContentLength > zipLimit {
		return errors.New("插件包超过大小限制")
	}
	out, err := os.OpenFile(destPath, os.O_CREATE|os.O_TRUNC|os.O_WRONLY, 0o600)
	if err != nil {
		return err
	}
	hash := sha256.New()
	written, copyErr := io.Copy(io.MultiWriter(out, hash), io.LimitReader(res.Body, zipLimit+1))
	closeErr := out.Close()
	if err := errors.Join(copyErr, closeErr); err != nil {
		return fmt.Errorf("保存插件包失败：%w", err)
	}
	if written > zipLimit {
		return errors.New("插件包超过大小限制")
	}
	if written != remote.ArchiveBytes {
		return errors.New("插件包大小与签名清单不一致")
	}
	if actual := hex.EncodeToString(hash.Sum(nil)); actual != remote.ArchiveSHA256 {
		return errors.New("插件包 SHA-256 校验失败，已丢弃")
	}
	return nil
}

func computeUpdatedGrants(existing Grants, manifest Manifest, grantAdded bool) (Grants, error) {
	declared, err := ParseCapabilities(manifest.Capabilities)
	if err != nil {
		return Grants{}, apiError(http.StatusBadGateway, "PLUGIN_MANIFEST_INVALID", redact.Text(err.Error()))
	}
	if grantAdded {
		return declared, nil
	}
	// Preserve only previously granted capabilities that are still declared.
	declaredSet := make(map[string]bool, len(declared.Names()))
	for _, name := range declared.Names() {
		declaredSet[name] = true
	}
	kept := make([]string, 0, len(existing.Names()))
	for _, name := range existing.Names() {
		if declaredSet[name] {
			kept = append(kept, name)
		}
	}
	return ParseCapabilities(kept)
}

func readBoundedBytes(r io.Reader, limit int64) ([]byte, error) {
	data, err := io.ReadAll(io.LimitReader(r, limit+1))
	if err != nil {
		return nil, err
	}
	if int64(len(data)) > limit {
		return nil, errors.New("response exceeds size limit")
	}
	if !utf8.Valid(data) {
		return nil, errors.New("response is not valid UTF-8")
	}
	return data, nil
}

func (m *Manager) handleUpdateStatus(w http.ResponseWriter, r *http.Request) {
	httpx.JSON(w, http.StatusOK, m.UpdateStatus())
}

func (m *Manager) handleUpdateCheck(w http.ResponseWriter, r *http.Request) {
	status, err := m.CheckUpdates(r.Context())
	if err != nil {
		fail(w, err)
		return
	}
	httpx.JSON(w, http.StatusOK, status)
}

func (m *Manager) handleUpdateApply(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	var req UpdateRequest
	if r.Body != nil {
		raw, err := io.ReadAll(io.LimitReader(r.Body, 64<<10))
		if err != nil {
			httpx.Fail(w, http.StatusBadRequest, "INVALID_INPUT", "无法读取请求内容")
			return
		}
		if trimmed := bytes.TrimSpace(raw); len(trimmed) > 0 {
			dec := json.NewDecoder(bytes.NewReader(trimmed))
			dec.DisallowUnknownFields()
			if err := dec.Decode(&req); err != nil {
				httpx.Fail(w, http.StatusBadRequest, "INVALID_INPUT", "插件更新请求参数格式无效")
				return
			}
		}
	}
	plugin, err := m.ApplyUpdate(r.Context(), id, req)
	if err != nil {
		fail(w, err)
		return
	}
	httpx.JSON(w, http.StatusOK, plugin)
}
