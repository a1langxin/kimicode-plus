package desktop

import (
	"context"
	"encoding/json"
	"net/http"
	"strings"
	"sync"
	"sync/atomic"
)

type sessionWriteGate struct {
	mu    sync.RWMutex
	epoch atomic.Uint64
}

func (k *KAPClient) Request(ctx context.Context, method, path string, body any) (json.RawMessage, error) {
	if method == http.MethodPost && (path == "/sessions" || strings.HasPrefix(path, "/sessions/")) && !strings.HasSuffix(path, ":wait") {
		if !k.sessionWrites.mu.TryRLock() {
			return nil, &NativeError{Code: "HOST_REOPENING", Status: http.StatusConflict, Message: "正在重新打开 Kimi Code，请在重新接入后重试"}
		}
		defer k.sessionWrites.mu.RUnlock()
		defer k.sessionWrites.epoch.Add(1)
	}
	return k.requestWithPrefix(ctx, NativeAPI, method, path, body)
}

func (g *sessionWriteGate) tryPause(epoch uint64) bool {
	if !g.mu.TryLock() {
		return false
	}
	if g.epoch.Load() != epoch {
		g.mu.Unlock()
		return false
	}
	return true
}
