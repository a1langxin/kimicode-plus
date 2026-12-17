package desktop

import (
	"errors"
	"fmt"
	"strings"
)

func restoreModelKeys(doc map[string]any, blocks []tomlSectionBlock, restore map[string]string) error {
	models, _ := doc["models"].(map[string]any)
	for old, key := range restore {
		model, ok := models[old].(map[string]any)
		if _, exists := models[key]; exists || !ok {
			return agentConfigConflict()
		}
		if legacyInUse(doc, old) {
			return fmt.Errorf("其他配置仍在使用 %s 的旧编号，请先切换引用再迁移", key)
		}
		models[key] = model
		delete(models, old)
	}
	for i := range blocks {
		b := &blocks[i]
		if len(b.headerPath) < 2 || b.headerPath[0] != "models" {
			continue
		}
		old := b.headerPath[1]
		key := restore[old]
		if key == "" {
			continue
		}
		line := b.rawHeader
		start := strings.Index(line, ".") + 1
		for start < len(line) && (line[start] == ' ' || line[start] == '\t') {
			start++
		}
		id, end, ok := parseTOMLKeySegment(line, start)
		if !ok || id != old {
			return errors.New("无法安全识别旧模型编号，已取消迁移")
		}
		b.rawHeader = line[:start] + formatTOMLKey(key) + line[end:]
		b.headerPath[1] = key
		if len(b.headerPath) == 2 {
			model := models[key].(map[string]any)
			if err := clearGeneratedModelName(b, model, key); err != nil {
				return err
			}
		}
	}
	return nil
}

func clearGeneratedModelName(b *tomlSectionBlock, model map[string]any, key string) error {
	generated := fmt.Sprintf("子代理 · %s · %s", key, effortValue(model))
	var scan tomlScanState
	for i, line := range b.bodyLines {
		start := scan.atStatementBoundary()
		scan.advanceLine(line)
		if !start {
			continue
		}
		path, _, eq, ok := parseTOMLAssignmentKeyPathPos(line)
		if !ok || len(path) != 1 || path[0] != "display_name" && path[0] != "displayName" || model[path[0]] != generated {
			continue
		}
		p := tomlParser{src: line, pos: eq + 1}
		p.skipWS()
		if _, err := p.parseValue(); err != nil {
			return errors.New("无法安全读取旧模型显示名，已取消迁移")
		}
		b.bodyLines[i] = line[p.pos:]
		delete(model, path[0])
	}
	return nil
}
