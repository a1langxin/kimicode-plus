package desktop

import (
	"errors"
	"fmt"
	"maps"
	"reflect"
	"slices"
	"strings"
)

func isEffortKey(key string) bool { return key == "default_effort" || key == "defaultEffort" }

func editEffortStatement(line string, eq int, level string, inline bool) (string, error) {
	p := tomlParser{src: line, pos: eq + 1}
	p.skipWS()
	start := p.pos
	if _, err := p.parseValue(); err != nil {
		return "", errors.New("无法无损读取模型强度配置，请检查 config.toml")
	}
	if !inline {
		if level == "" {
			return line[p.pos:], nil
		}
		return line[:start] + formatTOMLString(level) + line[p.pos:], nil
	}
	fields, err := extractPreservedInlineTableEntriesFor("overrides", line[start:p.pos], isEffortKey)
	if err != nil {
		return "", err
	}
	if level != "" {
		fields = append(fields, "default_effort = "+formatTOMLString(level))
	}
	return line[:start] + "{" + strings.Join(fields, ", ") + "}" + line[p.pos:], nil
}

func rewriteEffortBlock(b tomlSectionBlock, pending map[string]string, clearCommon bool) ([]string, error) {
	var scan tomlScanState
	for i, line := range b.bodyLines {
		start := scan.atStatementBoundary()
		scan.advanceLine(line)
		if !start {
			continue
		}
		path, _, eq, ok := parseTOMLAssignmentKeyPathPos(line)
		if !ok {
			continue
		}
		full := slices.Concat(b.headerPath, path)
		if clearCommon && len(full) == 2 && full[0] == "secondary_model" && isEffortKey(full[1]) {
			updated, err := editEffortStatement(line, eq, "", false)
			if err != nil {
				return nil, err
			}
			b.bodyLines[i] = updated
			continue
		}
		if len(full) < 3 || full[0] != "models" || full[2] != "overrides" {
			continue
		}
		level, found := pending[full[1]]
		if !found || !(len(full) == 3 || len(full) == 4 && isEffortKey(full[3])) {
			continue
		}
		updated, err := editEffortStatement(line, eq, level, len(full) == 3)
		if err != nil {
			return nil, err
		}
		b.bodyLines[i] = updated
		delete(pending, full[1])
	}
	if p := b.headerPath; len(p) == 3 && p[0] == "models" && p[2] == "overrides" {
		if level := pending[p[1]]; level != "" {
			b.bodyLines = append([]string{"default_effort = " + formatTOMLString(level)}, b.bodyLines...)
			delete(pending, p[1])
		}
	}
	return b.bodyLines, nil
}

func (c *effortChanges) rewrite(raw []byte, before agentEffortState, orig map[string]any) ([]byte, error) {
	secondary, _ := orig["secondary_model"].(map[string]any)
	if effortValue(secondary) != before.Common {
		return nil, agentConfigConflict()
	}
	text := strings.ReplaceAll(string(raw), "\r\n", "\n")
	want, err := parseTOMLDocument(text)
	if err != nil {
		return nil, err
	}
	blocks, err := parseTOMLSectionBlocks(splitLinesPreserveEmpty(text))
	if err != nil {
		return nil, err
	}
	models, _ := want["models"].(map[string]any)
	if len(c.restore) > 0 {
		if err := restoreModelKeys(want, blocks, c.restore); err != nil {
			return nil, err
		}
	}
	if c.clearCommon {
		section, _ := want["secondary_model"].(map[string]any)
		delete(section, "default_effort")
		delete(section, "defaultEffort")
	}
	pending := maps.Clone(c.levels)
	var lines []string
	for _, b := range blocks {
		p := b.headerPath
		if c.migrate && len(p) == 2 && p[0] == "models" && before.Legacy[p[1]] != "" && removableLegacy(want, p[1], b) {
			c.removed = append(c.removed, p[1])
			delete(models, p[1])
			continue
		}
		if b.rawHeader != "" {
			lines = append(lines, b.rawHeader)
		}
		body, editErr := rewriteEffortBlock(b, pending, c.clearCommon)
		if editErr != nil {
			return nil, editErr
		}
		lines = append(lines, body...)
	}
	for _, id := range slices.Sorted(maps.Keys(c.targets)) {
		model, _ := models[id].(map[string]any)
		if model == nil {
			return nil, fmt.Errorf("模型 %s 缺少本地配置，请先在模型供应商中确认", id)
		}
		overrides := effortOverrides(model)
		if effortRoute(model) != before.routes[id] || effortValue(overrides) != before.Overrides[id] || effortValue(model) != before.Defaults[id] || !slices.Equal(effortLevels(model), before.Options[id]) {
			return nil, agentConfigConflict()
		}
		if _, changed := c.levels[id]; !changed {
			continue
		}
		if overrides == nil {
			overrides = map[string]any{}
			model["overrides"] = overrides
		}
		level := c.levels[id]
		if level == "" {
			delete(overrides, "default_effort")
			delete(overrides, "defaultEffort")
		} else if _, camel := overrides["defaultEffort"]; camel {
			overrides["defaultEffort"] = level
		} else {
			overrides["default_effort"] = level
		}
		if pending[id] != "" {
			ensureBlankSeparator(&lines)
			lines = append(lines, "[models."+formatTOMLKey(id)+".overrides]", "default_effort = "+formatTOMLString(level), "")
		}
	}
	result := strings.Join(lines, "\n")
	got, err := parseTOMLDocument(result)
	if err != nil {
		return nil, err
	}
	for id, level := range c.levels {
		if level != "" {
			continue
		}
		model := models[id].(map[string]any)
		actual, _ := got["models"].(map[string]any)[id].(map[string]any)
		if len(effortOverrides(model)) == 0 && actual["overrides"] == nil {
			delete(model, "overrides")
		}
	}
	if !reflect.DeepEqual(want, got) {
		return nil, errors.New("无法只更新模型强度，已取消保存。请检查 overrides 格式")
	}
	if strings.Contains(string(raw), "\r\n") {
		result = strings.ReplaceAll(result, "\n", "\r\n")
	}
	return []byte(result), nil
}
