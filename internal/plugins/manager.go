package plugins

import (
	"context"
	"crypto/ed25519"
	"crypto/rand"
	"database/sql"
	"encoding/base64"
	"encoding/json"
	"enhancedkimi/internal/credentials"
	"enhancedkimi/internal/httpx"
	"enhancedkimi/internal/redact"
	"errors"
	"fmt"
	"io"
	"log/slog"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"runtime"
	"sort"
	"strings"
	"sync"
	"sync/atomic"
	"time"
	"unicode/utf8"
)

const APIPrefix = "/enhance/v1"

const safeModeBlockedMessage = "安全模式已阻止插件运行。"

const (
	StateDisabled  = "DISABLED"
	StateEnabled   = "ENABLED"
	StateFaulted   = "FAULTED"
	StateBlocked   = "BLOCKED"
	StateIncompat  = "INCOMPATIBLE"
	StateCorrupt   = "CORRUPT"
	StateUninstall = "UNINSTALLED"
)

const (
	SourceBundled = "BUNDLED"
	SourceLocal   = "LOCAL"
)

// rendererTokenLimit bounds the in-memory identity tokens. One token exists per
// enabled plugin per running core; a leak here would be an unbounded growth bug
// rather than a security event.
const rendererTokenLimit = 256

// Options wires the manager to the App it belongs to. Everything that a plugin
// can reach is held on the instance: there is no package-level vault, core or
// data directory, so two Apps in one process cannot see each other's state.
type Options struct {
	DataDir     string
	HostVersion string
	Core        Core
	Vault       *credentials.Vault
	Now         func() time.Time
	// Bundled supplies the embedded plugin set for restore and release. The core
	// injects it so this package never imports the plugin bundle.
	Bundled func() (map[string]map[string][]byte, error)
	// Resolver overrides DNS for outbound plugin requests. Nil means the system
	// resolver; a test supplies one to exercise rebinding deterministically.
	Resolver *net.Resolver
	// Official is the flat build-time allowlist of official plugin content
	// digests. A nil allowlist leaves official plugins without v2 privileges.
	Official OfficialDigests
	// OfficialSets is the versioned multi-digest allowlist. When set it is
	// authoritative per version: a digest is accepted only for the manifest
	// version that shipped it, which is what lets one table carry both the
	// current digests and the historic digests an upgrade from an older core
	// must still accept.
	OfficialSets OfficialDigestSets
	// OfficialCatalog supplies the lightweight offline guidance entries for
	// official plugins that may not be installed. The updates page merges it
	// with the verified online catalog.
	OfficialCatalog func() []OfficialCatalogEntry
	// OfficialKeys holds trusted Ed25519 public keys used to verify signed
	// standalone official plugin updates.
	OfficialKeys map[string]ed25519.PublicKey
	// Updater configures online checking and installation of official plugin updates.
	Updater UpdateOptions
	// StopPluginWork ends background work a plugin started outside this package.
	StopPluginWork func(ctx context.Context, id string) error
}

// Option mutates Options during construction.
type Option func(*Options)

func WithDataDir(dir string) Option         { return func(o *Options) { o.DataDir = dir } }
func WithHostVersion(v string) Option       { return func(o *Options) { o.HostVersion = v } }
func WithCore(core Core) Option             { return func(o *Options) { o.Core = core } }
func WithVault(v *credentials.Vault) Option { return func(o *Options) { o.Vault = v } }

func WithBundled(load func() (map[string]map[string][]byte, error)) Option {
	return func(o *Options) { o.Bundled = load }
}

// WithStopPluginWork installs the hook that stops a plugin's background work
// when it is disabled, faulted or shut down.
func WithStopPluginWork(stop func(ctx context.Context, id string) error) Option {
	return func(o *Options) { o.StopPluginWork = stop }
}

// WithOfficialCatalog attaches the offline official plugin guidance entries.
func WithOfficialCatalog(catalog func() []OfficialCatalogEntry) Option {
	return func(o *Options) { o.OfficialCatalog = catalog }
}

func (m *Manager) officialCatalogEntry(id string) OfficialCatalogEntry {
	return m.officialCatalogByID[id]
}

// OfficialCatalogEntries returns the offline guidance entries injected at
// construction, or nil when the core did not supply one.
func (m *Manager) OfficialCatalogEntries() []OfficialCatalogEntry {
	load := m.officialCatalogFunc
	if load == nil {
		return nil
	}
	return load()
}

// WithResolver replaces the resolver used for outbound plugin requests. Tests
// use it to prove what a name resolves to without touching the network.
func WithResolver(resolver *net.Resolver) Option {
	return func(o *Options) { o.Resolver = resolver }
}

// EnableGate lets another component refuse an enable before the plugin becomes
// live. The KCT and Monitor migrations use it so a plugin cannot start while a
// standalone injector is still installed. A gate answers a code the page can act
// on, or an empty code to allow the enable.
type EnableGate interface {
	CheckEnable(ctx context.Context, id string) (code, message string)
}

// Core is the narrow slice of the App the plugin host needs. nativeService
// implements it; declaring it here keeps the desktop package out of this
// package's imports and makes the manager testable with a fake.
type Core interface {
	Action(ctx context.Context, action string, payload json.RawMessage) (any, error)
	Events() EventSource
}

// EventSource is desktop.EventBus reduced to the one method the plugin host
// calls. The adapter in package server bridges the concrete event type.
type EventSource interface {
	Poll(ctx context.Context, after int64, scopes []string, wait time.Duration) (EventPage, error)
}

type Event struct {
	Sequence int64  `json:"sequence"`
	Scope    string `json:"scope"`
	Value    any    `json:"value"`
}

type EventPage struct {
	Events []Event `json:"events"`
	Next   int64   `json:"next"`
	Reset  bool    `json:"reset,omitempty"`
	BootID string  `json:"bootId,omitempty"`
}

// Plugin is one row of the plugin page. It carries only what the UI renders;
// capabilities are reported as granted names so an ungranted permission is not
// displayed as if it were in force.
type Plugin struct {
	PlatformLimitations []PlatformLimitation `json:"platformLimitations,omitempty"`
	ID                  string               `json:"id"`
	Name                string               `json:"name"`
	Version             string               `json:"version"`
	Description         string               `json:"description,omitempty"`
	Category            string               `json:"category,omitempty"`
	EntryHint           string               `json:"entryHint,omitempty"`
	DefaultInstalled    bool                 `json:"defaultInstalled,omitempty"`
	Author              string               `json:"author,omitempty"`
	License             string               `json:"license,omitempty"`
	Source              string               `json:"source"`
	State               string               `json:"state"`
	Enabled             bool                 `json:"enabled"`
	Error               string               `json:"error,omitempty"`
	Capabilities        []string             `json:"capabilities"`
	Declared            []string             `json:"declaredCapabilities"`
	Slots               []string             `json:"slots"`
	HostVersions        []string             `json:"hostVersions"`
	// APIVersion is the version this plugin's own manifest declares. The list
	// response advertises the newest API the host implements separately, so a v1
	// plugin keeps reporting 1 no matter which host build reads it.
	APIVersion  int  `json:"apiVersion"`
	Compatible  bool `json:"compatible"`
	HasSettings bool `json:"hasSettings"`
	// Entry is the manifest entry, which the renderer needs to load the module.
	Entry                  Entry    `json:"entry"`
	ExecutionMode          string   `json:"executionMode,omitempty"`
	Upstream               string   `json:"upstream,omitempty"`
	PrivilegedCapabilities []string `json:"privilegedCapabilities,omitempty"`
	HasNotice              bool     `json:"hasNotice,omitempty"`
	PluginUpstream
	InstalledAt string `json:"installedAt,omitempty"`
	UpdatedAt   string `json:"updatedAt,omitempty"`
	// Revision increments on every install, update, enable or rollback so the
	// renderer and core agree on which activation instance reports ready/error.
	Revision int64 `json:"revision,omitempty"`
	// Desired is the user's enabled intent, which survives a restart. Enabled is
	// true only while this process has granted the plugin a live token; a plugin
	// can be desired and not yet live before a renderer adopts it.
	Desired bool `json:"desired"`
	// Forced records that the user enabled a plugin whose host version was not
	// declared in hostVersions.
	Forced bool `json:"forced,omitempty"`
	// Official marks a bundled plugin whose installed content still matches the
	// compiled allowlist.
	Official bool `json:"official,omitempty"`
	// Contributes repeats the manifest's declarative contributions so the
	// renderer can render commands, entries and settings without activating.
	Contributes *ManifestContributes `json:"contributes,omitempty"`
	// ActivationEvents repeats the manifest's declared activation events.
	ActivationEvents []string `json:"activationEvents,omitempty"`
	// Restorable marks a bundled plugin the user uninstalled. It is not
	// installed, holds no files and is not running; it appears in the list only
	// so the page can offer to restore the embedded copy. Nothing is released
	// automatically.
	Restorable bool `json:"restorable,omitempty"`
	// Token is only filled in the enable response, for the renderer that is about
	// to load this plugin. The list never carries it.
	Token string `json:"token,omitempty"`
}

// entry holds the installed manifest, grants, runtime state and integrity baseline.
type entry struct {
	manifest         Manifest
	grants           Grants
	declared         []string
	source           string
	dir              string
	state            string
	errText          string
	enabled          bool
	forced           bool
	updated          time.Time
	installed        time.Time
	installDigest    string
	officialManifest []byte
	revision         int64
	pendingUpdate    *updateTransaction
	uninstalling     bool
	uninstallFailed  bool
	safeModeBlocked  bool
}

type Manager struct {
	db      *sql.DB
	safe    func() bool
	dataDir string
	// dataRoot is the os.Root handle over dataDir held for the manager's
	// lifetime. Every blob path operation opens its sub-roots from this FD, so
	// an attacker who swaps dataDir's path for a symlink at runtime cannot
	// redirect the storage: the handle keeps pointing at the verified directory
	// the manager opened at startup.
	dataRoot *os.Root
	host     string
	platform string
	core     Core
	vault    *credentials.Vault
	bundled  func() (map[string]map[string][]byte, error)
	now      func() time.Time
	gates    []EnableGate

	officialDigests     OfficialDigests
	officialDigestSets  OfficialDigestSets
	officialCatalogFunc func() []OfficialCatalogEntry
	officialCatalogByID map[string]OfficialCatalogEntry
	officialKeys        map[string]ed25519.PublicKey
	// officialSet holds the embedded allowlist loaded once; the atomic pointer
	// lets a test-supplied loader be invalidated without recreating the manager.
	officialSet atomic.Pointer[officialDigestSet]
	updater     *pluginUpdater
	views       map[string]map[string]*browserView
	commands    map[string]command
	// sessionWatches counts, per plugin, how many of its own handles watch each
	// session. The plugin layer forwards only the first and last reference, so
	// the official stream follows the plugin's real interest rather than the
	// number of panes it happens to have open. The matching Gen maps record the
	// KAP subscription generation each count was taken against, so a lease left
	// behind by a generation that has since been replaced is never mistaken for
	// one still held by the live subscription.
	sessionWatches        map[string]map[string]int
	sessionAgentWatches   map[string]map[string]map[string]int
	taskWatches           map[string]map[pluginTaskWatchKey]int
	sessionWatchGens      map[string]map[string]uint64
	sessionAgentWatchGens map[string]map[string]map[string]uint64
	taskWatchGens         map[string]map[pluginTaskWatchKey]uint64
	inflightSeq           uint64
	inflightCancels       map[string]map[uint64]context.CancelFunc
	revisionSeq           int64
	// sessionWatchMu serializes the whole observe-then-forward transition. It is
	// separate from m.mu because the forward itself is a core call, and it is
	// what keeps two panes opening on one session from both believing they are
	// the first holder: the second one reads the rolled-back count, not a count
	// the first one is about to undo.
	sessionWatchMu sync.Mutex
	// stopPluginWork is the hook that ends background work a plugin started
	// outside this package (a planner thread, for instance). It is a function so
	// the plugin host does not have to import the engine it is stopping.
	stopPluginWork func(ctx context.Context, id string) error
	onPluginStop   func(ctx context.Context, id string, reason StopReason) error
	onPluginStart  func(ctx context.Context, id string)
	onUninstall    func(ctx context.Context, id string, deleteData bool) error
	onChange       func()
	onUpdateCheck  func()

	// devWatches tracks running local-plugin source watchers. The dedicated
	// mutex serializes the registry itself; the watcher goroutines take m.mu
	// only to read entries and installMu inside the reload commit.
	devWatchMu sync.Mutex
	devWatches map[string]*devWatch

	// notifierSendMu guards the in-flight notifier send registry. A concurrent
	// send that loses a dedupe-key claim waits on the first request's outcome
	// instead of answering a success the first send has not confirmed.
	notifierSendMu       sync.Mutex
	notifierSendInFlight map[string]*notifierSendWait
	// notifierSendSeq hands every waiting request a unique slot key so two
	// concurrent senders for the same dedupe key cannot collide inside the
	// registry.
	notifierSendSeq uint64

	installMu     sync.Mutex
	dataMu        sync.RWMutex
	blobMu        sync.Mutex
	leaseMu       sync.Mutex
	activeLeases  map[string]map[string]activeLeaseRef
	mu            sync.Mutex
	entries       map[string]*entry
	order         []string
	tokens        map[string]string
	staged        map[string]stagedBatch
	activitySweep atomic.Int64
	lookup        *net.Resolver
	closed        bool
	closedFlag    atomic.Bool
}

// New builds the plugin host. A missing data directory is not fatal: the manager
// then serves an empty list and refuses installs, which keeps a headless test or
// a degraded start usable instead of failing the whole core.
func New(db *sql.DB, safe func() bool, options ...Option) (*Manager, error) {
	if db == nil {
		return nil, errors.New("plugins requires a database")
	}
	if safe == nil {
		safe = func() bool { return false }
	}
	opts := Options{}
	for _, option := range options {
		option(&opts)
	}
	if opts.Now == nil {
		opts.Now = func() time.Time { return time.Now().UTC() }
	}
	if err := migrate(db); err != nil {
		return nil, err
	}
	activityNow := opts.Now()
	if err := pruneActivity(context.Background(), db, activityNow); err != nil {
		return nil, err
	}
	officialKeys := make(map[string]ed25519.PublicKey)
	for k, v := range opts.OfficialKeys {
		officialKeys[k] = v
	}
	for k, v := range opts.Updater.OfficialKeys {
		officialKeys[k] = v
	}
	var upd *pluginUpdater
	if opts.Updater.CoreVersion != "" || opts.Updater.Repo != "" || opts.Updater.ReleaseBaseURL != "" || opts.Updater.MirrorReleaseBaseURL != "" || len(officialKeys) > 0 {
		upd = newPluginUpdater(opts.Updater)
	}
	manager := &Manager{
		platform:             runtime.GOOS,
		db:                   db,
		safe:                 safe,
		dataDir:              opts.DataDir,
		host:                 opts.HostVersion,
		core:                 opts.Core,
		vault:                opts.Vault,
		bundled:              opts.Bundled,
		officialDigests:      opts.Official,
		officialDigestSets:   opts.OfficialSets,
		officialCatalogFunc:  opts.OfficialCatalog,
		officialKeys:         officialKeys,
		updater:              upd,
		stopPluginWork:       opts.StopPluginWork,
		views:                map[string]map[string]*browserView{},
		commands:             map[string]command{},
		sessionWatches:       map[string]map[string]int{},
		sessionWatchGens:     map[string]map[string]uint64{},
		devWatches:           map[string]*devWatch{},
		notifierSendInFlight: map[string]*notifierSendWait{},
		activeLeases:         map[string]map[string]activeLeaseRef{},
		now:                  opts.Now,
		entries:              make(map[string]*entry),
		tokens:               make(map[string]string),
		lookup:               opts.Resolver,
	}
	manager.officialCatalogByID = make(map[string]OfficialCatalogEntry)
	for _, item := range manager.OfficialCatalogEntries() {
		manager.officialCatalogByID[item.ID] = item
	}
	manager.activitySweep.Store(activityNow.Unix())
	// The data directory is the root every plugin file path is built from; a
	// symlink there would make every later Lstat-chain check verify a target the
	// user never approved. Only a real directory owned at this path is accepted,
	// and its handle stays open so every later operation resolves inside the
	// verified directory even if the path itself is replaced at runtime.
	if strings.TrimSpace(opts.DataDir) != "" {
		info, err := os.Lstat(opts.DataDir)
		if err != nil || info.Mode()&os.ModeSymlink != 0 || !info.IsDir() {
			return nil, fmt.Errorf("插件数据目录不可用：%s", opts.DataDir)
		}
		root, openErr := os.OpenRoot(opts.DataDir)
		if openErr != nil {
			return nil, fmt.Errorf("插件数据目录无法锁定：%s", opts.DataDir)
		}
		manager.dataRoot = root
	}
	if err := manager.load(); err != nil {
		return nil, err
	}
	manager.EnforceSafeMode()
	manager.recoverStagedBlobDirs()
	return manager, nil
}

// UseCore and UseVault attach the App instances after construction, because the
// core builds plugins before the native service and the vault exist. Passing
// them here keeps a single instance per App instead of a package global.
func (m *Manager) UseCore(core Core) {
	m.mu.Lock()
	m.core = core
	m.mu.Unlock()
}

func (m *Manager) UseVault(vault *credentials.Vault) {
	m.mu.Lock()
	m.vault = vault
	m.mu.Unlock()
}

// UseStopPluginWork attaches the background-work hook after construction, for
// the same reason as UseCore: the planner exists only once the native service
// has been built, which happens after the plugin host.
func (m *Manager) UseStopPluginWork(stop func(ctx context.Context, id string) error) {
	m.mu.Lock()
	m.stopPluginWork = stop
	m.mu.Unlock()
}

// UseEnableGate registers a gate after construction for the same reason as
// UseCore: the migration services need the data directory and the store, which
// the server knows only once the manager exists. Gates accumulate; an enable is
// refused with the first non-empty answer.
func (m *Manager) UseEnableGate(gate EnableGate) {
	if gate == nil {
		return
	}
	m.mu.Lock()
	m.gates = append(m.gates, gate)
	m.mu.Unlock()
}

// UseOnChange registers a callback fired after plugin runtime states change.
func (m *Manager) UseOnChange(fn func()) {
	m.mu.Lock()
	m.onChange = fn
	m.mu.Unlock()
}

// UseOnUpdateCheck registers a callback fired after an online plugin update check completes.
func (m *Manager) UseOnUpdateCheck(fn func()) {
	m.mu.Lock()
	m.onUpdateCheck = fn
	m.mu.Unlock()
}

// UseOnUninstall registers a hook invoked when a plugin is uninstalled.
func (m *Manager) UseOnUninstall(fn func(ctx context.Context, id string, deleteData bool) error) {
	m.mu.Lock()
	m.onUninstall = fn
	m.mu.Unlock()
}

// RecordActivity appends an audited plugin activity row for host-driven actions.
func (m *Manager) RecordActivity(ctx context.Context, pluginID, kind, detail string) {
	if pluginID == "" {
		return
	}
	if kind == "" {
		kind = ActivitySession
	}
	m.sweepActivity(ctx)
	_ = recordActivity(ctx, m.db, pluginID, kind, detail, m.now())
}

func (m *Manager) notifyChange() {
	m.mu.Lock()
	fn := m.onChange
	m.mu.Unlock()
	if fn != nil {
		fn()
	}
}

func (m *Manager) notifyUpdateCheck() {
	m.mu.Lock()
	fn := m.onUpdateCheck
	m.mu.Unlock()
	if fn != nil {
		fn()
	}
}

func (m *Manager) SetHostVersion(version string) {
	m.mu.Lock()
	m.host = version
	m.mu.Unlock()
}

// DataDir reports the plugin root this manager owns. The renderer needs it to
// build asset URLs, and two managers in one process must report different roots.
func (m *Manager) DataDir() string { return m.dataDir }

func (m *Manager) bundledFiles() (map[string]map[string][]byte, error) {
	m.mu.Lock()
	load := m.bundled
	m.mu.Unlock()
	if load == nil {
		return nil, nil
	}
	return load()
}

func (m *Manager) ReleaseBundledOnStartup(ctx context.Context) error {
	files, err := m.bundledFiles()
	if err != nil || len(files) == 0 {
		return err
	}
	return m.ReleaseBundled(ctx, files)
}

func (m *Manager) pluginsDir() string {
	if m.dataDir == "" {
		return ""
	}
	return filepath.Join(m.dataDir, "plugins")
}

func (m *Manager) snapshot() []Plugin {
	m.mu.Lock()
	items := make([]entry, 0, len(m.order))
	host := m.host
	installed := make(map[string]bool, len(m.order))
	for _, id := range m.order {
		item := m.entries[id]
		if item == nil {
			continue
		}
		installed[id] = true
		items = append(items, *item)
	}
	m.mu.Unlock()
	out := make([]Plugin, 0, len(items))
	for _, item := range items {
		out = append(out, m.present(item, host))
	}
	// Restorable entries need the embedded set and the tombstone rows, and both
	// involve work that takes the same lock (or does DB I/O). They are assembled
	// after the entries snapshot so a list call cannot deadlock on itself.
	out = append(out, m.restorable(installed)...)
	sort.SliceStable(out, func(i, j int) bool { return out[i].ID < out[j].ID })
	return out
}

// restorable reports bundled plugins the user uninstalled. A tombstone is the
// only record left, so the entry carries no capabilities and no entry point:
// restoring re-releases the embedded copy and the consent step happens again.
func (m *Manager) restorable(installed map[string]bool) []Plugin {
	bundled, err := m.bundledFiles()
	if err != nil || len(bundled) == 0 {
		return nil
	}
	records, err := loadRecords(context.Background(), m.db)
	if err != nil {
		return nil
	}
	var out []Plugin
	for _, item := range records {
		if !item.tombstone || item.state != StateUninstall {
			continue
		}
		if _, ok := bundled[item.id]; !ok || installed[item.id] {
			continue
		}
		meta := m.officialCatalogEntry(item.id)
		out = append(out, Plugin{
			Category:         meta.Category,
			EntryHint:        meta.EntryHint,
			DefaultInstalled: meta.DefaultInstalled,
			ID:               item.id,
			Name:             item.name,
			Version:          item.version,
			Source:           SourceBundled,
			State:            StateUninstall,
			Enabled:          false,
			Capabilities:     []string{},
			Declared:         []string{},
			Slots:            []string{},
			HostVersions:     []string{},
			Restorable:       true,
			UpdatedAt:        m.now().UTC().Format(time.RFC3339),
		})
	}
	return out
}

func (m *Manager) effectiveGrants(item entry) Grants {
	if !item.grants.hasPrivileged() || m.privilegeIntact(item) {
		return item.grants
	}
	return item.grants.WithoutPrivileged()
}

func (m *Manager) present(item entry, host string) Plugin {
	official := m.officialForEntry(item, nil)
	grants := item.grants
	if item.source == SourceBundled {
		if !official {
			grants = grants.WithoutPrivileged()
		}
	} else {
		grants = m.effectiveGrants(item)
	}
	meta := m.officialCatalogEntry(item.manifest.ID)
	privileged := privilegedNames(item.declared)
	for _, name := range privilegedNames(item.grants.Names()) {
		if !contains(privileged, name) {
			privileged = append(privileged, name)
		}
	}
	sort.Strings(privileged)
	plugin := Plugin{
		Category:         meta.Category,
		EntryHint:        meta.EntryHint,
		DefaultInstalled: meta.DefaultInstalled,
		ID:               item.manifest.ID,
		Name:             item.manifest.Name,
		Version:          item.manifest.Version,
		Description:      item.manifest.Description,
		Author:           item.manifest.Author,
		License:          item.manifest.License,
		Source:           item.source,
		State:            item.state,
		Enabled:          item.state == StateEnabled,
		Desired:          item.enabled,
		Forced:           item.forced,
		Error:            item.errText,
		Capabilities:     grants.Names(),
		Declared:         append([]string(nil), item.declared...),
		Official:         official,
		Slots:            grantedSlots(grants),
		HostVersions:     append([]string(nil), item.manifest.HostVersions...),
		APIVersion:       item.manifest.APIVersion,
		Compatible:       hostCompatible(item.manifest, host),
		HasSettings: item.manifest.Entry.Settings != "" ||
			(item.manifest.ExecutionMode == ExecutionModeSandbox && item.manifest.Entry.Frame != "" && grants.Has(CapUISettings)) ||
			(item.manifest.Contributes != nil && item.manifest.Contributes.SettingsSchema != nil && (len(item.manifest.Contributes.SettingsSchema.Fields) > 0 || len(item.manifest.Contributes.SettingsSchema.Properties) > 0)),
		Entry:                  item.manifest.Entry,
		ExecutionMode:          item.manifest.ExecutionMode,
		Contributes:            item.manifest.Contributes,
		ActivationEvents:       append([]string(nil), item.manifest.ActivationEvents...),
		Upstream:               upstreamLabel(item.manifest),
		PluginUpstream:         item.manifest.upstreamMetadata(),
		PrivilegedCapabilities: privileged,
		PlatformLimitations:    pluginPlatformLimitations(m.platform, item.declared, item.manifest.ExecutionMode),
		HasNotice:              hasNotice(item.dir),
		UpdatedAt:              item.updated.String(),
		Revision:               item.revision,
	}
	if !item.installed.IsZero() {
		plugin.InstalledAt = item.installed.String()
	}
	return plugin
}

func upstreamLabel(manifest Manifest) string {
	if manifest.Upstream == nil {
		return ""
	}
	parts := []string{}
	if manifest.Upstream.Repo != "" {
		parts = append(parts, manifest.Upstream.Repo)
	}
	if manifest.Upstream.Commit != "" {
		parts = append(parts, manifest.Upstream.Commit)
	}
	if manifest.Upstream.License != "" {
		parts = append(parts, manifest.Upstream.License)
	}
	return strings.Join(parts, " · ")
}

func grantedSlots(grants Grants) []string {
	slots := []string{}
	for _, slot := range []string{"sidebar", "settings", "thinking", "message", "entry", "sidebar-nav", "main-area", "right-panel", "layout", "floating", "settings-slot", "composer-toolbar"} {
		if grants.AllowsSlot(slot) {
			slots = append(slots, slot)
		}
	}
	return slots
}

// compatible reports the version gate. An unknown host version (a build without
// one, or a test) does not block a plugin: the gate protects users from
// unverified hosts, and refusing everything would make the feature unusable in a
// developer build. A known version that is not declared is a real mismatch.
func (m *Manager) compatible(manifest Manifest) bool {
	return hostCompatible(manifest, m.host)
}

func hostCompatible(manifest Manifest, host string) bool {
	host = strings.TrimSpace(host)
	if host == "" {
		return true
	}
	return manifest.HostVersionSupported(host)
}

// List returns every install in a stable order.
func (m *Manager) List() []Plugin { return m.snapshot() }

// Get returns one install.
func (m *Manager) Get(id string) (Plugin, bool) {
	m.mu.Lock()
	item, ok := m.entries[id]
	if !ok {
		m.mu.Unlock()
		return Plugin{}, false
	}
	snapshot, host := *item, m.host
	m.mu.Unlock()
	return m.present(snapshot, host), true
}

// GrantsFor returns the effective capabilities of an enabled plugin.
func (m *Manager) GrantsFor(id string) (Grants, bool) {
	m.mu.Lock()
	item, ok := m.entries[id]
	if !ok || item.state != StateEnabled {
		m.mu.Unlock()
		return Grants{}, false
	}
	snapshot := *item
	m.mu.Unlock()
	return m.effectiveGrants(snapshot), true
}

// TokenOwner resolves the plugin a token belongs to. The dedicated action route
// uses it so a plugin cannot even name another plugin: its identity comes from
// the token, not from the URL.
func (m *Manager) TokenOwner(token string) (string, bool) {
	if token == "" {
		return "", false
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	for id, current := range m.tokens {
		if subtleEqual(current, token) {
			return id, true
		}
	}
	return "", false
}

// Token issues the renderer identity token for an enabled plugin. The token is
// generated per enable, kept in memory only, and never written to the database or
// an activity row; it dies with the manager.
func (m *Manager) Token(id string) (string, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	item, ok := m.entries[id]
	if !ok {
		return "", apiError(http.StatusNotFound, "PLUGIN_NOT_FOUND", "插件未安装")
	}
	if m.safe() {
		return "", apiError(http.StatusConflict, "SAFE_MODE", "安全模式已阻止插件运行")
	}
	if item.uninstalling {
		return "", apiError(http.StatusConflict, "PLUGIN_UNINSTALL_IN_PROGRESS", "插件正在卸载，无法获取令牌")
	}
	if item.uninstallFailed {
		return "", apiError(http.StatusConflict, "PLUGIN_UNINSTALL_FAILED", "插件文件已移除但卸载记录未落盘，请重试卸载")
	}
	if item.state != StateEnabled {
		return "", apiError(http.StatusConflict, "PLUGIN_DISABLED", "插件未启用")
	}
	if token, ok := m.tokens[id]; ok {
		return token, nil
	}
	if len(m.tokens) >= rendererTokenLimit {
		return "", apiError(http.StatusTooManyRequests, "PLUGIN_TOKEN_LIMIT", "同时启用的插件过多")
	}
	token, err := newToken()
	if err != nil {
		return "", apiError(http.StatusInternalServerError, "PLUGIN_TOKEN", "无法生成插件身份令牌")
	}
	m.tokens[id] = token
	return token, nil
}

// Verify reports whether a renderer-supplied token belongs to the plugin it
// claims. A token from another plugin, another App or an earlier enable fails,
// which is what makes the identity per-instance rather than global.
func (m *Manager) Verify(id, token string) bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	current, ok := m.tokens[id]
	if !ok || token == "" || current == "" {
		return false
	}
	return subtleEqual(current, token)
}

func subtleEqual(a, b string) bool {
	if len(a) != len(b) {
		return false
	}
	var diff byte
	for i := 0; i < len(a); i++ {
		diff |= a[i] ^ b[i]
	}
	return diff == 0
}

func newToken() (string, error) {
	var raw [32]byte
	if _, err := rand.Read(raw[:]); err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString(raw[:]), nil
}

func (m *Manager) enabled(id string) bool {
	m.mu.Lock()
	defer m.mu.Unlock()
	item, ok := m.entries[id]
	return ok && item.state == StateEnabled
}

// Enable turns a plugin on after re-checking the version gate, the safe mode and
// the files on disk. Every refusal leaves a reason the page can show.
// Enable turns a plugin on. A host version outside hostVersions is refused unless
// force is set, which the page only sends after the user confirms the warning.
func (m *Manager) Enable(ctx context.Context, id string) (Plugin, error) {
	m.installMu.Lock()
	defer m.installMu.Unlock()
	return m.enable(ctx, id, false)
}

// ForceEnable is the explicit override for a plugin the current host version did
// not declare. It is deliberately a separate call so the default path can never
// be reached by accident.
func (m *Manager) ForceEnable(ctx context.Context, id string) (Plugin, error) {
	m.installMu.Lock()
	defer m.installMu.Unlock()
	return m.enable(ctx, id, true)
}

func (m *Manager) enable(ctx context.Context, id string, force bool) (Plugin, error) {
	m.mu.Lock()
	item, ok := m.entries[id]
	if !ok {
		m.mu.Unlock()
		return Plugin{}, apiError(http.StatusNotFound, "PLUGIN_NOT_FOUND", "插件未安装")
	}
	if m.closed {
		m.mu.Unlock()
		return Plugin{}, apiError(http.StatusConflict, "MANAGER_CLOSED", "插件管理器已关闭")
	}
	if item.uninstalling {
		m.mu.Unlock()
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UNINSTALL_IN_PROGRESS", "插件正在卸载，无法启用")
	}
	if item.uninstallFailed {
		m.mu.Unlock()
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_UNINSTALL_FAILED", "插件文件已移除但卸载记录未落盘，请重试卸载")
	}
	if item.pendingUpdate.blocksEnable() {
		m.mu.Unlock()
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_INSTALL_RECOVERY_PENDING", "插件仍在等待回滚，请重启完成恢复后再启用")
	}
	if item.state == StateEnabled && !m.safe() {
		snapshot, host := *item, m.host
		m.mu.Unlock()
		return m.present(snapshot, host), nil
	}
	safe := m.safe()
	manifest, dir, host := item.manifest, item.dir, m.host
	m.mu.Unlock()

	now := m.now()
	if safe {
		m.fail(ctx, id, StateBlocked, "安全模式已阻止插件启动。", ActivitySafeMode, now)
		return m.Get2(id), apiError(http.StatusConflict, "SAFE_MODE", "安全模式已阻止插件启动")
	}
	if !hostCompatible(manifest, host) && !force {
		message := fmt.Sprintf("未在此宿主版本（%s）验证，已拒绝启用。确认风险后可强制启用。", host)
		m.fail(ctx, id, StateIncompat, message, ActivityVersion, now)
		return m.Get2(id), apiError(http.StatusConflict, "PLUGIN_INCOMPATIBLE", message)
	}
	if err := manifest.ValidateFiles(dir); err != nil {
		message := redact.Text(err.Error())
		m.fail(ctx, id, StateCorrupt, message, ActivityCorrupt, now)
		return m.Get2(id), apiError(http.StatusConflict, "PLUGIN_FILES_INVALID", message)
	}

	if code, message := m.checkEnableGates(ctx, id); code != "" {
		m.fail(ctx, id, StateBlocked, message, ActivityBlocked, now)
		return m.Get2(id), apiError(http.StatusConflict, code, message)
	}

	m.mu.Lock()
	if m.closed {
		m.mu.Unlock()
		return Plugin{}, m.closedError()
	}
	if m.entries[id] != item || item.uninstalling || item.uninstallFailed {
		m.mu.Unlock()
		return Plugin{}, apiError(http.StatusConflict, "PLUGIN_INSTALL_CHANGED", "插件安装已变更，请重试")
	}
	if m.safe() {
		m.mu.Unlock()
		m.fail(ctx, id, StateBlocked, "安全模式已阻止插件启动。", ActivitySafeMode, m.now())
		return m.Get2(id), apiError(http.StatusConflict, "SAFE_MODE", "安全模式已阻止插件启动")
	}
	item.state = StateEnabled
	item.errText = ""
	item.enabled = true
	item.forced = force && !m.compatible(manifest)
	item.updated = now
	item.revision = m.nextRevisionLocked()
	item.safeModeBlocked = false
	token, tokenErr := m.issueTokenLocked(id)
	if tokenErr == nil {
		m.registerDeclarativeCommandsLocked(item)
	}
	snapshot, host := *item, m.host
	m.mu.Unlock()

	if tokenErr != nil {
		m.fail(ctx, id, StateFaulted, "无法生成插件身份令牌。", ActivityError, now)
		return m.Get2(id), apiError(http.StatusInternalServerError, "PLUGIN_TOKEN", "无法生成插件身份令牌")
	}
	if err := setState(ctx, m.db, id, StateEnabled, true, "", now); err != nil {
		m.mu.Lock()
		item.state = StateDisabled
		item.enabled = false
		delete(m.tokens, id)
		m.mu.Unlock()
		m.releaseCommands(id)
		return m.Get2(id), apiError(http.StatusInternalServerError, "PLUGIN_STATE_UNAVAILABLE", "无法保存插件状态")
	}
	_ = recordActivity(ctx, m.db, id, ActivityEnable, "插件已启用", now)
	plugin := m.present(snapshot, host)
	plugin.Token = token
	m.notifyPluginStart(ctx, id, snapshot.revision)
	m.notifyChange()
	return plugin, nil
}

func (m *Manager) checkEnableGates(ctx context.Context, id string) (string, string) {
	m.mu.Lock()
	gates := append([]EnableGate(nil), m.gates...)
	m.mu.Unlock()
	for _, gate := range gates {
		if code, message := gate.CheckEnable(ctx, id); code != "" {
			return code, message
		}
	}
	return "", ""
}

func (m *Manager) nextRevisionLocked() int64 {
	m.revisionSeq++
	return m.revisionSeq
}

func (m *Manager) issueTokenLocked(id string) (string, error) {
	if token, ok := m.tokens[id]; ok {
		return token, nil
	}
	token, err := newToken()
	if err != nil {
		return "", err
	}
	m.tokens[id] = token
	return token, nil
}

// Get2 is Get without the comma-ok, for the paths that just refused an action
// and want to report the resulting state.
func (m *Manager) Get2(id string) Plugin {
	plugin, _ := m.Get(id)
	return plugin
}

func (m *Manager) ensureActiveWrite(id, token, source, installDigest string) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.closed {
		return m.closedError()
	}
	live, ok := m.entries[id]
	if !ok {
		return apiError(http.StatusNotFound, "PLUGIN_NOT_FOUND", "插件未安装")
	}
	if live.uninstalling || live.state != StateEnabled {
		return apiError(http.StatusConflict, "PLUGIN_DISABLED", "插件未启用")
	}
	if token == "" || !subtleEqual(m.tokens[id], token) {
		return apiError(http.StatusUnauthorized, "PLUGIN_IDENTITY_REJECTED", "插件身份令牌无效")
	}
	if live.source != source {
		return apiError(http.StatusConflict, "PLUGIN_STATE_CHANGED", "插件安装来源已变化，请重试")
	}
	if installDigest != "" && live.installDigest != installDigest {
		return privilegeDenied()
	}
	return nil
}

func mustJSON(value any) []byte {
	data, err := json.Marshal(value)
	if err != nil {
		return []byte("{}")
	}
	return data
}

func removeString(list []string, value string) []string {
	out := make([]string, 0, len(list))
	for _, item := range list {
		if item != value {
			out = append(out, item)
		}
	}
	return out
}

// Close drops every token and stops the host. A call after Close is refused so a
// shut-down App cannot be driven through a stale reference.
func (m *Manager) Close() error {
	m.mu.Lock()
	if m.closed {
		m.mu.Unlock()
		return nil
	}
	m.closed = true
	m.closedFlag.Store(true)
	if m.updater != nil {
		m.updater.close()
	}
	// Shutdown releases live resources but preserves the user's enable intent, so
	// the next renderer can adopt the plugin without the user re-enabling it.
	//
	// Everything the write-back needs is copied here: the entries map can lose
	// keys to a concurrent Uninstall and every entry field is mutable under this
	// lock, so iterating m.entries after the unlock reads memory another
	// goroutine may be rewriting or deleting.
	stopped := make([]record, 0, len(m.entries))
	wasEnabled := make([]string, 0, len(m.entries))
	for id, item := range m.entries {
		if item.state == StateEnabled {
			item.state = StateDisabled
			item.safeModeBlocked = false
			wasEnabled = append(wasEnabled, id)
		}
		stopped = append(stopped, record{
			id:      id,
			state:   item.state,
			desired: item.enabled,
			err:     item.errText,
		})
	}
	m.tokens = make(map[string]string)
	m.views = map[string]map[string]*browserView{}
	m.commands = map[string]command{}
	if m.dataRoot != nil {
		_ = m.dataRoot.Close()
		m.dataRoot = nil
	}
	// Session subscriptions are collected before the map is cleared: shutdown
	// must not leave an official event stream open to a plugin that no longer
	// exists in this process.
	watchers := m.watcherOwnersLocked()
	m.mu.Unlock()
	// Stop dev watches after releasing m.mu so StartDevWatch (which holds
	// devWatchMu without acquiring m.mu) can never deadlock against Close.
	m.stopAllDevWatches()
	ctx := context.Background()
	var failures []string
	for id := range watchers {
		if err := m.releaseSessionWatches(ctx, id); err != nil {
			failures = append(failures, id+": "+err.Error())
		}
	}
	if err := m.releaseAllLeases(ctx); err != nil {
		failures = append(failures, "leases: "+err.Error())
	}
	// A plugin that was streaming or waiting for approval must not keep a
	// generator alive after the core has shut down; the threads are marked
	// stopped and their history stays.
	for _, id := range wasEnabled {
		if err := m.stopWorkWithReason(ctx, id, StopReasonShutdown); err != nil {
			failures = append(failures, id+": "+err.Error())
		}
	}
	for _, item := range stopped {
		// desired stays as recorded: it is what the user asked for, not what this
		// process managed to keep running.
		if err := setState(ctx, m.db, item.id, item.state, item.desired, item.err, m.now()); err != nil {
			failures = append(failures, err.Error())
		}
	}
	if len(failures) > 0 {
		return errors.New("plugin shutdown incomplete: " + strings.Join(failures, "; "))
	}
	return nil
}

func (m *Manager) closedError() error {
	return apiError(http.StatusConflict, "MANAGER_CLOSED", "插件管理器已关闭")
}

// Health is the summary the core health endpoint shows.
func (m *Manager) Health(ctx context.Context) map[string]any {
	plugins := m.snapshot()
	enabled, faulted := 0, 0
	errs := []string{}
	for _, plugin := range plugins {
		if plugin.Enabled {
			enabled++
		}
		switch plugin.State {
		case StateFaulted, StateCorrupt, StateIncompat, StateBlocked:
			faulted++
			if plugin.Error != "" {
				errs = append(errs, plugin.ID+": "+plugin.Error)
			}
		}
	}
	return map[string]any{
		"status":      "OK",
		"safeMode":    m.safe(),
		"total":       len(plugins),
		"enabled":     enabled,
		"faulted":     faulted,
		"hostVersion": m.host,
		"mode":        "LOCAL_TRUSTED_RENDERER",
		"errors":      errs,
	}
}

func (m *Manager) Register(mux *http.ServeMux) {
	if mux == nil {
		return
	}
	mux.HandleFunc("GET "+APIPrefix+"/plugins", m.handleList)
	mux.HandleFunc("GET "+APIPrefix+"/plugins/health", m.handleHealth)
	mux.HandleFunc("GET "+APIPrefix+"/plugins/updates", m.handleUpdateStatus)
	mux.HandleFunc("POST "+APIPrefix+"/plugins/updates/check", m.handleUpdateCheck)
	m.registerLocalRoutes(mux)
	// Bundled plugins can be restored after the user uninstalled them, and an
	// unverified host version can be overridden with an explicit confirmation.
	mux.HandleFunc("POST "+APIPrefix+"/plugins/{id}/restore", m.handleRestore)
	mux.HandleFunc("POST "+APIPrefix+"/plugins/{id}/force-enable", m.handleForceEnable)
	mux.HandleFunc("POST "+APIPrefix+"/plugins/{id}/update", m.handleUpdateApply)
	// Alias the update route under an install name: a catalog plugin that is not
	// installed yet is installed through the same signed-channel entry point.
	mux.HandleFunc("POST "+APIPrefix+"/plugins/{id}/install-official", m.handleUpdateApply)
	mux.HandleFunc("GET "+APIPrefix+"/plugins/dev-watch", m.handleDevWatchList)
	mux.HandleFunc("POST "+APIPrefix+"/plugins/{id}/dev-watch", m.handleDevWatchStart)
	mux.HandleFunc("DELETE "+APIPrefix+"/plugins/{id}/dev-watch", m.handleDevWatchStop)
	// The plugin runtime calls this route with its token in the body. The host
	// bridge only forwards a fixed header allowlist, so a token header would not
	// reach the core; identifying the plugin by its token is also the stronger
	// design, because the URL cannot name a plugin at all.
	mux.HandleFunc("POST "+APIPrefix+"/plugin-runtime/{action}", m.handleRuntime)
	mux.HandleFunc("GET "+APIPrefix+"/plugins/{id}", m.handleGet)
	mux.HandleFunc("GET "+APIPrefix+"/plugins/{id}/legal", m.handleLegal)
	mux.HandleFunc("POST "+APIPrefix+"/plugins/{id}/enable", m.handleEnable)
	mux.HandleFunc("POST "+APIPrefix+"/plugins/{id}/disable", m.handleDisable)
	mux.HandleFunc("POST "+APIPrefix+"/plugins/{id}/uninstall", m.handleUninstall)
	mux.HandleFunc("POST "+APIPrefix+"/plugins/{id}/action/{action}", m.handleAction)
	mux.HandleFunc("GET "+APIPrefix+"/plugins/{id}/activity", m.handleActivity)
	// The runtime asks for its token when it adopts a plugin enabled before this
	// renderer existed, and loads the module from the plugin's own directory.
	mux.HandleFunc("POST "+APIPrefix+"/plugins/{id}/token", m.handleToken)
	mux.HandleFunc("GET "+APIPrefix+"/plugins/{id}/assets/{file...}", m.handleAssets)
}

func (m *Manager) handleList(w http.ResponseWriter, r *http.Request) {
	plugins := m.snapshot()
	if m.platformFor(r.Context()) != m.platform {
		for index := range plugins {
			plugins[index] = m.pluginFor(r.Context(), plugins[index])
		}
	}
	coreVersion := ""
	if m.updater != nil {
		coreVersion = m.updater.coreVersion
	}
	m.mu.Lock()
	hostVersion := m.host
	m.mu.Unlock()
	httpx.JSON(w, http.StatusOK, map[string]any{
		"items":               plugins,
		"total":               len(plugins),
		"safeMode":            m.safe(),
		"hostVersion":         hostVersion,
		"coreVersion":         coreVersion,
		"coreFeatures":        []string{"session.phase", "models.slashKey"},
		"apiVersion":          APIVersion,
		"platformLimitations": PlatformLimitations(m.platformFor(r.Context())),
	})
}

func (m *Manager) handleHealth(w http.ResponseWriter, r *http.Request) {
	httpx.JSON(w, http.StatusOK, m.Health(r.Context()))
}

// handleRuntime is the endpoint the renderer plugin runtime uses. The body
// carries the identity token and the params; the token decides which plugin is
// acting, so neither the URL nor the params can impersonate another plugin.
func (m *Manager) handleRuntime(w http.ResponseWriter, r *http.Request) {
	action := strings.TrimSpace(r.PathValue("action"))
	if action == "" {
		httpx.Fail(w, http.StatusBadRequest, "PLUGIN_ACTION_REQUIRED", "缺少插件动作名")
		return
	}
	var body struct {
		Token  string          `json:"token"`
		Params json.RawMessage `json:"params,omitempty"`
	}
	if !httpx.Decode(w, r, &body) {
		return
	}
	id, ok := m.TokenOwner(body.Token)
	if !ok {
		httpx.Fail(w, http.StatusUnauthorized, "PLUGIN_IDENTITY_REJECTED", "插件身份令牌无效")
		return
	}
	params := body.Params
	if len(params) == 0 {
		params = json.RawMessage("{}")
	}
	beginInteractiveExtBridgeAction(w, action)
	value, err := m.runAction(r.Context(), id, body.Token, action, params, nil)
	if err != nil {
		fail(w, err)
		return
	}
	httpx.JSON(w, http.StatusOK, map[string]any{"value": value})
}

func (m *Manager) handlePreview(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Root string `json:"root"`
	}
	if !httpx.Decode(w, r, &body) {
		return
	}
	preview, err := m.Preview(r.Context(), body.Root)
	if err != nil {
		fail(w, err)
		return
	}
	httpx.JSON(w, http.StatusOK, preview)
}

func (m *Manager) handleRestore(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	bundled, err := m.bundledFiles()
	if err != nil {
		httpx.Fail(w, http.StatusInternalServerError, "PLUGIN_RESTORE_FAILED", "无法读取预装插件")
		return
	}
	files, ok := bundled[id]
	if !ok {
		httpx.Fail(w, http.StatusNotFound, "PLUGIN_NOT_BUNDLED", "没有这个预装插件")
		return
	}
	plugin, err := m.RestoreBundled(r.Context(), id, files)
	if err != nil {
		fail(w, err)
		return
	}
	httpx.JSON(w, http.StatusOK, m.pluginFor(r.Context(), plugin))
}

func (m *Manager) handleForceEnable(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	var body struct {
		Confirm bool `json:"confirm"`
	}
	if !httpx.Decode(w, r, &body) {
		return
	}
	if !body.Confirm {
		httpx.Fail(w, http.StatusBadRequest, "PLUGIN_FORCE_CONFIRM_REQUIRED", "强制启用前需要明确确认风险")
		return
	}
	plugin, err := m.ForceEnable(r.Context(), id)
	if err != nil {
		fail(w, err)
		return
	}
	httpx.JSON(w, http.StatusOK, m.pluginFor(r.Context(), plugin))
}

func (m *Manager) handleInstall(w http.ResponseWriter, r *http.Request) {
	var request InstallRequest
	if !httpx.Decode(w, r, &request) {
		return
	}
	plugin, err := m.Install(r.Context(), request)
	if err != nil {
		fail(w, err)
		return
	}
	httpx.JSON(w, http.StatusCreated, m.pluginFor(r.Context(), plugin))
}

func (m *Manager) handleGet(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	plugin, ok := m.Get(id)
	if !ok {
		httpx.Fail(w, http.StatusNotFound, "PLUGIN_NOT_FOUND", "插件未安装")
		return
	}
	httpx.JSON(w, http.StatusOK, m.pluginFor(r.Context(), plugin))
}

func (m *Manager) handleEnable(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	plugin, err := m.Enable(r.Context(), id)
	if err != nil {
		plugin = m.Get2(id)
		fail(w, err)
		return
	}
	httpx.JSON(w, http.StatusOK, m.pluginFor(r.Context(), plugin))
}

func (m *Manager) handleDisable(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	if err := m.Disable(r.Context(), id); err != nil {
		fail(w, err)
		return
	}
	httpx.JSON(w, http.StatusOK, m.Get2(id))
}

func (m *Manager) handleUninstall(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	body := &struct {
		DeleteData bool `json:"deleteData"`
	}{}
	if r.ContentLength != 0 {
		if !httpx.Decode(w, r, &body) {
			return
		}
		if body == nil {
			httpx.Fail(w, http.StatusBadRequest, "INVALID_JSON", "卸载参数必须是 JSON 对象")
			return
		}
	}
	if err := m.UninstallWithOptions(r.Context(), id, body.DeleteData); err != nil {
		fail(w, err)
		return
	}
	httpx.JSON(w, http.StatusOK, map[string]any{"id": id, "uninstalled": true})
}

func (m *Manager) sweepActivity(ctx context.Context) {
	now := m.now()
	previous := m.activitySweep.Load()
	if now.Unix()-previous < int64(time.Hour/time.Second) || !m.activitySweep.CompareAndSwap(previous, now.Unix()) {
		return
	}
	if err := pruneActivity(ctx, m.db, now); err != nil {
		m.activitySweep.CompareAndSwap(now.Unix(), previous)
		slog.Warn("plugin activity retention failed", "error", err)
	}
}

func (m *Manager) handleActivity(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	if _, ok := m.Get(id); !ok {
		httpx.Fail(w, http.StatusNotFound, "PLUGIN_NOT_FOUND", "插件未安装")
		return
	}
	offset, limit := httpx.Page(r)
	if limit > 200 {
		limit = 200
	}
	before := int64(0)
	if _, err := fmt.Sscanf(r.URL.Query().Get("before"), "%d", &before); err != nil {
		before = 0
	}
	m.sweepActivity(r.Context())
	items, total, err := loadActivity(r.Context(), m.db, id, before, offset, limit)
	if err != nil {
		httpx.Fail(w, http.StatusInternalServerError, "PLUGIN_ACTIVITY_UNAVAILABLE", "无法读取插件活动记录")
		return
	}
	httpx.JSON(w, http.StatusOK, map[string]any{"items": items, "total": total, "before": before})
}

// handleToken re-issues the identity token to this renderer. It is the same token
// the enable response returned, so a plugin that was already enabled when the
// window opened can still adopt it. Safe mode and a disabled plugin refuse.
func (m *Manager) handleToken(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	token, err := m.Token(id)
	if err != nil {
		fail(w, err)
		return
	}
	httpx.JSON(w, http.StatusOK, map[string]any{"id": id, "token": token})
}

// handleAssets returns a plugin's own modules and assets as JSON. The renderer runs
// under the official `app://renderer` origin, so it cannot fetch a plugin file by
// URL: the source travels through the same authenticated core channel as every
// other plugin call and is imported from a blob URL there.
func (m *Manager) handleAssets(w http.ResponseWriter, r *http.Request) {
	id := strings.TrimSpace(r.PathValue("id"))
	file := r.PathValue("file")
	m.mu.Lock()
	live, ok := m.entries[id]
	var item entry
	host := m.host
	var itemGrants string
	if ok {
		item = *live
		itemGrants = strings.Join(item.grants.Names(), ",")
	}
	m.mu.Unlock()
	if !ok {
		httpx.Fail(w, http.StatusNotFound, "PLUGIN_NOT_FOUND", "插件未安装")
		return
	}
	if item.state != StateEnabled {
		httpx.Fail(w, http.StatusConflict, "PLUGIN_DISABLED", "插件未启用")
		return
	}
	current := m.present(item, host)
	currentCaps := strings.Join(current.Capabilities, ",")
	q := r.URL.Query()
	if (q.Has("version") && q.Get("version") != current.Version) ||
		(q.Has("updatedAt") && q.Get("updatedAt") != current.UpdatedAt) ||
		(q.Has("capabilities") && q.Get("capabilities") != currentCaps) {
		httpx.Fail(w, http.StatusConflict, "PLUGIN_REVISION_MISMATCH", "插件版本已变更，请重新同步")
		return
	}
	entryFile := file != "" && (file == item.manifest.Entry.Renderer || file == item.manifest.Entry.Settings || file == item.manifest.Entry.Frame)
	if !entryFile && !strings.HasPrefix(file, "assets/") {
		httpx.Fail(w, http.StatusNotFound, "PLUGIN_ASSET_MISSING", "文件不存在")
		return
	}
	root, err := openPluginRoot(item.dir)
	if err != nil {
		httpx.Fail(w, http.StatusNotFound, "PLUGIN_ASSET_MISSING", "文件不存在")
		return
	}
	defer root.Close()
	asset, info, err := openPluginFile(root, file)
	if err != nil {
		httpx.Fail(w, http.StatusNotFound, "PLUGIN_ASSET_MISSING", "文件不存在")
		return
	}
	defer asset.Close()
	if info.Size() > assetLimit {
		httpx.Fail(w, http.StatusRequestEntityTooLarge, "PLUGIN_ASSET_LIMIT", "插件文件过大")
		return
	}
	data, err := io.ReadAll(io.LimitReader(asset, assetLimit+1))
	if err != nil {
		httpx.Fail(w, http.StatusInternalServerError, "PLUGIN_ASSET_UNAVAILABLE", "无法读取插件文件")
		return
	}
	if len(data) > assetLimit {
		httpx.Fail(w, http.StatusRequestEntityTooLarge, "PLUGIN_ASSET_LIMIT", "插件文件过大")
		return
	}
	if entryFile && item.grants.hasPrivileged() {
		if !m.privilegeIntactForModule(item, &servedModule{name: file, data: data}) {
			fail(w, privilegeDenied())
			return
		}
	}
	m.mu.Lock()
	after, stillOK := m.entries[id]
	var afterCopy entry
	afterHost := m.host
	var afterGrants string
	if stillOK {
		afterCopy = *after
		afterGrants = strings.Join(afterCopy.grants.Names(), ",")
	}
	m.mu.Unlock()
	if !stillOK {
		httpx.Fail(w, http.StatusNotFound, "PLUGIN_NOT_FOUND", "插件未安装")
		return
	}
	if afterCopy.state != StateEnabled {
		httpx.Fail(w, http.StatusConflict, "PLUGIN_DISABLED", "插件未启用")
		return
	}
	if afterCopy.manifest.Version != item.manifest.Version ||
		!afterCopy.updated.Equal(item.updated) ||
		afterCopy.dir != item.dir ||
		afterCopy.installDigest != item.installDigest ||
		afterGrants != itemGrants {
		httpx.Fail(w, http.StatusConflict, "PLUGIN_REVISION_MISMATCH", "插件版本已变更，请重新同步")
		return
	}
	afterPresent := m.present(afterCopy, afterHost)
	if afterPresent.Version != current.Version ||
		afterPresent.UpdatedAt != current.UpdatedAt ||
		strings.Join(afterPresent.Capabilities, ",") != currentCaps {
		httpx.Fail(w, http.StatusConflict, "PLUGIN_REVISION_MISMATCH", "插件版本已变更，请重新同步")
		return
	}
	caps := current.Capabilities
	if caps == nil {
		caps = []string{}
	}
	if !entryFile && !utf8.Valid(data) {
		httpx.JSON(w, http.StatusOK, map[string]any{
			"path":         file,
			"source":       base64.StdEncoding.EncodeToString(data),
			"encoding":     "base64",
			"version":      current.Version,
			"updatedAt":    current.UpdatedAt,
			"capabilities": caps,
		})
		return
	}
	httpx.JSON(w, http.StatusOK, map[string]any{
		"path":         file,
		"source":       string(data),
		"version":      current.Version,
		"updatedAt":    current.UpdatedAt,
		"capabilities": caps,
	})
}

const assetLimit = 8 << 20

type activeLeaseRef struct {
	scope string
	key   string
	owner string
}

func (m *Manager) trackLeaseLocked(pluginID, scope, key, op, owner string, res storageLeaseResult) {
	refKey := scope + "\x00" + key
	switch op {
	case "claim":
		if !res.Acquired {
			return
		}
		if m.activeLeases == nil {
			m.activeLeases = map[string]map[string]activeLeaseRef{}
		}
		if m.activeLeases[pluginID] == nil {
			m.activeLeases[pluginID] = map[string]activeLeaseRef{}
		}
		m.activeLeases[pluginID][refKey] = activeLeaseRef{scope: scope, key: key, owner: owner}
	case "renew":
		if !res.Renewed {
			return
		}
		if m.activeLeases == nil {
			m.activeLeases = map[string]map[string]activeLeaseRef{}
		}
		if m.activeLeases[pluginID] == nil {
			m.activeLeases[pluginID] = map[string]activeLeaseRef{}
		}
		m.activeLeases[pluginID][refKey] = activeLeaseRef{scope: scope, key: key, owner: owner}
	case "release":
		if !res.Released {
			return
		}
		if byPlugin := m.activeLeases[pluginID]; byPlugin != nil {
			if cur, ok := byPlugin[refKey]; ok && cur.owner == owner {
				delete(byPlugin, refKey)
			}
			if len(byPlugin) == 0 {
				delete(m.activeLeases, pluginID)
			}
		}
	}
}

func (m *Manager) releaseLeases(ctx context.Context, id string) error {
	m.leaseMu.Lock()
	defer m.leaseMu.Unlock()
	byPlugin := m.activeLeases[id]
	if len(byPlugin) == 0 {
		return nil
	}
	var firstErr error
	for refKey, ref := range byPlugin {
		if _, err := storageLeaseOp(ctx, m.db, ref.scope, ref.key, "release", ref.owner, 0, m.now()); err != nil {
			if firstErr == nil {
				firstErr = err
			}
			continue
		}
		delete(byPlugin, refKey)
	}
	if len(byPlugin) == 0 {
		delete(m.activeLeases, id)
	}
	return firstErr
}

func (m *Manager) releaseAllLeases(ctx context.Context) error {
	m.leaseMu.Lock()
	defer m.leaseMu.Unlock()
	var firstErr error
	for id, byPlugin := range m.activeLeases {
		for refKey, ref := range byPlugin {
			if _, err := storageLeaseOp(ctx, m.db, ref.scope, ref.key, "release", ref.owner, 0, m.now()); err != nil {
				if firstErr == nil {
					firstErr = err
				}
				continue
			}
			delete(byPlugin, refKey)
		}
		if len(byPlugin) == 0 {
			delete(m.activeLeases, id)
		}
	}
	return firstErr
}
