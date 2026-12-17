package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"enhancedkimi/internal/storage"
)

// Even an explicitly confirmed force switch must stop before pausing automation or changing the active account.
func assertAccountSwitchRejected(t *testing.T, service *NativeService, fake *fakeAccountKAP, payload map[string]any, wantCode string, wantStatus int, wantMessage string) {
	t.Helper()
	pauser := &fakeSchedulerPauser{}
	service.UseScheduler(pauser)
	before := fake.readDiskToken(t)
	beforePath := fake.credPath()
	payload["force"], payload["confirmForce"] = true, true
	raw, err := json.Marshal(payload)
	if err != nil {
		t.Fatal(err)
	}
	_, switchErr := service.Action(context.Background(), "accounts.switch", raw)
	if switchErr == nil {
		t.Fatal("switch unexpectedly succeeded")
	}
	var native *NativeError
	if wantCode == "" {
		if errors.As(switchErr, &native) {
			t.Fatalf("expected plain error, got NativeError %s/%d", native.Code, native.Status)
		}
		if switchErr.Error() != wantMessage {
			t.Fatalf("error = %q, want %q", switchErr.Error(), wantMessage)
		}
	} else if !errors.As(switchErr, &native) || native.Code != wantCode || native.Status != wantStatus || native.Message != wantMessage {
		t.Fatalf("error = %v, want %s/%d %q", switchErr, wantCode, wantStatus, wantMessage)
	}
	if pauser.calls.Load() != 0 || service.isAutomationPausedForSwitch() {
		t.Fatal("rejected switch reached the automation pause")
	}
	if fake.credPath() != beforePath || fake.readDiskToken(t) != before {
		t.Fatal("rejected switch changed active credential")
	}
	backups, err := filepath.Glob(filepath.Join(fake.home, "credentials", "*.ekd-bak"))
	if err != nil || len(backups) != 0 {
		t.Fatalf("unexpected backups after rejection: count=%d err=%v", len(backups), err)
	}
}

func newGuardedSwitchFixture(t *testing.T, turns ...NativeTurn) (*NativeService, *fakeAccountKAP, AccountSummary) {
	t.Helper()
	if len(turns) == 0 {
		turns = []NativeTurn{{TurnID: "turn-current"}}
	}
	service, fake, _ := newAccountTestService(t)
	source, target := saveTwoTestAccounts(t, service, fake)
	service.saveAccountQuota(context.Background(), target.ID, AccountQuotaSummary{
		Status: "ok", Principal: &PrincipalBinding{UserID: target.UserID, WorkspaceID: "ws-target"},
	})
	// Give the source a non-empty workspace so that explicit empty values exercise presence checks.
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch strings.TrimPrefix(r.URL.Path, NativeAPI) {
		case "/oauth/userinfo":
			writeNativeTestEnvelope(w, map[string]any{
				"kind": "ok", "userInfo": map[string]any{"userId": source.UserID, "workspaceId": "ws-source"},
			})
		case "/sessions/sess-1":
			writeNativeTestEnvelope(w, map[string]any{
				"id": "sess-1", "updated_at": "2026-12-10T10:00:00Z", "pending_interaction": "none",
				"agent_config": map[string]any{"model": "managed:kimi-code/k2.8"},
			})
		case "/sessions/sess-1/agents/main/turns":
			writeNativeTestEnvelope(w, map[string]any{"turns": turns})
		case "/sessions/sess-1/goal":
			writeNativeTestEnvelope(w, map[string]any{"status": "active"})
		case "/sessions/sess-1:continue":
			t.Error("rejected switch attempted to resume a turn")
			http.NotFound(w, r)
		default:
			fake.handle(w, r)
		}
	}))
	t.Cleanup(srv.Close)
	service.kap.mu.Lock()
	service.kap.base = srv.URL
	service.kap.mu.Unlock()
	quotaSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		t.Error("rejected switch unexpectedly refreshed quota")
		http.Error(w, "unexpected quota refresh", http.StatusServiceUnavailable)
	}))
	t.Cleanup(quotaSrv.Close)
	service.codeUsageEndpointOverride = quotaSrv.URL
	return service, fake, target
}

func TestAccountSwitchForceConfirmRejectsStaleIdentityAndSessionGuards(t *testing.T) {
	for _, tc := range []struct {
		name, field, value, message string
	}{
		{"stale-target-id", "expectedTargetId", "other-id", "目标账号已变化，请重新确认后再切换"},
		{"stale-target-user", "expectedTargetUserId", "uid-stale", "目标账号身份已变化，请重新确认后再切换"},
		{"stale-target-workspace", "expectedTargetWorkspaceId", "ws-stale", "目标账号工作区已变化，请重新确认后再切换"},
		{"empty-target-workspace", "expectedTargetWorkspaceId", "", "目标账号工作区已变化，请重新确认后再切换"},
		{"stale-source-user", "expectedSourceUserId", "uid-stale", "当前登录账号已变化，请重新确认后再切换"},
		{"stale-source-workspace", "expectedSourceWorkspaceId", "ws-stale", "当前工作区已变化，请重新确认后再切换"},
		{"empty-source-workspace", "expectedSourceWorkspaceId", "", "当前工作区已变化，请重新确认后再切换"},
		{"missing-session-id", "expectedContextRevision", "rev-stale", "缺少会话版本绑定标识，请刷新后再试"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			service, fake, target := newGuardedSwitchFixture(t)
			payload := map[string]any{"id": target.ID, tc.field: tc.value}
			assertAccountSwitchRejected(t, service, fake, payload, "CONFIRMATION_STALE", http.StatusConflict, tc.message)
		})
	}
}

func TestAccountSwitchRejectsChangedTurnBeforeContinuing(t *testing.T) {
	for _, tc := range []struct {
		name, revision, expectedTurn, continueTurn, message string
	}{
		{"changed-revision", "previous-revision", "turn-current", "turn-current", "会话上下文版本已变化，请刷新后再确认"},
		{"changed-turn", "", "turn-old", "turn-old", "会话当前回合已变化，请刷新后再确认"},
		{"different-turn", "", "turn-current", "turn-other", "续跑回合与确认回合不一致，请刷新后再确认"},
		{"non-rate-limited-turn", "", "turn-current", "turn-current", "目标回合不再是失败的 429 业务回合，无法自动续跑"},
	} {
		t.Run(tc.name, func(t *testing.T) {
			service, fake, target := newGuardedSwitchFixture(t)
			payload := map[string]any{
				"id": target.ID, "expectedSessionId": "sess-1", "expectedContextRevision": tc.revision,
				"expectedTurnId": tc.expectedTurn, "continueTurnId": tc.continueTurn,
			}
			assertAccountSwitchRejected(t, service, fake, payload, "CONFIRMATION_STALE", http.StatusConflict, tc.message)
		})
	}
}

func TestAccountSwitchRejectsMissingTargetAndUnsupportedActiveModel(t *testing.T) {
	for _, tc := range []struct {
		name, models, message string
		payload               map[string]any
	}{
		{"missing-target-id", "", "缺少目标账号 ID", map[string]any{}},
		{"unknown-target-id", "", "未找到目标账号", map[string]any{"id": "missing-account"}},
		{"unsupported-explicit-model", `["managed:kimi-code/k2.8"]`, "目标账号不支持当前会话所用的模型（managed:kimi-code/k2.5）",
			map[string]any{"activeModel": "managed:kimi-code/k2.5"}},
		{"unsupported-default-model", `["managed:kimi-code/k2.5"]`, "目标账号不支持当前会话所用的模型（managed:kimi-code/k2.8）",
			map[string]any{}},
	} {
		t.Run(tc.name, func(t *testing.T) {
			service, fake, _ := newAccountTestService(t)
			_, target := saveTwoTestAccounts(t, service, fake)
			if tc.models != "" {
				if _, err := service.db.Exec(`UPDATE kimi_accounts SET models_json=? WHERE id=?`, tc.models, target.ID); err != nil {
					t.Fatal(err)
				}
				tc.payload["id"] = target.ID
			}
			assertAccountSwitchRejected(t, service, fake, tc.payload, "", 0, tc.message)
		})
	}
}

func TestAccountSwitchContinue429RejectsBeforeMutating(t *testing.T) {
	ctx := context.Background()
	turn := NativeTurn{
		TurnID: "turn-429",
		Status: "failed",
		Items:  []NativeItem{{ItemID: "msg-429", Type: "user_message", Text: "run task"}},
		Error:  &NativeTurnError{StatusCode: http.StatusTooManyRequests, Message: "429"},
	}
	cases := []struct {
		name        string
		setup       func(*testing.T, *NativeService, AccountSummary)
		activeModel string
		wantCode    string
		wantStatus  int
		wantMessage string
	}{
		{
			name: "fresh-quota-wallet-blocked",
			setup: func(_ *testing.T, service *NativeService, target AccountSummary) {
				now := time.Now().UTC()
				reset := now.Add(2 * time.Hour).Format(time.RFC3339)
				service.saveAccountQuota(ctx, target.ID, makeStep3QuotaSummary(target.UserID, now, 80, &reset, nil, nil, "enabled"))
			},
			wantCode:    "WALLET_UNAUTHORIZED",
			wantStatus:  http.StatusForbidden,
			wantMessage: "目标账号钱包设置不允许自动继续，请先确认",
		},
		{
			name: "refreshed-quota-wallet-blocked",
			setup: func(t *testing.T, service *NativeService, target AccountSummary) {
				// The fixture has no quota timestamp. A refresh must apply the same wallet restriction.
				var calls atomic.Int32
				usage := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
					calls.Add(1)
					_ = json.NewEncoder(w).Encode(map[string]any{
						"usages": map[string]any{"limit_5h": map[string]any{"used_ratio": 0.2}},
						"wallet": map[string]any{"monthlyChargeLimitEnabled": true},
					})
				}))
				t.Cleanup(func() {
					usage.Close()
					if got := calls.Load(); got != 1 {
						t.Errorf("quota refreshes = %d, want 1", got)
					}
				})
				service.codeUsageEndpointOverride = usage.URL
			},
			wantCode:    "WALLET_UNAUTHORIZED",
			wantStatus:  http.StatusForbidden,
			wantMessage: "目标账号钱包设置不允许自动继续，请先确认",
		},
		{
			name: "relay-model-mismatch",
			setup: func(t *testing.T, service *NativeService, target AccountSummary) {
				if _, err := service.db.Exec(`UPDATE kimi_accounts SET models_json=? WHERE id=?`, `["managed:kimi-code/k2.5"]`, target.ID); err != nil {
					t.Fatal(err)
				}
			},
			activeModel: "managed:kimi-code/k2.5",
			wantMessage: "目标账号不支持该会话使用的模型（managed:kimi-code/k2.8）",
		},
		{
			name: "duplicate-intent-before-quota",
			setup: func(t *testing.T, service *NativeService, target AccountSummary) {
				now := time.Now().UTC()
				reset := now.Add(2 * time.Hour).Format(time.RFC3339)
				service.saveAccountQuota(ctx, target.ID, makeStep3QuotaSummary(target.UserID, now, 80, &reset, nil, nil, "enabled"))
				stamp := storage.SortableTime(now)
				if _, err := service.db.Exec(`INSERT INTO automation_intents(id,kind,host_id,session_id,model_id,context_revision,state,created_at,updated_at,result) VALUES(?,'recovery','native','sess-1','','2026-12-10T10:00:00Z','pending',?,?, '')`,
					recoveryIntentID("session", "sess-1"), stamp, stamp); err != nil {
					t.Fatal(err)
				}
			},
			wantCode:    "CONFIRMATION_STALE",
			wantStatus:  http.StatusConflict,
			wantMessage: "该回合续跑请求已提交或已完成，已阻止重复续跑",
		},
		{
			name: "auth-rejected-quota",
			setup: func(_ *testing.T, service *NativeService, target AccountSummary) {
				service.saveAccountQuota(ctx, target.ID, AccountQuotaSummary{Status: "auth_rejected", Error: "需要重新登录"})
			},
			wantCode:    "ACCOUNT_RELOGIN_REQUIRED",
			wantStatus:  0,
			wantMessage: "目标账号令牌已失效，请重新登录",
		},
	}
	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			service, fake, target := newGuardedSwitchFixture(t, turn)
			tc.setup(t, service, target)
			payload := map[string]any{
				"id": target.ID, "expectedSessionId": "sess-1",
				"expectedTurnId": "turn-429", "continueTurnId": "turn-429",
			}
			if tc.activeModel != "" {
				payload["activeModel"] = tc.activeModel
			}
			assertAccountSwitchRejected(t, service, fake, payload, tc.wantCode, tc.wantStatus, tc.wantMessage)
		})
	}
}
