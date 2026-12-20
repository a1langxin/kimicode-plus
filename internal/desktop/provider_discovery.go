package desktop

import (
	"context"
	"encoding/json"
	"enhancedkimi/internal/registry"
	"errors"
	"net/http"
	"slices"
	"sort"
	"strings"
)

type discoveredModelEntry struct {
	ID          string                         `json:"id"`
	DisplayName string                         `json:"displayName"`
	Existing    bool                           `json:"existing"`
	MatchLevel  string                         `json:"matchLevel,omitempty"`
	SourceLabel string                         `json:"sourceLabel,omitempty"`
	Suggestion  registry.ModelSuggestionDetail `json:"suggestion"`
}

type kapProviderDetailPayload struct {
	ID            string            `json:"id"`
	Type          string            `json:"type"`
	BaseURL       string            `json:"base_url"`
	APIKey        string            `json:"api_key"`
	CustomHeaders map[string]string `json:"custom_headers"`
}

func (s *NativeService) readSavedProviderConnection(ctx context.Context, providerID string) (kapProviderDetailPayload, error) {
	if s.kap == nil {
		return kapProviderDetailPayload{}, errors.New("官方服务未连接")
	}
	raw, err := s.kap.Request(ctx, http.MethodGet, "/providers/"+urlPathValue(providerID), nil)
	if err != nil {
		return kapProviderDetailPayload{}, err
	}
	var envelope struct {
		kapProviderDetailPayload
		Provider *kapProviderDetailPayload `json:"provider"`
		Data     *kapProviderDetailPayload `json:"data"`
	}
	if err := json.Unmarshal(raw, &envelope); err != nil {
		return kapProviderDetailPayload{}, errors.New("无法解析供应商连接信息")
	}
	out := envelope.kapProviderDetailPayload
	if envelope.Provider != nil {
		out = mergeProviderDetail(out, *envelope.Provider)
	}
	if envelope.Data != nil {
		out = mergeProviderDetail(out, *envelope.Data)
	}
	return out, nil
}

func mergeProviderDetail(base, extra kapProviderDetailPayload) kapProviderDetailPayload {
	if base.Type == "" {
		base.Type = extra.Type
	}
	if base.BaseURL == "" {
		base.BaseURL = extra.BaseURL
	}
	if base.APIKey == "" {
		base.APIKey = extra.APIKey
	}
	if len(base.CustomHeaders) == 0 && len(extra.CustomHeaders) > 0 {
		base.CustomHeaders = cloneStringMap(extra.CustomHeaders)
	}
	return base
}

func defaultBaseURLForProtocol(protocol string) string {
	switch strings.ToLower(strings.TrimSpace(protocol)) {
	case "openai", "openai_legacy", "openai_responses", "responses":
		return "https://api.openai.com/v1"
	case "anthropic", "anthropic_messages":
		return "https://api.anthropic.com"
	case "gemini", "google", "google_genai":
		return "https://generativelanguage.googleapis.com/v1beta"
	case "kimi", "moonshot", "moonshotai":
		return "https://api.moonshot.cn/v1"
	case "deepseek":
		return "https://api.deepseek.com/v1"
	default:
		return ""
	}
}

func discoveryCredentialEcho(value string, secrets []string) bool {
	for _, secret := range secrets {
		if secret != "" && (value == secret || (len(secret) >= 8 && strings.Contains(value, secret))) {
			return true
		}
	}
	return false
}

func (s *NativeService) providerDiscoverModels(ctx context.Context, input map[string]any) (any, error) {
	if ctx == nil {
		ctx = context.Background()
	}
	providerID := strings.TrimSpace(stringInput(input, "providerId"))
	if providerID != "" && isManagedProvider(providerID) {
		return nil, errors.New("Kimi 订阅内置供应商不支持拉取自定义模型")
	}

	protocol := strings.TrimSpace(stringInput(input, "type"))
	if protocol == "" {
		protocol = strings.TrimSpace(stringInput(input, "protocol"))
	}
	baseURL := strings.TrimSpace(stringInput(input, "baseUrl"))
	apiKey := strings.TrimSpace(stringInput(input, "apiKey"))
	customHeaders := map[string]string{}
	if rawHeaders, ok := input["customHeaders"].(map[string]any); ok {
		for k, v := range rawHeaders {
			if value, ok := v.(string); ok && strings.TrimSpace(k) != "" {
				customHeaders[http.CanonicalHeaderKey(strings.TrimSpace(k))] = value
			}
		}
	}

	existingSet := map[string]bool{}
	if providerID != "" {
		if s.kap == nil {
			return nil, errors.New("官方服务未连接")
		}
		cfg, err := s.readConfig(ctx)
		if err != nil {
			return nil, errors.New("无法读取已保存的供应商配置")
		}
		prov, ok := cfg.Providers[providerID]
		if !ok {
			return nil, errors.New("找不到已保存的供应商")
		}
		detail, err := s.readSavedProviderConnection(ctx, providerID)
		if err != nil || (detail.ID != "" && detail.ID != providerID) {
			return nil, errors.New("无法读取已保存的供应商连接")
		}
		savedProtocol := strings.TrimSpace(prov.Type)
		if savedProtocol == "" {
			savedProtocol = strings.TrimSpace(detail.Type)
		}
		savedURL := strings.TrimSpace(prov.BaseURL)
		if savedURL == "" {
			savedURL = strings.TrimSpace(detail.BaseURL)
		}
		if savedURL == "" {
			savedURL = defaultBaseURLForProtocol(savedProtocol)
		}
		if (detail.BaseURL != "" && !sameDiscoveryEndpoint(detail.BaseURL, savedURL)) ||
			(detail.Type != "" && !strings.EqualFold(strings.TrimSpace(detail.Type), savedProtocol)) {
			return nil, errors.New("已保存的供应商连接已变化，请重试")
		}
		if (baseURL != "" && !sameDiscoveryEndpoint(baseURL, savedURL)) ||
			(protocol != "" && !strings.EqualFold(protocol, savedProtocol)) || apiKey != "" || len(customHeaders) > 0 {
			return nil, errors.New("拉取已保存供应商时必须使用其原连接；新地址请使用未保存表单探测")
		}
		baseURL, protocol, apiKey = savedURL, savedProtocol, strings.TrimSpace(detail.APIKey)
		for k, value := range detail.CustomHeaders {
			customHeaders[http.CanonicalHeaderKey(strings.TrimSpace(k))] = value
		}
		for key, model := range cfg.Models {
			owner, modelID := resolveProviderAndModelID(key, model)
			if owner == providerID && modelID != "" {
				existingSet[modelID] = true
			}
		}
	}

	if baseURL == "" {
		baseURL = defaultBaseURLForProtocol(protocol)
	}
	parsedBase, err := validateDiscoveryBaseURL(baseURL)
	if err != nil {
		return nil, err
	}

	client, err := newDiscoveryHTTPClient(parsedBase, apiKey != "" || len(customHeaders) > 0 || parsedBase.RawQuery != "")
	if err != nil {
		return nil, err
	}
	defer client.CloseIdleConnections()
	secrets := []string{apiKey}
	for _, value := range customHeaders {
		secrets = append(secrets, value)
	}
	for _, values := range parsedBase.Query() {
		secrets = append(secrets, values...)
	}
	requestCtx, cancel := context.WithTimeout(ctx, discoverHTTPTimeout)
	defer cancel()
	upstreamModels, truncated, err := fetchUpstreamModels(requestCtx, client, protocol, parsedBase, apiKey, customHeaders)
	if err != nil {
		return nil, err
	}

	smart := s.smartCatalog()
	var catalogStatus registry.SmartCatalogStatus
	if smart != nil {
		smart.EnsureCatalogFresh(ctx)
		catalogStatus = smart.CatalogStatus(ctx)
	}

	upstreamModels = slices.DeleteFunc(upstreamModels, func(model registry.UpstreamModelMeta) bool {
		return discoveryCredentialEcho(model.ID, secrets)
	})
	for i := range upstreamModels {
		model := &upstreamModels[i]
		if discoveryCredentialEcho(model.DisplayName, secrets) {
			model.DisplayName = ""
		}
		if discoveryCredentialEcho(model.DefaultEffort, secrets) {
			model.DefaultEffort = ""
		}
		model.SupportEfforts = slices.DeleteFunc(model.SupportEfforts, func(effort string) bool {
			return discoveryCredentialEcho(effort, secrets)
		})
	}
	matches := matchProviderModels(ctx, smart, providerID, baseURL, protocol, upstreamModels)
	entries := make([]discoveredModelEntry, 0, len(upstreamModels))
	for _, um := range upstreamModels {
		matched := matches[um.ID]
		entry := discoveredModelEntry{
			ID:          um.ID,
			DisplayName: strings.TrimSpace(um.DisplayName),
			Existing:    existingSet[um.ID],
		}
		if matched != nil {
			entry.MatchLevel = matched.MatchLevel
			entry.SourceLabel = matched.SourceLabel
			entry.Suggestion = matched.Suggestion
			if entry.DisplayName == "" {
				entry.DisplayName = matched.DisplayName
			}
		}
		if entry.DisplayName == "" {
			entry.DisplayName = um.ID
		}
		entries = append(entries, entry)
	}

	sort.Slice(entries, func(i, j int) bool {
		if entries[i].Existing != entries[j].Existing {
			return entries[i].Existing
		}
		return entries[i].ID < entries[j].ID
	})

	parsedBase.RawQuery, parsedBase.ForceQuery = "", false
	publicBase := parsedBase.String()
	if discoveryCredentialEcho(publicBase, secrets) {
		publicBase = ""
	}
	return map[string]any{
		"providerId":    providerID,
		"protocol":      protocol,
		"baseUrl":       publicBase,
		"total":         len(entries),
		"truncated":     truncated,
		"models":        entries,
		"catalogStatus": catalogStatus,
	}, nil
}
