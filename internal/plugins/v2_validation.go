package plugins

import (
	"encoding/json"
	"math"
	"net/http"
	"strings"
	"time"
)

// pluginWaitLimit bounds a plugin-supplied wait so one caller cannot hold a
// core long-poll open for minutes.
const (
	pluginWaitMin   = 100
	pluginWaitLimit = 10_000
)

// normalizePluginWaitTimeout guarantees sessions.wait always sends a bounded
// timeoutMs in [pluginWaitMin, pluginWaitLimit] so omitting or clearing the
// field can never fall back to the core's longer 15s default.
func normalizePluginWaitTimeout(payload map[string]any) int {
	ms := pluginWaitLimit
	for _, key := range []string{"timeoutMs", "timeout_ms"} {
		value, ok := payload[key]
		if !ok || value == nil {
			continue
		}
		wait, ok := value.(float64)
		if !ok || wait != math.Trunc(wait) || wait <= 0 {
			continue
		}
		if int(wait) > pluginWaitLimit {
			ms = pluginWaitLimit
		} else if int(wait) < pluginWaitMin {
			ms = pluginWaitMin
		} else {
			ms = int(wait)
		}
		break
	}
	delete(payload, "timeout_ms")
	payload["timeoutMs"] = float64(ms)
	return ms
}

func parsePluginIntField(value any) (int64, bool, bool) {
	if value == nil {
		return 0, false, true
	}
	switch n := value.(type) {
	case float64:
		if math.IsNaN(n) || math.IsInf(n, 0) || n != math.Trunc(n) {
			return 0, true, false
		}
		return int64(n), true, true
	case int:
		return int64(n), true, true
	case int64:
		return n, true, true
	case json.Number:
		parsed, err := n.Int64()
		if err != nil {
			return 0, true, false
		}
		return parsed, true, true
	default:
		return 0, true, false
	}
}

func parsePluginBoolField(value any) (bool, bool, bool) {
	if value == nil {
		return false, false, true
	}
	b, ok := value.(bool)
	return b, true, ok
}

func parsePluginStringField(value any) (string, bool, bool) {
	if value == nil {
		return "", false, true
	}
	s, ok := value.(string)
	if !ok {
		return "", true, false
	}
	return strings.TrimSpace(s), true, true
}

// Validation and forwarding share these lists. Their order determines the first reported error.
var (
	accountSwitchBoolFields = []string{"waitUntilIdle", "force", "confirmForce", "allowWallet"}
	accountSwitchIntFields  = []string{"expectedPid", "expectedBindingEpoch"}
	accountSwitchTextFields = []string{
		"expectedSourceUserId", "expectedSourceWorkspaceId",
		"expectedTargetId", "expectedTargetUserId", "expectedTargetWorkspaceId",
		"expectedSessionId", "expectedContextRevision", "expectedTurnId",
		"continueTurnId", "activeModel",
	}
	continueTextFields = []string{
		"expectedAccountId", "expectedAccountUserId", "expectedUserId",
		"expectedWorkspaceId", "expectedContextRevision", "expectedTurnId",
	}
	approvalTextFields = []string{
		"decision", "turnId", "expectedTurnId", "model", "expectedModel",
		"expectedSourceUserId", "expectedUserId", "expectedSourceWorkspaceId", "expectedWorkspaceId",
	}
	sessionEpochFields  = []string{"expectedBindingEpoch", "bindingEpoch"}
	approvalEpochFields = []string{"bindingEpoch", "expectedBindingEpoch"}
)

func firstPluginString(payload map[string]any, keys ...string) string {
	for _, key := range keys {
		if value := stringValue(payload[key]); value != "" {
			return value
		}
	}
	return ""
}

func pluginSessionID(action string, payload map[string]any) string {
	switch action {
	case "sessions.compact", "keepalive.session.set", "sessions.approve":
		return firstPluginString(payload, "id", "sessionId")
	default:
		return stringValue(payload["id"])
	}
}

func validatePluginText(payload map[string]any, keys ...string) error {
	for _, key := range keys {
		if _, _, valid := parsePluginStringField(payload[key]); !valid {
			return apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", key+" 必须是字符串")
		}
	}
	return nil
}

func validatePluginNonnegativeInts(payload map[string]any, keys ...string) error {
	for _, key := range keys {
		if n, present, valid := parsePluginIntField(payload[key]); present && (!valid || n < 0) {
			return apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", key+" 必须是非负整数")
		}
	}
	return nil
}

func validateSessionAction(action string, payload map[string]any) error {
	switch action {
	case "tools.list", "mcp.servers", "recovery.get", "keepalive.list":
		return nil
	case "mcp.test":
		if stringValue(payload["name"]) == "" {
			return apiError(http.StatusBadRequest, "PLUGIN_MCP_SERVER_REQUIRED", "缺少 MCP 服务名称")
		}
		return nil
	case "accounts.switch":
		if stringValue(payload["id"]) == "" {
			return apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "缺少目标账号 ID")
		}
		for _, key := range accountSwitchBoolFields {
			if _, _, valid := parsePluginBoolField(payload[key]); !valid {
				return apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", key+" 必须是布尔值")
			}
		}
		if err := validatePluginNonnegativeInts(payload, accountSwitchIntFields...); err != nil {
			return err
		}
		return validatePluginText(payload, accountSwitchTextFields...)
	}
	if pluginSessionID(action, payload) == "" {
		return apiError(http.StatusBadRequest, "PLUGIN_SESSION_REQUIRED", "缺少会话 ID")
	}
	switch action {
	case "sessions.wait":
		normalizePluginWaitTimeout(payload)
	case "tasks.stop", "tasks.watch", "tasks.unwatch":
		if firstPluginString(payload, "taskId", "task_id") == "" {
			return apiError(http.StatusBadRequest, "PLUGIN_TASK_REQUIRED", "缺少任务 ID")
		}
	case "sessions.compact":
		if err := validatePluginText(payload, "expectedContextRevision"); err != nil {
			return err
		}
		return validatePluginNonnegativeInts(payload, sessionEpochFields...)
	case "keepalive.session.set":
		return validatePluginKeepalive(payload)
	case "sessions.continue":
		if err := validatePluginText(payload, continueTextFields...); err != nil {
			return err
		}
		return validatePluginNonnegativeInts(payload, sessionEpochFields...)
	case "sessions.approve":
		if stringValue(payload["interactionId"]) == "" {
			return apiError(http.StatusBadRequest, "PLUGIN_APPROVAL_REQUIRED", "缺少审批 ID")
		}
		if err := validatePluginNonnegativeInts(payload, approvalEpochFields...); err != nil {
			return err
		}
		return validatePluginText(payload, approvalTextFields...)
	case "sessions.history":
		if size, ok := payload["pageSize"].(float64); ok && (size < 1 || size > 100 || size != math.Trunc(size)) {
			return apiError(http.StatusBadRequest, "PLUGIN_HISTORY_PAGE", "pageSize 必须是 1–100 的整数")
		}
		if before, ok := payload["beforeOrdinal"].(float64); ok && (before < 0 || before != math.Trunc(before)) {
			return apiError(http.StatusBadRequest, "PLUGIN_HISTORY_PAGE", "beforeOrdinal 必须是非负整数")
		}
	}
	return nil
}

func validatePluginKeepalive(payload map[string]any) error {
	mode, _, modeValid := parsePluginStringField(payload["mode"])
	if !modeValid || (mode != "default" && mode != "off" && mode != "count" && mode != "pin") {
		return apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "保活模式无效")
	}
	if tc, present, valid := parsePluginIntField(payload["targetCount"]); present && (!valid || tc < 1 || tc > 20) {
		return apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "targetCount 必须是 1–20 的整数")
	}
	if mins, present, valid := parsePluginIntField(payload["durationMinutes"]); present && (!valid || mins <= 0 || mins > 480) {
		return apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "durationMinutes 必须是 1–480 的整数")
	}
	untilAt, _, valid := parsePluginStringField(payload["untilAt"])
	if !valid {
		return apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "untilAt 必须是时间字符串")
	}
	if untilAt != "" {
		if _, err := time.Parse(time.RFC3339Nano, untilAt); err != nil {
			if _, err := time.Parse(time.RFC3339, untilAt); err != nil {
				return apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "untilAt 时间格式无效")
			}
		}
	}
	if _, _, valid := parsePluginBoolField(payload["allowWallet"]); !valid {
		return apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "allowWallet 必须是布尔值")
	}
	if _, present, valid := parsePluginBoolField(payload["pinned"]); !valid || (mode == "pin" && !present) {
		return apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "pinned 必须是布尔值")
	}
	if pinnedMins, present, valid := parsePluginIntField(payload["pinnedDurationMinutes"]); present && (!valid || pinnedMins < 60 || pinnedMins > 480) {
		return apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "pinnedDurationMinutes 必须是 60–480 的整数")
	}
	return nil
}
