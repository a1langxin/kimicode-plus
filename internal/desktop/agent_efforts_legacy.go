package desktop

import (
	"crypto/sha256"
	"fmt"
	"reflect"
	"regexp"
	"slices"
	"strings"
)

var effortSuffix = regexp.MustCompile(`^(.+)@kp1-(fixed|follow)-([a-z0-9_]*)-([a-f0-9]{10})$`)

type effortAlias struct{ Key, Mode, Previous string }

func decodeEffortAlias(id string) (effortAlias, bool) {
	m := effortSuffix.FindStringSubmatch(id)
	if m == nil {
		return effortAlias{}, false
	}
	prefix := strings.TrimSuffix(id, "-"+m[4])
	return effortAlias{m[1], m[2], m[3]}, fmt.Sprintf("%.5x", sha256.Sum256([]byte(prefix))) == m[4]
}

func (e *agentEffortState) indexLegacy(models map[string]map[string]any) {
	candidates := map[string][]string{}
	for id := range models {
		a, ok := decodeEffortAlias(id)
		if !ok {
			continue
		}
		e.Hidden = append(e.Hidden, id)
		if _, exists := models[a.Key]; !exists {
			candidates[a.Key] = append(candidates[a.Key], id)
		}
	}
	slices.Sort(e.Hidden)
	e.Recoverable = map[string]string{}
	for key, ids := range candidates {
		provider, model := splitModelKey(key)
		_, nested := decodeEffortAlias(key)
		if len(ids) != 1 || nested || provider == "" || model == "" || effortRoute(models[ids[0]]) != [2]string{provider, model} {
			e.Notice = "部分旧模型存在多个副本或供应商与型号不匹配，请先在模型供应商中核对。"
			continue
		}
		e.Recoverable[ids[0]] = key
	}
}

func (e *agentEffortState) readLegacy(models map[string]map[string]any, entries []agentPoolEntry) {
	follow := map[string]string{}
	for _, entry := range entries {
		a, ok := decodeEffortAlias(entry.Key)
		if !ok {
			continue
		}
		e.Legacy[entry.Key] = a.Key
		model := models[entry.Key]
		level := effortValue(effortOverrides(model))
		if level == "" {
			level = effortValue(model)
		}
		if old := e.Fixed[a.Key]; old != "" && old != level {
			e.Notice = "同一原模型有不同的旧强度，已优先显示靠前的固定档位，请核对。"
			continue
		}
		if level == "" || !slices.Contains(e.Options[a.Key], level) || e.routes[a.Key] != effortRoute(model) {
			e.Notice = "旧模型的供应商或可选强度已变化，请核对后保存。"
		}
		if a.Mode == "follow" {
			if level == "" {
				level = a.Previous
			}
			if follow[a.Key] == "" {
				follow[a.Key] = level
			}
		} else if level != "" {
			e.Fixed[a.Key] = level
		}
	}
	for key, level := range follow {
		if e.Fixed[key] == "" {
			e.Fixed[key] = level
		} else if e.Fixed[key] != level {
			e.Notice = "同一原模型有不同的旧强度，已优先显示固定档位，请核对。"
		}
	}
}

func (e agentEffortState) logical(entries []agentPoolEntry, def string) ([]agentPoolEntry, string) {
	if len(e.Legacy) == 0 {
		return slices.Clone(entries), def
	}
	if key := e.Legacy[def]; key != "" {
		def = key
	}
	out := make([]agentPoolEntry, 0, len(entries))
	positions := map[string]int{}
	for _, item := range entries {
		if item.Desc == item.Key {
			item.Desc = ""
		}
		if key := e.Legacy[item.Key]; key != "" {
			item.Key = key
		}
		if i, found := positions[item.Key]; found {
			if out[i].Desc == "" {
				out[i].Desc = item.Desc
			} else if item.Desc != "" && out[i].Desc != item.Desc {
				out[i].Desc += "；" + item.Desc
			}
			continue
		}
		positions[item.Key] = len(out)
		out = append(out, item)
	}
	return out, def
}

func referencesLegacy(v any, id string) bool {
	switch x := v.(type) {
	case string:
		return strings.Contains(x, id)
	case map[string]any:
		for key, value := range x {
			if strings.Contains(key, id) || referencesLegacy(value, id) {
				return true
			}
		}
	case []any:
		for _, item := range x {
			if referencesLegacy(item, id) {
				return true
			}
		}
	}
	return false
}

func legacyInUse(doc map[string]any, id string) bool {
	for key, value := range doc {
		if key != "models" && referencesLegacy(value, id) {
			return true
		}
	}
	models, _ := doc["models"].(map[string]any)
	for key, value := range models {
		if key != id && referencesLegacy(value, id) {
			return true
		}
	}
	return false
}

func removableLegacy(doc map[string]any, id string, block tomlSectionBlock) bool {
	a, valid := decodeEffortAlias(id)
	if !valid || block.isArray || strings.Contains(block.rawHeader, "#") {
		return false
	}
	for _, line := range block.bodyLines {
		if strings.Contains(line, "#") {
			return false
		}
	}
	models, _ := doc["models"].(map[string]any)
	src, _ := models[a.Key].(map[string]any)
	current, _ := models[id].(map[string]any)
	level := effortValue(current)
	if src["provider"] == nil || src["model"] == nil || !slices.Contains(effortLevels(src), level) || a.Mode == "follow" && level != a.Previous {
		return false
	}
	if legacyInUse(doc, id) {
		return false
	}
	expected := map[string]any{"default_effort": level, "display_name": fmt.Sprintf("子代理 · %s · %s", a.Key, level)}
	for _, fields := range []map[string]any{src, effortOverrides(src)} {
		for key, value := range fields {
			switch key {
			case "provider", "model", "max_context_size", "maxContextSize", "max_input_size", "maxInputSize", "maxOutputSize", "max_output_size", "capabilities", "adaptive_thinking", "adaptiveThinking", "support_efforts", "supportEfforts", "off_effort", "offEffort", "reasoning_key", "reasoningKey", "protocol", "beta_api", "betaApi":
				expected[key] = value
			case "default_effort", "defaultEffort", "display_name", "displayName", "aliases", "upgrade", "overrides":
			default:
				return false
			}
		}
	}
	return reflect.DeepEqual(expected, current)
}
