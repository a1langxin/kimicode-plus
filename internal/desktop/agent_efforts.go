package desktop

import (
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"maps"
	"reflect"
	"regexp"
	"slices"
	"strings"
)

// Official KAP uses secondary_model.default_effort for every pool member.
// With that field absent it reads each selected model's own default_effort.
// A dedicated alias leaves the original model and the parent untouched.
// Keep the ID stable across strength changes so existing agents can resume.
var effortSuffix = regexp.MustCompile(`^(.+)@kp1-(fixed|follow)-([a-z0-9_]*)-([a-f0-9]{10})$`)
var effortName = regexp.MustCompile(`^[a-z0-9_]+$`)

type effortAlias struct{ Key, Level, Mode, Previous string }

func (a effortAlias) id() string {
	prefix := fmt.Sprintf("%s@kp1-%s-%s", a.Key, a.Mode, a.Previous)
	return fmt.Sprintf("%s-%.5x", prefix, sha256.Sum256([]byte(prefix)))
}
func decodeEffortAlias(id string) (effortAlias, bool) {
	m := effortSuffix.FindStringSubmatch(id)
	if m == nil {
		return effortAlias{}, false
	}
	a := effortAlias{Key: m[1], Mode: m[2], Previous: m[3]}
	return a, a.id() == id
}

type agentEffortState struct {
	Active   bool                `json:"effortActive"`
	Options  map[string][]string `json:"effortOptions,omitempty"`
	Fixed    map[string]string   `json:"fixedEfforts,omitempty"`
	Notice   string              `json:"effortNotice,omitempty"`
	Aliases  map[string]string   `json:"effortAliases,omitempty"`
	common   string
	original string
	pending  map[string]string
}

func effortValue(m map[string]any) string {
	for _, k := range []string{"defaultEffort", "default_effort"} {
		if s, ok := m[k].(string); ok {
			return s
		}
	}
	return ""
}
func effortLevels(model map[string]any) []string {
	model = maps.Clone(model)
	if overrides, ok := model["overrides"].(map[string]any); ok {
		maps.Copy(model, overrides)
	}
	caps := stringList(model["capabilities"])
	if !slices.Contains(caps, "thinking") && !slices.Contains(caps, "always_thinking") && model["adaptiveThinking"] != true && model["adaptive_thinking"] != true {
		return nil
	}
	var levels []string
	for _, level := range stringList(model["supportEfforts"], model["support_efforts"]) {
		if !effortName.MatchString(level) || level == "off" || level == "on" || slices.Contains(levels, level) {
			continue
		}
		levels = append(levels, level)
	}
	return levels
}
func readPoolEfforts(config map[string]json.RawMessage, entries []agentPoolEntry) agentEffortState {
	e := agentEffortState{Active: true, Options: map[string][]string{}, Fixed: map[string]string{}, Aliases: map[string]string{}}
	var models map[string]map[string]any
	var thinking, secondary map[string]any
	_ = json.Unmarshal(config["models"], &models)
	_ = json.Unmarshal(config["thinking"], &thinking)
	_ = json.Unmarshal(config["secondary_model"], &secondary)
	e.common = effortValue(secondary)
	e.original = e.common
	for key, model := range models {
		if _, ok := decodeEffortAlias(key); ok {
			continue
		}
		if levels := effortLevels(model); len(levels) > 0 {
			e.Options[key] = levels
		}
	}
	for _, entry := range entries {
		a, ok := decodeEffortAlias(entry.Key)
		if !ok {
			continue
		}
		e.Aliases[a.Key] = entry.Key
		a.Level = a.Previous
		if a.Mode == "fixed" {
			a.Level = effortValue(models[entry.Key])
			e.Fixed[a.Key] = a.Level
		}
		if e.common == "" {
			e.original = a.Previous
		}
		if effortValue(models[entry.Key]) != a.Level || !slices.Contains(e.Options[a.Key], a.Level) {
			e.Notice = "子代理专用模型已变化，请核对等级后重新保存模型池。"
		}
	}
	if len(e.Aliases) > 0 && e.common != "" {
		e.Notice = "官方统一强度已覆盖逐模型设置。重新保存模型池可恢复固定值。"
	}
	if thinking["enabled"] == false || thinking["forcedEffort"] != "" && thinking["forcedEffort"] != nil || thinking["forced_effort"] != nil {
		e.Active = false
		e.Notice = "全局思考已关闭或被强制指定，无法保证固定强度。请先检查官方思考设置。"
	}
	return e
}
func (e agentEffortState) logical(entries []agentPoolEntry, def string) ([]agentPoolEntry, string) {
	out := slices.Clone(entries)
	for i, item := range out {
		if a, ok := decodeEffortAlias(item.Key); ok {
			out[i].Key = a.Key
			if def == item.Key {
				def = a.Key
			}
		}
	}
	return out, def
}
func (e agentEffortState) revision(base string) string {
	if e.common == "" && len(e.Aliases) == 0 {
		return base
	}
	return fmt.Sprintf("%x", sha256.Sum256(marshalJSONValue([]any{base, e.common, e.Aliases, e.Fixed, e.Notice})))
}

// Rebuild aliases only on an explicit pool edit. A timeout or rules edit must
// never implicitly change model bindings. Older callers keep retained policies.
func (e *agentEffortState) bind(input map[string]any, entries []agentPoolEntry, def string) ([]agentPoolEntry, string, error) {
	raw, present := input["fixedEfforts"]
	requested, ok := raw.(map[string]any)
	if present && !ok {
		return nil, "", errors.New("fixedEfforts 需要按模型键指定等级")
	}
	fixed := map[string]string{}
	for _, item := range entries {
		if _, managed := decodeEffortAlias(item.Key); managed {
			return nil, "", errors.New("请选择原始模型，不能重复创建子代理专用模型")
		}
		if !present {
			if old := e.Fixed[item.Key]; old != "" {
				fixed[item.Key] = old
			}
			continue
		}
		if v, exists := requested[item.Key]; exists {
			level, ok := v.(string)
			if !ok || level == "" {
				return nil, "", errors.New("思考强度不能为空")
			}
			fixed[item.Key] = level
		}
	}
	if present && len(requested) != len(fixed) {
		return nil, "", errors.New("只能为池内模型固定思考强度")
	}
	e.pending = fixed
	if len(fixed) == 0 {
		return entries, def, nil
	}
	if !e.Active {
		return nil, "", errors.New(e.Notice)
	}
	if e.original != "" && !effortName.MatchString(e.original) {
		return nil, "", errors.New("请先将官方统一强度切换为模型默认")
	}
	out := slices.Clone(entries)
	for i, item := range entries {
		level, mode := fixed[item.Key], "fixed"
		if level == "" {
			level, mode = e.original, "follow"
		}
		if level == "" {
			continue
		}
		if !slices.Contains(e.Options[item.Key], level) {
			return nil, "", fmt.Errorf("模型 %s 不支持强度 %s，请检查模型能力和官方统一强度", item.Key, level)
		}
		id := effortAlias{item.Key, level, mode, e.original}.id()
		out[i].Key = id
		if def == item.Key {
			def = id
		}
	}
	return out, def, nil
}

// Keep the provider reference, never duplicate inline authentication, headers,
// endpoint overrides or aliases. Official model IDs and API names are distinct.
func aliasRecord(src map[string]any, a effortAlias) (map[string]any, error) {
	if src == nil || src["provider"] == nil || src["model"] == nil {
		return nil, fmt.Errorf("%s 缺少本地模型或供应商配置，无法创建子代理专用模型", a.Key)
	}
	out := map[string]any{}
	// Apply overrides after the base fields, regardless of Go map iteration order.
	for _, k := range slices.Sorted(maps.Keys(src)) {
		if k == "overrides" {
			continue
		}
		v := src[k]
		switch k {
		case "provider", "model", "max_context_size", "maxContextSize", "max_input_size", "maxInputSize", "maxOutputSize", "max_output_size", "capabilities", "adaptive_thinking", "adaptiveThinking", "support_efforts", "supportEfforts", "off_effort", "offEffort", "reasoning_key", "reasoningKey", "protocol", "beta_api", "betaApi":
			out[k] = v
		case "default_effort", "defaultEffort", "display_name", "displayName", "aliases", "upgrade":
		default:
			return nil, fmt.Errorf("模型 %s 含不支持复用的自定义字段 %s，未修改配置", a.Key, k)
		}
	}
	if v, exists := src["overrides"]; exists {
		overrides, ok := v.(map[string]any)
		if !ok {
			return nil, errors.New("无法读取模型覆盖设置")
		}
		for name, val := range overrides {
			switch name {
			case "default_effort", "defaultEffort", "display_name", "displayName":
				continue
			}
			if !knownModelKeys[name] || name == "custom_headers" || name == "customHeaders" || name == "env" || name == "model" || name == "provider" {
				return nil, errors.New("此模型使用了无法安全复用的覆盖设置")
			}
			out[name] = val
		}
	}
	if !slices.Contains(effortLevels(out), a.Level) {
		return nil, fmt.Errorf("模型 %s 的可选强度发生变化，请刷新", a.Key)
	}
	out["default_effort"] = a.Level
	out["display_name"] = fmt.Sprintf("子代理 · %s · %s", a.Key, a.Level)
	return out, nil
}
func aliasLiteral(v any) (string, error) {
	switch x := v.(type) {
	case string:
		return formatTOMLString(x), nil
	case bool, int64, int:
		return fmt.Sprint(x), nil
	case []any:
		var parts []string
		for _, item := range x {
			s, ok := item.(string)
			if !ok {
				return "", errors.New("模型能力列表格式无效")
			}
			parts = append(parts, formatTOMLString(s))
		}
		return "[" + strings.Join(parts, ", ") + "]", nil
	}
	return "", fmt.Errorf("无法复用的模型字段类型 %T", v)
}
func hasEffortAliases(entries []agentPoolEntry) bool {
	for _, item := range entries {
		if _, ok := decodeEffortAlias(item.Key); ok {
			return true
		}
	}
	return false
}

// Run after the existing lossless pool rewrite has normalized dotted/inline
// declarations. Commit aliases and the effective pool in the same atomic swap.
func (e agentEffortState) rewrite(raw []byte, entries []agentPoolEntry, doc map[string]any) ([]byte, error) {
	secondary, _ := doc["secondary_model"].(map[string]any)
	if effortValue(secondary) != e.common {
		return nil, agentConfigConflict()
	}
	models, _ := doc["models"].(map[string]any)
	managed := map[string]bool{}
	for key, id := range e.Aliases {
		// A user may have edited the dedicated record outside this plugin.
		// Never drop extra settings when replacing or removing a pool entry.
		if rawModel, exists := models[id]; exists {
			current, _ := rawModel.(map[string]any)
			a, _ := decodeEffortAlias(id)
			a.Level = a.Previous
			if a.Mode == "fixed" {
				a.Level = e.Fixed[key]
			}
			canonical, err := aliasRecord(current, a)
			if err != nil || !reflect.DeepEqual(current, canonical) {
				return nil, fmt.Errorf("子代理专用模型 %s 含外部改动，请先备份并还原该条目，已停止覆盖", id)
			}
		}
		managed[id] = true
	}
	var generated []string
	for _, item := range entries {
		a, ok := decodeEffortAlias(item.Key)
		if !ok {
			continue
		}
		if _, exists := models[item.Key]; exists && !managed[item.Key] {
			return nil, fmt.Errorf("模型名冲突 %s，已停止保存", item.Key)
		}
		a.Level = e.pending[a.Key]
		if a.Mode == "follow" {
			a.Level = a.Previous
		}
		source, _ := models[a.Key].(map[string]any)
		record, err := aliasRecord(source, a)
		if err != nil {
			return nil, err
		}
		generated = append(generated, "[models."+formatTOMLKey(item.Key)+"]")
		for _, k := range slices.Sorted(maps.Keys(record)) {
			literal, err := aliasLiteral(record[k])
			if err != nil {
				return nil, err
			}
			generated = append(generated, k+" = "+literal)
		}
		generated = append(generated, "")
	}
	newline := "\n"
	if strings.Contains(string(raw), "\r\n") {
		newline = "\r\n"
	}
	blocks, err := parseTOMLSectionBlocks(splitLinesPreserveEmpty(strings.ReplaceAll(string(raw), "\r\n", "\n")))
	if err != nil {
		return nil, err
	}
	var lines []string
	restored := false
	for _, b := range blocks {
		p := b.headerPath
		if len(p) >= 2 && p[0] == "models" && managed[p[1]] {
			if doc["default_model"] == p[1] {
				return nil, errors.New("当前主模型引用了子代理专用模型，请先切回原模型")
			}
			if len(p) != 2 || b.isArray {
				return nil, errors.New("专用模型包含额外配置，已停止覆盖")
			}
			continue
		}
		if b.rawHeader != "" {
			lines = append(lines, b.rawHeader)
		}
		if len(p) == 1 && p[0] == "secondary_model" {
			body := extractPreservedSectionStatements(b.bodyLines, func(key string) bool { return key == "default_effort" || key == "defaultEffort" })
			lines = append(lines, body...)
			if len(generated) == 0 && e.original != "" {
				lines = append(lines, "default_effort = "+formatTOMLString(e.original))
				restored = true
			}
			lines = append(lines, "")
		} else {
			lines = append(lines, b.bodyLines...)
		}
	}
	if len(generated) == 0 && !restored && e.original != "" {
		lines = append(lines, "[secondary_model]", "default_effort = "+formatTOMLString(e.original), "")
	}
	if len(generated) > 0 {
		ensureBlankSeparator(&lines)
		lines = append(lines, generated...)
	}
	text := strings.Join(lines, "\n")
	if _, err := parseTOMLDocument(text); err != nil {
		return nil, err
	}
	return []byte(strings.ReplaceAll(text, "\n", newline)), nil
}
