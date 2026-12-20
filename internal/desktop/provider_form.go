package desktop

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"maps"
	"net/http"
	"slices"
	"strings"
)

type wireCapabilitySnapshot struct {
	Capabilities     []string `json:"capabilities"`
	SupportEfforts   []string `json:"support_efforts"`
	AdaptiveThinking *bool    `json:"adaptive_thinking,omitempty"`
	DefaultEffort    string   `json:"default_effort"`
	OffEffort        string   `json:"off_effort"`
	MaxContextSize   *int64   `json:"max_context_size"`
	MaxOutputSize    *int64   `json:"max_output_size"`
	hasContextSize   bool
	hasOutputSize    bool
}

type officialFormModelOpening struct {
	Raw    wireCapabilitySnapshot
	Merged *wireCapabilitySnapshot
}

func cleanWireStringList(raw any) []string {
	out := []string{}
	switch items := raw.(type) {
	case []string:
		for _, value := range items {
			if trimmed := strings.TrimSpace(value); trimmed != "" {
				out = append(out, trimmed)
			}
		}
	case []any:
		for _, item := range items {
			if value, ok := item.(string); ok {
				if trimmed := strings.TrimSpace(value); trimmed != "" {
					out = append(out, trimmed)
				}
			}
		}
	}
	return out
}

func uniqueWireEfforts(values []string) []string {
	out := make([]string, 0, len(values))
	seen := make(map[string]bool, len(values))
	for _, value := range values {
		value = strings.TrimSpace(value)
		if value != "" && !strings.EqualFold(value, "no") && !seen[value] {
			seen[value] = true
			out = append(out, value)
		}
	}
	return out
}

func extractWireCapabilitySnapshot(itemMap map[string]any) wireCapabilitySnapshot {
	if itemMap == nil {
		return wireCapabilitySnapshot{
			Capabilities:   []string{},
			SupportEfforts: []string{},
		}
	}
	rawEfforts := itemMap["support_efforts"]
	if rawEfforts == nil {
		rawEfforts = itemMap["supportEfforts"]
	}
	var adaptive *bool
	if val, ok := itemMap["adaptive_thinking"]; ok {
		if flag, isBool := val.(bool); isBool {
			adaptive = boolPtr(flag)
		}
	} else if val, ok := itemMap["adaptiveThinking"]; ok {
		if flag, isBool := val.(bool); isBool {
			adaptive = boolPtr(flag)
		}
	}
	rawDefault := itemMap["default_effort"]
	if rawDefault == nil {
		rawDefault = itemMap["defaultEffort"]
	}
	defaultEffort, _ := rawDefault.(string)
	rawOff := itemMap["off_effort"]
	if rawOff == nil {
		rawOff = itemMap["offEffort"]
	}
	offEffort, _ := rawOff.(string)
	contextSize, hasContext := wireFormLimit(itemMap, "max_context_size", "maxContextSize")
	outputSize, hasOutput := wireFormLimit(itemMap, "max_output_size", "maxOutputSize")
	return wireCapabilitySnapshot{
		MaxContextSize:   contextSize,
		MaxOutputSize:    outputSize,
		hasContextSize:   hasContext,
		hasOutputSize:    hasOutput,
		Capabilities:     cleanWireStringList(itemMap["capabilities"]),
		SupportEfforts:   cleanWireStringList(rawEfforts),
		AdaptiveThinking: adaptive,
		DefaultEffort:    strings.TrimSpace(defaultEffort),
		OffEffort:        strings.TrimSpace(offEffort),
	}
}

func parseOfficialFormOpening(raw any) map[string]*officialFormModelOpening {
	root, ok := raw.(map[string]any)
	if !ok || len(root) == 0 {
		return nil
	}
	result := make(map[string]*officialFormModelOpening, len(root))
	for key, entryRaw := range root {
		modelID := strings.TrimSpace(key)
		entryMap, ok := entryRaw.(map[string]any)
		if modelID == "" || !ok || entryMap == nil {
			continue
		}
		rawMap, ok := entryMap["raw"].(map[string]any)
		if !ok || rawMap == nil {
			continue
		}
		entry := &officialFormModelOpening{
			Raw: extractWireCapabilitySnapshot(rawMap),
		}
		if mergedMap, ok := entryMap["merged"].(map[string]any); ok && mergedMap != nil {
			mergedSnap := extractWireCapabilitySnapshot(mergedMap)
			entry.Merged = &mergedSnap
		}
		result[modelID] = entry
	}
	return result
}

func wireAdaptiveBool(value *bool) bool {
	return value != nil && *value
}

func sameWireSnapshotField(field string, left, right wireCapabilitySnapshot) bool {
	switch field {
	case "capabilities":
		return sameStrings(left.Capabilities, right.Capabilities)
	case "support_efforts":
		return sameStrings(left.SupportEfforts, right.SupportEfforts) ||
			sameStrings(uniqueWireEfforts(left.SupportEfforts), uniqueWireEfforts(right.SupportEfforts))
	case "adaptive_thinking":
		return wireAdaptiveBool(left.AdaptiveThinking) == wireAdaptiveBool(right.AdaptiveThinking)
	case "default_effort":
		return left.DefaultEffort == right.DefaultEffort
	case "off_effort":
		return left.OffEffort == right.OffEffort
	default:
		return false
	}
}

func isUnchangedFromOpening(modelOpening *officialFormModelOpening, field string, rawSnap wireCapabilitySnapshot) bool {
	if modelOpening == nil {
		return true
	}
	if sameWireSnapshotField(field, rawSnap, modelOpening.Raw) {
		return true
	}
	if modelOpening.Merged != nil && sameWireSnapshotField(field, rawSnap, *modelOpening.Merged) {
		return true
	}
	return false
}

func hasAnyMapKey(m map[string]any, keys ...string) bool {
	for _, key := range keys {
		if _, ok := m[key]; ok {
			return true
		}
	}
	return false
}

func wireFormLimit(object map[string]any, snake, camel string) (*int64, bool) {
	raw, present := object[snake]
	if !present {
		raw, present = object[camel]
	}
	if !present || raw == nil {
		return nil, present
	}
	number, err := numberValue(raw)
	if err != nil {
		return nil, false
	}
	return &number, true
}

func mergeOfficialFormLimit(item map[string]any, modelID, snake, camel string, sent *int64, rawKnown, openingKnown bool, raw, baseline, current *int64) error {
	present := hasAnyMapKey(item, snake, camel)
	if present {
		if _, valid := wireFormLimit(item, snake, camel); !valid {
			return fmt.Errorf("模型 %s 的 %s 需要整数", modelID, snake)
		}
	}
	if !present || (rawKnown && sameOptionalInt(sent, raw)) || (openingKnown && sameOptionalInt(sent, baseline)) {
		delete(item, snake)
		delete(item, camel)
		if current != nil {
			item[snake] = *current
		}
		return nil
	}
	if openingKnown && !sameOptionalInt(current, baseline) && !sameOptionalInt(current, sent) {
		return &NativeError{
			Code: "PROVIDER_MODEL_CONFLICT", Status: http.StatusConflict, NativeCode: 40900,
			Message: fmt.Sprintf("模型 %s 的 %s 已在表单打开后被修改，请重新打开表单后保存", modelID, snake),
		}
	}
	return nil
}

func mergeOfficialFormLimits(item map[string]any, modelID string, sent wireCapabilitySnapshot, opening *officialFormModelOpening, current modelConfig) error {
	var raw, baseline wireCapabilitySnapshot
	if opening != nil {
		raw, baseline = opening.Raw, opening.Raw
		if opening.Merged != nil {
			baseline = *opening.Merged
		}
	}
	var currentContext *int64
	if current.MaxContextSize > 0 {
		currentContext = &current.MaxContextSize
	}
	if err := mergeOfficialFormLimit(item, modelID, "max_context_size", "maxContextSize", sent.MaxContextSize, raw.hasContextSize, baseline.hasContextSize, raw.MaxContextSize, baseline.MaxContextSize, currentContext); err != nil {
		return err
	}
	if err := mergeOfficialFormLimit(item, modelID, "max_output_size", "maxOutputSize", sent.MaxOutputSize, raw.hasOutputSize, baseline.hasOutputSize, raw.MaxOutputSize, baseline.MaxOutputSize, current.MaxOutputSize); err != nil {
		return err
	}
	contextSize, _ := wireFormLimit(item, "max_context_size", "maxContextSize")
	outputSize, _ := wireFormLimit(item, "max_output_size", "maxOutputSize")
	if contextSize != nil && outputSize != nil && *outputSize > *contextSize {
		if baseline.hasContextSize || baseline.hasOutputSize || sent.hasOutputSize {
			return &NativeError{Code: "PROVIDER_MODEL_CONFLICT", Status: http.StatusConflict, NativeCode: 40900,
				Message: fmt.Sprintf("模型 %s 的最大输出长度不能超过上下文长度，请重新核对表单中的长度", modelID)}
		}
		delete(item, "max_output_size")
	}
	return nil
}

func sanitizeProviderPutResponse(raw json.RawMessage) any {
	trimmed := bytes.TrimSpace(raw)
	if len(trimmed) == 0 || !json.Valid(trimmed) {
		return nil
	}
	value, err := decodeJSONValue(trimmed)
	if err != nil {
		return nil
	}
	if obj, ok := value.(map[string]any); ok {
		deleteProviderSecrets(obj)
		if providerObj, ok := obj["provider"].(map[string]any); ok {
			deleteProviderSecrets(providerObj)
		}
		if providersMap, ok := obj["providers"].(map[string]any); ok {
			for _, entry := range providersMap {
				if providerObj, ok := entry.(map[string]any); ok {
					deleteProviderSecrets(providerObj)
				}
			}
		}
	}
	return value
}

func deleteProviderSecrets(obj map[string]any) {
	delete(obj, "api_key")
	delete(obj, "apiKey")
}

func validateProviderMutation(providerID string) error {
	if providerID == "" {
		return errors.New("缺少供应商")
	}
	if isManagedProvider(providerID) {
		return errors.New("Kimi 订阅的内置供应商是只读的，不能修改模型能力")
	}
	return nil
}

func (s *NativeService) saveOfficialProviderForm(ctx context.Context, input map[string]any) (any, error) {
	if ctx == nil {
		ctx = context.Background()
	}
	providerID := strings.TrimSpace(stringInput(input, "providerId"))
	if err := validateProviderMutation(providerID); err != nil {
		return nil, err
	}
	expectedOrigin, err := canonicalLoopbackOrigin(stringInput(input, "expectedOrigin"))
	if err != nil {
		return nil, err
	}
	rawPayload, ok := input["payload"].(map[string]any)
	if !ok || rawPayload == nil {
		return nil, errors.New("缺少供应商表单数据")
	}
	rawModels, ok := rawPayload["models"].([]any)
	if !ok {
		return nil, errors.New("供应商表单缺少模型列表")
	}
	opening := parseOfficialFormOpening(input["opening"])
	preserveCatalogImport, _ := input["preserveCatalogImport"].(bool)

	payload := maps.Clone(rawPayload)
	models := make([]any, len(rawModels))
	for i, elem := range rawModels {
		if itemMap, ok := elem.(map[string]any); ok && itemMap != nil {
			models[i] = maps.Clone(itemMap)
		} else {
			models[i] = elem
		}
	}
	payload["models"] = models

	unlock, err := s.acquireProviderModelsLock(ctx)
	if err != nil {
		return nil, err
	}
	defer unlock()

	s.invalidateOfficialConfigCache()
	before, err := s.readAuthoritativeConfigAtOrigin(ctx, expectedOrigin)
	if err != nil {
		return nil, err
	}

	if preserveCatalogImport {
		if storedProvider, hasProvider := before.Providers[providerID]; hasProvider {
			if !hasAnyMapKey(payload, "base_url", "baseUrl") && storedProvider.BaseURL != "" {
				payload["base_url"] = storedProvider.BaseURL
			}
			if !hasAnyMapKey(payload, "default_model", "defaultModel") && storedProvider.DefaultModel != "" {
				defaultModelID := strings.TrimSpace(storedProvider.DefaultModel)
				if owner, modelID := splitModelKey(defaultModelID); owner == providerID && modelID != "" {
					defaultModelID = modelID
				}
				for _, elem := range models {
					if itemMap, ok := elem.(map[string]any); ok && strings.TrimSpace(stringInput(itemMap, "model")) == defaultModelID {
						payload["default_model"] = defaultModelID
						break
					}
				}
			}
		}
	}

	mergedModels := make(map[string]wireCapabilitySnapshot, len(models))
	for _, elem := range models {
		itemMap, ok := elem.(map[string]any)
		if !ok || itemMap == nil {
			continue
		}
		modelID := strings.TrimSpace(stringInput(itemMap, "model"))
		if modelID == "" {
			continue
		}
		rawSnap := extractWireCapabilitySnapshot(itemMap)
		if stored, _, hasStored := lookupProviderModel(before.Models, providerID, modelID); hasStored {
			if overrides, exists := stored.Extra["overrides"]; exists {
				itemMap["overrides"] = overrides
			}
			var modelOpening *officialFormModelOpening
			if !preserveCatalogImport {
				modelOpening = opening[modelID]
				if modelOpening == nil && opening != nil {
					modelOpening = opening[providerModelKey(providerID, modelID)]
				}
			}
			if err := mergeOfficialFormLimits(itemMap, modelID, rawSnap, modelOpening, stored); err != nil {
				return nil, err
			}
			if !hasAnyMapKey(itemMap, "capabilities") || isUnchangedFromOpening(modelOpening, "capabilities", rawSnap) {
				if len(stored.Capabilities) > 0 {
					itemMap["capabilities"] = slices.Clone(stored.Capabilities)
				} else {
					delete(itemMap, "capabilities")
				}
			}
			if !hasAnyMapKey(itemMap, "support_efforts", "supportEfforts") || isUnchangedFromOpening(modelOpening, "support_efforts", rawSnap) {
				delete(itemMap, "supportEfforts")
				if len(stored.SupportEfforts) > 0 {
					itemMap["support_efforts"] = slices.Clone(stored.SupportEfforts)
				} else {
					delete(itemMap, "support_efforts")
				}
			}
			if !hasAnyMapKey(itemMap, "adaptive_thinking", "adaptiveThinking") || isUnchangedFromOpening(modelOpening, "adaptive_thinking", rawSnap) {
				delete(itemMap, "adaptiveThinking")
				if stored.AdaptiveThinking != nil {
					itemMap["adaptive_thinking"] = *stored.AdaptiveThinking
				} else {
					delete(itemMap, "adaptive_thinking")
				}
			}
			if !hasAnyMapKey(itemMap, "default_effort", "defaultEffort") || isUnchangedFromOpening(modelOpening, "default_effort", rawSnap) {
				delete(itemMap, "defaultEffort")
				if trimmed := strings.TrimSpace(stored.DefaultEffort); trimmed != "" {
					itemMap["default_effort"] = trimmed
				} else {
					delete(itemMap, "default_effort")
				}
			}
			if !hasAnyMapKey(itemMap, "off_effort", "offEffort") || isUnchangedFromOpening(modelOpening, "off_effort", rawSnap) {
				delete(itemMap, "offEffort")
				if trimmed := strings.TrimSpace(stored.OffEffort); trimmed != "" {
					itemMap["off_effort"] = trimmed
				} else {
					delete(itemMap, "off_effort")
				}
			}
		}
		mergedModels[modelID] = extractWireCapabilitySnapshot(itemMap)
	}

	if err := ctx.Err(); err != nil {
		return nil, err
	}
	rawResp, err := s.kap.RequestPinnedOrigin(ctx, expectedOrigin, http.MethodPut, "/providers/"+urlPathValue(providerID), payload)
	if err != nil {
		return nil, err
	}
	s.invalidateOfficialConfigCache()

	return map[string]any{
		"data":         sanitizeProviderPutResponse(rawResp),
		"mergedModels": mergedModels,
	}, nil
}
