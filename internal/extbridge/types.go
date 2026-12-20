package extbridge

import (
	"context"
	"net"
	"net/http"
	"sync"
	"sync/atomic"
	"time"
)

const (
	trustCacheTTL                  = 15 * time.Second
	sysProxyCacheTTL               = 5 * time.Second
	maxModelsBodyBytes             = 4 << 20
	extensionModelsCacheTTLSeconds = 5
	upstreamModelsCacheTTL         = 60 * time.Second
	maxUpstreamModelsCacheEntries  = 8
)

type upstreamModelsCacheEntry struct {
	headers   http.Header
	body      []byte
	expiresAt time.Time
}

// GatewayModel describes a configured Kimi Code model exposed to the official
// Kimi Chrome/Edge browser extension under the kcp/ prefix.
type GatewayModel struct {
	ID               string   `json:"id"`
	DisplayName      string   `json:"displayName"`
	ProviderLabel    string   `json:"providerLabel,omitempty"`
	Protocol         string   `json:"protocol,omitempty"`
	ContextWindow    int      `json:"contextWindow,omitempty"`
	SupportedEfforts []string `json:"supportedEfforts,omitempty"`
	DefaultEffort    string   `json:"defaultEffort,omitempty"`
	Reasoning        bool     `json:"reasoning,omitempty"`
	IsKimiCode       bool     `json:"isKimiCode,omitempty"`
}

// Options configures a Manager instance.
type Options struct {
	Profile           Profile
	StateDir          string
	ChatHandler       func(w http.ResponseWriter, r *http.Request, modelID string)
	ListModels        func(ctx context.Context) []GatewayModel
	UpstreamTransport func() *http.Transport
	// TargetOrigin overrides "https://agent-gw.kimi.com" in unit tests.
	TargetOrigin        string
	VerifyTrust         func(ctx context.Context, caCertPath string, leafPEM []byte, sha1Hex string) (bool, error)
	InstallTrust        func(ctx context.Context, caCertPath string) error
	UninstallTrust      func(ctx context.Context, caCertPath, sha1Hex string) error
	DetectChain         func(ctx context.Context, selfPort int) SystemProxyChain
	InspectSysProxy     func(ctx context.Context, port int) SystemProxyStatus
	ApplySysProxy       func(ctx context.Context, stateDir, pacURL string) error
	RestoreSysProxy     func(ctx context.Context, stateDir string, port int) error
	InstallAndApply     func(ctx context.Context, caCertPath, stateDir, pacURL string) (bool, error)
	RestoreAndUninstall func(ctx context.Context, caCertPath, sha1Hex, stateDir string, port int) error
	SilentSysProxy      *bool
	// SharedLeasePath overrides the cross-app lease file path in unit tests.
	SharedLeasePath string
	// ProbeSiblingAlive overrides the loopback sibling liveness check in unit tests.
	ProbeSiblingAlive func(ctx context.Context, pacURL string, port int) bool
	// OnModelsSynced is invoked asynchronously when a real browser extension
	// fetches /coding/v1/models and advances the observed sync revision.
	OnModelsSynced func()
}

// Status reports the live runtime, certificate, and OS proxy state of the relay.
type Status struct {
	Running             bool              `json:"running"`
	ListenAddr          string            `json:"listenAddr,omitempty"`
	Port                int               `json:"port"`
	PACURL              string            `json:"pacUrl,omitempty"`
	TargetHost          string            `json:"targetHost"`
	Cert                CertInfo          `json:"cert"`
	SystemProxy         SystemProxyStatus `json:"systemProxy"`
	InterceptedRequests int64             `json:"interceptedRequests"`
	PassthroughRequests int64             `json:"passthroughRequests"`
	LastModel           string            `json:"lastModel,omitempty"`
	LastError           string            `json:"lastError,omitempty"`
	LastAt              int64             `json:"lastAt,omitempty"`
	ModelsConfigRev     int64             `json:"modelsConfigRev"`
	ModelsSyncedRev     int64             `json:"modelsSyncedRev"`
	ModelsSyncedAt      int64             `json:"modelsSyncedAt,omitempty"`
}

// SelfTestResult summarizes a live end-to-end CONNECT + TLS + /models probe.
type SelfTestResult struct {
	OK                 bool   `json:"ok"`
	ProxyRunning       bool   `json:"proxyRunning"`
	CertExists         bool   `json:"certExists"`
	CertTrusted        bool   `json:"certTrusted"`
	TLSHandshakeOK     bool   `json:"tlsHandshakeOk"`
	ModelsEndpointOK   bool   `json:"modelsEndpointOk"`
	InjectedModelCount int    `json:"injectedModelCount"`
	ListenAddr         string `json:"listenAddr,omitempty"`
	Error              string `json:"error,omitempty"`
	DurationMS         int64  `json:"durationMs"`
}

// Manager runs the optional local HTTP CONNECT relay for the official Kimi
// browser extension. Only TargetHost (agent-gw.kimi.com) is TLS-terminated;
// all other domains pass through blindly as TCP tunnels.
type Manager struct {
	profile       Profile
	opts          Options
	ca            *caStore
	targetOrigin  string
	selfTestNonce string
	defaultTrans  *http.Transport

	mu            sync.Mutex
	cfg           Config
	running       bool
	listenAddr    string
	listenPort    int
	server        *http.Server
	listener      net.Listener
	trustChecked  time.Time
	trustValue    bool
	trustError    string
	trustCertSHA1 string

	sysProxyChecked time.Time
	sysProxyPort    int
	sysProxyValue   SystemProxyStatus

	connsMu sync.Mutex
	conns   map[net.Conn]struct{}

	intercepted     atomic.Int64
	passthrough     atomic.Int64
	modelsConfigRev atomic.Int64

	telemetryMu     sync.RWMutex
	lastModel       string
	lastError       string
	lastAt          int64
	modelsSyncedRev int64
	modelsSyncedAt  int64

	modelsCacheMu sync.Mutex
	modelsCache   map[string]upstreamModelsCacheEntry
}
