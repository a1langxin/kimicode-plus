package chat

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"
	"unicode/utf8"

	"enhancedkimi/internal/platform"
)

func plannerPath(root, requested string, allowMissing bool) (string, error) {
	resolvedRoot, err := filepath.EvalSymlinks(root)
	if err != nil {
		return "", errors.New("工作区不可用")
	}
	requested = strings.TrimSpace(requested)
	if requested == "" {
		requested = "."
	}
	if strings.ContainsRune(requested, '\x00') {
		return "", errors.New("路径无效")
	}
	candidate := requested
	if !filepath.IsAbs(candidate) {
		candidate = filepath.Join(resolvedRoot, candidate)
	}
	candidate = filepath.Clean(candidate)
	relative, err := filepath.Rel(resolvedRoot, candidate)
	if err != nil || relative == ".." || strings.HasPrefix(relative, ".."+string(filepath.Separator)) || filepath.IsAbs(relative) {
		return "", errors.New("路径超出当前工作区")
	}
	if err := plannerRejectSymlinkSegments(resolvedRoot, candidate); err != nil {
		return "", err
	}
	resolved, err := filepath.EvalSymlinks(candidate)
	if err != nil {
		if !allowMissing || !errors.Is(err, fs.ErrNotExist) {
			return "", errors.New("路径不存在或无法访问")
		}
		resolved, err = plannerResolveMissing(resolvedRoot, candidate)
		if err != nil {
			return "", err
		}
	}
	relative, err = filepath.Rel(resolvedRoot, resolved)
	if err != nil || relative == ".." || strings.HasPrefix(relative, ".."+string(filepath.Separator)) || filepath.IsAbs(relative) {
		return "", errors.New("路径经符号链接超出当前工作区")
	}
	if info, statErr := os.Stat(resolved); statErr == nil && !info.Mode().IsRegular() && !info.IsDir() {
		return "", errors.New("只允许普通文件或目录")
	}
	return resolved, nil
}

// plannerRejectSymlinkSegments walks every existing path segment between the
// workspace root and candidate. A symlink anywhere on that path could otherwise
// redirect a missing target outside the workspace after it is created.
func plannerRejectSymlinkSegments(root, candidate string) error {
	relative, err := filepath.Rel(root, candidate)
	if err != nil {
		return errors.New("路径超出当前工作区")
	}
	current := root
	if relative == "." {
		return nil
	}
	for _, segment := range strings.Split(relative, string(filepath.Separator)) {
		current = filepath.Join(current, segment)
		info, statErr := os.Lstat(current)
		if errors.Is(statErr, fs.ErrNotExist) {
			return nil
		}
		if statErr != nil {
			return errors.New("路径不存在或无法访问")
		}
		if info.Mode()&os.ModeSymlink != 0 {
			return errors.New("路径包含符号链接，已拒绝")
		}
	}
	return nil
}

// plannerResolveMissing resolves the nearest existing ancestor and appends the
// still-missing segments, so docs/sub/plan.md can be created without requiring
// every parent to exist before approval.
func plannerResolveMissing(root, candidate string) (string, error) {
	missing := []string{}
	current := candidate
	for {
		info, err := os.Lstat(current)
		if err == nil {
			if info.Mode()&os.ModeSymlink != 0 {
				return "", errors.New("路径包含符号链接，已拒绝")
			}
			break
		}
		if !errors.Is(err, fs.ErrNotExist) {
			return "", errors.New("路径不存在或无法访问")
		}
		parent := filepath.Dir(current)
		if parent == current {
			return "", errors.New("父目录不存在或无法访问")
		}
		missing = append([]string{filepath.Base(current)}, missing...)
		current = parent
	}
	resolved, err := filepath.EvalSymlinks(current)
	if err != nil {
		return "", errors.New("父目录不存在或无法访问")
	}
	relative, err := filepath.Rel(root, resolved)
	if err != nil || relative == ".." || strings.HasPrefix(relative, ".."+string(filepath.Separator)) || filepath.IsAbs(relative) {
		return "", errors.New("路径经符号链接超出当前工作区")
	}
	parts := append([]string{resolved}, missing...)
	return filepath.Join(parts...), nil
}

// plannerWriteWithinRoot performs the approved write through an os.Root. Every
// path keeps being validated by plannerPath first (clear error messages, symlink
// rejection), but the write itself is bound to the workspace root by the kernel,
// so the check and the write cannot disagree.
func plannerWriteWithinRoot(root, requested string, data []byte) error {
	resolvedRoot, err := filepath.EvalSymlinks(root)
	if err != nil {
		return errors.New("工作区不可用")
	}
	path, err := plannerPath(resolvedRoot, requested, true)
	if err != nil {
		return err
	}
	relative, err := filepath.Rel(resolvedRoot, path)
	if err != nil || relative == ".." || strings.HasPrefix(relative, ".."+string(filepath.Separator)) || filepath.IsAbs(relative) {
		return errors.New("路径超出当前工作区")
	}
	if err := os.MkdirAll(filepath.Dir(path), 0755); err != nil {
		return err
	}
	// Re-validate after creating the parent directories: mkdir is the only step
	// that could have observed a new component.
	path, err = plannerPath(resolvedRoot, requested, true)
	if err != nil {
		return err
	}
	relative, err = filepath.Rel(resolvedRoot, path)
	if err != nil || relative == ".." || strings.HasPrefix(relative, ".."+string(filepath.Separator)) || filepath.IsAbs(relative) {
		return errors.New("路径超出当前工作区")
	}
	workspace, err := os.OpenRoot(resolvedRoot)
	if err != nil {
		return errors.New("工作区不可用")
	}
	defer workspace.Close()
	if info, err := workspace.Lstat(relative); err == nil && info.Mode()&os.ModeSymlink != 0 {
		return errors.New("目标路径是符号链接，已拒绝")
	}
	return workspace.WriteFile(relative, data, 0644)
}

func plannerReadOnlyTool(ctx context.Context, root, name, path, pattern string) (string, error) {
	switch name {
	case "git_status":
		return plannerGitStatus(ctx, root)
	case "list_files":
		return plannerList(root, path)
	case "read_file":
		return plannerRead(root, path)
	case "search_files":
		return plannerSearch(root, path, pattern)
	default:
		return "", errors.New("不支持的工具 " + name)
	}
}

type plannerGitOutput struct {
	buf       bytes.Buffer
	limit     int
	truncated bool
}

func (output *plannerGitOutput) Write(data []byte) (int, error) {
	n := min(len(data), output.limit-output.buf.Len())
	_, _ = output.buf.Write(data[:n])
	output.truncated = output.truncated || n < len(data)
	return len(data), nil
}

func plannerGitStatus(ctx context.Context, root string) (string, error) {
	ctx, cancel := context.WithTimeout(ctx, 3*time.Second)
	defer cancel()
	binary := platform.GitExecutable()
	args, err := platform.GitWorktreeReadArgs(ctx, binary, root)
	if err != nil {
		return "", err
	}
	args = append(args, "status", "--porcelain=v1", "--untracked-files=normal", "--ignore-submodules=all", "--", ".")
	cmd := platform.GitReadCommand(ctx, binary, args...)
	cmd.Dir = root
	out := plannerGitOutput{limit: 12 << 10}
	cmd.Stdout = &out
	err = platform.RunGit(cmd)
	status, truncated := out.buf.String(), out.truncated
	if err != nil {
		return "", errors.New("当前目录不是 Git 工作区，或无法读取 Git 状态")
	}
	if truncated {
		status = boundedPlannerText(status+"\n", len(status))
	}
	if status == "" {
		return "当前目录没有 Git 改动（未检查子模块）", nil
	}
	return status, nil
}

func plannerList(root, requested string) (string, error) {
	base, err := plannerPath(root, requested, false)
	if err != nil {
		return "", err
	}
	entries := []string{}
	err = filepath.WalkDir(base, func(path string, entry fs.DirEntry, err error) error {
		if err != nil {
			return err
		}
		if entry.IsDir() && plannerSkipDirectory(entry.Name()) && path != base {
			return filepath.SkipDir
		}
		if path == base {
			return nil
		}
		rel, _ := filepath.Rel(root, path)
		if entry.IsDir() {
			rel += "/"
		}
		entries = append(entries, rel)
		if len(entries) >= 200 {
			return fs.SkipAll
		}
		return nil
	})
	if err != nil && !errors.Is(err, fs.SkipAll) {
		return "", err
	}
	if len(entries) == 0 {
		return "目录为空。", nil
	}
	return strings.Join(entries, "\n"), nil
}

func plannerSkipDirectory(name string) bool {
	return name == ".git" || name == "node_modules" || name == "dist" || name == ".next" || name == "target"
}

func plannerRead(root, requested string) (string, error) {
	path, err := plannerPath(root, requested, false)
	if err != nil {
		return "", err
	}
	info, err := os.Stat(path)
	if err != nil || !info.Mode().IsRegular() {
		return "", errors.New("只能读取普通文件")
	}
	data, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}
	if bytes.ContainsRune(data, '\x00') {
		return "", errors.New("二进制文件不支持文本读取")
	}
	return requested + "\n" + boundedPlannerText(string(data), 64<<10), nil
}

func plannerSearch(root, requested, expression string) (string, error) {
	if expression == "" || len(expression) > 500 {
		return "", errors.New("搜索表达式为空或超过 500 字节")
	}
	matcher, err := regexp.Compile(expression)
	if err != nil {
		return "", errors.New("搜索正则表达式无效")
	}
	base, err := plannerPath(root, requested, false)
	if err != nil {
		return "", err
	}
	matches := []string{}
	err = filepath.WalkDir(base, func(path string, entry fs.DirEntry, walkErr error) error {
		if walkErr != nil {
			return nil
		}
		if entry.IsDir() {
			if plannerSkipDirectory(entry.Name()) && path != base {
				return filepath.SkipDir
			}
			return nil
		}
		info, infoErr := entry.Info()
		if infoErr != nil || !info.Mode().IsRegular() || info.Size() > 1<<20 {
			return nil
		}
		data, readErr := os.ReadFile(path)
		if readErr != nil || bytes.ContainsRune(data, '\x00') {
			return nil
		}
		for number, line := range strings.Split(string(data), "\n") {
			if matcher.MatchString(line) {
				rel, _ := filepath.Rel(root, path)
				matches = append(matches, fmt.Sprintf("%s:%d:%s", rel, number+1, boundedPlannerText(strings.TrimSpace(line), 400)))
				if len(matches) >= 100 {
					return fs.SkipAll
				}
			}
		}
		return nil
	})
	if err != nil && !errors.Is(err, fs.SkipAll) {
		return "", err
	}
	if len(matches) == 0 {
		return "没有匹配的文本。", nil
	}
	return strings.Join(matches, "\n"), nil
}

func boundedPlannerText(text string, limit int) string {
	if len(text) <= limit {
		return text
	}
	for limit > 0 && !utf8.RuneStart(text[limit]) {
		limit--
	}
	return text[:limit] + "\n…（内容已截断）"
}

func plannerContext(root string) (string, error) {
	listing, err := plannerList(root, ".")
	if err != nil {
		return "", err
	}
	var builder strings.Builder
	builder.WriteString("工作区文件（最多 200 项）：\n")
	builder.WriteString(listing)
	for _, name := range []string{"AGENTS.md", "README.md"} {
		content, readErr := plannerRead(root, name)
		if readErr == nil {
			builder.WriteString("\n\n" + boundedPlannerText(content, 16<<10))
			continue
		}
		// A repository-relative symlink (AGENTS.md -> CLAUDE.md) is refused by the
		// planner policy. That refusal must skip the document, not abort the whole
		// planning context: a missing convenience file is not a load failure.
		if errors.Is(readErr, fs.ErrNotExist) || strings.Contains(readErr.Error(), "路径不存在") ||
			strings.Contains(readErr.Error(), "符号链接") {
			continue
		}
		return "", readErr
	}
	return builder.String(), nil
}

func plannerSkills(root string) (string, error) {
	documents := []string{}
	for _, directory := range []string{".agents/skills", ".kimi-code/skills"} {
		base, err := plannerPath(root, directory, false)
		if err != nil {
			continue
		}
		entries, err := os.ReadDir(base)
		if err != nil {
			return "", err
		}
		sort.Slice(entries, func(i, j int) bool { return entries[i].Name() < entries[j].Name() })
		for _, entry := range entries {
			if !entry.IsDir() {
				continue
			}
			content, readErr := plannerRead(root, filepath.Join(directory, entry.Name(), "SKILL.md"))
			if readErr == nil {
				documents = append(documents, boundedPlannerText(content, 12<<10))
				if len(documents) >= 10 {
					return strings.Join(documents, "\n\n"), nil
				}
			}
		}
	}
	if len(documents) == 0 {
		return "当前工作区未发现项目级 Skill；这不代表已加载用户级 Skill。", nil
	}
	return strings.Join(documents, "\n\n"), nil
}
