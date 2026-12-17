package desktop

import (
	"errors"
	"fmt"
	"strconv"
	"strings"
	"unicode/utf8"
)

type tomlSectionBlock struct {
	headerPath []string
	isArray    bool
	rawHeader  string
	bodyLines  []string
}

func splitLinesPreserveEmpty(s string) []string {
	if s == "" {
		return nil
	}
	s = strings.TrimSuffix(s, "\n")
	return strings.Split(s, "\n")
}

type tomlScanState struct {
	inMultilineBasic   bool
	inMultilineLiteral bool
	bracketDepth       int
	braceDepth         int
	syntaxErr          error
}

func (st *tomlScanState) atStatementBoundary() bool {
	return !st.inMultilineBasic && !st.inMultilineLiteral && st.bracketDepth == 0 && st.braceDepth == 0
}

func (st *tomlScanState) advanceLine(line string) {
	if st.syntaxErr != nil {
		return
	}
	i := 0
	n := len(line)
	for i < n {
		if st.inMultilineBasic {
			if line[i] == '\\' {
				if i+1 < n {
					i += 2
				} else {
					i++
				}
				continue
			}
			if line[i] == '"' {
				count := 0
				for i+count < n && line[i+count] == '"' {
					count++
				}
				if count < 3 {
					i += count
					continue
				}
				if count <= 5 {
					st.inMultilineBasic = false
					i += count
					continue
				}
				st.syntaxErr = fmt.Errorf("多行基本字符串包含非法连续引号（%d 个）", count)
				return
			}
			i++
			continue
		}
		if st.inMultilineLiteral {
			if line[i] == '\'' {
				count := 0
				for i+count < n && line[i+count] == '\'' {
					count++
				}
				if count < 3 {
					i += count
					continue
				}
				if count <= 5 {
					st.inMultilineLiteral = false
					i += count
					continue
				}
				st.syntaxErr = fmt.Errorf("多行字面字符串包含非法连续引号（%d 个）", count)
				return
			}
			i++
			continue
		}
		ch := line[i]
		if ch == '#' {
			return
		}
		if strings.HasPrefix(line[i:], `"""`) {
			st.inMultilineBasic = true
			i += 3
			continue
		}
		if strings.HasPrefix(line[i:], `'''`) {
			st.inMultilineLiteral = true
			i += 3
			continue
		}
		if ch == '"' {
			i++
			closed := false
			for i < n {
				if line[i] == '\\' {
					if i+1 < n {
						i += 2
						continue
					}
					break
				}
				if line[i] == '"' {
					i++
					closed = true
					break
				}
				i++
			}
			if !closed {
				st.syntaxErr = errors.New("存在未闭合的基本字符串引号")
				return
			}
			continue
		}
		if ch == '\'' {
			i++
			closed := false
			for i < n {
				if line[i] == '\'' {
					i++
					closed = true
					break
				}
				i++
			}
			if !closed {
				st.syntaxErr = errors.New("存在未闭合的字面字符串引号")
				return
			}
			continue
		}
		switch ch {
		case '[':
			st.bracketDepth++
		case ']':
			if st.bracketDepth == 0 {
				st.syntaxErr = errors.New("存在多余的闭合方括号 ]")
				return
			}
			st.bracketDepth--
		case '{':
			st.braceDepth++
		case '}':
			if st.braceDepth == 0 {
				st.syntaxErr = errors.New("存在多余的闭合花括号 }")
				return
			}
			st.braceDepth--
		}
		i++
	}
}

func parseTOMLSectionBlocks(lines []string) ([]tomlSectionBlock, error) {
	blocks := []tomlSectionBlock{{}}
	var st tomlScanState
	for _, line := range lines {
		if st.atStatementBoundary() {
			if path, isArray, ok := parseTOMLTableHeader(line); ok {
				blocks = append(blocks, tomlSectionBlock{
					headerPath: path,
					isArray:    isArray,
					rawHeader:  line,
				})
				continue
			}
		}
		blocks[len(blocks)-1].bodyLines = append(blocks[len(blocks)-1].bodyLines, line)
		st.advanceLine(line)
		if st.syntaxErr != nil {
			return nil, st.syntaxErr
		}
	}
	if !st.atStatementBoundary() {
		return nil, errors.New("config.toml 存在未闭合的多行字符串或括号结构")
	}
	return blocks, nil
}

func parseTOMLTableHeader(line string) ([]string, bool, bool) {
	trimmed := strings.TrimSpace(line)
	if !strings.HasPrefix(trimmed, "[") {
		return nil, false, false
	}
	isArray := strings.HasPrefix(trimmed, "[[")
	pos := 1
	if isArray {
		pos = 2
	}
	var segments []string
	for {
		for pos < len(trimmed) && (trimmed[pos] == ' ' || trimmed[pos] == '\t') {
			pos++
		}
		if pos >= len(trimmed) {
			return nil, false, false
		}
		seg, nextPos, ok := parseTOMLKeySegment(trimmed, pos)
		if !ok {
			return nil, false, false
		}
		segments = append(segments, seg)
		pos = nextPos
		for pos < len(trimmed) && (trimmed[pos] == ' ' || trimmed[pos] == '\t') {
			pos++
		}
		if pos < len(trimmed) && trimmed[pos] == '.' {
			pos++
			continue
		}
		break
	}
	if isArray {
		if !strings.HasPrefix(trimmed[pos:], "]]") {
			return nil, false, false
		}
		pos += 2
	} else {
		if pos >= len(trimmed) || trimmed[pos] != ']' {
			return nil, false, false
		}
		pos++
	}
	rest := strings.TrimSpace(trimmed[pos:])
	if rest != "" && !strings.HasPrefix(rest, "#") {
		return nil, false, false
	}
	return segments, isArray, len(segments) > 0
}

func parseTOMLKeySegment(s string, pos int) (string, int, bool) {
	if pos >= len(s) {
		return "", pos, false
	}
	switch s[pos] {
	case '"':
		var buf strings.Builder
		pos++
		for pos < len(s) {
			if s[pos] == '\\' {
				if pos+1 >= len(s) {
					return "", pos, false
				}
				next := s[pos+1]
				switch next {
				case '"', '\\':
					buf.WriteByte(next)
					pos += 2
				case 'b':
					buf.WriteByte('\b')
					pos += 2
				case 'f':
					buf.WriteByte('\f')
					pos += 2
				case 'n':
					buf.WriteByte('\n')
					pos += 2
				case 't':
					buf.WriteByte('\t')
					pos += 2
				case 'r':
					buf.WriteByte('\r')
					pos += 2
				case 'u':
					if pos+6 > len(s) {
						return "", pos, false
					}
					cp, err := strconv.ParseUint(s[pos+2:pos+6], 16, 32)
					if err != nil || !utf8.ValidRune(rune(cp)) {
						return "", pos, false
					}
					buf.WriteRune(rune(cp))
					pos += 6
				case 'U':
					if pos+10 > len(s) {
						return "", pos, false
					}
					cp, err := strconv.ParseUint(s[pos+2:pos+10], 16, 32)
					if err != nil || !utf8.ValidRune(rune(cp)) {
						return "", pos, false
					}
					buf.WriteRune(rune(cp))
					pos += 10
				default:
					return "", pos, false
				}
				continue
			}
			if s[pos] == '"' {
				return buf.String(), pos + 1, true
			}
			buf.WriteByte(s[pos])
			pos++
		}
		return "", pos, false
	case '\'':
		start := pos + 1
		end := strings.IndexByte(s[start:], '\'')
		if end < 0 {
			return "", pos, false
		}
		return s[start : start+end], start + end + 1, true
	default:
		start := pos
		for pos < len(s) && isTOMLBareKeyChar(s[pos]) {
			pos++
		}
		if pos == start {
			return "", pos, false
		}
		return s[start:pos], pos, true
	}
}

func isTOMLBareKeyChar(b byte) bool {
	return (b >= 'a' && b <= 'z') || (b >= 'A' && b <= 'Z') || (b >= '0' && b <= '9') || b == '_' || b == '-'
}

func parseTOMLAssignmentKeyPath(line string) ([]string, bool) {
	segments, _, _, ok := parseTOMLAssignmentKeyPathPos(line)
	return segments, ok
}

func parseTOMLAssignmentKeyPathPos(line string) (segments []string, afterFirstDot int, eqPos int, ok bool) {
	pos := 0
	for pos < len(line) && (line[pos] == ' ' || line[pos] == '\t') {
		pos++
	}
	if pos >= len(line) || line[pos] == '#' {
		return nil, 0, 0, false
	}
	for {
		for pos < len(line) && (line[pos] == ' ' || line[pos] == '\t') {
			pos++
		}
		seg, nextPos, segOK := parseTOMLKeySegment(line, pos)
		if !segOK {
			return nil, 0, 0, false
		}
		segments = append(segments, seg)
		pos = nextPos
		for pos < len(line) && (line[pos] == ' ' || line[pos] == '\t') {
			pos++
		}
		if pos < len(line) && line[pos] == '.' {
			pos++
			for pos < len(line) && (line[pos] == ' ' || line[pos] == '\t') {
				pos++
			}
			if len(segments) == 1 {
				afterFirstDot = pos
			}
			continue
		}
		break
	}
	if pos >= len(line) || line[pos] != '=' {
		return nil, 0, 0, false
	}
	return segments, afterFirstDot, pos, len(segments) > 0
}
