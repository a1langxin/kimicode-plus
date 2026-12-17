package desktop

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"strings"
	"time"

	"enhancedkimi/internal/cache"
)

type ResolvedCachePolicy struct {
	Model           string `json:"model"`
	Provider        string `json:"provider"`
	ProviderType    string `json:"providerType"`
	ProviderLabel   string `json:"providerLabel"`
	WindowMinutes   int    `json:"windowMinutes"`
	IntervalMinutes int    `json:"intervalMinutes"`
	Source          string `json:"source"`
}

func sessionIsArchivedOrDone(session NativeSession) bool {
	if session.Archived || strings.TrimSpace(session.ArchivedAt) != "" {
		return true
	}
	switch strings.ToLower(strings.TrimSpace(session.Status)) {
	case "archived", "done", "completed":
		return true
	}
	return false
}

func goalActiveForIdleKeepAlive(raw json.RawMessage) bool {
	if len(raw) == 0 || string(raw) == "null" {
		return false
	}
	var goal struct {
		Status string `json:"status"`
	}
	if json.Unmarshal(raw, &goal) != nil {
		return false
	}
	return strings.EqualFold(strings.TrimSpace(goal.Status), "active")
}

func providerLabelForType(kind string) string {
	switch kind {
	case ProviderTypeSubscription:
		return "订阅"
	case ProviderTypeOpenPlatform:
		return "开放平台"
	default:
		return "其他"
	}
}

func providerBaseURL(cfg map[string]any) string {
	for _, key := range []string{"base_url", "baseUrl", "url"} {
		if value, ok := cfg[key].(string); ok && strings.TrimSpace(value) != "" {
			return strings.TrimSpace(value)
		}
	}
	return ""
}

func classifyProvider(providerKey string, providerCfg map[string]any) string {
	key := strings.ToLower(strings.TrimSpace(providerKey))
	baseURL := providerBaseURL(providerCfg)

	if providerCfg != nil {
		if oauth, ok := providerCfg["oauth"]; ok && oauth != nil {
			switch typed := oauth.(type) {
			case string:
				if strings.TrimSpace(typed) != "" {
					return ProviderTypeSubscription
				}
			case map[string]any:
				if len(typed) > 0 {
					return ProviderTypeSubscription
				}
			case bool:
				if typed {
					return ProviderTypeSubscription
				}
			}
		}
		if typ, ok := providerCfg["type"].(string); ok {
			switch strings.ToLower(strings.TrimSpace(typ)) {
			case "kimi", "kimi-code", "managed":
				return ProviderTypeSubscription
			}
		}
	}

	if baseURL != "" {
		if parsed, err := url.Parse(baseURL); err == nil {
			host := strings.ToLower(parsed.Hostname())
			path := strings.ToLower(strings.TrimRight(parsed.Path, "/"))
			if host == "api.kimi.com" && (path == "/coding" || strings.HasPrefix(path, "/coding/")) {
				return ProviderTypeSubscription
			}
			if host == "api.moonshot.cn" || host == "api.moonshot.ai" {
				return ProviderTypeOpenPlatform
			}
		}
	}

	switch key {
	case "kimi-code", "managed:kimi-code", "kimi-for-coding", "managed":
		return ProviderTypeSubscription
	}
	if strings.Contains(key, "api.kimi.com/coding") {
		return ProviderTypeSubscription
	}
	if strings.Contains(key, "api.moonshot.cn") || strings.Contains(key, "api.moonshot.ai") {
		return ProviderTypeOpenPlatform
	}
	return ProviderTypeOther
}

func resolveCachePolicyFromConfig(modelID string, cfg map[string]any) ResolvedCachePolicy {
	modelID = strings.TrimSpace(modelID)
	if modelID == "" && cfg != nil {
		for _, key := range []string{"default_model", "defaultModel"} {
			if value, ok := cfg[key].(string); ok && strings.TrimSpace(value) != "" {
				modelID = strings.TrimSpace(value)
				break
			}
		}
	}

	providerKey, _ := splitModelKey(modelID)
	if cfg != nil {
		if models, ok := cfg["models"].(map[string]any); ok && modelID != "" {
			if entry, ok := models[modelID].(map[string]any); ok {
				if p, _ := entry["provider"].(string); strings.TrimSpace(p) != "" {
					providerKey = strings.TrimSpace(p)
				}
			} else {
				for key, raw := range models {
					entry, ok := raw.(map[string]any)
					if !ok {
						continue
					}
					entryModel, _ := entry["model"].(string)
					if key == modelID || strings.EqualFold(entryModel, modelID) || strings.HasSuffix(key, "/"+modelID) {
						if p, _ := entry["provider"].(string); strings.TrimSpace(p) != "" {
							providerKey = strings.TrimSpace(p)
						} else if p, _ := splitModelKey(key); p != "" {
							providerKey = p
						}
						break
					}
				}
			}
		}
	}

	var providerCfg map[string]any
	if cfg != nil && providerKey != "" {
		if providers, ok := cfg["providers"].(map[string]any); ok {
			if matched, ok := providers[providerKey].(map[string]any); ok {
				providerCfg = matched
			}
		}
	}

	kind := classifyProvider(providerKey, providerCfg)
	return ResolvedCachePolicy{Model: modelID, Provider: providerKey, ProviderType: kind, ProviderLabel: providerLabelForType(kind)}
}

func (s *NativeService) cachedOfficialConfig(ctx context.Context, now time.Time) map[string]any {
	s.idleMu.Lock()
	if s.idleConfigCache != nil && now.Sub(s.idleConfigAt) < 10*time.Second {
		cached := s.idleConfigCache
		s.idleMu.Unlock()
		return cached
	}
	s.idleMu.Unlock()

	raw, err := s.kap.Request(ctx, http.MethodGet, "/config", nil)
	if err != nil {
		s.idleMu.Lock()
		cached := s.idleConfigCache
		s.idleMu.Unlock()
		return cached
	}
	var parsed map[string]any
	if json.Unmarshal(raw, &parsed) != nil {
		return nil
	}
	s.idleMu.Lock()
	s.idleConfigCache = parsed
	s.idleConfigAt = now
	s.idleMu.Unlock()
	return parsed
}

func (s *NativeService) invalidateOfficialConfigCache() {
	s.idleMu.Lock()
	s.idleConfigCache = nil
	s.idleConfigAt = time.Time{}
	s.idleMu.Unlock()
}

func isCircuitBreakerStop(reason string) bool {
	switch reason {
	case "legacy_until_removed", "tool_call", "output_exceeded", "coverage_low", "unconfirmed", "probe_429", "quota_low", "wallet_unauthorized", "account_switched", "binding_changed":
		return true
	default:
		return false
	}
}

func shouldPublishKeepAliveAlert(reason string) bool {
	switch reason {
	case "tool_call", "output_exceeded", "coverage_low", "probe_429", "unconfirmed", "quota_low", "wallet_unauthorized", "account_switched", "binding_changed", "context_limit", "consecutive_misses":
		return true
	default:
		return false
	}
}

func (s *NativeService) initializedCacheStore() *cache.Store {
	s.cacheMu.Lock()
	defer s.cacheMu.Unlock()
	return s.store
}

func (s *NativeService) resolveSessionPolicy(ctx context.Context, snapshot automationSnapshot, lastStep cache.Step, _ *cache.Store, now time.Time) ResolvedCachePolicy {
	model := strings.TrimSpace(snapshot.session.Model)
	if model == "" && lastStep.Model != cache.ModelUnknown {
		model = lastStep.Model
	}
	return applyRetentionPolicy(resolveCachePolicyFromConfig(model, s.cachedOfficialConfig(ctx, now)), nil)
}

func isKeepAliveTerminalStop(reason string) bool {
	switch reason {
	case "undo_failed", "unconfirmed", "tool_call", "output_exceeded", "coverage_low", "probe_429", "quota_low", "wallet_unauthorized", "account_switched", "binding_changed", "user_message", "until_expired", "expired", "context_limit", "compacted":
		return true
	default:
		return false
	}
}

func isAnomalyStopReason(reason string) bool {
	switch reason {
	case "tool_call", "output_exceeded", "coverage_low", "probe_429", "unconfirmed":
		return true
	default:
		return false
	}
}

func resolveEffectiveModelContextLimit(session NativeSession, cfg map[string]any, modelID string, leaseBinding keepAliveLeaseBinding) int64 {
	if session.Usage != nil && session.Usage.ContextLimit != nil && *session.Usage.ContextLimit > 0 {
		return *session.Usage.ContextLimit
	}
	candidateModel := strings.TrimSpace(modelID)
	if candidateModel == "" {
		candidateModel = strings.TrimSpace(session.Model)
	}
	if candidateModel == "" && cfg != nil {
		for _, key := range []string{"default_model", "defaultModel"} {
			if value, ok := cfg[key].(string); ok && strings.TrimSpace(value) != "" {
				candidateModel = strings.TrimSpace(value)
				break
			}
		}
	}
	if cfg != nil && candidateModel != "" {
		if models, ok := cfg["models"].(map[string]any); ok {
			if entry, ok := models[candidateModel].(map[string]any); ok {
				if limit := intField(entry, "max_context_size", "maxContextSize"); limit > 0 {
					return limit
				}
			} else {
				for key, raw := range models {
					entry, ok := raw.(map[string]any)
					if !ok {
						continue
					}
					entryModel, _ := entry["model"].(string)
					if key == candidateModel || strings.EqualFold(entryModel, candidateModel) || strings.HasSuffix(key, "/"+candidateModel) {
						if limit := intField(entry, "max_context_size", "maxContextSize"); limit > 0 {
							return limit
						}
					}
				}
			}
		}
	}
	if leaseBinding.MaxContextTokens > 0 {
		return leaseBinding.MaxContextTokens
	}
	return 0
}

func checkKeepAliveCapacityMargin(session NativeSession, step cache.Step, cfg map[string]any, modelID string, leaseBinding keepAliveLeaseBinding) (ok bool, currentContext int64, limit int64, reason string) {
	currentContext = step.InputOther + step.InputCacheRead + step.InputCacheCreation
	if session.Usage != nil && session.Usage.ContextTokens > currentContext {
		currentContext = session.Usage.ContextTokens
	}
	limit = resolveEffectiveModelContextLimit(session, cfg, modelID, leaseBinding)
	if limit <= 0 {
		return false, currentContext, 0, "模型上下文上限未知，无法确认安全余量"
	}
	if currentContext <= 0 {
		return false, 0, limit, "当前上下文用量未知，无法确认安全余量"
	}
	required := currentContext + keepAliveProbeInputOverhead + keepAliveProbeOutputReserve + keepAliveContextSafetyMargin
	if required > limit {
		return false, currentContext, limit, fmt.Sprintf("当前上下文 %d 接近模型上限 %d（安全余量不足 %d Token），已停止保活", currentContext, limit, keepAliveContextSafetyMargin)
	}
	return true, currentContext, limit, ""
}

func idleKeepAliveBlocked(snapshot automationSnapshot, live cache.LiveSignals) bool {
	return compactionBlocked(snapshot, live) || goalBlocksIdle(snapshot) || goalActiveForIdleKeepAlive(snapshot.goal)
}

type keepAliveDecision struct {
	warm   bool
	due    bool
	reason string
	detail string
}

func decideIdleKeepAlive(record sessionKeepAliveRecord, policy ResolvedCachePolicy, now time.Time, limit int, capacityOK bool, capacityReason string) keepAliveDecision {
	if isKeepAliveTerminalStop(record.StoppedReason) {
		return keepAliveDecision{reason: record.StoppedReason, detail: record.StoppedDetail}
	}
	leaseBinding, hasBinding := parseKeepAliveLeaseBinding(record.BindingJSON)
	if record.Mode == IdleModeCount && record.LeaseID != "" && record.UntilAt != "" {
		until := parseSortableOrRFC3339(record.UntilAt)
		if !until.IsZero() && !now.Before(until) {
			return keepAliveDecision{reason: "until_expired", detail: "已达到本次保活截止时间"}
		}
	}
	lastRequest := parseSortableOrRFC3339(record.LastRequestAt)
	lastKA := parseSortableOrRFC3339(record.LastKeepAliveAt)
	const clockJumpTolerance = 5 * time.Second
	if record.Mode == IdleModeCount && record.LeaseID != "" {
		if (!lastRequest.IsZero() && lastRequest.Sub(now) > clockJumpTolerance) || (!lastKA.IsZero() && lastKA.Sub(now) > clockJumpTolerance) {
			return keepAliveDecision{reason: "expired", detail: "检测到系统时钟回退，本轮保活租约已静默结束"}
		}
		if hasBinding {
			if created := parseSortableOrRFC3339(leaseBinding.CreatedAt); !created.IsZero() && created.Sub(now) > clockJumpTolerance {
				return keepAliveDecision{reason: "expired", detail: "检测到系统时钟回退，本轮保活租约已静默结束"}
			}
		}
	}
	if record.Misses >= 2 {
		return keepAliveDecision{reason: "consecutive_misses", detail: "连续两次保活未命中缓存，等待下一次真实请求"}
	}
	elapsed := now.Sub(lastRequest)
	if policy.IntervalMinutes <= 0 {
		return keepAliveDecision{reason: "low_retention", detail: "短间隔的实测缓存读取比例过低"}
	}
	windowDur := time.Duration(policy.WindowMinutes) * time.Minute
	warm := !lastRequest.IsZero() && elapsed >= 0 && elapsed < windowDur
	if record.UsedCount >= limit {
		return keepAliveDecision{warm: warm && elapsed < time.Duration(policy.IntervalMinutes)*time.Minute && record.LastResult == keepAliveHit, reason: "count_exhausted", detail: "本轮保活次数已用完"}
	}
	if !warm {
		if record.Mode == IdleModeCount && record.LeaseID != "" && !lastRequest.IsZero() {
			created := parseSortableOrRFC3339(leaseBinding.CreatedAt)
			if record.UsedCount > 0 || created.IsZero() || lastRequest.Add(windowDur).After(created) {
				return keepAliveDecision{reason: "expired", detail: "休眠或空闲已超过缓存窗口，本轮保活租约已静默结束"}
			}
		}
		if record.UsedCount > 0 || (!lastRequest.IsZero() && elapsed < 0) {
			return keepAliveDecision{reason: "expired", detail: "当前缓存可能已冷却，等待下一次真实请求"}
		}
		return keepAliveDecision{detail: "等待下一次真实请求激活缓存"}
	}
	if !capacityOK {
		return keepAliveDecision{reason: "context_limit", detail: firstNonEmpty(capacityReason, "模型上下文容量或余量不足，已停止保活")}
	}
	if now.Before(parseSortableOrRFC3339(record.RetryAt)) {
		return keepAliveDecision{warm: true, detail: record.LastNote}
	}
	return keepAliveDecision{warm: true, due: elapsed >= time.Duration(policy.IntervalMinutes)*time.Minute}
}
