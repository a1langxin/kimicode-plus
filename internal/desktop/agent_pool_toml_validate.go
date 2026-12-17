package desktop

import (
	"errors"
	"fmt"
	"strings"
)

func extractSecondaryModelFingerprint(raw []byte) (string, error) {
	normalized := strings.ReplaceAll(string(raw), "\r\n", "\n")
	sections, err := parseTOMLSectionBlocks(splitLinesPreserveEmpty(normalized))
	if err != nil {
		return "", err
	}
	var parts []string
	for _, sec := range sections {
		if len(sec.headerPath) == 0 {
			var st tomlScanState
			var current []string
			curSec := false
			flush := func() {
				if len(current) > 0 && curSec {
					parts = append(parts, "ROOT:"+strings.TrimSpace(strings.Join(current, "\n")))
				}
				current = nil
				curSec = false
			}
			for _, line := range sec.bodyLines {
				if len(current) == 0 {
					if path, ok := parseTOMLAssignmentKeyPath(line); ok && path[0] == "secondary_model" {
						curSec = true
					}
				}
				current = append(current, line)
				st.advanceLine(line)
				if st.atStatementBoundary() {
					flush()
				}
			}
			flush()
			continue
		}
		if sec.headerPath[0] != "secondary_model" {
			continue
		}
		parts = append(parts, "HDR:"+strings.TrimSpace(sec.rawHeader))
		for _, line := range sec.bodyLines {
			trimmed := strings.TrimSpace(line)
			if trimmed == "" {
				continue
			}
			parts = append(parts, "LN:"+trimmed)
		}
	}
	return strings.Join(parts, "\n"), nil
}

func sameSecondaryModelSection(a, b []byte) bool {
	fpA, errA := extractSecondaryModelFingerprint(a)
	if errA != nil {
		return false
	}
	fpB, errB := extractSecondaryModelFingerprint(b)
	if errB != nil {
		return false
	}
	return fpA == fpB
}

func readDiskTOMLIntEntriesOrdered(original []byte, doc map[string]any, section string, aliases []string) []tomlIntEntry {
	if doc == nil {
		return nil
	}
	secVal, ok := doc[section]
	if !ok {
		return nil
	}
	secMap, ok := secVal.(map[string]any)
	if !ok {
		return nil
	}
	isAlias := func(k string) bool {
		for _, a := range aliases {
			if k == a {
				return true
			}
		}
		return false
	}

	normalized := strings.ReplaceAll(string(original), "\r\n", "\n")
	sections, err := parseTOMLSectionBlocks(splitLinesPreserveEmpty(normalized))
	if err != nil {
		return nil
	}

	var orderedKeys []string
	seen := map[string]bool{}
	addKey := func(k string) {
		if !isAlias(k) || seen[k] {
			return
		}
		seen[k] = true
		orderedKeys = append(orderedKeys, k)
	}

	for _, sec := range sections {
		if len(sec.headerPath) == 0 {
			var st tomlScanState
			var current []string
			var curPath []string
			var curEqPos int
			flush := func() {
				if len(current) == 0 {
					return
				}
				if len(curPath) == 2 && curPath[0] == section {
					addKey(curPath[1])
				} else if len(curPath) == 1 && curPath[0] == section {
					joined := strings.Join(current, "\n")
					if items, pErr := extractPreservedInlineTableEntriesFor(section, joined[curEqPos+1:], func(string) bool { return false }); pErr == nil {
						for _, item := range items {
							if ep, _, _, epOK := parseTOMLAssignmentKeyPathPos(item); epOK && len(ep) == 1 {
								addKey(ep[0])
							}
						}
					}
				}
				current = nil
				curPath = nil
				curEqPos = 0
			}
			for _, line := range sec.bodyLines {
				if len(current) == 0 {
					if path, _, eqPos, pathOK := parseTOMLAssignmentKeyPathPos(line); pathOK && path[0] == section {
						curPath = path
						curEqPos = eqPos
					}
				}
				current = append(current, line)
				st.advanceLine(line)
				if st.atStatementBoundary() {
					flush()
				}
			}
			flush()
			continue
		}
		if len(sec.headerPath) == 1 && !sec.isArray && sec.headerPath[0] == section {
			var st tomlScanState
			for _, line := range sec.bodyLines {
				if st.atStatementBoundary() {
					if path, pathOK := parseTOMLAssignmentKeyPath(line); pathOK && len(path) == 1 {
						addKey(path[0])
					}
				}
				st.advanceLine(line)
			}
		}
	}

	var entries []tomlIntEntry
	for _, key := range orderedKeys {
		raw, exists := secMap[key]
		if !exists {
			continue
		}
		switch tv := raw.(type) {
		case int64:
			entries = append(entries, tomlIntEntry{Key: key, Value: tv})
		case float64:
			entries = append(entries, tomlIntEntry{Key: key, Value: int64(tv)})
		}
	}
	return entries
}

func sameTOMLIntEntries(a, b []tomlIntEntry) bool {
	if len(a) != len(b) {
		return false
	}
	for i := range a {
		if a[i] != b[i] {
			return false
		}
	}
	return true
}

func sameManagedTOMLState(a, b []byte, runtimePatches []tomlIntFieldPatch) bool {
	if !sameSecondaryModelSection(a, b) {
		return false
	}
	docA, errA := parseTOMLDocument(string(a))
	if errA != nil {
		return false
	}
	docB, errB := parseTOMLDocument(string(b))
	if errB != nil {
		return false
	}
	for _, patch := range runtimePatches {
		if patch.Op == tomlIntFieldKeep {
			continue
		}
		keys := append([]string{patch.Canonical}, patch.Aliases...)
		entriesA := readDiskTOMLIntEntriesOrdered(a, docA, patch.Section, keys)
		entriesB := readDiskTOMLIntEntriesOrdered(b, docB, patch.Section, keys)
		if !sameTOMLIntEntries(entriesA, entriesB) {
			return false
		}
	}
	return true
}

func validateRewrittenAgentPoolTOML(normalized string, clearPool bool, entries []agentPoolEntry, defaultModel string) error {
	return validateRewrittenAgentPoolTOMLWithRuntime(normalized, clearPool, entries, defaultModel, nil)
}

func validateRewrittenAgentPoolTOMLWithRuntime(
	normalized string,
	clearPool bool,
	entries []agentPoolEntry,
	defaultModel string,
	runtimePatches []tomlIntFieldPatch,
) error {
	doc, err := parseTOMLDocument(normalized)
	if err != nil {
		return fmt.Errorf("重写后的 config.toml 未通过 TOML 1.0 语法校验，已拒绝写入：%w", err)
	}
	if clearPool {
		if secVal, ok := doc["secondary_model"]; ok {
			if secMap, ok := secVal.(map[string]any); ok {
				for _, managed := range []string{"default_model", "defaultModel", "model", "models"} {
					if _, exists := secMap[managed]; exists {
						return fmt.Errorf("清空模型池后仍残留受管键 %s，已拒绝写入", managed)
					}
				}
			}
		}
	} else {
		secVal, ok := doc["secondary_model"]
		if !ok {
			return errors.New("重写后的 config.toml 缺少 secondary_model 节，已拒绝写入")
		}
		secMap, ok := secVal.(map[string]any)
		if !ok {
			return errors.New("重写后的 secondary_model 不是有效的表结构，已拒绝写入")
		}
		gotDefault, _ := secMap["default_model"].(string)
		if gotDefault != defaultModel {
			return fmt.Errorf("重写后的 default_model 校验不一致（%q != %q），已拒绝写入", gotDefault, defaultModel)
		}
		if len(entries) == 0 {
			if _, exists := secMap["models"]; exists {
				return errors.New("空模型池重写后不应包含 secondary_model.models，已拒绝写入")
			}
		} else {
			modelsVal, ok := secMap["models"]
			if !ok {
				return errors.New("重写后的 config.toml 缺少 secondary_model.models，已拒绝写入")
			}
			modelsMap, ok := modelsVal.(map[string]any)
			if !ok || len(modelsMap) != len(entries) {
				return errors.New("重写后的模型条目数量校验不一致，已拒绝写入")
			}
			for _, entry := range entries {
				expectedDesc := entry.Desc
				if expectedDesc == "" {
					expectedDesc = entry.Key
				}
				gotDesc, ok := modelsMap[entry.Key].(string)
				if !ok || gotDesc != expectedDesc {
					return fmt.Errorf("重写后的模型条目 %q 校验不一致，已拒绝写入", entry.Key)
				}
			}
		}
	}

	// Verify key order inside [secondary_model.models] and ensure no root-level secondary_model residue.
	lines := splitLinesPreserveEmpty(normalized)
	sections, err := parseTOMLSectionBlocks(lines)
	if err != nil {
		return fmt.Errorf("重写后的 config.toml 结构校验失败：%w", err)
	}
	var parsedModels []string
	for _, sec := range sections {
		if len(sec.headerPath) == 0 {
			var scan tomlScanState
			for _, line := range sec.bodyLines {
				if scan.atStatementBoundary() {
					if path, ok := parseTOMLAssignmentKeyPath(line); ok && path[0] == "secondary_model" {
						return errors.New("重写后的 config.toml 仍残留根级 secondary_model 键，已拒绝写入")
					}
				}
				scan.advanceLine(line)
			}
			continue
		}
		if len(sec.headerPath) >= 2 && sec.headerPath[0] == "secondary_model" && sec.headerPath[1] == "models" {
			var scan tomlScanState
			for _, line := range sec.bodyLines {
				if scan.atStatementBoundary() {
					if path, ok := parseTOMLAssignmentKeyPath(line); ok && len(path) == 1 {
						parsedModels = append(parsedModels, path[0])
					}
				}
				scan.advanceLine(line)
			}
		}
	}
	if !clearPool {
		if len(parsedModels) != len(entries) {
			return fmt.Errorf("重写后的模型条目数量校验不一致（%d != %d），已拒绝写入", len(parsedModels), len(entries))
		}
		for i, entry := range entries {
			if parsedModels[i] != entry.Key {
				return errors.New("重写后的模型条目顺序校验不一致，已拒绝写入")
			}
		}
	}

	for _, patch := range runtimePatches {
		if patch.Op == tomlIntFieldKeep {
			continue
		}
		switch patch.Op {
		case tomlIntFieldSet:
			secVal, ok := doc[patch.Section]
			if !ok {
				return fmt.Errorf("重写后的 config.toml 缺少 [%s] 节，已拒绝写入", patch.Section)
			}
			secMap, ok := secVal.(map[string]any)
			if !ok {
				return fmt.Errorf("重写后的 [%s] 不是有效表结构，已拒绝写入", patch.Section)
			}
			got, ok := secMap[patch.Canonical].(int64)
			if !ok || got != patch.Value {
				return fmt.Errorf("重写后的 %s.%s 校验不一致，已拒绝写入", patch.Section, patch.Canonical)
			}
			for _, alias := range patch.Aliases {
				if alias != patch.Canonical {
					if _, exists := secMap[alias]; exists {
						return fmt.Errorf("重写后的 [%s] 仍残留旧别名键 %s，已拒绝写入", patch.Section, alias)
					}
				}
			}
		case tomlIntFieldRestore:
			secVal, exists := doc[patch.Section]
			if len(patch.RestoreEntries) > 0 {
				if !exists {
					return fmt.Errorf("回滚恢复后的 config.toml 缺少 [%s] 节，已拒绝写入", patch.Section)
				}
				secMap, ok := secVal.(map[string]any)
				if !ok {
					return fmt.Errorf("回滚恢复后的 [%s] 不是有效表结构，已拒绝写入", patch.Section)
				}
				expectedKeys := make(map[string]int64, len(patch.RestoreEntries))
				for _, entry := range patch.RestoreEntries {
					expectedKeys[entry.Key] = entry.Value
					got, ok := secMap[entry.Key].(int64)
					if !ok || got != entry.Value {
						return fmt.Errorf("回滚恢复后的 %s.%s 校验不一致，已拒绝写入", patch.Section, entry.Key)
					}
				}
				for _, alias := range patch.Aliases {
					if _, want := expectedKeys[alias]; !want {
						if _, present := secMap[alias]; present {
							return fmt.Errorf("回滚恢复后的 [%s] 存在多余别名键 %s，已拒绝写入", patch.Section, alias)
						}
					}
				}
				gotOrdered := readDiskTOMLIntEntriesOrdered([]byte(normalized), doc, patch.Section, append([]string{patch.Canonical}, patch.Aliases...))
				if !sameTOMLIntEntries(gotOrdered, patch.RestoreEntries) {
					return fmt.Errorf("回滚恢复后的 [%s] 键顺序校验不一致，已拒绝写入", patch.Section)
				}
			} else {
				if patch.KeepEmptySection {
					if !exists {
						return fmt.Errorf("回滚后丢失原有的 [%s] 表，已拒绝写入", patch.Section)
					}
					if _, ok := secVal.(map[string]any); !ok {
						return fmt.Errorf("回滚后的 [%s] 不是有效表结构，已拒绝写入", patch.Section)
					}
				}
				if exists {
					if secMap, ok := secVal.(map[string]any); ok {
						if _, present := secMap[patch.Canonical]; present {
							return fmt.Errorf("回滚删除 %s.%s 后仍残留该键，已拒绝写入", patch.Section, patch.Canonical)
						}
						for _, alias := range patch.Aliases {
							if _, present := secMap[alias]; present {
								return fmt.Errorf("回滚删除 %s.%s 后仍残留别名键 %s，已拒绝写入", patch.Section, patch.Canonical, alias)
							}
						}
					}
				}
			}
		}
	}

	return nil
}
