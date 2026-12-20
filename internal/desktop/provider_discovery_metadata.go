package desktop

import (
	"enhancedkimi/internal/registry"
	"slices"
	"strings"
)

func parseGenericUpstreamModel(item map[string]any) (registry.UpstreamModelMeta, bool) {
	if item == nil {
		return registry.UpstreamModelMeta{}, false
	}
	id := strings.TrimSpace(stringInput(item, "id"))
	if id == "" {
		if name := strings.TrimSpace(stringInput(item, "name")); name != "" {
			id = strings.TrimPrefix(name, "models/")
		}
	}
	if id == "" {
		return registry.UpstreamModelMeta{}, false
	}
	meta := registry.UpstreamModelMeta{ID: id}
	if dn := strings.TrimSpace(firstNonEmptyString(item, "display_name", "displayName", "name")); dn != "" && dn != "models/"+id {
		meta.DisplayName = dn
	}

	meta.MaxContextSize = firstPositiveInt64(item, "context_length", "max_context_size", "context_window", "max_input_tokens", "inputTokenLimit", "input_token_limit")
	meta.MaxOutputSize = firstPositiveInt64(item, "max_output_tokens", "max_completion_tokens", "max_output_size", "max_tokens", "outputTokenLimit", "output_token_limit")

	if topProv, ok := item["top_provider"].(map[string]any); ok {
		if meta.MaxContextSize <= 0 {
			meta.MaxContextSize = firstPositiveInt64(topProv, "context_length")
		}
		if meta.MaxOutputSize <= 0 {
			meta.MaxOutputSize = firstPositiveInt64(topProv, "max_completion_tokens", "max_output_tokens")
		}
	}
	if limitObj, ok := item["limit"].(map[string]any); ok {
		if meta.MaxContextSize <= 0 {
			meta.MaxContextSize = firstPositiveInt64(limitObj, "context", "input")
		}
		if meta.MaxOutputSize <= 0 {
			meta.MaxOutputSize = firstPositiveInt64(limitObj, "output")
		}
	}

	if arch, ok := item["architecture"].(map[string]any); ok {
		applyModalities(&meta, arch["input_modalities"])
	}
	if mods, ok := item["modalities"].(map[string]any); ok {
		applyModalities(&meta, mods["input"])
	}

	if params := cleanWireStringList(item["supported_parameters"]); len(params) > 0 {
		hasTools, hasReasoning := false, false
		for _, p := range params {
			switch strings.ToLower(p) {
			case "tools", "tool_choice":
				hasTools = true
			case "reasoning", "include_reasoning":
				hasReasoning = true
			}
		}
		meta.ToolUse = boolPtr(hasTools)
		if hasReasoning && meta.Thinking == "" {
			meta.Thinking = "toggle"
		}
	}

	switch caps := item["capabilities"].(type) {
	case []any:
		for _, tok := range cleanWireStringList(caps) {
			switch strings.ToLower(tok) {
			case "image_in", "vision":
				meta.ImageIn = boolPtr(true)
			case "video_in", "video":
				meta.VideoIn = boolPtr(true)
			case "tool_use", "tools":
				meta.ToolUse = boolPtr(true)
			case "always_thinking":
				meta.Thinking = "always"
			case "thinking", "reasoning":
				if meta.Thinking == "" {
					meta.Thinking = "toggle"
				}
			}
		}
	case map[string]any:
		if v, ok := firstBool(caps, "image_in", "vision", "image_input"); ok {
			meta.ImageIn = boolPtr(v)
		}
		if v, ok := firstBool(caps, "video_in", "video"); ok {
			meta.VideoIn = boolPtr(v)
		}
		if v, ok := firstBool(caps, "tool_use", "tools", "function_calling"); ok {
			meta.ToolUse = boolPtr(v)
		}
		if v, ok := firstBool(caps, "thinking", "reasoning"); ok && meta.Thinking == "" {
			if v {
				meta.Thinking = "toggle"
			} else {
				meta.Thinking = "none"
			}
		}
	}

	if v, ok := item["thinking"].(bool); ok && meta.Thinking == "" {
		if v {
			meta.Thinking = "toggle"
		} else {
			meta.Thinking = "none"
		}
	}
	if v, ok := item["adaptive_thinking"].(bool); ok {
		meta.AdaptiveThinking = boolPtr(v)
	}
	if efforts := uniqueWireEfforts(cleanWireStringList(item["support_efforts"])); len(efforts) > 0 {
		meta.SupportEfforts = slices.Clone(efforts)
	}
	if def := strings.TrimSpace(stringInput(item, "default_effort")); def != "" {
		meta.DefaultEffort = def
	}

	return meta, true
}

func applyModalities(meta *registry.UpstreamModelMeta, raw any) {
	list := cleanWireStringList(raw)
	if len(list) == 0 {
		return
	}
	hasImage, hasVideo := false, false
	for _, m := range list {
		switch strings.ToLower(m) {
		case "image":
			hasImage = true
		case "video":
			hasVideo = true
		}
	}
	meta.ImageIn = boolPtr(hasImage)
	meta.VideoIn = boolPtr(hasVideo)
}

func firstNonEmptyString(m map[string]any, keys ...string) string {
	for _, k := range keys {
		if s := strings.TrimSpace(stringInput(m, k)); s != "" {
			return s
		}
	}
	return ""
}

func firstPositiveInt64(m map[string]any, keys ...string) int64 {
	for _, k := range keys {
		if raw, ok := m[k]; ok && raw != nil {
			if n, err := numberValue(raw); err == nil && n > 0 {
				return n
			}
		}
	}
	return 0
}

func firstBool(m map[string]any, keys ...string) (bool, bool) {
	for _, k := range keys {
		if raw, ok := m[k]; ok {
			if flag, isBool := raw.(bool); isBool {
				return flag, true
			}
			if sub, isMap := raw.(map[string]any); isMap {
				if supported, ok := sub["supported"].(bool); ok {
					return supported, true
				}
			}
		}
	}
	return false, false
}
