package desktop

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
	"time"
)

const (
	defaultManagedOAuthHost = "https://auth.kimi.com"
	oauthLockTimeout        = 3 * time.Second
	oauthLockStaleAfter     = 5 * time.Second
)

func canonicalManagedOAuthKey(oauthHost, baseURL string) string {
	host := firstNonEmpty(strings.TrimRight(strings.TrimSpace(oauthHost), "/"), defaultManagedOAuthHost)
	base := firstNonEmpty(strings.TrimRight(strings.TrimSpace(baseURL), "/"), defaultManagedBaseURL)
	if host == defaultManagedOAuthHost && base == defaultManagedBaseURL {
		return defaultManagedOAuthKey
	}
	payload, _ := json.Marshal(struct {
		OAuthHost string `json:"oauthHost"`
		BaseURL   string `json:"baseUrl"`
	}{host, base})
	sum := sha256.Sum256(payload)
	return "kimi-code-env-" + hex.EncodeToString(sum[:8])
}

func resolveManagedRuntimeOAuthKey(configuredKey, oauthHost, baseURL string) string {
	key := sanitizeOAuthKey(configuredKey)
	if strings.TrimSpace(configuredKey) == "" || strings.HasPrefix(key, "kimi-code-acc_") {
		return canonicalManagedOAuthKey(oauthHost, baseURL)
	}
	return key
}

func (s *NativeService) kimiOAuthLockDir(oauthKey string) string {
	if s.kap == nil || strings.TrimSpace(s.kap.Home()) == "" {
		return ""
	}
	return filepath.Join(s.kap.Home(), "oauth", sanitizeOAuthKey(oauthKey)+".lock")
}

// The official client uses the same directory lock. Release it before calling KAP.
func (s *NativeService) acquireOAuthRefreshLock(ctx context.Context, oauthKey string) (func(), error) {
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	dir := s.kimiOAuthLockDir(oauthKey)
	if dir == "" {
		return nil, errors.New("未配置 Kimi Code 数据目录，无法获取 OAuth 刷新锁")
	}
	if err := os.MkdirAll(filepath.Dir(dir), 0o700); err != nil {
		return nil, fmt.Errorf("创建 OAuth 锁目录失败：%w", err)
	}
	deadline := time.Now().Add(oauthLockTimeout)
	for {
		if err := ctx.Err(); err != nil {
			return nil, err
		}
		if !time.Now().Before(deadline) {
			return nil, &NativeError{Code: "OAUTH_LOCK_BUSY", Status: http.StatusConflict, Message: "官方客户端正在刷新登录令牌，请稍后重试"}
		}
		if err := os.Mkdir(dir, 0o700); err == nil {
			owner, err := os.Lstat(dir)
			if err != nil {
				return nil, fmt.Errorf("检查 OAuth 刷新锁失败：%w", err)
			}
			release := holdOAuthRefreshLock(dir, owner)
			if err := ctx.Err(); err != nil {
				release()
				return nil, err
			}
			return release, nil
		} else if !errors.Is(err, os.ErrExist) {
			return nil, fmt.Errorf("获取 OAuth 刷新锁失败：%w", err)
		}
		info, err := os.Lstat(dir)
		if errors.Is(err, os.ErrNotExist) {
			continue
		}
		if err != nil {
			return nil, fmt.Errorf("检查 OAuth 刷新锁失败：%w", err)
		}
		if !info.IsDir() {
			return nil, errors.New("OAuth 刷新锁不是目录")
		}
		if time.Since(info.ModTime()) > oauthLockStaleAfter {
			current, err := os.Lstat(dir)
			if errors.Is(err, os.ErrNotExist) {
				continue
			}
			if err != nil {
				return nil, fmt.Errorf("复核 OAuth 刷新锁失败：%w", err)
			}
			if os.SameFile(info, current) && info.ModTime().Equal(current.ModTime()) {
				if err := os.Remove(dir); err != nil && !errors.Is(err, os.ErrNotExist) {
					return nil, fmt.Errorf("回收过期 OAuth 刷新锁失败：%w", err)
				}
				continue
			}
		}
		select {
		case <-ctx.Done():
			return nil, ctx.Err()
		case <-time.After(min(100*time.Millisecond, time.Until(deadline))):
		}
	}
}

func holdOAuthRefreshLock(dir string, owner os.FileInfo) func() {
	stop, stopped := make(chan struct{}), make(chan struct{})
	ownsLock := func() bool {
		current, err := os.Lstat(dir)
		return err == nil && os.SameFile(owner, current)
	}
	go func() {
		defer close(stopped)
		tick := time.NewTicker(time.Second)
		defer tick.Stop()
		for {
			select {
			case <-stop:
				return
			case now := <-tick.C:
				if !ownsLock() || os.Chtimes(dir, now, now) != nil {
					return
				}
			}
		}
	}()
	return sync.OnceFunc(func() {
		close(stop)
		<-stopped
		if ownsLock() {
			_ = os.Remove(dir)
		}
	})
}

func (s *NativeService) readOAuthCredential(ctx context.Context, key string) ([]byte, error) {
	path, err := s.kimiCredentialPath(key)
	if err != nil {
		return nil, err
	}
	release, err := s.acquireOAuthRefreshLock(ctx, key)
	if err != nil {
		return nil, err
	}
	defer release()
	return os.ReadFile(path)
}
