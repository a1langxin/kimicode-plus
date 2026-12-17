package desktop

func modelFieldSource(model map[string]any, keys ...string) map[string]any {
	overrides := effortOverrides(model)
	for _, key := range keys {
		if overrides[key] != nil {
			return overrides
		}
	}
	return model
}

func modelSupportEfforts(model map[string]any) []string {
	src := modelFieldSource(model, "support_efforts", "supportEfforts")
	return stringList(src["support_efforts"], src["supportEfforts"])
}

func catalogModel(id string, value map[string]any) NativeModel {
	provider, _ := value["provider"].(string)
	name, _ := value["model"].(string)
	provider, name = resolveProviderAndModelID(id, modelConfig{Provider: provider, Model: name})
	item := NativeModel{ID: id, Provider: provider, Model: name, Name: id}
	display := modelFieldSource(value, "display_name", "displayName")
	for _, key := range []string{"display_name", "displayName", "name"} {
		if candidate, ok := display[key].(string); ok && candidate != "" {
			item.Name = candidate
			break
		}
	}
	limit := func(keys ...string) int64 {
		return intField(modelFieldSource(value, keys...), keys...)
	}
	item.MaxContextSize = limit("max_context_size", "maxContextSize")
	item.MaxOutputSize = limit("max_output_size", "maxOutputSize", "max_output_tokens", "maxOutputTokens")
	item.Capabilities = stringList(modelFieldSource(value, "capabilities")["capabilities"])
	item.SupportEfforts = modelSupportEfforts(value)
	adaptive := modelFieldSource(value, "adaptive_thinking", "adaptiveThinking")
	item.AdaptiveThinking = adaptive["adaptive_thinking"] == true || adaptive["adaptiveThinking"] == true
	return item
}
