package desktop

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"slices"
	"strings"
	"time"

	"enhancedkimi/internal/cache"
)

type SessionKeepAliveView struct {
	SessionID               string              `json:"sessionId"`
	State                   string              `json:"state"`
	Mode                    string              `json:"mode"`
	TargetCount             int                 `json:"targetCount"`
	EffectiveEnabled        bool                `json:"effectiveEnabled"`
	EffectiveLimit          int                 `json:"effectiveLimit"`
	UsedCount               int                 `json:"usedCount"`
	RemainingCount          *int                `json:"remainingCount,omitempty"`
	StatusLabel             string              `json:"statusLabel"`
	StatusTone              string              `json:"statusTone"`
	LastResult              string              `json:"lastResult,omitempty"`
	LastResultLabel         string              `json:"lastResultLabel,omitempty"`
	LastNote                string              `json:"lastNote,omitempty"`
	LastKeepAliveAt         string              `json:"lastKeepAliveAt,omitempty"`
	StoppedReason           string              `json:"stoppedReason,omitempty"`
	StoppedDetail           string              `json:"stoppedDetail,omitempty"`
	EstimatedTokens         int64               `json:"estimatedTokens"`
	BudgetTokens            int64               `json:"budgetTokens"`
	SpentTokens             int64               `json:"spentTokens"`
	Policy                  ResolvedCachePolicy `json:"policy"`
	InFlight                bool                `json:"inFlight"`
	GlobalEnabled           bool                `json:"globalEnabled"`
	GlobalCount             int                 `json:"globalCount"`
	LeaseID                 string              `json:"leaseId,omitempty"`
	UntilAt                 string              `json:"untilAt,omitempty"`
	LeaseSource             string              `json:"leaseSource,omitempty"`
	AnchorSource            string              `json:"anchorSource,omitempty"`
	BindingEpoch            uint64              `json:"bindingEpoch,omitempty"`
	ContextTokens           int64               `json:"contextTokens,omitempty"`
	ContextLimit            *int64              `json:"contextLimit,omitempty"`
	CompactionHintThreshold int64               `json:"compactionHintThreshold,omitempty"`
	SuggestManualCompaction bool                `json:"suggestManualCompaction,omitempty"`
	LastCoverage            *float64            `json:"lastCoverage,omitempty"`
	LastOutputTokens        *int64              `json:"lastOutputTokens,omitempty"`
	Anomaly                 bool                `json:"anomaly,omitempty"`
	WalletStatus            string              `json:"walletStatus,omitempty"`
	Pinned                  bool                `json:"pinned,omitempty"`
	PinnedDurationMinutes   int                 `json:"pinnedDurationMinutes,omitempty"`
}

type KeepAliveListItem struct {
	SessionID             string `json:"sessionId"`
	Title                 string `json:"title,omitempty"`
	Mode                  string `json:"mode"`
	Active                bool   `json:"active"`
	Pinned                bool   `json:"pinned,omitempty"`
	PinnedDurationMinutes int    `json:"pinnedDurationMinutes,omitempty"`
	LeaseID               string `json:"leaseId,omitempty"`
	LeaseSource           string `json:"leaseSource,omitempty"`
	UsedCount             int    `json:"usedCount"`
	TargetCount           int    `json:"targetCount"`
	RemainingCount        int    `json:"remainingCount"`
	UntilAt               string `json:"untilAt,omitempty"`
	StoppedReason         string `json:"stoppedReason,omitempty"`
	StoppedDetail         string `json:"stoppedDetail,omitempty"`
	LastResult            string `json:"lastResult,omitempty"`
	InFlight              bool   `json:"inFlight,omitempty"`
}

func (s *NativeService) listSessionKeepAlives(ctx context.Context, now time.Time) (map[string]any, error) {
	s.idleStateMu.Lock()
	records, err := s.loadAllSessionKeepAlives(ctx)
	s.idleStateMu.Unlock()
	if err != nil {
		return nil, err
	}
	settings, err := s.automationSettings(ctx)
	if err != nil {
		return nil, err
	}
	items := make([]KeepAliveListItem, 0, len(records))
	for _, rec := range records {
		leaseID := strings.TrimSpace(rec.LeaseID)
		inFlight := s.isIdleKeepAliveInFlight(rec.SessionID)
		binding, hasBinding := parseKeepAliveLeaseBinding(rec.BindingJSON)
		pinned := hasBinding && binding.Pinned
		if !pinned && leaseID == "" && !inFlight && rec.Mode != IdleModeCount {
			continue
		}
		remaining := rec.TargetCount - rec.UsedCount
		if remaining < 0 {
			remaining = 0
		}
		expired := false
		if rec.UntilAt != "" {
			if until := parseSortableOrRFC3339(rec.UntilAt); !until.IsZero() && !now.Before(until) {
				expired = true
			}
		}
		enabled, _ := effectiveIdleConfig(settings, rec)
		active := inFlight || (enabled && rec.Mode == IdleModeCount && leaseID != "" && strings.TrimSpace(rec.StoppedReason) == "" && !expired && (rec.TargetCount <= 0 || remaining > 0))
		if !active && !pinned {
			continue
		}
		leaseSource := "manual"
		if hasBinding && strings.TrimSpace(binding.LeaseSource) != "" {
			leaseSource = binding.LeaseSource
		}
		pinnedMins := 0
		if pinned {
			pinnedMins = binding.PinnedDurationMinutes
			if pinnedMins <= 0 {
				pinnedMins = 120
			}
		}
		items = append(items, KeepAliveListItem{
			SessionID:             rec.SessionID,
			Title:                 s.cachedTitle(rec.SessionID),
			Mode:                  rec.Mode,
			Active:                active,
			Pinned:                pinned,
			PinnedDurationMinutes: pinnedMins,
			LeaseID:               leaseID,
			LeaseSource:           leaseSource,
			UsedCount:             rec.UsedCount,
			TargetCount:           rec.TargetCount,
			RemainingCount:        remaining,
			UntilAt:               rec.UntilAt,
			StoppedReason:         rec.StoppedReason,
			StoppedDetail:         rec.StoppedDetail,
			LastResult:            rec.LastResult,
			InFlight:              inFlight,
		})
	}
	slices.SortFunc(items, func(a, b KeepAliveListItem) int {
		return strings.Compare(a.SessionID, b.SessionID)
	})
	return map[string]any{"items": items}, nil
}

func (s *NativeService) publishSessionKeepAliveUpdate(ctx context.Context, id string, now time.Time) {
	if view, err := s.sessionKeepAliveView(ctx, id, now); err == nil {
		s.bus.Publish("keepalive", map[string]any{"type": "keepalive.session", "sessionId": id, "view": view})
		s.bus.Publish("automation", map[string]any{"type": "keepalive.changed", "sessionId": id})
	}
}

func (s *NativeService) publishKeepAliveAlert(id, reason, detail string) {
	message := detail
	if name := s.cachedTitle(id); name != "" {
		message = fmt.Sprintf("会话「%s」：%s", name, detail)
	}
	s.bus.Publish("keepalive", map[string]any{
		"type": "keepalive.alert", "sessionId": id, "reason": reason,
		"title": "缓存保活已停止", "severity": "warning", "message": message,
	})
}

func (s *NativeService) sessionKeepAliveView(ctx context.Context, sessionID string, now time.Time) (SessionKeepAliveView, error) {
	id := strings.TrimSpace(sessionID)
	if id == "" {
		return SessionKeepAliveView{}, errors.New("缺少会话 ID")
	}
	settings, err := s.automationSettings(ctx)
	if err != nil {
		return SessionKeepAliveView{}, err
	}
	record, err := s.loadSessionKeepAlive(ctx, id)
	if err != nil {
		return SessionKeepAliveView{}, err
	}
	snapshot, ok := s.automationSnapshot(id)
	if !ok {
		if raw, getErr := s.kap.Request(ctx, http.MethodGet, "/sessions/"+url.PathEscape(id), nil); getErr == nil {
			snapshot.session, _ = mapNativeSession(raw)
		}
	}
	store := s.initializedCacheStore()
	if store == nil {
		store = cache.OpenMetrics(s.db)
	}
	var step cache.Step
	if store != nil {
		step, _, _ = store.LastMainStep(ctx, id)
	}
	enabled, limit := effectiveIdleConfig(settings, record)
	inFlight := s.isIdleKeepAliveInFlight(id)
	policy := s.resolveSessionPolicy(ctx, snapshot, step, store, now)
	estimate := keepAliveTokenEstimate(snapshot.session, step)
	state, label, tone := KeepAliveStateDisabled, "未启用", "muted"
	var remaining *int
	reason, detail := "", ""
	var contextTokens int64
	var contextLimit *int64
	if snapshot.session.Usage != nil {
		contextTokens = snapshot.session.Usage.ContextTokens
		contextLimit = snapshot.session.Usage.ContextLimit
	}
	leaseBinding, hasBinding := parseKeepAliveLeaseBinding(record.BindingJSON)
	var cfgSnapshot map[string]any
	s.idleMu.Lock()
	cfgSnapshot = s.idleConfigCache
	s.idleMu.Unlock()
	capacityOK, _, effectiveLimit, capacityReason := checkKeepAliveCapacityMargin(snapshot.session, step, cfgSnapshot, policy.Model, leaseBinding)
	if effectiveLimit > 0 && contextLimit == nil {
		effectiveLimitCopy := effectiveLimit
		contextLimit = &effectiveLimitCopy
	}
	if enabled {
		if !inFlight {
			s.observeRealStep(ctx, &record, step)
		}
		count := max(0, limit-record.UsedCount)
		remaining = &count
		state, label, tone = KeepAliveStateActive, "保活中", "ok"
		decision := decideIdleKeepAlive(record, policy, now, limit, capacityOK, capacityReason)
		reason, detail = decision.reason, decision.detail
		if record.StoppedReason == "quota_low" || record.StoppedReason == "wallet_unauthorized" {
			reason, detail = record.StoppedReason, record.StoppedDetail
		}
		if sessionIsArchivedOrDone(snapshot.session) {
			reason, detail = "archived", "会话已归档或完成"
		}
		if inFlight {
			reason, detail = "", "正在核对本次保活请求"
		}
	} else if record.StoppedReason != "" {
		reason, detail = record.StoppedReason, record.StoppedDetail
	}
	if reason != "" {
		state, label, tone = KeepAliveStateStopped, "已停止", "warn"
	}
	var bindingEpoch uint64
	if hasBinding {
		bindingEpoch = leaseBinding.Principal.BindingEpoch
	}

	var lastCoverage *float64
	var lastOutputTokens *int64
	anomaly := isAnomalyStopReason(reason)
	if s.db != nil {
		var latestRaw string
		if qErr := s.db.QueryRowContext(ctx, `SELECT result FROM automation_intents WHERE kind='idle_keepalive' AND session_id=? ORDER BY created_at DESC,rowid DESC LIMIT 1`, id).Scan(&latestRaw); qErr == nil {
			receipt, _ := parseAutomationIntentReceipt(latestRaw)
			if receipt.Usage != nil {
				lastCoverage = receipt.Usage.Coverage
				out := receipt.Usage.Output
				lastOutputTokens = &out
			}
			if receipt.Anomaly && (record.LeaseID == "" || receipt.LeaseID == record.LeaseID) {
				anomaly = true
			}
		}
	}

	walletStatus := ""
	if policy.ProviderType == ProviderTypeSubscription {
		walletStatus = "unknown"
		if s.quota != nil {
			s.quota.mu.Lock()
			code := s.quota.codeUsage
			s.quota.mu.Unlock()
			if code != nil {
				cs := code.State()
				if cs.Status == "ok" && !cs.Stale {
					if ws := accountWalletFromCodeWallet(cs.Wallet, ""); ws != nil && ws.Status != "" {
						walletStatus = ws.Status
					}
				}
			}
		}
	} else if policy.ProviderType != "" {
		walletStatus = "not_applicable"
	}

	return SessionKeepAliveView{
		SessionID: id, State: state, Mode: record.Mode, TargetCount: record.TargetCount,
		EffectiveEnabled: enabled, EffectiveLimit: limit, UsedCount: record.UsedCount, RemainingCount: remaining,
		StatusLabel: label, StatusTone: tone, LastResult: record.LastResult, LastResultLabel: formatKeepAliveResultLabel(record.LastResult),
		LastNote: record.LastNote, LastKeepAliveAt: record.LastKeepAliveAt, StoppedReason: reason, StoppedDetail: detail,
		EstimatedTokens: estimate, BudgetTokens: effectiveLimit, SpentTokens: record.SpentTokens, Policy: policy, InFlight: inFlight,
		GlobalEnabled: settings.IdleKeepAlive.Enabled, GlobalCount: settings.IdleKeepAlive.DefaultCount,
		LeaseID: record.LeaseID, UntilAt: record.UntilAt, LeaseSource: leaseBinding.LeaseSource, AnchorSource: record.AnchorSource,
		BindingEpoch: bindingEpoch, ContextTokens: contextTokens, ContextLimit: contextLimit,
		CompactionHintThreshold: keepAliveCompactionHintLimit, SuggestManualCompaction: contextTokens >= keepAliveCompactionHintLimit,
		LastCoverage: lastCoverage, LastOutputTokens: lastOutputTokens, Anomaly: anomaly, WalletStatus: walletStatus,
		Pinned: leaseBinding.Pinned, PinnedDurationMinutes: leaseBinding.PinnedDurationMinutes,
	}, nil
}

func formatKeepAliveResultLabel(state string) string {
	switch state {
	case keepAliveSent, "acknowledged":
		return "已发送"
	case keepAliveHit, "verified":
		return "命中"
	case keepAliveMiss, "invalid":
		return "未命中"
	case "":
		return "尚未发送"
	default:
		return "未确认"
	}
}
