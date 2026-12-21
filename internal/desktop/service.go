package desktop

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
	"sync"
	"sync/atomic"
	"time"

	"enhancedkimi/internal/cache"
	"enhancedkimi/internal/credentials"
	"enhancedkimi/internal/extbridge"
	"enhancedkimi/internal/httpx"
	"enhancedkimi/internal/storage"
	"enhancedkimi/internal/updater"
)

type PlannerActions interface {
	PlannerAction(context.Context, string, json.RawMessage) (any, error)
	PlannerThreads(context.Context) (any, error)
}

type SchedulerActions interface {
	SchedulerAction(ctx context.Context, pluginID, action string, payload json.RawMessage) (any, error)
}

type NativeService struct {
	db     *sql.DB
	kap    *KAPClient
	bus    *EventBus
	cwd    string
	safe   func() bool
	ctx    context.Context
	cancel context.CancelFunc

	mu                        sync.Mutex
	streams                   map[string]*viewStream
	streamClosed              bool
	nextSessionViewSeq        uint64
	sessionViewSeq            map[string]uint64
	sessionReads              map[string]int
	archivedSessions          map[string]time.Time
	releasedInteractions      map[string]map[string]NativeInteraction
	removedTurns              map[string]map[string]bool
	configSaveMu              sync.Mutex
	automationMu              sync.Mutex
	compactionMu              sync.Mutex
	commitGateMu              sync.Mutex
	automationPausedForSwitch bool
	automationCommitWG        sync.WaitGroup
	accountConsumeMu          sync.Mutex
	inFlightAccountConsume    map[string]bool
	automationWake            chan struct{}
	featureMu                 sync.Mutex
	cacheMu                   sync.Mutex
	providerModelsSemOnce     sync.Once
	providerModelsSem         chan struct{}
	publicModelCatalog        publicModelCatalog
	watchMu                   sync.Mutex
	// watchOpMu serializes subscribe and unsubscribe transitions. It is separate
	// from watchMu because one transition includes a network call: holding the
	// reference map only while it is read would let a second caller see a
	// reference for a subscription the official side has not accepted yet, and
	// answer "watching" for a stream that never opened.
	watchOpMu sync.Mutex
	promptMu  sync.Mutex
	prompts   map[promptKey]*promptReceipt
	wg        sync.WaitGroup
	cache     map[string]cachedSession
	// watchRefs counts the consumers of each session's official event stream.
	// The KAP subscription is opened for the first consumer and closed when the
	// last one releases, so one pane closing cannot stop another's updates.
	watchRefs      map[string]int
	agentWatchRefs map[string]map[string]int
	taskWatchRefs  map[watchedTaskKey]int
	// Replay generation each recorded interest was subscribed with. handleReplay
	// rejections compare them against the generation the official side rejected,
	// so a stale ACK cannot clear counts that a later caller re-subscribed.
	taskWatchGens     map[watchedTaskKey]uint64
	agentWatchGens    map[string]map[string]uint64
	internalWatchGens map[string]uint64
	// internalWatches names the sessions an internal module (automation,
	// keepalive, recovery) keeps listening to. It is a set rather than a count
	// because those modules re-assert the same interest on every tick and never
	// pair it with a release, so a count would grow without bound. A session in
	// this set keeps its subscription open across a plugin's last unwatch, which
	// is what stops a plugin from silencing automation for the whole process.
	internalWatches map[string]bool
	onWatchDropped  func(kind, sessionID string, agentIDs []string, taskID string)
	// store is the session-record metrics layer. It is created lazily because the
	// official records directory may not exist yet.
	store    *cache.Store
	cacheErr error
	// verifyWindow / verifyPoll override the keepalive closed-loop timings. Tests
	// shorten them; production leaves them zero so the defaults apply.
	verifyWindow         time.Duration
	verifyPoll           time.Duration
	planner              PlannerActions
	scheduler            SchedulerActions
	updater              *updater.Manager
	hostUI               *HostUIManager
	attach               AttachConfig
	portRecovery         windowsPortRecovery
	attachOpMu           sync.Mutex
	reattachMu           sync.Mutex
	reattachPending      bool
	reattachRunning      bool
	lastReattachDaily    bool
	lastReattachDailySet bool
	reattachFn           func(context.Context, AttachOptions) (*AttachResult, error)
	// quota is the balance layer. It owns no timer: a plugin asks for a refresh and
	// that is the only thing that makes a request.
	quota *quotaService

	contractAppVersion string
	contractElectron   string
	contractUpdatedAt  string
	domProbes          map[string]ContractProbe

	vault                *credentials.Vault
	accountVault         *credentials.KimiAccountVault
	accountMu            sync.Mutex
	switchMu             sync.RWMutex
	switchSeq            uint64
	switchPauseCount     int
	pendingSwitch        *pendingSwitchState
	addFlow              *AccountAddFlow
	writeAccountFileHook func(target string, data []byte) error
	cliDetector          func(ctx context.Context) bool
	cliDetectMu          sync.Mutex
	cliDetectAt          time.Time
	cliDetectRunning     bool
	hostPIDProvider      func() int
	quotaHTTPOnce        sync.Once
	quotaHTTPClient      *http.Client
	turnOriginVersion    atomic.Int64
	// recoveryDiscovery tracks the last bounded cross-session 429 sweep so a
	// closed recovery page cannot trigger a session-list request storm.
	recoveryDiscoveryAt            time.Time
	recoveryDiscoveryLastStartedAt time.Time
	recoveryDiscovery              *recoveryDiscoveryState

	codeUsageEndpointOverride string

	idleRunMu       sync.Mutex
	idleStateMu     sync.Mutex
	idleMu          sync.Mutex
	idleInFlight    map[string]idleInFlightState
	idleConfigCache map[string]any
	idleConfigAt    time.Time
	idleVerifyPoll  time.Duration
	intentPrunedAt  time.Time

	extBridgeEditMu           sync.Mutex
	extBridgeMu               sync.Mutex
	extBridge                 *extbridge.Manager
	extBridgeCachedCatalog    configSnapshot
	extBridgeClient           *http.Client
	extBridgeDefaultClient    *http.Client
	extBridgeDefaultTransport *http.Transport
}

func NewNativeService(db *sql.DB, kap *KAPClient, cwd string, safe func() bool) (*NativeService, error) {
	if err := storage.Migrate(db, "native_service", []string{
		`CREATE TABLE native_state(key TEXT PRIMARY KEY,data TEXT NOT NULL)`,
		`CREATE TABLE automation_intents(id TEXT PRIMARY KEY,kind TEXT NOT NULL,host_id TEXT NOT NULL,session_id TEXT NOT NULL,model_id TEXT NOT NULL,context_revision TEXT NOT NULL,state TEXT NOT NULL,created_at TEXT NOT NULL,updated_at TEXT NOT NULL,result TEXT NOT NULL DEFAULT '')`,
		`CREATE TABLE kimi_accounts(id TEXT PRIMARY KEY,user_id TEXT NOT NULL UNIQUE,label TEXT NOT NULL DEFAULT '',nickname TEXT NOT NULL DEFAULT '',avatar TEXT NOT NULL DEFAULT '',plan TEXT NOT NULL DEFAULT '',region TEXT NOT NULL DEFAULT '',oauth_key TEXT NOT NULL DEFAULT 'kimi-code',oauth_host TEXT NOT NULL DEFAULT '',base_url TEXT NOT NULL DEFAULT '',status TEXT NOT NULL DEFAULT 'ready',status_reason TEXT NOT NULL DEFAULT '',quota_json TEXT NOT NULL DEFAULT '',models_json TEXT NOT NULL DEFAULT '',last_seen_at TEXT NOT NULL DEFAULT '',created_at TEXT NOT NULL,updated_at TEXT NOT NULL)`,
		`CREATE TABLE session_keepalive_state(session_id TEXT PRIMARY KEY,mode TEXT NOT NULL DEFAULT 'default',target_count INTEGER NOT NULL DEFAULT 2,until_at TEXT NOT NULL DEFAULT '',used_count INTEGER NOT NULL DEFAULT 0,anchor_at TEXT NOT NULL DEFAULT '',last_keepalive_at TEXT NOT NULL DEFAULT '',last_keepalive_turn_id TEXT NOT NULL DEFAULT '',last_result TEXT NOT NULL DEFAULT '',last_note TEXT NOT NULL DEFAULT '',stopped_reason TEXT NOT NULL DEFAULT '',stopped_detail TEXT NOT NULL DEFAULT '',updated_at TEXT NOT NULL DEFAULT '')`,
		`ALTER TABLE session_keepalive_state ADD COLUMN retry_at TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE session_keepalive_state ADD COLUMN spent_tokens INTEGER NOT NULL DEFAULT 0`,
		`ALTER TABLE session_keepalive_state ADD COLUMN misses INTEGER NOT NULL DEFAULT 0`,
		`ALTER TABLE session_keepalive_state ADD COLUMN last_prompt TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE session_keepalive_state ADD COLUMN last_request_at TEXT NOT NULL DEFAULT ''`,
		`UPDATE session_keepalive_state SET mode='off', until_at='', stopped_reason='legacy_until_removed', stopped_detail='旧版截止时刻保活已停用，请重新选择保活次数' WHERE mode='until'`,
		`CREATE INDEX automation_intents_session_created ON automation_intents(kind,session_id,created_at)`,
		`CREATE INDEX automation_intents_kind_state_updated ON automation_intents(kind,state,updated_at)`,
		`CREATE INDEX automation_intents_updated ON automation_intents(updated_at)`,
		`ALTER TABLE kimi_accounts ADD COLUMN credential_version TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE session_keepalive_state ADD COLUMN lease_id TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE session_keepalive_state ADD COLUMN binding_json TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE session_keepalive_state ADD COLUMN anchor_source TEXT NOT NULL DEFAULT ''`,
		`ALTER TABLE automation_intents ADD COLUMN guard_json TEXT NOT NULL DEFAULT ''`,
		`CREATE TABLE extbridge_settings(id INTEGER PRIMARY KEY CHECK(id=1),config_json TEXT NOT NULL,updated_at TEXT NOT NULL)`,
	}); err != nil {
		return nil, err
	}
	// automation_intents timestamps are ordered as text (the cooldown, supersede and
	// restart queries all compare them), so legacy variable-width rows are rewritten.
	if err := storage.BackfillSortableTimes(context.Background(), db, []storage.TimeColumn{
		{Table: "automation_intents", Column: "created_at"},
		{Table: "automation_intents", Column: "updated_at"},
	}); err != nil {
		return nil, err
	}
	ctx, cancel := context.WithCancel(context.Background())
	service := &NativeService{automationWake: make(chan struct{}, 1), db: db, kap: kap, bus: NewEventBus(), cwd: cwd, safe: safe, ctx: ctx, cancel: cancel, cache: map[string]cachedSession{}, sessionViewSeq: map[string]uint64{}}
	service.bus.recoverViews = service.recoverViews
	service.quota = newQuotaService(service)
	if kap != nil {
		kap.SetOnReplayRejected(service.handleReplayRejectedGens)
		kap.onDisconnect = service.invalidateConnection
	}
	if err := recoverAutomationIntentsOnStartup(ctx, db, time.Now().UTC()); err != nil {
		cancel()
		return nil, err
	}
	if _, err := db.ExecContext(ctx, `UPDATE session_keepalive_state SET last_result='unknown',last_note='核心重启后等待下一次真实请求',stopped_reason='unconfirmed',stopped_detail='重启前的保活请求尚未核实，等待下一次真实请求' WHERE last_result IN ('sent','acknowledged')`); err != nil {
		cancel()
		return nil, err
	}
	go kap.RunEvents(ctx, service.applyFrame)
	service.wg.Add(1)
	go func() {
		defer service.wg.Done()
		service.runAutomation()
	}()
	if runHostAttachWatcher != nil {
		service.wg.Add(1)
		go func() {
			defer service.wg.Done()
			runHostAttachWatcher(service)
		}()
	}
	return service, nil
}

func (s *NativeService) Close() {
	s.closeExtBridge()
	s.cancel()
	s.mu.Lock()
	s.streamClosed = true
	for id := range s.streams {
		s.finishStreamLocked(id)
	}
	s.mu.Unlock()
	// Release in-flight event long-polls first: they wait up to the client
	// timeout, and shutdown must not sit on that deadline.
	s.bus.Close()
	s.wg.Wait()
	s.kap.mu.Lock()
	if s.kap.socket != nil {
		_ = s.kap.socket.Close(1000, "shutdown")
		s.kap.socket = nil
	}
	s.kap.mu.Unlock()
}

func (s *NativeService) UsePlanner(planner PlannerActions) {
	if aware, ok := planner.(interface {
		UseWorkspace(func(context.Context, string) (string, error))
	}); ok {
		aware.UseWorkspace(s.plannerWorkspace)
	}
	s.mu.Lock()
	s.planner = planner
	s.mu.Unlock()
}

func (s *NativeService) UseScheduler(scheduler SchedulerActions) {
	s.mu.Lock()
	s.scheduler = scheduler
	s.mu.Unlock()
}

func (s *NativeService) UseUpdater(manager *updater.Manager) {
	s.mu.Lock()
	s.updater = manager
	s.mu.Unlock()
}

// UseOnWatchDropped registers a callback (typically plugins.Manager.DropWatch)
// invoked when the official KAP server rejects a replayed subscription on
// reconnect so plugin-layer reference counts stay consistent with NativeService.
func (s *NativeService) UseOnWatchDropped(fn func(kind, sessionID string, agentIDs []string, taskID string)) {
	s.watchMu.Lock()
	s.onWatchDropped = fn
	s.watchMu.Unlock()
}

func (s *NativeService) UseHostUI(manager *HostUIManager) {
	s.mu.Lock()
	s.hostUI = manager
	s.mu.Unlock()
}

func (s *NativeService) HostUI() *HostUIManager {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.hostUI
}

func (s *NativeService) Events() *EventBus { return s.bus }

func (s *NativeService) Register(mux *http.ServeMux) {
	mux.HandleFunc("POST /enhance/v1/desktop/actions/{action}", func(w http.ResponseWriter, r *http.Request) {
		var payload json.RawMessage
		if !httpx.Decode(w, r, &payload) {
			return
		}
		action := r.PathValue("action")
		if isInteractiveExtBridgeAction(action) {
			_ = http.NewResponseController(w).SetWriteDeadline(time.Now().Add(3 * time.Minute))
		}
		value, err := s.Action(r.Context(), action, payload)
		if err != nil {
			status := 422
			code := "NATIVE_ACTION"
			var native *NativeError
			if errors.As(err, &native) {
				code = native.Code
				// Keep an upstream status the native layer already decided
				// (400-599); only a missing/impossible one becomes 409.
				status = native.Status
				if status < 400 || status > 599 {
					status = 409
				}
			}
			httpx.Fail(w, status, code, err.Error())
			return
		}
		httpx.JSON(w, 200, map[string]any{"value": value})
	})
}

func isInteractiveExtBridgeAction(action string) bool {
	switch action {
	case "extbridge.takeover", "extbridge.cert.install", "extbridge.cert.uninstall", "extbridge.sysproxy.apply", "extbridge.sysproxy.restore":
		return true
	}
	return false
}
