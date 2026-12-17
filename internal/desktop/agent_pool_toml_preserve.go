package desktop

import (
	"fmt"
	"strings"
)

func isManagedSecondaryKey(key string) bool {
	switch key {
	case "default_model", "defaultModel", "model", "models":
		return true
	default:
		return false
	}
}

func extractPreservedInlineTableEntriesFor(section string, rhs string, dropKey func(string) bool) ([]string, error) {
	trimmed := strings.TrimSpace(rhs)
	if !strings.HasPrefix(trimmed, "{") {
		return nil, fmt.Errorf("无法无损解析根级 %s 赋值，请先检查 config.toml", section)
	}
	var rawEntries []string
	i := 1
	n := len(trimmed)
	braceDepth := 1
	bracketDepth := 0
	entryStart := 1
	closedAt := -1

	for i < n {
		if strings.HasPrefix(trimmed[i:], `"""`) {
			i += 3
			closed := false
			for i < n {
				if trimmed[i] == '\\' {
					if i+1 < n {
						i += 2
					} else {
						i++
					}
					continue
				}
				if trimmed[i] == '"' {
					count := 0
					for i+count < n && trimmed[i+count] == '"' {
						count++
					}
					if count < 3 {
						i += count
						continue
					}
					if count <= 5 {
						i += count
						closed = true
						break
					}
					return nil, fmt.Errorf("根级 %s 内联表包含非法连续引号（%d 个）", section, count)
				}
				i++
			}
			if !closed {
				return nil, fmt.Errorf("根级 %s 内联表包含未闭合的多行基本字符串", section)
			}
			continue
		}
		if strings.HasPrefix(trimmed[i:], `'''`) {
			i += 3
			closed := false
			for i < n {
				if trimmed[i] == '\'' {
					count := 0
					for i+count < n && trimmed[i+count] == '\'' {
						count++
					}
					if count < 3 {
						i += count
						continue
					}
					if count <= 5 {
						i += count
						closed = true
						break
					}
					return nil, fmt.Errorf("根级 %s 内联表包含非法连续单引号（%d 个）", section, count)
				}
				i++
			}
			if !closed {
				return nil, fmt.Errorf("根级 %s 内联表包含未闭合的多行字面字符串", section)
			}
			continue
		}
		ch := trimmed[i]
		if ch == '#' {
			for i < n && trimmed[i] != '\n' {
				i++
			}
			continue
		}
		if ch == '"' {
			i++
			closed := false
			for i < n {
				if trimmed[i] == '\\' {
					if i+1 < n {
						i += 2
						continue
					}
					break
				}
				if trimmed[i] == '"' {
					i++
					closed = true
					break
				}
				i++
			}
			if !closed {
				return nil, fmt.Errorf("根级 %s 内联表包含未闭合的基本字符串", section)
			}
			continue
		}
		if ch == '\'' {
			i++
			closed := false
			for i < n {
				if trimmed[i] == '\'' {
					i++
					closed = true
					break
				}
				i++
			}
			if !closed {
				return nil, fmt.Errorf("根级 %s 内联表包含未闭合的字面字符串", section)
			}
			continue
		}
		switch ch {
		case '{':
			braceDepth++
		case '}':
			braceDepth--
			if braceDepth == 0 {
				rawEntries = append(rawEntries, trimmed[entryStart:i])
				closedAt = i
			}
		case '[':
			bracketDepth++
		case ']':
			if bracketDepth > 0 {
				bracketDepth--
			}
		case ',':
			if braceDepth == 1 && bracketDepth == 0 {
				rawEntries = append(rawEntries, trimmed[entryStart:i])
				entryStart = i + 1
			}
		}
		i++
		if closedAt >= 0 {
			break
		}
	}
	if closedAt < 0 {
		return nil, fmt.Errorf("无法无损解析未闭合的根级 %s 内联表", section)
	}
	trailing := strings.TrimSpace(trimmed[closedAt+1:])
	if trailing != "" && !strings.HasPrefix(trailing, "#") {
		return nil, fmt.Errorf("根级 %s 内联表包含无法解析的尾随内容", section)
	}

	var preserved []string
	for _, rawEntry := range rawEntries {
		entry := strings.TrimSpace(rawEntry)
		if entry == "" {
			continue
		}
		entryPath, _, _, ok := parseTOMLAssignmentKeyPathPos(entry)
		if !ok {
			return nil, fmt.Errorf("无法无损解析 %s 内联表字段：%s", section, entry)
		}
		if dropKey(entryPath[0]) {
			continue
		}
		preserved = append(preserved, entry)
	}
	return preserved, nil
}

func stripRootSecondaryModel(lines []string) (kept []string, preservedStmts []string, hadSecondary bool, err error) {
	return stripRootSectionFields(lines, "secondary_model", isManagedSecondaryKey)
}

func stripRootSectionFields(lines []string, section string, dropKey func(string) bool) (kept []string, preservedStmts []string, hadSection bool, err error) {
	var st tomlScanState
	start := 0
	for i, line := range lines {
		st.advanceLine(line)
		if st.syntaxErr != nil {
			return nil, nil, false, st.syntaxErr
		}
		if !st.atStatementBoundary() && i+1 < len(lines) {
			continue
		}

		// Only the first line of a multiline statement can contain its key.
		stmt := lines[start : i+1]
		start = i + 1
		path, afterDot, eqPos, ok := parseTOMLAssignmentKeyPathPos(stmt[0])
		if !ok || path[0] != section {
			kept = append(kept, stmt...)
			continue
		}
		hadSection = true
		if len(path) >= 2 {
			if !dropKey(path[1]) {
				joined := strings.Join(stmt, "\n")
				preservedStmts = append(preservedStmts, strings.TrimLeft(joined[afterDot:], " \t"))
			}
			continue
		}
		joined := strings.Join(stmt, "\n")
		entries, parseErr := extractPreservedInlineTableEntriesFor(section, joined[eqPos+1:], dropKey)
		if parseErr != nil {
			return nil, nil, false, parseErr
		}
		preservedStmts = append(preservedStmts, entries...)
	}
	return kept, preservedStmts, hadSection, nil
}

func extractPreservedSecondaryStatements(lines []string) []string {
	return extractPreservedSectionStatements(lines, isManagedSecondaryKey)
}

func extractPreservedSectionStatements(lines []string, dropKey func(string) bool) []string {
	var preserved []string
	var st tomlScanState
	start := 0
	for i, line := range lines {
		if start == i {
			trimmed := strings.TrimSpace(line)
			if trimmed == "" || strings.HasPrefix(trimmed, "#") {
				if trimmed != "" {
					preserved = append(preserved, line)
				}
				start++
				continue
			}
		}
		st.advanceLine(line)
		if !st.atStatementBoundary() && i+1 < len(lines) {
			continue
		}
		if path, ok := parseTOMLAssignmentKeyPath(lines[start]); !ok || !dropKey(path[0]) {
			preserved = append(preserved, strings.Join(lines[start:i+1], "\n"))
		}
		start = i + 1
	}
	return preserved
}
