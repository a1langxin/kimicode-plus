package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

// CoreRuntimeRecord mirrors the runtime.json written by enhanced-kimi core.
type CoreRuntimeRecord struct {
	URL          string `json:"url"`
	PairingToken string `json:"pairingToken"`
	GatewayURL   string `json:"gatewayUrl"`
	PID          int    `json:"pid"`
	Version      string `json:"version"`
}

const (
	coreHealthProcessTimeout  = 2 * time.Second
	coreHealthListenerTimeout = 8 * time.Second
	coreHealthHTTPTimeout     = 2 * time.Second
)

func readLoopbackCoreRuntime(dataDir string) (*CoreRuntimeRecord, error) {
	raw, err := os.ReadFile(filepath.Join(dataDir, "runtime.json"))
	if err != nil {
		return nil, err
	}
	var rec CoreRuntimeRecord
	if err := json.Unmarshal(raw, &rec); err != nil {
		return nil, err
	}
	u, err := url.Parse(rec.URL)
	if err != nil || u.Scheme != "http" || !isLoopbackIPString(u.Hostname()) {
		return nil, errors.New("核心 runtime.json 中的地址不是本机环回地址")
	}
	if len(rec.PairingToken) < AttachTokenMinLength {
		return nil, errors.New("核心 runtime.json 缺少有效的配对凭据")
	}
	return &rec, nil
}

var runtimePortListeners func(context.Context, int) ([]WindowsPortListener, error)

// CheckCoreRuntimeHealth checks the authenticated health protocol for CLI
// attach. On Windows, require a live process and verify ownership before
// exposing credentials, using the same OS query as the launcher.
func CheckCoreRuntimeHealth(ctx context.Context, rec CoreRuntimeRecord) bool {
	if hostPlatformName == "windows" {
		return defaultCheckCoreHealth(ctx, rec, runtimePortListeners)
	}
	return checkCoreHealth(ctx, rec, nil)
}

func defaultCheckCoreHealth(ctx context.Context, runtime CoreRuntimeRecord, listListeners func(context.Context, int) ([]WindowsPortListener, error)) bool {
	return listListeners != nil && checkCoreHealth(ctx, runtime, listListeners)
}

func checkCoreHealth(ctx context.Context, runtime CoreRuntimeRecord, listListeners func(context.Context, int) ([]WindowsPortListener, error)) bool {
	if runtime.PID <= 0 {
		return false
	}
	cleanURL := strings.TrimRight(strings.TrimSpace(runtime.URL), "/")
	cleanToken := strings.TrimSpace(runtime.PairingToken)
	if !isStrictLoopbackHTTPURL(cleanURL) || len(cleanToken) < AttachTokenMinLength {
		return false
	}
	u, err := url.Parse(cleanURL)
	if err != nil {
		return false
	}
	if listListeners != nil {
		aliveCtx, cancelAlive := context.WithTimeout(ctx, coreHealthProcessTimeout)
		alive := coreProcessAlive(aliveCtx, runtime.PID)
		cancelAlive()
		if !alive {
			return false
		}
		port, err := strconv.Atoi(u.Port())
		if err != nil {
			return false
		}
		// Get-NetTCPConnection runs through PowerShell and can exceed the HTTP
		// probe budget when PowerShell and the NetTCPIP module start cold.
		listenerCtx, cancelListeners := context.WithTimeout(ctx, coreHealthListenerTimeout)
		listeners, err := listListeners(listenerCtx, port)
		cancelListeners()
		if err != nil || VerifyWindowsDebugPortOwner(listeners, port, runtime.PID) != nil {
			return false
		}
	}
	probeCtx, cancelProbe := context.WithTimeout(ctx, coreHealthHTTPTimeout)
	defer cancelProbe()
	u.Path = "/enhance/v1/health"
	req, err := http.NewRequestWithContext(probeCtx, http.MethodGet, u.String(), nil)
	if err != nil {
		return false
	}
	req.Header.Set("Authorization", "Bearer "+cleanToken)
	client := &http.Client{
		Timeout:   coreHealthHTTPTimeout,
		Transport: &http.Transport{Proxy: nil, DisableKeepAlives: true},
		CheckRedirect: func(*http.Request, []*http.Request) error {
			return http.ErrUseLastResponse
		},
	}
	resp, err := client.Do(req)
	if err != nil {
		return false
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return false
	}
	const maxHealthBody = 64 << 10
	body, err := io.ReadAll(io.LimitReader(resp.Body, maxHealthBody+1))
	if err != nil || len(body) > maxHealthBody {
		return false
	}
	var health struct {
		Status string `json:"status"`
	}
	return json.Unmarshal(body, &health) == nil && health.Status == "OK"
}
