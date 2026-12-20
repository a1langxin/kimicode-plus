package desktop

import (
	"encoding/json"
	"errors"
	"fmt"
	"maps"
	"slices"
	"strings"
)

// Official capability tokens, in the order the official model table lists them.
var capabilityOrder = []string{"image_in", "video_in", "tool_use", "thinking", "always_thinking"}

type ModelEdit struct {
	Capabilities     []string
	Thinking         string
	AdaptiveThinking *bool
	MaxContextSize   int64
	MaxOutputSize    *int64
	OutputChanged    bool
	SupportEfforts   []string
}

func mergeModel(base modelConfig, edit ModelEdit) modelConfig {
	next := base
	if edit.Capabilities != nil || edit.Thinking != "" {
		known := make(map[string]bool, len(capabilityOrder))
		for _, capability := range capabilityOrder {
			known[capability] = true
		}
		selected := map[string]bool{}
		input := edit.Capabilities
		if input == nil {
			input = base.Capabilities
		}
		for _, capability := range input {
			if known[capability] && capability != "thinking" && capability != "always_thinking" {
				selected[capability] = true
			}
		}
		switch edit.Thinking {
		case "toggle":
			selected["thinking"] = true
		case "always":
			selected["always_thinking"] = true
		case "":
			for _, capability := range base.Capabilities {
				if capability == "thinking" || capability == "always_thinking" {
					selected[capability] = true
				}
			}
		}
		next.Capabilities = nil
		for _, capability := range capabilityOrder {
			if selected[capability] {
				next.Capabilities = append(next.Capabilities, capability)
			}
		}
		for _, capability := range base.Capabilities {
			if capability != "" && !known[capability] && !selected[capability] {
				selected[capability] = true
				next.Capabilities = append(next.Capabilities, capability)
			}
		}
	}

	switch edit.Thinking {
	case "toggle", "":
		if edit.AdaptiveThinking != nil {
			next.AdaptiveThinking = edit.AdaptiveThinking
		}
	case "always":
		next.AdaptiveThinking = nil
	case "none":
		if edit.AdaptiveThinking != nil && !*edit.AdaptiveThinking {
			next.AdaptiveThinking = edit.AdaptiveThinking
		} else if base.AdaptiveThinking == nil || *base.AdaptiveThinking {
			next.AdaptiveThinking = nil
		}
	}
	if edit.Thinking == "none" {
		next.SupportEfforts = nil
		next.DefaultEffort = ""
	} else if edit.SupportEfforts != nil {
		next.SupportEfforts = edit.SupportEfforts
		if !slices.Contains(edit.SupportEfforts, next.DefaultEffort) {
			next.DefaultEffort = ""
		}
	}
	if edit.MaxContextSize > 0 {
		next.MaxContextSize = edit.MaxContextSize
	}
	if edit.OutputChanged {
		next.MaxOutputSize = edit.MaxOutputSize
	}
	return next
}

// modelBody renders one model for the official PUT. An omitted display_name,
// max_output_size, or adaptive_thinking clears that field on the official server;
// preserved non-dialog fields and unknown fields are carried through intact.
func modelBody(model modelConfig) map[string]any {
	item := map[string]any{}
	for key, val := range model.Extra {
		if knownModelKeys[key] || redactedProviderKeys[key] {
			continue
		}
		item[key] = val
	}
	item["model"] = model.Model
	item["max_context_size"] = model.MaxContextSize
	if model.DisplayName != "" {
		item["display_name"] = model.DisplayName
	}
	if len(model.Capabilities) > 0 {
		item["capabilities"] = model.Capabilities
	}
	if model.MaxOutputSize != nil {
		item["max_output_size"] = *model.MaxOutputSize
	}
	if len(model.SupportEfforts) > 0 {
		item["support_efforts"] = model.SupportEfforts
	}
	if model.AdaptiveThinking != nil {
		item["adaptive_thinking"] = *model.AdaptiveThinking
	}
	if model.DefaultEffort != "" {
		item["default_effort"] = model.DefaultEffort
	}
	if model.OffEffort != "" {
		item["off_effort"] = model.OffEffort
	}
	if len(model.CustomHeaders) > 0 {
		item["custom_headers"] = cloneStringMap(model.CustomHeaders)
	}
	if len(model.Env) > 0 {
		item["env"] = cloneStringMap(model.Env)
	}
	return item
}

func decodeModelEdit(raw any) (ModelEdit, error) {
	object, ok := raw.(map[string]any)
	if !ok {
		return ModelEdit{}, errors.New("缺少模型字段")
	}
	var edit ModelEdit
	if rawThinking, present := object["thinking"]; present {
		value, _ := rawThinking.(string)
		switch value {
		case "none", "toggle", "always":
			edit.Thinking = value
		default:
			return ModelEdit{}, errors.New("思考模式只能是 none、toggle 或 always")
		}
	}
	adaptive, present := object["adaptive_thinking"]
	if !present {
		adaptive = object["adaptiveThinking"]
	}
	if adaptive != nil {
		flag, ok := adaptive.(bool)
		if !ok {
			return ModelEdit{}, errors.New("自适应思考需要布尔值")
		}
		edit.AdaptiveThinking = &flag
	}
	capabilities, err := modelEditStrings(object["capabilities"])
	if err != nil {
		return ModelEdit{}, fmt.Errorf("模型能力：%w", err)
	}
	edit.Capabilities = capabilities
	efforts, err := modelEditStrings(object["support_efforts"])
	if err != nil {
		return ModelEdit{}, fmt.Errorf("思考强度：%w", err)
	}
	if efforts != nil {
		edit.SupportEfforts = make([]string, 0, len(efforts))
		seen := map[string]bool{}
		for _, effort := range efforts {
			effort = strings.TrimSpace(effort)
			if effort != "" && !strings.EqualFold(effort, "no") && !seen[effort] {
				seen[effort] = true
				edit.SupportEfforts = append(edit.SupportEfforts, effort)
			}
		}
	}
	if rawContext, present := object["max_context_size"]; present {
		value, err := numberValue(rawContext)
		if err != nil || value < 1 {
			return ModelEdit{}, errors.New("上下文长度需要正整数")
		}
		edit.MaxContextSize = value
	}
	if rawOutput, present := object["max_output_size"]; present {
		edit.OutputChanged = true
		if rawOutput != nil {
			value, err := numberValue(rawOutput)
			if err != nil || value < 1 {
				return ModelEdit{}, errors.New("最大输出长度需要正整数，或留空")
			}
			edit.MaxOutputSize = &value
		}
	}
	return edit, nil
}

func modelEditStrings(raw any) ([]string, error) {
	if raw == nil {
		return nil, nil
	}
	items, ok := raw.([]any)
	if !ok {
		return nil, errors.New("需要字符串列表")
	}
	out := make([]string, 0, len(items))
	for _, item := range items {
		value, ok := item.(string)
		if !ok {
			return nil, errors.New("需要字符串列表")
		}
		out = append(out, value)
	}
	return out, nil
}

func numberValue(raw any) (int64, error) {
	switch value := raw.(type) {
	case float64:
		if value != float64(int64(value)) {
			return 0, errors.New("需要整数")
		}
		return int64(value), nil
	case json.Number:
		parsed, err := value.Int64()
		if err != nil {
			return 0, errors.New("需要整数")
		}
		return parsed, nil
	case int64:
		return value, nil
	case int:
		return int64(value), nil
	case nil:
		return 0, errors.New("不能为空")
	default:
		return 0, errors.New("需要整数")
	}
}

// compareModel reports every field that the official readback did not store. A
// mismatch is an error, not a warning: the dialog must not claim "saved" for a
// write the server silently dropped.
func compareModel(expected, actual modelConfig) error {
	mismatched := []string{}
	if !sameCapabilitySet(expected.Capabilities, actual.Capabilities) {
		mismatched = append(mismatched, "capabilities")
	}
	if !sameOptionalBool(expected.AdaptiveThinking, actual.AdaptiveThinking) {
		mismatched = append(mismatched, "adaptive_thinking")
	}
	if expected.MaxContextSize != actual.MaxContextSize {
		mismatched = append(mismatched, "max_context_size")
	}
	if !sameOptionalInt(expected.MaxOutputSize, actual.MaxOutputSize) {
		mismatched = append(mismatched, "max_output_size")
	}
	if !sameStrings(expected.SupportEfforts, actual.SupportEfforts) {
		mismatched = append(mismatched, "support_efforts")
	}
	if len(mismatched) > 0 {
		return fmt.Errorf("官方读回的值和提交的不一致：%s", strings.Join(mismatched, "、"))
	}
	return nil
}

func sameCapabilitySet(left, right []string) bool {
	set := func(values []string) map[string]bool {
		result := make(map[string]bool, len(values))
		for _, value := range values {
			result[value] = true
		}
		return result
	}
	return maps.Equal(set(left), set(right))
}

func sameStrings(left, right []string) bool {
	if len(left) != len(right) {
		return false
	}
	for index := range left {
		if left[index] != right[index] {
			return false
		}
	}
	return true
}

func sameOptionalInt(left, right *int64) bool {
	if left == nil || right == nil {
		return left == nil && right == nil
	}
	return *left == *right
}

func sameOptionalBool(left, right *bool) bool {
	if left == nil || right == nil {
		return left == nil && right == nil
	}
	return *left == *right
}
