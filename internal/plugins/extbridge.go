package plugins

import (
	"context"
	"encoding/json"
	"math"
	"net/http"
	"strings"
	"time"
)

func isInteractiveExtBridgePluginAction(action string) bool {
	switch action {
	case "extbridge.takeover", "extbridge.cert.install", "extbridge.cert.uninstall", "extbridge.sysproxy.apply", "extbridge.sysproxy.restore":
		return true
	}
	return false
}

func beginInteractiveExtBridgeAction(w http.ResponseWriter, action string) {
	if isInteractiveExtBridgePluginAction(action) {
		_ = http.NewResponseController(w).SetWriteDeadline(time.Now().Add(3 * time.Minute))
	}
}

func recordExtBridgePluginActivity(ctx context.Context, m *Manager, id, action string) {
	switch action {
	case "extbridge.takeover", "extbridge.cert.install", "extbridge.cert.uninstall", "extbridge.sysproxy.apply", "extbridge.sysproxy.restore":
		_ = recordActivity(ctx, m.db, id, ActivityConfig, "插件执行了浏览器扩展桥接操作："+action, m.now())
	}
}

func validatePluginExtBridgePayload(payload json.RawMessage) (json.RawMessage, error) {
	input, err := decodeObject(payload)
	if err != nil {
		return nil, err
	}
	clean := make(map[string]any, len(input))
	for _, key := range []string{"enabled", "autoSystemProxy", "overrideQuickActions", "overrideOfficial", "injectModels", "hideOfficialModels", "allowHandover"} {
		if raw, exists := input[key]; exists {
			b, ok := raw.(bool)
			if !ok {
				return nil, apiError(http.StatusBadRequest, "PLUGIN_INVALID_PARAMS", "参数 "+key+" 必须是布尔值")
			}
			clean[key] = b
		}
	}
	if rawPort, exists := input["port"]; exists && rawPort != nil {
		f, ok := rawPort.(float64)
		if !ok || math.Trunc(f) != f {
			return nil, apiError(http.StatusBadRequest, "PLUGIN_INVALID_PARAMS", "参数 port 必须是整数")
		}
		port := int(f)
		if port != 0 && (port < 1024 || port > 65535) {
			return nil, apiError(http.StatusBadRequest, "PLUGIN_INVALID_PARAMS", "参数 port 必须在 1024–65535 之间")
		}
		clean["port"] = port
	}
	if rawTarget, exists := input["targetModelId"]; exists {
		s, ok := rawTarget.(string)
		if !ok || len(s) > 256 || strings.ContainsAny(s, "\x00\r\n") {
			return nil, apiError(http.StatusBadRequest, "PLUGIN_INVALID_PARAMS", "参数 targetModelId 无效")
		}
		clean["targetModelId"] = strings.TrimSpace(s)
	}
	if rawMode, exists := input["modelSyncMode"]; exists {
		s, ok := rawMode.(string)
		trimmed := strings.ToLower(strings.TrimSpace(s))
		if !ok || (trimmed != "all" && trimmed != "selected") {
			return nil, apiError(http.StatusBadRequest, "PLUGIN_INVALID_PARAMS", "参数 modelSyncMode 必须为 all 或 selected")
		}
		clean["modelSyncMode"] = trimmed
	}
	if rawSelected, exists := input["selectedModelIds"]; exists && rawSelected != nil {
		items, ok := rawSelected.([]any)
		if !ok || len(items) > 256 {
			return nil, apiError(http.StatusBadRequest, "PLUGIN_INVALID_PARAMS", "参数 selectedModelIds 必须是模型 ID 数组")
		}
		out := make([]string, 0, len(items))
		seen := make(map[string]struct{}, len(items))
		for _, rawItem := range items {
			s, ok := rawItem.(string)
			trimmed := strings.TrimSpace(s)
			if !ok || trimmed == "" || len(trimmed) > 256 || strings.ContainsAny(trimmed, "\x00\r\n") {
				return nil, apiError(http.StatusBadRequest, "PLUGIN_INVALID_PARAMS", "参数 selectedModelIds 包含无效项")
			}
			if _, dup := seen[trimmed]; dup {
				continue
			}
			seen[trimmed] = struct{}{}
			out = append(out, trimmed)
		}
		clean["selectedModelIds"] = out
	}
	return json.Marshal(clean)
}
