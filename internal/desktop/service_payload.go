package desktop

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
)

func rawAsAny(raw json.RawMessage) any {
	var value any
	if json.Unmarshal(raw, &value) != nil {
		return nil
	}
	return value
}

func rawJSON(raw json.RawMessage) any {
	trimmed := bytes.TrimSpace(raw)
	if len(trimmed) == 0 || !json.Valid(trimmed) {
		return nil
	}
	return json.RawMessage(trimmed)
}

// Field aliases are ordered by the caller. Blank and non-string values fall through.
func stringInput(input map[string]any, keys ...string) string {
	for _, key := range keys {
		value, _ := input[key].(string)
		if text := strings.TrimSpace(value); text != "" {
			return text
		}
	}
	return ""
}

func stringSliceInput(input map[string]any, key string) []string {
	raw, ok := input[key].([]any)
	if !ok || len(raw) == 0 {
		return nil
	}
	out := make([]string, 0, len(raw))
	for _, item := range raw {
		if text, ok := item.(string); ok {
			if trimmed := strings.TrimSpace(text); trimmed != "" {
				out = append(out, trimmed)
			}
		}
	}
	return out
}

func intInput(input map[string]any, key string, fallback int) int {
	switch value := input[key].(type) {
	case float64:
		return int(value)
	case int:
		return value
	}
	return fallback
}

func taskWatchBytes(input map[string]any, minimum int, keys ...string) *int64 {
	for _, key := range keys {
		if value := intInput(input, key, -1); value >= minimum {
			count := int64(value)
			return &count
		}
	}
	return nil
}

func (s *NativeService) saveOfficialConfig(ctx context.Context, payload json.RawMessage) (any, error) {
	// Keep the original key order for KAP. The concurrency guard belongs to the
	// envelope and must never be written into the official configuration.
	var request struct {
		Patch                json.RawMessage `json:"patch"`
		ExpectedDefaultModel *string         `json:"expectedDefaultModel"`
	}
	if err := json.Unmarshal(payload, &request); err != nil {
		return nil, errors.New("需要非空配置补丁")
	}
	var patch map[string]any
	if err := json.Unmarshal(request.Patch, &patch); err != nil || len(patch) == 0 {
		return nil, errors.New("需要非空配置补丁")
	}

	s.configSaveMu.Lock()
	defer s.configSaveMu.Unlock()
	if expected := request.ExpectedDefaultModel; expected != nil {
		current, err := s.currentDefaultModel(ctx, patch)
		if err != nil {
			return nil, err
		}
		if current != *expected {
			return nil, &NativeError{
				Code:    "CONFIG_CONFLICT",
				Message: "默认模型已被并发修改（当前 " + modelOrNone(current) + "，期望 " + modelOrNone(*expected) + "），已拒绝覆写；请重新读取配置后再保存",
				Status:  http.StatusConflict,
			}
		}
	}
	raw, err := s.kap.Request(ctx, http.MethodPost, "/config", request.Patch)
	if err != nil {
		return nil, err
	}
	s.invalidateOfficialConfigCache()
	if rawJSON(raw) == nil {
		return nil, nil
	}
	return visibleConfig(raw)
}

// currentDefaultModel reads the default model targeted by patch under the
// caller's configSaveMu lock: root default_model/defaultModel/model by default,
// or secondary_model when the patch updates secondary_model without a root key.
func (s *NativeService) currentDefaultModel(ctx context.Context, patch map[string]any) (string, error) {
	raw, err := s.kap.Request(ctx, http.MethodGet, "/config", nil)
	if err != nil {
		return "", err
	}
	var parsed map[string]any
	if json.Unmarshal(raw, &parsed) != nil {
		return "", nil
	}
	// A null root key still targets the root. Secondary and root aliases have
	// different precedence, and a blank secondary falls back to the root.
	_, snake := patch["default_model"]
	_, camel := patch["defaultModel"]
	_, model := patch["model"]
	_, targetsSecondary := patch["secondary_model"]
	if targetsSecondary && !(snake || camel || model) {
		secondary, _ := parsed["secondary_model"].(map[string]any)
		if value := stringInput(secondary, "defaultModel", "default_model", "model"); value != "" {
			return value, nil
		}
	}
	return stringInput(parsed, "default_model", "defaultModel", "model"), nil
}

func modelOrNone(model string) string {
	if strings.TrimSpace(model) == "" {
		return "空"
	}
	return strings.TrimSpace(model)
}
