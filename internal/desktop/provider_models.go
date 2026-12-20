package desktop

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/url"
	"sort"
	"strings"
	"sync"
)

func (s *NativeService) providerModelsLockChan() chan struct{} {
	s.providerModelsSemOnce.Do(func() {
		s.providerModelsSem = make(chan struct{}, 1)
	})
	return s.providerModelsSem
}

func (s *NativeService) acquireProviderModelsLock(ctx context.Context) (func(), error) {
	if ctx == nil {
		ctx = context.Background()
	}
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	sem := s.providerModelsLockChan()
	select {
	case sem <- struct{}{}:
		if err := ctx.Err(); err != nil {
			<-sem
			return nil, err
		}
		var once sync.Once
		return func() {
			once.Do(func() { <-sem })
		}, nil
	case <-ctx.Done():
		return nil, ctx.Err()
	}
}

func isJSONObject(raw json.RawMessage) bool {
	trimmed := bytes.TrimSpace(raw)
	return len(trimmed) >= 2 && trimmed[0] == '{' && trimmed[len(trimmed)-1] == '}' && json.Valid(trimmed)
}

func decodeAuthoritativeConfig(raw json.RawMessage) (configSnapshot, error) {
	if !isJSONObject(raw) {
		return configSnapshot{}, errors.New("官方模型配置响应不完整：根对象无效，已中止写入")
	}
	var root map[string]json.RawMessage
	if err := json.Unmarshal(raw, &root); err != nil || root == nil {
		return configSnapshot{}, errors.New("官方模型配置响应不完整：无法解析根对象，已中止写入")
	}
	rawProviders, hasProviders := root["providers"]
	if !hasProviders || !isJSONObject(rawProviders) {
		return configSnapshot{}, errors.New("官方模型配置响应缺少有效的 providers 对象，已中止写入")
	}
	rawModels, hasModels := root["models"]
	if !hasModels || !isJSONObject(rawModels) {
		return configSnapshot{}, errors.New("官方模型配置响应缺少有效的 models 对象，已中止写入")
	}
	var providerEntries map[string]json.RawMessage
	if err := json.Unmarshal(rawProviders, &providerEntries); err != nil || providerEntries == nil {
		return configSnapshot{}, errors.New("官方模型配置响应的 providers 对象无效，已中止写入")
	}
	for id, entry := range providerEntries {
		if !isJSONObject(entry) {
			return configSnapshot{}, fmt.Errorf("官方模型配置响应的供应商 %s 条目无效，已中止写入", id)
		}
	}
	var modelEntries map[string]json.RawMessage
	if err := json.Unmarshal(rawModels, &modelEntries); err != nil || modelEntries == nil {
		return configSnapshot{}, errors.New("官方模型配置响应的 models 对象无效，已中止写入")
	}
	for id, entry := range modelEntries {
		if !isJSONObject(entry) {
			return configSnapshot{}, fmt.Errorf("官方模型配置响应的模型 %s 条目无效，已中止写入", id)
		}
	}
	snapshot, err := decodeNative[configSnapshot](raw, "模型配置")
	if err != nil {
		return configSnapshot{}, err
	}
	if snapshot.Models == nil {
		snapshot.Models = map[string]modelConfig{}
	}
	if snapshot.Providers == nil {
		snapshot.Providers = map[string]providerConfig{}
	}
	return snapshot, nil
}

func (s *NativeService) readConfig(ctx context.Context) (configSnapshot, error) {
	raw, err := s.kap.Request(ctx, http.MethodGet, "/config", nil)
	if err != nil {
		return configSnapshot{}, err
	}
	snapshot, err := decodeNative[configSnapshot](raw, "模型配置")
	if err != nil {
		return configSnapshot{}, err
	}
	if snapshot.Models == nil {
		snapshot.Models = map[string]modelConfig{}
	}
	if snapshot.Providers == nil {
		snapshot.Providers = map[string]providerConfig{}
	}
	return snapshot, nil
}

func (s *NativeService) readAuthoritativeConfigAtOrigin(ctx context.Context, expectedOrigin string) (configSnapshot, error) {
	raw, err := s.kap.RequestPinnedOrigin(ctx, expectedOrigin, http.MethodGet, "/config", nil)
	if err != nil {
		return configSnapshot{}, err
	}
	return decodeAuthoritativeConfig(raw)
}

type providerModelUpdate struct {
	Key   string          `json:"key"`
	Model json.RawMessage `json:"model"`
}

func (s *NativeService) updateProviderModel(ctx context.Context, input map[string]any) (any, error) {
	providerID := stringInput(input, "providerId")
	updates, err := s.saveProviderModels(ctx, providerID, stringInput(input, "expectedOrigin"), []any{input})
	if err != nil {
		return nil, err
	}
	return map[string]any{"model": updates[0].Model, "provider": providerID, "key": updates[0].Key}, nil
}

func (s *NativeService) updateProviderModels(ctx context.Context, input map[string]any) (any, error) {
	providerID := stringInput(input, "providerId")
	items, ok := input["models"].([]any)
	if !ok || len(items) == 0 {
		return nil, errors.New("请至少选择一个模型")
	}
	updates, err := s.saveProviderModels(ctx, providerID, stringInput(input, "expectedOrigin"), items)
	if err != nil {
		return nil, err
	}
	return map[string]any{"provider": providerID, "models": updates}, nil
}

// The official PUT replaces the provider's complete model array. Serialize the
// read/merge/write/read cycle so concurrent enhancement saves retain each other's edits.
func (s *NativeService) saveProviderModels(ctx context.Context, providerID, origin string, items []any) ([]providerModelUpdate, error) {
	if ctx == nil {
		ctx = context.Background()
	}
	if err := validateProviderMutation(providerID); err != nil {
		return nil, err
	}
	unlock, err := s.acquireProviderModelsLock(ctx)
	if err != nil {
		return nil, err
	}
	defer unlock()
	if origin == "" {
		origin, _, err = s.kap.endpoint()
		if err != nil {
			return nil, err
		}
	}
	before, err := s.readAuthoritativeConfigAtOrigin(ctx, origin)
	if err != nil {
		return nil, err
	}
	provider, ok := before.Providers[providerID]
	if !ok {
		return nil, fmt.Errorf("供应商 %s 不在官方配置里", providerID)
	}
	chosen := make(map[string]string)
	for key, item := range before.Models {
		owner, modelID := resolveProviderAndModelID(key, item)
		if owner != providerID || modelID == "" {
			continue
		}
		qualified := providerModelKey(providerID, modelID)
		prev, exists := chosen[modelID]
		if !exists || key == qualified || (prev != qualified && key < prev) {
			chosen[modelID] = key
		}
	}
	modelIDs := make([]string, 0, len(items))
	edited := make(map[string]modelConfig, len(items))
	for _, raw := range items {
		item, _ := raw.(map[string]any)
		inputKey := stringInput(item, "model")
		if inputKey == "" {
			return nil, errors.New("缺少模型")
		}
		modelID := inputKey
		if key, present := before.Models[inputKey]; present {
			if owner, id := resolveProviderAndModelID(inputKey, key); owner == providerID {
				modelID = id
			}
		} else if _, exists := chosen[inputKey]; !exists {
			if owner, id := splitModelKey(inputKey); owner == providerID {
				modelID = id
			}
		}
		key, ok := chosen[modelID]
		if !ok {
			return nil, fmt.Errorf("模型 %s 不在供应商 %s 的官方配置里，先保存供应商", inputKey, providerID)
		}
		if _, duplicate := edited[modelID]; duplicate {
			return nil, fmt.Errorf("模型 %s 重复", modelID)
		}
		edit, err := decodeModelEdit(item["edit"])
		if err != nil {
			return nil, fmt.Errorf("模型 %s：%w", modelID, err)
		}
		next := mergeModel(before.Models[key], edit)
		if (edit.OutputChanged || edit.MaxContextSize > 0) && next.MaxOutputSize != nil && *next.MaxOutputSize > next.MaxContextSize {
			return nil, fmt.Errorf("模型 %s 的最大输出长度不能超过上下文长度", modelID)
		}
		modelIDs = append(modelIDs, modelID)
		edited[modelID] = next
	}

	orderedIDs := make([]string, 0, len(chosen))
	for modelID := range chosen {
		orderedIDs = append(orderedIDs, modelID)
	}
	sort.Strings(orderedIDs)
	models := make([]any, 0, len(chosen))
	includedModels := make(map[string]bool, len(chosen))
	for _, modelID := range orderedIDs {
		model, changed := edited[modelID]
		if !changed {
			model = before.Models[chosen[modelID]]
		}
		model.Model = modelID
		includedModels[modelID] = true
		models = append(models, modelBody(model))
	}
	body := providerBody(providerID, provider, models, includedModels)
	if err := ctx.Err(); err != nil {
		return nil, err
	}
	if _, err = s.kap.RequestPinnedOrigin(ctx, origin, http.MethodPut, "/providers/"+urlPathValue(providerID), body); err != nil {
		return nil, err
	}
	s.invalidateOfficialConfigCache()

	after, err := s.readAuthoritativeConfigAtOrigin(ctx, origin)
	if err != nil {
		return nil, fmt.Errorf("已提交，无法读回核对：%w", err)
	}
	updates := make([]providerModelUpdate, 0, len(edited))
	for _, modelID := range modelIDs {
		actual, actualKey, ok := lookupProviderModel(after.Models, providerID, modelID)
		if !ok {
			return nil, fmt.Errorf("保存后读不到模型 %s", modelID)
		}
		if err = compareModel(edited[modelID], actual); err != nil {
			return nil, fmt.Errorf("模型 %s：%w", modelID, err)
		}
		encoded, err := json.Marshal(actual)
		if err != nil {
			return nil, err
		}
		model, err := visibleConfig(encoded)
		if err != nil {
			return nil, err
		}
		if actualKey == "" {
			actualKey = providerModelKey(providerID, modelID)
		}
		updates = append(updates, providerModelUpdate{Key: actualKey, Model: model})
	}
	return updates, nil
}

func resolveProviderAndModelID(mapKey string, item modelConfig) (string, string) {
	mapKey = strings.TrimSpace(mapKey)
	owner := strings.TrimSpace(item.Provider)
	modelID := strings.TrimSpace(item.Model)
	keyOwner, keyModel := splitModelKey(mapKey)
	if owner == "" {
		if keyOwner != "" {
			return keyOwner, keyModel
		}
		if modelID != "" {
			return "", modelID
		}
		return "", mapKey
	}
	if keyOwner == owner && (modelID == "" || modelID == mapKey) {
		return owner, keyModel
	}
	if modelID == "" {
		modelID = mapKey
	}
	return owner, modelID
}

func lookupProviderModel(models map[string]modelConfig, providerID, targetModelID string) (modelConfig, string, bool) {
	qualified := providerModelKey(providerID, targetModelID)
	if model, ok := models[qualified]; ok {
		owner, modelID := resolveProviderAndModelID(qualified, model)
		if owner == providerID && modelID == targetModelID {
			return model, qualified, true
		}
	}
	if model, ok := models[targetModelID]; ok {
		owner, modelID := resolveProviderAndModelID(targetModelID, model)
		if owner == providerID && modelID == targetModelID {
			return model, targetModelID, true
		}
	}
	var matchedKey string
	for key, model := range models {
		owner, modelID := resolveProviderAndModelID(key, model)
		if owner == providerID && modelID == targetModelID {
			if matchedKey == "" || key < matchedKey {
				matchedKey = key
			}
		}
	}
	if matchedKey != "" {
		return models[matchedKey], matchedKey, true
	}
	return modelConfig{}, "", false
}

func urlPathValue(value string) string {
	return url.PathEscape(value)
}
