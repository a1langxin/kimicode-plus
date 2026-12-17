package plugins

import (
	"context"
	"encoding/json"
	"net/http"
	"regexp"
	"strings"
)

const (
	commandPattern  = `^[a-zA-Z][a-zA-Z0-9._-]{0,63}$`
	maxViewsPerPlug = 4
	attachmentMax   = 16
	commandArgLimit = 64 << 10
)

var (
	viewIDExpr      = regexp.MustCompile(`^[a-zA-Z0-9_-]{1,64}$`)
	commandNameExpr = regexp.MustCompile(commandPattern)
)

// coreActionFor maps a privileged plugin action to the native action that
// implements it. A name absent here is forwarded unchanged only after the
// capability table matched it exactly.
var coreActionFor = map[string]string{
	"sessions.approve":  "session.reply",
	"sessions.abort":    "session.abort",
	"sessions.history":  "sessions.history",
	"models.list":       "models.list",
	"handoff.commit":    "handoff",
	"planner.threads":   "planner.threads",
	"planner.models":    "planner.models",
	"planner.create":    "planner.service.planner.create",
	"planner.get":       "planner.service.planner.get",
	"planner.configure": "planner.service.planner.configure",
	"planner.rename":    "planner.service.planner.rename",
	"planner.send":      "planner.service.planner.send",
	"planner.retry":     "planner.service.planner.retry",
	"planner.stop":      "planner.service.planner.stop",
	"planner.approve":   "planner.service.planner.approve",
	"planner.delete":    "planner.service.planner.delete",
}

func forwardPluginBools(out, payload map[string]any, keys ...string) {
	for _, key := range keys {
		if value, present, valid := parsePluginBoolField(payload[key]); present && valid {
			out[key] = value
		}
	}
}

func forwardPluginInts(out, payload map[string]any, minimum int64, keys ...string) {
	for _, key := range keys {
		if n, present, valid := parsePluginIntField(payload[key]); present && valid && n >= minimum {
			out[key] = n
		}
	}
}

func forwardPluginText(out, payload map[string]any, keys ...string) {
	for _, key := range keys {
		text, present, valid := parsePluginStringField(payload[key])
		if !present || !valid {
			continue
		}
		// An explicit empty workspace is distinct from an omitted workspace.
		if text != "" || key == "expectedWorkspaceId" || key == "expectedSourceWorkspaceId" || key == "expectedTargetWorkspaceId" {
			out[key] = text
		}
	}
}

// forwardParams rewrites plugin parameters into the native action's shape. Each
// entry is explicit so a plugin cannot smuggle extra fields into the native
// service through a generic passthrough.
func forwardParams(action string, payload map[string]any) map[string]any {
	switch action {
	case "sessions.approve":
		out := map[string]any{
			"id":            pluginSessionID(action, payload),
			"interactionId": payload["interactionId"],
			"value":         payload["value"],
		}
		forwardPluginText(out, payload, approvalTextFields...)
		forwardPluginInts(out, payload, 1, approvalEpochFields...)
		if exp, ok := payload["expiresAt"]; ok && exp != nil {
			out["expiresAt"] = exp
		} else if exp, ok := payload["passExpiresAt"]; ok && exp != nil {
			// The pre-rename field name keeps older renderer callers working;
			// the native layer only knows expiresAt.
			out["expiresAt"] = exp
		}
		return out
	case "recovery.get":
		out := map[string]any{}
		forwardPluginBools(out, payload, "force")
		return out
	case "sessions.abort", "sessions.diff", "sessions.prompts":
		return map[string]any{"id": payload["id"]}
	case "sessions.compact":
		out := map[string]any{"id": pluginSessionID(action, payload)}
		forwardPluginText(out, payload, "expectedContextRevision")
		for _, key := range sessionEpochFields {
			if epoch, present, valid := parsePluginIntField(payload[key]); present && valid && epoch > 0 {
				out["expectedBindingEpoch"] = epoch
				break
			}
		}
		return out
	case "accounts.switch":
		out := map[string]any{"id": stringValue(payload["id"])}
		forwardPluginBools(out, payload, accountSwitchBoolFields...)
		forwardPluginInts(out, payload, 0, accountSwitchIntFields...)
		forwardPluginText(out, payload, accountSwitchTextFields...)
		return out
	case "keepalive.session.set":
		out := map[string]any{
			"id":   pluginSessionID(action, payload),
			"mode": stringValue(payload["mode"]),
		}
		forwardPluginInts(out, payload, 1, "targetCount", "durationMinutes", "pinnedDurationMinutes")
		forwardPluginText(out, payload, "untilAt")
		forwardPluginBools(out, payload, "allowWallet", "pinned")
		return out
	case "sessions.continue":
		out := map[string]any{"id": payload["id"]}
		forwardPluginText(out, payload, continueTextFields...)
		forwardPluginInts(out, payload, 1, sessionEpochFields...)
		return out
	case "sessions.wait":
		out := map[string]any{"id": payload["id"]}
		if v, ok := payload["timeoutMs"]; ok {
			out["timeoutMs"] = v
		} else if v, ok := payload["timeout_ms"]; ok {
			out["timeoutMs"] = v
		}
		return out
	case "tools.list":
		out := map[string]any{}
		if sid := firstPluginString(payload, "sessionId", "session_id", "id"); sid != "" {
			out["sessionId"] = sid
		}
		return out
	case "mcp.servers", "mcp.test":
		out := map[string]any{}
		if action == "mcp.test" {
			out["name"] = stringValue(payload["name"])
		}
		forwardPluginText(out, payload, "cwd")
		return out
	case "tasks.list":
		out := map[string]any{"id": payload["id"]}
		forwardPluginText(out, payload, "status")
		return out
	case "tasks.stop":
		out := map[string]any{"id": payload["id"], "taskId": firstPluginString(payload, "taskId", "task_id")}
		if aid := firstPluginString(payload, "agentId", "agent_id"); aid != "" {
			out["agentId"] = aid
		}
		return out
	case "sessions.history":
		return map[string]any{
			"id":      payload["id"],
			"before":  payload["beforeOrdinal"],
			"size":    payload["pageSize"],
			"agentId": payload["agentId"],
		}
	case "sessions.watch", "sessions.unwatch":
		out := map[string]any{"id": payload["id"]}
		if agentIds, ok := payload["agentIds"]; ok {
			out["agentIds"] = agentIds
		}
		return out
	default:
		return payload
	}
}

func (m *Manager) openSession(ctx context.Context, core Core, payload map[string]any) (any, error) {
	if err := validateSessionAction("sessions.open", payload); err != nil {
		return nil, err
	}
	id := stringValue(payload["id"])
	body, _ := json.Marshal(map[string]any{"id": id})
	if _, err := core.Action(ctx, "sessions.view", body); err != nil {
		return nil, coreFailure("sessions.open", err)
	}
	return map[string]any{"id": id}, nil
}

// sendAttachments validates the picked files and forwards them through the
// existing sessions.send path, so a plugin gets exactly the same attachment
// handling as the native composer.
func (m *Manager) sendAttachments(ctx context.Context, id, token string, payload json.RawMessage) (any, error) {
	input, err := decodeObject(payload)
	if err != nil {
		return nil, err
	}
	sessionID := stringValue(input["id"])
	text := stringValue(input["text"])
	if sessionID == "" {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_ATTACHMENT_SESSION", "缺少会话 ID")
	}
	paths, err := parseAttachmentPaths(input["paths"])
	if err != nil {
		return nil, err
	}
	if len(paths) == 0 {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_ATTACHMENT_EMPTY", "没有选择附件")
	}
	files, err := m.validateStagedPaths(id, token, paths)
	if err != nil {
		return nil, err
	}
	defer m.releaseSentPaths(files)
	m.mu.Lock()
	core := m.core
	m.mu.Unlock()
	if core == nil {
		return nil, apiError(http.StatusServiceUnavailable, "PLUGIN_CORE_UNAVAILABLE", "核心服务尚未就绪，无法发送附件")
	}
	mode := stringValue(input["mode"])
	body, _ := json.Marshal(map[string]any{"id": sessionID, "text": text, "attachments": files, "mode": mode})
	value, err := core.Action(ctx, "sessions.send", body)
	if err != nil {
		return nil, coreFailure("attachments.send", err)
	}
	_ = recordActivity(ctx, m.db, id, ActivitySession, "插件发送附件消息", m.now())
	return value, nil
}

// handoffPreview builds the preview a handoff shows before anything is sent. It
// reports the normalized target and the exact text, so the plugin can render a
// form without duplicating the core's validation. The directory, model and title
// are echoed for a new session only: an existing target keeps its own.
func handoffPreview(targetID, mode, text, cwd, model, title string) (any, error) {
	text = strings.TrimSpace(text)
	if text == "" || len(text) > 200000 {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_HANDOFF_TEXT", "交接内容必须为 1–200000 字节")
	}
	targetID = strings.TrimSpace(targetID)
	mode = strings.TrimSpace(mode)
	switch mode {
	case "":
		mode = "inherit"
		if targetID == "" {
			mode = "plan"
		}
	case "inherit":
		if targetID == "" {
			return nil, apiError(http.StatusBadRequest, "PLUGIN_HANDOFF_MODE", "仅已有会话可以保留原模式")
		}
	case "normal", "plan", "tower":
	default:
		return nil, apiError(http.StatusBadRequest, "PLUGIN_HANDOFF_MODE", "交接模式必须是 inherit、normal、plan 或 tower")
	}
	preview := map[string]any{
		"targetId":   targetID,
		"mode":       mode,
		"text":       text,
		"bytes":      len(text),
		"newSession": targetID == "",
	}
	if targetID == "" {
		// The core makes the final call on every one of these (the directory must
		// exist, the model must be in the catalog); the preview only shows what
		// would be requested.
		if cwd = strings.TrimSpace(cwd); cwd != "" {
			preview["cwd"] = cwd
		}
		if model = strings.TrimSpace(model); model != "" {
			preview["model"] = model
		}
		if title = strings.TrimSpace(title); title != "" {
			preview["title"] = title
		}
	}
	return preview, nil
}

func stringValue(value any) string {
	text, _ := value.(string)
	return strings.TrimSpace(text)
}

func decodeObject(raw json.RawMessage) (map[string]any, error) {
	if len(raw) == 0 || string(raw) == "null" {
		return map[string]any{}, nil
	}
	value := map[string]any{}
	if err := json.Unmarshal(raw, &value); err != nil {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "动作参数必须是 JSON 对象")
	}
	return value, nil
}
