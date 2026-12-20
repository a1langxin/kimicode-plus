package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
)

func (s *NativeService) readManagedProviderConfig(ctx context.Context) (oauthKey, oauthHost, baseURL string, exists bool, err error) {
	managed, exists, err := s.readManagedProviderObject(ctx)
	oauthKey, oauthHost, baseURL = managedProviderRoute(managed)
	return oauthKey, oauthHost, baseURL, exists, err
}

func managedProviderRoute(managed map[string]any) (oauthKey, oauthHost, baseURL string) {
	baseURL = defaultManagedBaseURL
	if u, _ := managed["baseUrl"].(string); strings.TrimSpace(u) != "" {
		baseURL = strings.TrimRight(strings.TrimSpace(u), "/")
	} else if u, _ := managed["base_url"].(string); strings.TrimSpace(u) != "" {
		baseURL = strings.TrimRight(strings.TrimSpace(u), "/")
	}
	if oauth, _ := managed["oauth"].(map[string]any); oauth != nil {
		if k, _ := oauth["key"].(string); strings.TrimSpace(k) != "" {
			oauthKey = sanitizeOAuthKey(k)
		}
		if h, _ := oauth["oauthHost"].(string); strings.TrimSpace(h) != "" {
			oauthHost = strings.TrimRight(strings.TrimSpace(h), "/")
		} else if h, _ := oauth["oauth_host"].(string); strings.TrimSpace(h) != "" {
			oauthHost = strings.TrimRight(strings.TrimSpace(h), "/")
		} else if h, _ := oauth["host"].(string); strings.TrimSpace(h) != "" {
			oauthHost = strings.TrimRight(strings.TrimSpace(h), "/")
		}
	}
	return oauthKey, oauthHost, baseURL
}

func (s *NativeService) readOfficialUserInfo(ctx context.Context) (*AccountProfile, int, string) {
	raw, err := s.kap.Request(ctx, http.MethodGet, "/oauth/userinfo", nil)
	if err != nil {
		var native *NativeError
		if errors.As(err, &native) {
			return nil, native.Status, native.Message
		}
		return nil, 0, err.Error()
	}
	var reply struct {
		Kind     string `json:"kind"`
		Status   int    `json:"status"`
		Message  string `json:"message"`
		UserInfo *struct {
			UserID        string `json:"userId"`
			UserIDSnake   string `json:"user_id"`
			WorkspaceID   string `json:"workspaceId"`
			WorkspaceSnk  string `json:"workspace_id"`
			TenantID      string `json:"tenantId"`
			TenantSnk     string `json:"tenant_id"`
			OrgID         string `json:"orgId"`
			OrgSnk        string `json:"organizationId"`
			Nickname      string `json:"nickname"`
			Avatar        string `json:"avatar"`
			Region        string `json:"region"`
			UserLevelName string `json:"userLevelName"`
			UserLevelSnk  string `json:"user_level_name"`
			Email         string `json:"email"`
		} `json:"userInfo"`
		UserID        string `json:"userId"`
		UserIDSnake   string `json:"user_id"`
		WorkspaceID   string `json:"workspaceId"`
		WorkspaceSnk  string `json:"workspace_id"`
		TenantID      string `json:"tenantId"`
		TenantSnk     string `json:"tenant_id"`
		OrgID         string `json:"orgId"`
		OrgSnk        string `json:"organizationId"`
		Nickname      string `json:"nickname"`
		Avatar        string `json:"avatar"`
		Region        string `json:"region"`
		UserLevelName string `json:"userLevelName"`
		UserLevelSnk  string `json:"user_level_name"`
		Email         string `json:"email"`
	}
	if json.Unmarshal(raw, &reply) != nil {
		return nil, 0, "官方用户信息格式无法识别"
	}
	if reply.Kind == "error" {
		return nil, reply.Status, firstNonEmpty(reply.Message, "未登录或令牌无效")
	}
	if reply.UserInfo != nil {
		uid := firstNonEmpty(reply.UserInfo.UserID, reply.UserInfo.UserIDSnake)
		if uid == "" {
			return nil, 0, "官方用户信息缺少账号标识"
		}
		wid := firstNonEmpty(reply.UserInfo.WorkspaceID, reply.UserInfo.WorkspaceSnk, reply.UserInfo.TenantID, reply.UserInfo.TenantSnk, reply.UserInfo.OrgID, reply.UserInfo.OrgSnk)
		return &AccountProfile{
			UserID:      uid,
			WorkspaceID: wid,
			Nickname:    firstNonEmpty(reply.UserInfo.Nickname, uid),
			Avatar:      strings.TrimSpace(reply.UserInfo.Avatar),
			Plan:        firstNonEmpty(reply.UserInfo.UserLevelName, reply.UserInfo.UserLevelSnk),
			Region:      strings.TrimSpace(reply.UserInfo.Region),
			Email:       strings.TrimSpace(reply.UserInfo.Email),
		}, http.StatusOK, ""
	}
	uid := firstNonEmpty(reply.UserID, reply.UserIDSnake)
	if uid == "" {
		return nil, 0, "当前未登录 Kimi Code 账号"
	}
	wid := firstNonEmpty(reply.WorkspaceID, reply.WorkspaceSnk, reply.TenantID, reply.TenantSnk, reply.OrgID, reply.OrgSnk)
	return &AccountProfile{
		UserID:      uid,
		WorkspaceID: wid,
		Nickname:    firstNonEmpty(reply.Nickname, uid),
		Avatar:      strings.TrimSpace(reply.Avatar),
		Plan:        firstNonEmpty(reply.UserLevelName, reply.UserLevelSnk),
		Region:      strings.TrimSpace(reply.Region),
		Email:       strings.TrimSpace(reply.Email),
	}, http.StatusOK, ""
}

func (s *NativeService) readManagedProviderObject(ctx context.Context) (map[string]any, bool, error) {
	raw, err := s.kap.Request(ctx, http.MethodGet, "/config", nil)
	if err != nil {
		return nil, false, err
	}
	var cfg map[string]any
	if err := json.Unmarshal(raw, &cfg); err != nil {
		return nil, false, err
	}
	if cfg == nil {
		return nil, false, errors.New("官方供应商配置为空")
	}
	providers, ok := cfg["providers"].(map[string]any)
	if !ok && cfg["providers"] != nil {
		return nil, false, errors.New("官方供应商配置格式无效")
	}
	managed, ok := providers[defaultManagedProviderID].(map[string]any)
	if !ok && providers[defaultManagedProviderID] != nil {
		return nil, false, errors.New("官方账号供应商配置格式无效")
	}
	if _, ok := managed["oauth"].(map[string]any); !ok && managed["oauth"] != nil {
		return nil, false, errors.New("官方账号 OAuth 配置格式无效")
	}
	return managed, managed != nil, nil
}

func (s *NativeService) readActiveManagedModel(ctx context.Context, requestedModel string) string {
	if trimmed := strings.TrimSpace(requestedModel); trimmed != "" {
		return trimmed
	}
	raw, err := s.kap.Request(ctx, http.MethodGet, "/config", nil)
	if err != nil {
		return ""
	}
	var cfg map[string]any
	if json.Unmarshal(raw, &cfg) != nil {
		return ""
	}
	if model, _ := cfg["defaultModel"].(string); strings.TrimSpace(model) != "" {
		return strings.TrimSpace(model)
	}
	if model, _ := cfg["default_model"].(string); strings.TrimSpace(model) != "" {
		return strings.TrimSpace(model)
	}
	return ""
}

func isManagedKimiModel(modelID string) bool {
	trimmed := strings.TrimSpace(modelID)
	return strings.HasPrefix(trimmed, "kimi-code/") || strings.HasPrefix(trimmed, defaultManagedProviderID+"/")
}

func normalizeManagedModelKey(modelID string) string {
	trimmed := strings.TrimSpace(modelID)
	trimmed = strings.TrimPrefix(trimmed, defaultManagedProviderID+"/")
	trimmed = strings.TrimPrefix(trimmed, "kimi-code/")
	return trimmed
}

func (s *NativeService) snapshotManagedModels(ctx context.Context) []string {
	if s.kap == nil {
		return nil
	}
	models, err := s.kap.Models(ctx)
	if err != nil || len(models) == 0 {
		return nil
	}
	out := make([]string, 0, len(models))
	seen := map[string]bool{}
	for _, m := range models {
		if m.Provider == defaultManagedProviderID || m.Provider == "kimi-code" || isManagedKimiModel(m.ID) {
			key := normalizeManagedModelKey(m.ID)
			if key != "" && !seen[key] {
				seen[key] = true
				out = append(out, key)
			}
		}
	}
	return out
}

func parseStoredModelList(raw string) []string {
	if strings.TrimSpace(raw) == "" {
		return nil
	}
	var out []string
	if json.Unmarshal([]byte(raw), &out) != nil {
		return nil
	}
	return out
}

func modelListContains(models []string, activeModel string) bool {
	want := normalizeManagedModelKey(activeModel)
	if want == "" {
		return true
	}
	for _, m := range models {
		if strings.EqualFold(normalizeManagedModelKey(m), want) {
			return true
		}
	}
	return false
}

// Missing model history is inconclusive. Only explicitly unsupported managed models block a switch or relay.
func (row accountRow) excludesManagedModel(required ...string) bool {
	known := parseStoredModelList(row.ModelsJSON)
	if len(known) == 0 {
		return false
	}
	for _, model := range required {
		if isManagedKimiModel(model) && !modelListContains(known, model) {
			return true
		}
	}
	return false
}
