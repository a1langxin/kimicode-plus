package desktop

import (
	"bytes"
	"fmt"
	"strings"
)

type tomlIntFieldOp uint8

const (
	tomlIntFieldKeep tomlIntFieldOp = iota
	tomlIntFieldSet
	tomlIntFieldRestore
)

type tomlIntEntry struct {
	Key   string
	Value int64
}

type tomlIntFieldPatch struct {
	Section          string
	Canonical        string
	Aliases          []string
	Op               tomlIntFieldOp
	Value            int64
	KeepEmptySection bool
	RestoreEntries   []tomlIntEntry
}

func (p tomlIntFieldPatch) matchesKey(key string) bool {
	if key == p.Canonical {
		return true
	}
	for _, alias := range p.Aliases {
		if key == alias {
			return true
		}
	}
	return false
}

// rewriteAgentPoolConfigTOML performs a lossless replacement of managed pool fields
// (default_model/defaultModel/model/models and [secondary_model.models]) inside Kimi
// Code's config.toml, keeping all comments, unrelated sections, root-level dotted or
// inline non-pool secondary_model fields, and non-pool subsections intact.
func rewriteAgentPoolConfigTOML(original []byte, clearPool bool, entries []agentPoolEntry, defaultModel string) ([]byte, error) {
	return rewriteAgentPoolConfigTOMLWithRuntime(original, clearPool, entries, defaultModel, nil)
}

// rewriteAgentPoolConfigTOMLWithRuntime atomically updates [secondary_model] together
// with any requested integer runtime fields (such as subagent.timeout_ms and
// loop_control.max_steps_per_turn) in a single TOML rewrite validated by a full
// TOML 1.0 parser before returning.
func rewriteAgentPoolConfigTOMLWithRuntime(
	original []byte,
	clearPool bool,
	entries []agentPoolEntry,
	defaultModel string,
	runtimePatches []tomlIntFieldPatch,
) ([]byte, error) {
	lineEnding := "\n"
	if bytes.Contains(original, []byte("\r\n")) {
		lineEnding = "\r\n"
	}
	normalized := strings.ReplaceAll(string(original), "\r\n", "\n")
	rawLines := splitLinesPreserveEmpty(normalized)

	sections, err := parseTOMLSectionBlocks(rawLines)
	if err != nil {
		return nil, err
	}

	var kept []tomlSectionBlock
	var preservedSecondaryStmts []string
	var preservedSubSections []tomlSectionBlock
	insertAt := -1

	for _, sec := range sections {
		if len(sec.headerPath) == 0 {
			cleanedBody, rootPreserved, hadRootSecondary, stripErr := stripRootSecondaryModel(sec.bodyLines)
			if stripErr != nil {
				return nil, stripErr
			}
			if hadRootSecondary && insertAt < 0 {
				insertAt = len(kept) + 1
			}
			preservedSecondaryStmts = append(preservedSecondaryStmts, rootPreserved...)
			sec.bodyLines = cleanedBody
			kept = append(kept, sec)
			continue
		}
		if sec.headerPath[0] != "secondary_model" {
			kept = append(kept, sec)
			continue
		}
		if insertAt < 0 {
			insertAt = len(kept)
		}
		if len(sec.headerPath) == 1 && !sec.isArray {
			preservedSecondaryStmts = append(preservedSecondaryStmts, extractPreservedSecondaryStatements(sec.bodyLines)...)
			continue
		}
		if len(sec.headerPath) >= 2 && sec.headerPath[1] == "models" {
			continue
		}
		preservedSubSections = append(preservedSubSections, sec)
	}

	newBlocks := buildSecondaryModelTOMLBlocks(clearPool, preservedSecondaryStmts, entries, defaultModel, preservedSubSections)
	result := insertTOMLBlocks(kept, insertAt, newBlocks)

	for _, patch := range runtimePatches {
		if patch.Op == tomlIntFieldKeep {
			continue
		}
		next, patchErr := applyTOMLIntFieldPatch(result, patch)
		if patchErr != nil {
			return nil, patchErr
		}
		result = next
	}

	if err := validateRewrittenAgentPoolTOMLWithRuntime(result, clearPool, entries, defaultModel, runtimePatches); err != nil {
		return nil, err
	}
	if lineEnding == "\r\n" {
		result = strings.ReplaceAll(result, "\n", "\r\n")
	}
	return []byte(result), nil
}

func applyTOMLIntFieldPatch(normalized string, patch tomlIntFieldPatch) (string, error) {
	sections, err := parseTOMLSectionBlocks(splitLinesPreserveEmpty(normalized))
	if err != nil {
		return "", err
	}

	var kept []tomlSectionBlock
	var preservedStmts []string
	insertAt := -1

	for _, sec := range sections {
		if len(sec.headerPath) == 0 {
			cleanedBody, rootPreserved, hadRoot, stripErr := stripRootSectionFields(sec.bodyLines, patch.Section, patch.matchesKey)
			if stripErr != nil {
				return "", stripErr
			}
			if hadRoot && insertAt < 0 {
				insertAt = len(kept) + 1
			}
			preservedStmts = append(preservedStmts, rootPreserved...)
			sec.bodyLines = cleanedBody
			kept = append(kept, sec)
			continue
		}
		if len(sec.headerPath) == 1 && !sec.isArray && sec.headerPath[0] == patch.Section {
			if insertAt < 0 {
				insertAt = len(kept)
			}
			preservedStmts = append(preservedStmts, extractPreservedSectionStatements(sec.bodyLines, patch.matchesKey)...)
			continue
		}
		kept = append(kept, sec)
	}

	if insertAt < 0 && patch.Op == tomlIntFieldRestore && len(patch.RestoreEntries) == 0 && !patch.KeepEmptySection {
		return normalized, nil
	}

	var newBlocks []tomlSectionBlock
	switch patch.Op {
	case tomlIntFieldSet:
		assignment := fmt.Sprintf("%s = %d", patch.Canonical, patch.Value)
		newBlocks = buildTOMLSection(patch.Section, preservedStmts, []string{assignment}, false)
	case tomlIntFieldRestore:
		assignments := make([]string, 0, len(patch.RestoreEntries))
		for _, entry := range patch.RestoreEntries {
			assignments = append(assignments, fmt.Sprintf("%s = %d", entry.Key, entry.Value))
		}
		newBlocks = buildTOMLSection(patch.Section, preservedStmts, assignments, patch.KeepEmptySection)
	}
	return insertTOMLBlocks(kept, insertAt, newBlocks), nil
}

// Keep comments even when clearing the last assignment removes the table header.
func buildTOMLSection(section string, preserved, assignments []string, keepEmpty bool) []tomlSectionBlock {
	if !keepEmpty && len(assignments) == 0 && !hasPreservedTOMLAssignment(preserved) {
		comments := preservedTOMLCommentLines(preserved)
		if len(comments) == 0 {
			return nil
		}
		return []tomlSectionBlock{{bodyLines: append(comments, "")}}
	}

	body := make([]string, 0, len(preserved)+len(assignments)+1)
	for _, stmt := range preserved {
		body = append(body, strings.Split(stmt, "\n")...)
	}
	body = append(body, assignments...)
	return []tomlSectionBlock{{
		headerPath: []string{section},
		rawHeader:  "[" + section + "]",
		bodyLines:  append(body, ""),
	}}
}

// Reinsert at the original position, or append for a newly created section.
// Work in LF until the complete document has passed validation.
func insertTOMLBlocks(kept []tomlSectionBlock, insertAt int, replacements []tomlSectionBlock) string {
	if insertAt < 0 || insertAt > len(kept) {
		insertAt = len(kept)
	}
	var lines []string
	appendBlocks := func(blocks []tomlSectionBlock) {
		for _, block := range blocks {
			if block.rawHeader != "" {
				lines = append(lines, block.rawHeader)
			}
			lines = append(lines, block.bodyLines...)
		}
	}
	appendBlocks(kept[:insertAt])
	if len(replacements) > 0 {
		ensureBlankSeparator(&lines)
		appendBlocks(replacements)
	}
	appendBlocks(kept[insertAt:])

	result := strings.TrimRight(strings.Join(lines, "\n"), "\n")
	if result != "" {
		result += "\n"
	}
	return result
}

func ensureBlankSeparator(lines *[]string) {
	if len(*lines) == 0 {
		return
	}
	if strings.TrimSpace((*lines)[len(*lines)-1]) != "" {
		*lines = append(*lines, "")
	}
}

func hasPreservedTOMLAssignment(stmts []string) bool {
	for _, stmt := range stmts {
		trimmed := strings.TrimSpace(stmt)
		if trimmed == "" || strings.HasPrefix(trimmed, "#") {
			continue
		}
		return true
	}
	return false
}

func preservedTOMLCommentLines(stmts []string) []string {
	var comments []string
	for _, stmt := range stmts {
		for _, line := range strings.Split(stmt, "\n") {
			if strings.HasPrefix(strings.TrimSpace(line), "#") {
				comments = append(comments, line)
			}
		}
	}
	return comments
}

func buildSecondaryModelTOMLBlocks(
	clearPool bool,
	preservedStmts []string,
	entries []agentPoolEntry,
	defaultModel string,
	preservedSubSections []tomlSectionBlock,
) []tomlSectionBlock {
	var assignments []string
	if !clearPool && defaultModel != "" {
		assignments = append(assignments, fmt.Sprintf("default_model = %s", formatTOMLString(defaultModel)))
	}
	blocks := buildTOMLSection("secondary_model", preservedStmts, assignments, !clearPool)
	if !clearPool && len(entries) > 0 {
		modelBody := make([]string, 0, len(entries)+1)
		for _, entry := range entries {
			desc := entry.Desc
			if desc == "" {
				desc = entry.Key
			}
			modelBody = append(modelBody, fmt.Sprintf("%s = %s", formatTOMLKey(entry.Key), formatTOMLString(desc)))
		}
		modelBody = append(modelBody, "")
		blocks = append(blocks, tomlSectionBlock{
			headerPath: []string{"secondary_model", "models"},
			rawHeader:  "[secondary_model.models]",
			bodyLines:  modelBody,
		})
	}
	blocks = append(blocks, preservedSubSections...)
	return blocks
}

func formatTOMLString(value string) string {
	var buf strings.Builder
	buf.Grow(len(value) + 2)
	buf.WriteByte('"')
	for _, r := range value {
		switch r {
		case '\\':
			buf.WriteString(`\\`)
		case '"':
			buf.WriteString(`\"`)
		case '\b':
			buf.WriteString(`\b`)
		case '\t':
			buf.WriteString(`\t`)
		case '\n':
			buf.WriteString(`\n`)
		case '\f':
			buf.WriteString(`\f`)
		case '\r':
			buf.WriteString(`\r`)
		default:
			if r < 0x20 || r == 0x7f {
				fmt.Fprintf(&buf, `\u%04X`, r)
			} else {
				buf.WriteRune(r)
			}
		}
	}
	buf.WriteByte('"')
	return buf.String()
}

func formatTOMLKey(key string) string {
	return formatTOMLString(key)
}
