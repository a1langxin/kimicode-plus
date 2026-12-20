package desktop

import (
	"context"
	"enhancedkimi/internal/registry"
	"errors"
	"strings"
)

type smartPublicModelCatalog interface {
	CatalogStatus(ctx context.Context) registry.SmartCatalogStatus
	RefreshCatalogAll(ctx context.Context) (registry.SmartCatalogStatus, error)
	EnsureCatalogFresh(ctx context.Context)
	ResolveModelMatches(ctx context.Context, providerID, baseURL, protocol string, models []registry.UpstreamModelMeta) map[string]*registry.ModelMatchCandidate
	ResolveModelCandidates(ctx context.Context, providerID, baseURL, protocol, modelID string, limit int) []registry.ModelMatchCandidate
}

func matchProviderModels(ctx context.Context, catalog smartPublicModelCatalog, providerID, baseURL, protocol string, models []registry.UpstreamModelMeta) map[string]*registry.ModelMatchCandidate {
	if catalog != nil {
		return catalog.ResolveModelMatches(ctx, providerID, baseURL, protocol, models)
	}
	matches := make(map[string]*registry.ModelMatchCandidate, len(models))
	for _, model := range models {
		if match := registry.MatchModelHeuristic(model.ID); match != nil {
			matches[model.ID] = match
		}
	}
	return matches
}

func (s *NativeService) smartCatalog() smartPublicModelCatalog {
	if s == nil || s.publicModelCatalog == nil {
		return nil
	}
	smart, _ := s.publicModelCatalog.(smartPublicModelCatalog)
	return smart
}

func (s *NativeService) providerCatalogStatus(ctx context.Context, _ map[string]any) (any, error) {
	if ctx == nil {
		ctx = context.Background()
	}
	smart := s.smartCatalog()
	if smart == nil {
		return registry.SmartCatalogStatus{Sources: []registry.CatalogSourceSummary{}}, nil
	}
	smart.EnsureCatalogFresh(ctx)
	return smart.CatalogStatus(ctx), nil
}

func (s *NativeService) providerCatalogRefresh(ctx context.Context, _ map[string]any) (any, error) {
	if ctx == nil {
		ctx = context.Background()
	}
	smart := s.smartCatalog()
	if smart == nil {
		return nil, errors.New("公共模型库服务尚未启用")
	}
	return smart.RefreshCatalogAll(ctx)
}

func (s *NativeService) providerResolveModelPreview(ctx context.Context, input map[string]any) (any, error) {
	if ctx == nil {
		ctx = context.Background()
	}
	providerID := strings.TrimSpace(stringInput(input, "providerId"))
	baseURL := strings.TrimSpace(stringInput(input, "baseUrl"))
	protocol := strings.TrimSpace(stringInput(input, "protocol"))
	if protocol == "" {
		protocol = strings.TrimSpace(stringInput(input, "type"))
	}
	if providerID != "" && !isManagedProvider(providerID) && (baseURL == "" || protocol == "") {
		if cfg, err := s.readConfig(ctx); err == nil {
			if prov, ok := cfg.Providers[providerID]; ok {
				if baseURL == "" {
					baseURL = strings.TrimSpace(prov.BaseURL)
				}
				if protocol == "" {
					protocol = strings.TrimSpace(prov.Type)
				}
			}
		}
	}

	smart := s.smartCatalog()
	var catalogStatus registry.SmartCatalogStatus
	if smart != nil {
		smart.EnsureCatalogFresh(ctx)
		catalogStatus = smart.CatalogStatus(ctx)
	}

	if rawModels, hasBatch := input["models"]; hasBatch && rawModels != nil {
		rawIDs, err := modelEditStrings(rawModels)
		if err != nil {
			return nil, errors.New("models 必须为字符串列表")
		}
		if len(rawIDs) > previewMaxBatchModels {
			rawIDs = rawIDs[:previewMaxBatchModels]
		}
		models := make([]registry.UpstreamModelMeta, 0, len(rawIDs))
		seen := make(map[string]bool, len(rawIDs))
		for _, rawID := range rawIDs {
			modelID := strings.TrimSpace(rawID)
			if modelID == "" || seen[modelID] {
				continue
			}
			seen[modelID] = true
			models = append(models, registry.UpstreamModelMeta{ID: modelID})
		}
		return map[string]any{
			"matches":       matchProviderModels(ctx, smart, providerID, baseURL, protocol, models),
			"catalogStatus": catalogStatus,
		}, nil
	}

	modelID := strings.TrimSpace(stringInput(input, "modelId"))
	if modelID == "" {
		modelID = strings.TrimSpace(stringInput(input, "model"))
	}
	if modelID == "" {
		return map[string]any{
			"modelId":       "",
			"match":         nil,
			"candidates":    []registry.ModelMatchCandidate{},
			"catalogStatus": catalogStatus,
		}, nil
	}
	var candidates []registry.ModelMatchCandidate
	if smart != nil {
		candidates = smart.ResolveModelCandidates(ctx, providerID, baseURL, protocol, modelID, 3)
	} else if heur := registry.MatchModelHeuristic(modelID); heur != nil {
		candidates = []registry.ModelMatchCandidate{*heur}
	}
	if candidates == nil {
		candidates = []registry.ModelMatchCandidate{}
	}
	var top *registry.ModelMatchCandidate
	if len(candidates) > 0 {
		copyTop := candidates[0]
		top = &copyTop
	}
	return map[string]any{
		"modelId":       modelID,
		"match":         top,
		"candidates":    candidates,
		"catalogStatus": catalogStatus,
	}, nil
}
