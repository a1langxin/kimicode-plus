package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"
	"time"
)

func (s *NativeService) Action(ctx context.Context, action string, payload json.RawMessage) (any, error) {
	input := map[string]any{}
	if len(payload) > 0 && string(payload) != "null" {
		if err := json.Unmarshal(payload, &input); err != nil {
			return nil, errors.New("动作参数必须是对象")
		}
	}
	if strings.HasPrefix(action, "extbridge.") {
		return s.handleExtBridgeAction(ctx, action, input)
	}
	if strings.HasPrefix(action, "schedule.") {
		return s.scheduleAction(ctx, action, input)
	}
	if strings.HasPrefix(action, "planner.") {
		return s.plannerAction(ctx, action, payload)
	}
	switch action {
	case "bootstrap":
		return s.bootstrap(ctx)
	case "features.get":
		return s.addonFeatures(ctx)
	case "features.set":
		return s.setAddonFeatures(ctx, payload)
	case "events.poll":
		return s.pollEvents(ctx, input)
	case "session.view", "sessions.view":
		return s.sessionView(ctx, stringInput(input, "id"))
	case "sessions.list":
		// A plugin-visible list that carries only session metadata. bootstrap also
		// returns models, planner threads and recovery settings, which a plugin with
		// sessions:read must not receive.
		sessions, err := s.kap.Sessions(ctx)
		if err != nil {
			return nil, err
		}
		return map[string]any{"items": s.projectSessionList(sessions), "total": len(sessions)}, nil
	case "sessions.diff":
		return s.sessionDiff(ctx, stringInput(input, "id"))
	case "sessions.watch", "sessions.unwatch":
		return s.sessionSubscription(input, action == "sessions.watch")
	case "sessions.history":
		return s.sessionHistory(ctx, input)
	case "sessions.prompts":
		return s.kap.Prompts(ctx, stringInput(input, "id"))
	case "sessions.wait":
		timeoutMS := intInput(input, "timeoutMs", -1)
		if timeoutMS < 0 {
			timeoutMS = intInput(input, "timeout_ms", 15000)
		}
		return s.kap.WaitSession(ctx, stringInput(input, "id"), timeoutMS)
	case "sessions.continue":
		return s.continueSession(ctx, input)
	case "sessions.compact":
		return s.manualCompactSession(ctx, input)
	case "tools.list":
		return s.kap.Tools(ctx, stringInput(input, "sessionId", "session_id"))
	case "mcp.servers":
		return s.kap.MCPServers(ctx, stringInput(input, "cwd"))
	case "mcp.test":
		return s.kap.TestMCPServer(ctx, stringInput(input, "name"), stringInput(input, "cwd"))
	case "tasks.list":
		return s.sessionTasks(ctx, stringInput(input, "id"), stringInput(input, "status"))
	case "tasks.watch", "tasks.unwatch", "tasks.stop":
		return s.taskAction(ctx, action, input)
	case "models.list":
		models, err := s.kap.Models(ctx)
		if err != nil {
			return nil, err
		}
		return map[string]any{"items": models, "total": len(models)}, nil
	case "session.create", "sessions.create":
		return s.createSession(ctx, input)
	case "sessions.send":
		value, err := s.sendPrompt(ctx, input)
		res := map[string]any{"sessionId": stringInput(input, "id")}
		if ids, ok := value.(map[string]any); ok && err == nil {
			for key, id := range ids {
				res[key] = id
			}
		}
		return res, err
	case "session.watch":
		return s.watchSessionView(ctx, stringInput(input, "id"))
	case "session.unwatch":
		id := stringInput(input, "id")
		s.UnwatchSession(id)
		return map[string]any{"watching": false}, nil
	case "session.send":
		return s.sendSessionPrompt(ctx, input)
	case "session.abort":
		id := stringInput(input, "id")
		if id == "" {
			return nil, errors.New("缺少会话 ID")
		}
		s.touchSession(id)
		raw, err := s.kap.Request(ctx, http.MethodPost, "/sessions/"+id+":abort", map[string]any{})
		return rawAsAny(raw), err
	case "session.reply":
		return s.reply(ctx, input)
	case "handoff":
		return s.handoff(ctx, input)
	case "config.get":
		raw, err := s.kap.Request(ctx, http.MethodGet, "/config", nil)
		if err != nil {
			return nil, err
		}
		return visibleConfig(raw)
	case "config.save":
		return s.saveOfficialConfig(ctx, payload)
	case "providers.updateModel":
		return s.updateProviderModel(ctx, input)
	case "providers.updateModels":
		return s.updateProviderModels(ctx, input)
	case "providers.saveOfficialForm":
		return s.saveOfficialProviderForm(ctx, input)
	case "providers.modelSuggestion":
		return s.providerModelSuggestion(ctx, input)
	case "providers.catalogStatus":
		return s.providerCatalogStatus(ctx, input)
	case "providers.catalogRefresh":
		return s.providerCatalogRefresh(ctx, input)
	case "providers.resolveModelPreview":
		return s.providerResolveModelPreview(ctx, input)
	case "providers.discoverModels":
		return s.providerDiscoverModels(ctx, input)
	case "agents.pool.get":
		return s.agentsPoolGet(ctx)
	case "agents.pool.set":
		return s.agentsPoolSet(ctx, input)
	case "agents.rules.get":
		return s.agentsRulesGet(ctx)
	case "agents.rules.set":
		return s.agentsRulesSet(ctx, input)
	case "managed.usage":
		raw, err := s.kap.Request(ctx, http.MethodGet, "/oauth/usage", nil)
		return rawAsAny(raw), err
	case "attach.status":
		return s.attachStatus(ctx), nil
	case "diagnostics.get":
		return s.diagnosticsStatus(), nil
	case "update.status", "update.check", "update.apply":
		s.mu.Lock()
		manager := s.updater
		s.mu.Unlock()
		if manager == nil {
			return nil, errors.New("核心更新服务尚未启用")
		}
		switch action {
		case "update.check":
			return manager.Check(ctx)
		case "update.apply":
			return manager.StartApply(ctx)
		default:
			return manager.Status(), nil
		}
	case "hostui.status", "hostui.check", "hostui.apply", "hostui.reset":
		manager := s.HostUI()
		if manager == nil {
			return nil, errors.New("宿主 UI 热更新服务尚未启用")
		}
		switch action {
		case "hostui.check":
			return manager.Check(ctx)
		case "hostui.apply":
			return manager.Apply(ctx)
		case "hostui.reset":
			return manager.Reset(ctx)
		default:
			return manager.Status(), nil
		}
	case "contracts.status":
		return s.ContractStatus(ctx), nil
	case "contracts.report":
		return s.reportContracts(payload)
	case "attach.enable":
		return s.enableAttach(ctx, input)
	case "attach.disable":
		return s.disableAttach()
	case "attach.reopen":
		return reopenHost(ctx, s)
	case "cache.summary":
		return s.cacheSummary(ctx, time.Now().UTC())
	case "cache.sessions":
		return s.cacheSessions(ctx, time.Now().UTC(), parseCacheLimit(input))
	case "cache.history":
		return s.cacheHistory(ctx, time.Now().UTC(), stringInput(input, "range"))
	case "cache.retention":
		return s.cacheRetention(ctx, time.Now().UTC())
	case "cache.receipts":
		return s.cacheReceipts(ctx, parseCacheLimit(input))
	case "cache.turns":
		before := time.Time{}
		if value := stringInput(input, "before"); value != "" {
			if parsed, err := time.Parse(time.RFC3339Nano, value); err == nil {
				before = parsed
			}
		}
		return s.cacheTurns(ctx, time.Now().UTC(), stringInput(input, "id"), parseCacheLimit(input), before)
	case "quota.balances":
		refresh, _ := input["refresh"].(bool)
		return s.quota.balances(ctx, refresh)
	case "automation.get":
		return s.automationSettings(ctx)
	case "automation.set":
		return s.saveAutomationSettings(ctx, payload)
	case "keepalive.session.get":
		return s.sessionKeepAliveView(ctx, stringInput(input, "id"), time.Now().UTC())
	case "keepalive.session.set":
		return s.setSessionKeepAlive(ctx, input)
	case "keepalive.list":
		return s.listSessionKeepAlives(ctx, time.Now().UTC())
	case "recovery.get":
		force, _ := input["force"].(bool)
		return s.recoveryView(ctx, force)
	case "recovery.set":
		return s.setRecovery(ctx, payload)
	case "recovery.watch":
		return s.watchRecovery(ctx, input)
	case "recovery.unwatch":
		return s.unwatchRecovery(ctx, input)
	case "recovery.check":
		return s.recoveryCheck(ctx)
	case "accounts.list":
		return s.accountsList(ctx, input)
	case "accounts.saveCurrent":
		return s.accountsSaveCurrent(ctx, input)
	case "accounts.beginAdd":
		return s.accountsBeginAdd(ctx, input)
	case "accounts.completeAdd":
		return s.accountsCompleteAdd(ctx, input)
	case "accounts.rename":
		return s.accountsRename(ctx, input)
	case "accounts.delete":
		return s.accountsDelete(ctx, input)
	case "accounts.refreshQuotas":
		return s.accountsRefreshQuotas(ctx, "")
	case "accounts.switchPreflight":
		return s.accountsSwitchPreflight(ctx, input)
	case "accounts.switch":
		return s.accountsSwitch(ctx, input)
	case "accounts.cancelPending":
		return s.accountsCancelPending(), nil
	case "accounts.resetVault":
		return s.accountsResetVault(ctx, input)
	default:
		return nil, fmt.Errorf("未知或未经允许的宿主动作：%s", action)
	}
}

func (s *NativeService) scheduleAction(ctx context.Context, action string, input map[string]any) (any, error) {
	s.mu.Lock()
	scheduler := s.scheduler
	s.mu.Unlock()
	if scheduler == nil {
		return nil, errors.New("定时任务调度引擎尚未启用")
	}
	pluginOwner := stringInput(input, "pluginOwner")
	if pluginOwner == "" {
		return nil, errors.New("缺少插件身份标识")
	}
	delete(input, "pluginOwner")
	cleaned, err := json.Marshal(input)
	if err != nil {
		return nil, err
	}
	return scheduler.SchedulerAction(ctx, pluginOwner, action, cleaned)
}

func (s *NativeService) plannerAction(ctx context.Context, action string, payload json.RawMessage) (any, error) {
	// Model discovery uses the official catalog even if no planner is installed.
	if action == "planner.models" {
		models, err := s.kap.Models(ctx)
		if err != nil {
			return nil, err
		}
		return map[string]any{"items": models}, nil
	}

	// The local planner service and read-only thread discovery are available
	// independently of the legacy built-in planner UI.
	const servicePrefix = "planner.service."
	if !strings.HasPrefix(action, servicePrefix) && action != "planner.threads" {
		features, err := s.addonFeatures(ctx)
		if err != nil {
			return nil, err
		}
		if !features.Planner {
			return nil, errors.New("规划是附加功能，请先在设置中开启")
		}
	}
	s.mu.Lock()
	planner := s.planner
	s.mu.Unlock()
	if planner == nil {
		return nil, errors.New("规划模块尚未启用")
	}
	if action == "planner.threads" {
		threads, err := planner.PlannerThreads(ctx)
		if err != nil {
			return nil, err
		}
		return map[string]any{"items": threads}, nil
	}
	return planner.PlannerAction(ctx, strings.TrimPrefix(action, servicePrefix), payload)
}

func (s *NativeService) pollEvents(ctx context.Context, input map[string]any) (any, error) {
	after, _ := input["after"].(float64)
	wait, _ := input["waitMs"].(float64)
	if wait < 0 || wait > 10000 {
		wait = 10000
	}
	// The core is shutting down: answer immediately instead of blocking the
	// caller until its own timeout, so exit and updater restarts are quick.
	if s.ctx != nil && s.ctx.Err() != nil {
		return EventPage{Events: []Event{}, Next: int64(after)}, nil
	}
	scopes := []string{}
	rawScopes, _ := input["scopes"].([]any)
	for _, value := range rawScopes {
		if scope, ok := value.(string); ok && len(scope) <= 200 {
			scopes = append(scopes, scope)
		}
	}
	return s.bus.Poll(ctx, int64(after), scopes, time.Duration(wait)*time.Millisecond), nil
}

func (s *NativeService) watchSessionView(ctx context.Context, id string) (any, error) {
	// The read and the subscribe fail for different reasons and must not be
	// conflated: a transient official WebSocket drop makes the subscribe fail
	// while the history was already read. Returning the error alone throws
	// that history away and leaves the pane with nothing to show.
	view, err := s.sessionView(ctx, id)
	if err != nil {
		return nil, err
	}
	if watchErr := s.WatchSession(id); watchErr != nil {
		// No reference is held here: WatchSession rolls its own count back on
		// a failed first subscribe, so the caller must not unwatch.
		return map[string]any{"watching": false, "view": view, "watchError": watchErr.Error()}, nil
	}
	return map[string]any{"watching": true, "view": view}, nil
}

func (s *NativeService) sessionSubscription(input map[string]any, watch bool) (any, error) {
	id := stringInput(input, "id")
	agentIDs := stringSliceInput(input, "agentIds")
	if len(agentIDs) == 0 {
		agentIDs = stringSliceInput(input, "agent_ids")
	}
	if !watch {
		s.UnwatchSessionAgents(id, agentIDs)
		return map[string]any{"watching": false, "sessionId": id}, nil
	}
	if err := s.WatchSessionAgents(id, agentIDs); err != nil {
		return nil, err
	}
	res := map[string]any{"watching": true, "sessionId": id}
	if len(agentIDs) > 0 {
		res["agentIds"] = agentIDs
	}
	return res, nil
}

func (s *NativeService) taskAction(ctx context.Context, action string, input map[string]any) (any, error) {
	id := stringInput(input, "id")
	agentID := stringInput(input, "agentId", "agent_id")
	taskID := stringInput(input, "taskId", "task_id")
	// Stop can resolve an omitted agent from the session's cached task.
	if action == "tasks.stop" {
		return s.stopSessionTask(ctx, id, agentID, taskID)
	}
	watch := action == "tasks.watch"
	var task *NativeTask
	if watch {
		sinceOffset := taskWatchBytes(input, 0, "sinceOffset", "since_offset")
		tailBytes := taskWatchBytes(input, 1, "tailBytes", "tail_bytes")
		var err error
		task, err = s.WatchTask(ctx, id, agentID, taskID, sinceOffset, tailBytes)
		if err != nil {
			return nil, err
		}
	} else {
		s.UnwatchTask(id, agentID, taskID)
	}
	res := map[string]any{"watching": watch, "sessionId": id, "agentId": firstNonEmpty(agentID, "main"), "taskId": taskID}
	if task != nil {
		res["task"] = task
	}
	return res, nil
}
