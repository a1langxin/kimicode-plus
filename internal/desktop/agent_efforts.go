package desktop

import (
	"crypto/sha256"
	"encoding/json"
	"errors"
	"fmt"
	"regexp"
	"slices"
	"strings"
)

var effortName = regexp.MustCompile(`^[a-z0-9_]+$`)

type agentEffortState struct {
	Mode        string              `json:"effortMode"`
	Active      bool                `json:"effortActive"`
	Options     map[string][]string `json:"effortOptions,omitempty"`
	Fixed       map[string]string   `json:"fixedEfforts,omitempty"`
	Defaults    map[string]string   `json:"modelDefaults,omitempty"`
	Overrides   map[string]string   `json:"modelEfforts,omitempty"`
	Common      string              `json:"commonEffort,omitempty"`
	Notice      string              `json:"effortNotice,omitempty"`
	Hidden      []string            `json:"legacyModelIds,omitempty"`
	Legacy      map[string]string   `json:"legacyPoolIds,omitempty"`
	Recoverable map[string]string   `json:"recoverableModelIds,omitempty"`
	routes      map[string][2]string
}

type effortChanges struct {
	levels      map[string]string
	targets     map[string]string
	clearCommon bool
	migrate     bool
	restore     map[string]string
	removed     []string
}

func effortValue(m map[string]any) string {
	for _, k := range []string{"default_effort", "defaultEffort"} {
		if s, ok := m[k].(string); ok {
			return s
		}
	}
	return ""
}

func effortOverrides(model map[string]any) map[string]any {
	overrides, _ := model["overrides"].(map[string]any)
	return overrides
}

func effortRoute(model map[string]any) [2]string {
	provider, _ := model["provider"].(string)
	name, _ := model["model"].(string)
	return [2]string{provider, name}
}

func effortLevels(model map[string]any) []string {
	var levels []string
	for _, level := range modelSupportEfforts(model) {
		if effortName.MatchString(level) && level != "off" && level != "on" && !slices.Contains(levels, level) {
			levels = append(levels, level)
		}
	}
	return levels
}

func readPoolEfforts(config map[string]json.RawMessage, entries []agentPoolEntry) agentEffortState {
	e := agentEffortState{
		Mode: "model", Active: true, Options: map[string][]string{}, Fixed: map[string]string{},
		Defaults: map[string]string{}, Overrides: map[string]string{}, Legacy: map[string]string{}, routes: map[string][2]string{},
	}
	var models map[string]map[string]any
	var thinking, secondary map[string]any
	_ = json.Unmarshal(config["models"], &models)
	_ = json.Unmarshal(config["thinking"], &thinking)
	_ = json.Unmarshal(config["secondary_model"], &secondary)
	e.Common = effortValue(secondary)
	e.indexLegacy(models)
	for id, model := range models {
		if key := e.Recoverable[id]; key != "" {
			id = key
		} else if _, ok := decodeEffortAlias(id); ok {
			continue
		}
		e.routes[id] = effortRoute(model)
		if levels := effortLevels(model); len(levels) > 0 {
			e.Options[id] = levels
		}
		if level := effortValue(model); level != "" {
			e.Defaults[id] = level
		}
		if level := effortValue(effortOverrides(model)); level != "" {
			e.Overrides[id] = level
		}
	}
	e.readLegacy(models, entries)
	for _, entry := range entries {
		id := entry.Key
		if key := e.Legacy[id]; key != "" {
			id = key
		}
		if level := e.Overrides[id]; level != "" && e.Fixed[id] == "" {
			e.Fixed[id] = level
		}
	}
	if thinking["enabled"] == false || thinking["forcedEffort"] != nil && thinking["forcedEffort"] != "" || thinking["forced_effort"] != nil && thinking["forced_effort"] != "" {
		e.Active = false
		e.Notice = strings.TrimSpace(e.Notice + " 全局思考已关闭或被强制指定，固定强度暂不生效。请检查官方思考设置。")
	}
	return e
}

func (e agentEffortState) revision(base string) string {
	if e.Common == "" && len(e.routes) == 0 && len(e.Legacy) == 0 && e.Active {
		return base
	}
	return fmt.Sprintf("%x", sha256.Sum256(marshalJSONValue([]any{base, e, e.routes})))
}

func (e agentEffortState) changes(input map[string]any, entries []agentPoolEntry) (effortChanges, error) {
	c := effortChanges{levels: map[string]string{}, targets: map[string]string{}}
	raw, present := input["fixedEfforts"]
	if _, ok := input["migrateLegacy"]; ok && input["migrateLegacy"] != true {
		return c, errors.New("迁移需要明确确认")
	}
	c.restore = map[string]string{}
	for old, key := range e.Recoverable {
		if slices.ContainsFunc(entries, func(row agentPoolEntry) bool { return row.Key == key }) {
			c.restore[old] = key
		}
	}
	c.migrate = len(e.Legacy) > 0 || len(c.restore) > 0
	if c.migrate && (!present || input["migrateLegacy"] != true) {
		return c, errors.New("请先在子代理模型池确认备份并迁移旧专用模型")
	}
	for _, entry := range entries {
		if _, legacy := decodeEffortAlias(entry.Key); legacy {
			return c, errors.New("请选择原始模型")
		}
	}
	if !present {
		return c, nil
	}
	if input["effortMode"] != "model" {
		return c, errors.New("请更新子代理与权限插件后再保存强度")
	}
	requested, ok := raw.(map[string]any)
	if !ok {
		return c, errors.New("fixedEfforts 需要按模型键指定等级")
	}
	count := 0
	for _, entry := range entries {
		key := entry.Key
		level := ""
		if val, exists := requested[key]; exists {
			count++
			level, ok = val.(string)
			if len(e.Options[key]) == 0 {
				return c, fmt.Errorf("模型 %s 缺少可选档位，请选择模型默认或在模型管理中补全档位", key)
			}
			if !ok || !slices.Contains(e.Options[key], level) {
				return c, fmt.Errorf("模型 %s 不支持该强度，请重新选择", key)
			}
		}
		if _, exists := e.routes[key]; !exists && (level != "" || c.migrate) {
			return c, fmt.Errorf("原模型 %s 已缺失，请替换或移除", key)
		}
		if level != "" || e.Overrides[key] != "" || c.migrate {
			c.targets[key] = level
		}
		if e.Overrides[key] != level {
			c.levels[key] = level
		}
	}
	if count != len(requested) {
		return c, errors.New("只能为池内模型固定思考强度")
	}
	if !e.Active {
		for _, level := range c.levels {
			if level != "" {
				return c, errors.New(e.Notice)
			}
		}
	}
	c.clearCommon = e.Active && e.Common != "" && count > 0
	return c, nil
}

func (c effortChanges) matches(before, after agentEffortState) bool {
	common := before.Common
	if c.clearCommon {
		common = ""
	}
	if common != after.Common || len(after.Legacy) != 0 {
		return false
	}
	for key, level := range c.targets {
		if after.Overrides[key] != level || before.routes[key] != after.routes[key] || level != "" && (!slices.Contains(after.Options[key], level) || after.Active != before.Active) {
			return false
		}
	}
	for id, key := range c.restore {
		if slices.Contains(after.Hidden, id) || before.Defaults[key] != after.Defaults[key] || !slices.Equal(before.Options[key], after.Options[key]) {
			return false
		}
		for _, pending := range after.Recoverable {
			if pending == key {
				return false
			}
		}
	}
	for _, id := range c.removed {
		if slices.Contains(after.Hidden, id) {
			return false
		}
	}
	return true
}
