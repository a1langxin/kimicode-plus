package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/url"
	"strings"
	"time"

	"enhancedkimi/internal/cache"
	"enhancedkimi/internal/security"
	"enhancedkimi/internal/storage"
)

type keepAliveLeaseBinding struct {
	Principal             PrincipalBinding `json:"principal"`
	LeaseSource           string           `json:"leaseSource,omitempty"` // "manual" | "auto_bounded" | "pinned_auto"
	ModelID               string           `json:"modelId,omitempty"`
	MaxContextTokens      int64            `json:"maxContextTokens,omitempty"`
	AllowWallet           bool             `json:"allowWallet,omitempty"`
	CreatedAt             string           `json:"createdAt,omitempty"`
	AnchorTurnID          string           `json:"anchorTurnId,omitempty"`
	AnchorAt              string           `json:"anchorAt,omitempty"`
	PendingUserTurnAt     string           `json:"pendingUserTurnAt,omitempty"`
	Pinned                bool             `json:"pinned,omitempty"`
	PinnedDurationMinutes int              `json:"pinnedDurationMinutes,omitempty"`
}

func clampPinnedDurationMinutes(minutes int) int {
	if minutes < 60 {
		return 60
	}
	if minutes > 480 {
		return 480
	}
	return minutes
}

func pinnedKeepAliveMinutes(binding keepAliveLeaseBinding) int {
	if binding.PinnedDurationMinutes <= 0 {
		return 120
	}
	return clampPinnedDurationMinutes(binding.PinnedDurationMinutes)
}

func keepAliveCountForDuration(minutes int) int {
	if minutes < 30 {
		minutes = 30
	}
	if minutes > 480 {
		minutes = 480
	}
	count := (minutes + 24) / 25
	if count < idleKeepAliveMinCount {
		return idleKeepAliveMinCount
	}
	if count > idleKeepAliveMaxCount {
		return idleKeepAliveMaxCount
	}
	return count
}

const (
	keepAliveProbeInputOverhead  int64 = 256
	keepAliveProbeOutputReserve  int64 = 512
	keepAliveContextSafetyMargin int64 = 2048
	keepAliveMaxProbeOutput      int64 = 512
	keepAliveMinCoverage               = 0.50
	keepAliveCompactionHintLimit int64 = 300_000
)

func isAutomaticKeepAlive(binding keepAliveLeaseBinding) bool {
	return binding.LeaseSource == "auto_bounded" || binding.LeaseSource == "pinned_auto"
}

func effectiveIdleConfig(settings AutomationSettings, record sessionKeepAliveRecord) (bool, int) {
	binding, _ := parseKeepAliveLeaseBinding(record.BindingJSON)
	autoAllowed := settings.IdleKeepAlive.Enabled && (!settings.IdleKeepAlive.PinnedOnly || binding.Pinned)
	if record.Mode == IdleModeOff {
		return false, 0
	}
	if record.Mode == IdleModeCount {
		// Legacy mode='count' rows with empty lease_id must NEVER auto-activate.
		if strings.TrimSpace(record.LeaseID) == "" {
			return false, 0
		}
		if isAutomaticKeepAlive(binding) && !autoAllowed {
			return false, 0
		}
		return true, record.TargetCount
	}
	if !autoAllowed {
		return false, 0
	}
	_, targetCount, _, _ := boundedAutoKeepAlivePolicy(settings)
	return true, targetCount
}

func parseKeepAliveLeaseBinding(raw string) (keepAliveLeaseBinding, bool) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return keepAliveLeaseBinding{}, false
	}
	var b keepAliveLeaseBinding
	if json.Unmarshal([]byte(trimmed), &b) != nil {
		return keepAliveLeaseBinding{}, false
	}
	return b, true
}

func (s *NativeService) setSessionKeepAlive(ctx context.Context, input map[string]any) (SessionKeepAliveView, error) {
	id, mode := stringInput(input, "id"), stringInput(input, "mode")
	if id == "" {
		return SessionKeepAliveView{}, errors.New("缺少会话 ID")
	}
	if mode != IdleModeDefault && mode != IdleModeOff && mode != IdleModeCount && mode != "pin" {
		return SessionKeepAliveView{}, errors.New("保活模式无效")
	}
	now := time.Now().UTC()
	settings, _ := s.automationSettings(ctx)
	allowWallet, _ := input["allowWallet"].(bool)

	var leaseID string
	var untilAt string
	var newLeaseBinding keepAliveLeaseBinding
	var admissionReason string
	var admissionDetail string
	var derivedCount int
	var durationMinutes int
	pin, hasPin := input["pinned"].(bool)
	if mode == "pin" && !hasPin {
		return SessionKeepAliveView{}, errors.New("缺少常驻标记")
	}

	if mode == IdleModeCount {
		targetCount := intInput(input, "targetCount", 0)
		durationMinutes = intInput(input, "durationMinutes", 0)
		if _, supplied := input["durationMinutes"]; supplied && (durationMinutes <= 0 || durationMinutes > 480) {
			return SessionKeepAliveView{}, errors.New("手动保活持续时长须为 1–480 分钟")
		}
		if targetCount == 0 && durationMinutes > 0 {
			derivedCount = keepAliveCountForDuration(durationMinutes)
		}
		if targetCount != 0 && (targetCount < idleKeepAliveMinCount || targetCount > idleKeepAliveMaxCount) {
			return SessionKeepAliveView{}, errors.New("单会话保活次数须为 1–20 次")
		}
		untilTime := now.Add(2 * time.Hour)
		if rawUntil := stringInput(input, "untilAt"); rawUntil != "" {
			parsed, parseErr := time.Parse(time.RFC3339Nano, rawUntil)
			if parseErr != nil {
				parsed, parseErr = time.Parse(time.RFC3339, rawUntil)
			}
			if parseErr != nil || !parsed.After(now) {
				return SessionKeepAliveView{}, errors.New("手动保活截止时间无效或已过期")
			}
			untilTime = parsed.UTC()
		} else if durationMinutes > 0 {
			untilTime = now.Add(time.Duration(durationMinutes) * time.Minute)
		}
		if untilTime.Sub(now) > 8*time.Hour {
			return SessionKeepAliveView{}, errors.New("手动保活持续时长不能超过 8 小时（480 分钟）")
		}
		untilAt = storage.SortableTime(untilTime)

		snapshot, ok := s.automationSnapshot(id)
		var anchorTurnID string
		if !ok {
			if loaded, readErr := s.readSession(ctx, id); readErr == nil {
				snapshot = snapshotFromCache(loaded)
				if len(loaded.turns) > 0 {
					anchorTurnID = loaded.turns[len(loaded.turns)-1].TurnID
				}
			} else if raw, getErr := s.kap.Request(ctx, http.MethodGet, "/sessions/"+url.PathEscape(id), nil); getErr == nil {
				snapshot.session, _ = mapNativeSession(raw)
			}
		} else {
			s.mu.Lock()
			if cached, exists := s.cache[id]; exists && len(cached.turns) > 0 {
				anchorTurnID = cached.turns[len(cached.turns)-1].TurnID
			}
			s.mu.Unlock()
		}
		store := s.initializedCacheStore()
		var lastStep cache.Step
		if store != nil {
			lastStep, _, _ = store.LastMainStep(ctx, id)
			if anchorTurnID == "" && lastStep.TurnID != "" {
				anchorTurnID = lastStep.TurnID
			}
		}
		policy := s.resolveSessionPolicy(ctx, snapshot, lastStep, store, now)
		liveBinding, principalOK, principalErr := s.resolveLivePrincipalBinding(ctx)
		if policy.ProviderType == ProviderTypeSubscription {
			if principalErr != nil || !principalOK {
				admissionReason = "quota_low"
				admissionDetail = "无法核实当前订阅账号身份绑定，已拒绝开启保活"
			} else {
				blocked, _, detail := s.checkIdleQuotaGuardWithOptions(ctx, settings, policy, liveBinding, allowWallet, true, now)
				if blocked {
					admissionReason = keepAliveQuotaStopReason(detail)
					admissionDetail = detail
				}
			}
		}
		if admissionReason == "" {
			leaseID = "lease_" + security.Random()[:16]
			maxCtx := resolveEffectiveModelContextLimit(snapshot.session, s.cachedOfficialConfig(ctx, now), policy.Model, keepAliveLeaseBinding{})
			newLeaseBinding = keepAliveLeaseBinding{
				Principal:        liveBinding,
				LeaseSource:      "manual",
				ModelID:          policy.Model,
				MaxContextTokens: maxCtx,
				AllowWallet:      allowWallet,
				CreatedAt:        storage.SortableTime(now),
				AnchorTurnID:     anchorTurnID,
			}
		}
	}

	s.idleStateMu.Lock()
	record, err := s.loadSessionKeepAlive(ctx, id)
	if err == nil {
		binding, _ := parseKeepAliveLeaseBinding(record.BindingJSON)
		pinned, pinnedDuration := binding.Pinned, binding.PinnedDurationMinutes
		if hasPin {
			pinned = pin
		}
		if mins := intInput(input, "pinnedDurationMinutes", 0); mins > 0 {
			pinnedDuration = clampPinnedDurationMinutes(mins)
		} else if pinned && pinnedDuration <= 0 {
			pinnedDuration = pinnedKeepAliveMinutes(keepAliveLeaseBinding{PinnedDurationMinutes: durationMinutes})
		}
		if !pinned {
			pinnedDuration = 0
		}
		switch mode {
		case "pin":
			if pinned && !binding.Pinned && record.Mode == IdleModeOff {
				record.Mode = IdleModeDefault
			}
			if !pinned && binding.LeaseSource == "pinned_auto" {
				record.Mode = IdleModeDefault
				record.LeaseID, record.UntilAt = "", ""
			}
		case IdleModeCount:
			if derivedCount > 0 {
				record.TargetCount = derivedCount
			} else {
				record.TargetCount = intInput(input, "targetCount", record.TargetCount)
			}
			if record.TargetCount < idleKeepAliveMinCount || record.TargetCount > idleKeepAliveMaxCount {
				s.idleStateMu.Unlock()
				return SessionKeepAliveView{}, errors.New("单会话保活次数须为 1–20 次")
			}
			record.Mode = IdleModeCount
			if admissionReason != "" {
				record.LeaseID = ""
				record.UntilAt = ""
				record.StoppedReason = admissionReason
				record.StoppedDetail = admissionDetail
				binding = keepAliveLeaseBinding{}
			} else {
				record.LeaseID = leaseID
				record.UntilAt = untilAt
				binding = newLeaseBinding
				record.UsedCount = 0
				record.Misses = 0
				record.SpentTokens = 0
				record.RetryAt = ""
				record.LastPrompt = ""
				record.LastResult = ""
				record.LastNote = ""
				record.StoppedReason = ""
				record.StoppedDetail = ""
			}
		default:
			record.Mode = mode
			record.LeaseID = ""
			record.UntilAt = ""
			binding = keepAliveLeaseBinding{}
			if mode == IdleModeOff || record.StoppedReason == "legacy_until_removed" {
				record.StoppedReason, record.StoppedDetail = "", ""
			}
		}
		binding.Pinned, binding.PinnedDurationMinutes = pinned, pinnedDuration
		record.BindingJSON = ""
		if binding != (keepAliveLeaseBinding{}) {
			encoded, _ := json.Marshal(binding)
			record.BindingJSON = string(encoded)
		}
		err = s.saveSessionKeepAlive(ctx, record, now)
	}
	s.idleStateMu.Unlock()
	if err != nil {
		return SessionKeepAliveView{}, err
	}
	s.wakeAutomation()
	view, err := s.sessionKeepAliveView(ctx, id, now)
	if err == nil {
		s.bus.Publish("keepalive", map[string]any{"type": "keepalive.session", "sessionId": id, "view": view})
		s.bus.Publish("automation", map[string]any{"type": "keepalive.changed", "sessionId": id})
	}
	return view, err
}
