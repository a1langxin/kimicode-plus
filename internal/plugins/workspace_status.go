package plugins

import (
	"context"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"sort"
	"strings"
	"time"

	"enhancedkimi/internal/platform"
)

type worktreeStatusSummary struct {
	dirtyCount     int
	stagedCount    int
	unstagedCount  int
	untrackedCount int
	files          []string
	truncated      bool
}

// shadowRepoMeta is the real repository identity the shadow dir is built from.
type shadowRepoMeta struct {
	gitDir    string
	commonDir string
	headOID   string
	// wtPath is the symlink-resolved worktree root the status run points at.
	wtPath string
}

// readShadowRepoMeta resolves the real git dir, common dir and HEAD OID with
// pure read-only rev-parse calls. Nothing here reads repo config values into
// the caller: only paths and one hexadecimal OID come back, so no config value
// can influence the shadow build.
func readShadowRepoMeta(ctx context.Context, wtPath string) (shadowRepoMeta, error) {
	raw, _, err := runGitReadOnlyBounded(ctx, wtPath, workspaceMaxGitStdoutBytes,
		"rev-parse", "--absolute-git-dir", "--git-common-dir")
	if err != nil {
		return shadowRepoMeta{}, err
	}
	lines := strings.Split(strings.TrimSpace(raw), "\n")
	if len(lines) < 2 {
		return shadowRepoMeta{}, errors.New("rev-parse 未返回完整的 git 目录信息")
	}
	gitDir := strings.TrimSpace(lines[0])
	commonDir := strings.TrimSpace(lines[1])
	if gitDir == "" || commonDir == "" || !filepath.IsAbs(gitDir) {
		return shadowRepoMeta{}, errors.New("git 目录解析结果无效")
	}
	// `--git-common-dir` is relative to the worktree root, not to the git dir.
	if !filepath.IsAbs(commonDir) {
		commonDir = filepath.Join(wtPath, commonDir)
	}
	gitDir = filepath.Clean(gitDir)
	commonDir = filepath.Clean(commonDir)
	// macOS /tmp is a symlink to /private/tmp: git resolves GIT_DIR strictly, so
	// the shadow path must be fully resolved before it is handed over.
	if resolved, resolveErr := filepath.EvalSymlinks(gitDir); resolveErr == nil {
		gitDir = resolved
	}
	if resolved, resolveErr := filepath.EvalSymlinks(commonDir); resolveErr == nil {
		commonDir = resolved
	}
	if resolvedWT, resolveErr := filepath.EvalSymlinks(wtPath); resolveErr == nil {
		wtPath = resolvedWT
	}
	headOID := ""
	if headRaw, _, headErr := runGitReadOnlyBounded(ctx, wtPath, workspaceMaxGitStdoutBytes,
		"rev-parse", "--verify", "HEAD"); headErr == nil {
		oid := strings.TrimSpace(headRaw)
		if oid != "" && workspaceOIDPattern.MatchString(oid) {
			headOID = oid
		}
		// An unreadable or malformed HEAD leaves headOID empty; the shadow dir
		// then starts from an unborn branch instead of guessing an OID.
	}
	return shadowRepoMeta{gitDir: gitDir, commonDir: commonDir, headOID: headOID, wtPath: wtPath}, nil
}

// workspaceOIDPattern accepts only bare lowercase/uppercase hexadecimal OIDs of
// SHA-1 or SHA-256 length, so nothing else can ever be written into the shadow
// HEAD file.
var workspaceOIDPattern = regexp.MustCompile(`^[0-9a-fA-F]{40}$|^[0-9a-fA-F]{64}$`)

// buildShadowGitDir creates a 0700 temp directory holding a minimal, fully
// whitelisted git dir. It carries only: an empty refs/ and info/ layout, the
// plain ignore rules from the real info/exclude (a plain regular file, capped),
// the HEAD (the resolved OID or an unborn ref) and a hand-built config limited
// to the fixed safe keys read from the real config through `git config --get`
// with strict value enumerations. Nothing else — no filter, diff, merge,
// alias, include or credential subsection — ever enters the shadow config.
func buildShadowGitDir(ctx context.Context, meta shadowRepoMeta, wtPath string) (string, error) {
	shadow, err := os.MkdirTemp("", "ekd-git-shadow-*")
	if err != nil {
		return "", err
	}
	keep := false
	defer func() {
		if !keep {
			_ = os.RemoveAll(shadow)
		}
	}()
	if err := os.Mkdir(filepath.Join(shadow, "refs"), 0o700); err != nil {
		return "", err
	}
	if err := os.Mkdir(filepath.Join(shadow, "info"), 0o700); err != nil {
		return "", err
	}
	if err := copyExcludeFile(filepath.Join(meta.commonDir, "info", "exclude"), filepath.Join(shadow, "info", "exclude")); err != nil {
		return "", err
	}
	headName := "ref: refs/heads/unborn\n"
	if meta.headOID != "" {
		headName = meta.headOID + "\n"
	}
	if err := os.WriteFile(filepath.Join(shadow, "HEAD"), []byte(headName), 0o600); err != nil {
		return "", err
	}
	if err := os.WriteFile(filepath.Join(shadow, "config"), []byte(shadowGitConfig(ctx, meta, wtPath)), 0o600); err != nil {
		return "", err
	}
	keep = true
	return shadow, nil
}

// copyExcludeFile copies a plain, non-symlink, regular info/exclude file (pure
// ignore rules) into the shadow dir, capped at workspaceMaxExcludeBytes.
func copyExcludeFile(src, dst string) error {
	info, err := os.Lstat(src)
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	if err != nil {
		return err
	}
	if info.Mode()&os.ModeSymlink != 0 || !info.Mode().IsRegular() {
		// A symlinked or special exclude file is skipped, never followed.
		return nil
	}
	f, err := os.Open(src)
	if err != nil {
		return err
	}
	defer f.Close()
	data := make([]byte, workspaceMaxExcludeBytes)
	n, err := io.ReadFull(f, data)
	if err != nil && !errors.Is(err, io.ErrUnexpectedEOF) && !errors.Is(err, io.EOF) {
		return err
	}
	return os.WriteFile(dst, data[:n], 0o600)
}

// shadowConfigKey is one fixed key the shadow config may carry, with the strict
// enumeration its real value must satisfy to be copied.
type shadowConfigKey struct {
	section string
	key     string
	allowed func(value string) bool
}

// shadowConfigKeys is the entire whitelist. Only these repository keys are ever
// read from the real config, each through a dedicated read-only `git config
// --get` call with the sanitized env, and each value is re-checked against a
// strict enumeration before it is written into the shadow config.
var shadowConfigKeys = []shadowConfigKey{
	{section: "core", key: "filemode", allowed: func(v string) bool { return v == "true" || v == "false" }},
	{section: "core", key: "ignorecase", allowed: func(v string) bool { return v == "true" || v == "false" }},
	{section: "core", key: "precomposeunicode", allowed: func(v string) bool { return v == "true" || v == "false" }},
	{section: "extensions", key: "objectformat", allowed: func(v string) bool { return v == "sha1" || v == "sha256" }},
	{section: "extensions", key: "refstorage", allowed: func(v string) bool { return v == "files" || v == "reftable" }},
}

func shadowGitConfig(ctx context.Context, meta shadowRepoMeta, wtPath string) string {
	var b strings.Builder
	b.WriteString("[core]\n\trepositoryformatversion = 0\n\tbare = false\n")
	// Optional strict keys from the real config. Only whitelisted enumerations
	// are ever copied; everything else in the real config is invisible to the
	// status run by construction.
	for _, item := range shadowConfigKeys {
		out, _, err := runGitReadOnlyBounded(ctx, wtPath, 512,
			"config", "--get", item.section+"."+item.key)
		if err != nil {
			continue
		}
		value := strings.TrimSpace(out)
		if value == "" || !item.allowed(value) {
			continue
		}
		if item.section == "core" {
			fmt.Fprintf(&b, "\t%s = %s\n", item.key, value)
		} else {
			fmt.Fprintf(&b, "[%s]\n\t%s = %s\n", item.section, item.key, value)
		}
	}
	return b.String()
}

// shadowGitStatus runs `git status --porcelain=v1 -z -uall` with the shadow git
// dir. The real .git/config and .git/info/attributes are never read by this
// invocation, so repo-declared filters, textconv drivers, fsmonitor helpers and
// includeIf conditionals cannot execute anything, whatever they name. The
// object store, the index and the worktree stay the real ones, so the answer
// describes the actual repository state.
func shadowGitStatus(ctx context.Context, wtPath string) (string, bool, error) {
	meta, err := readShadowRepoMeta(ctx, wtPath)
	if err != nil {
		return "", false, err
	}
	if _, statErr := os.Stat(filepath.Join(meta.commonDir, "objects")); statErr != nil {
		return "", false, statErr
	}
	shadow, err := buildShadowGitDir(ctx, meta, meta.wtPath)
	if err != nil {
		return "", false, err
	}
	defer os.RemoveAll(shadow)

	callCtx, cancel := context.WithTimeout(ctx, workspaceGitTimeout)
	defer cancel()
	args := gitBaseSafetyArgs(os.DevNull)
	args = append(args, platform.GitLineEndingArgs(callCtx, platform.GitExecutable(), meta.wtPath)...)
	args = append(args,
		"--no-optional-locks",
		"--literal-pathspecs",
		"status", "--porcelain=v1", "-z", "-uall", "--ignore-submodules=all",
	)
	cmd := platform.BackgroundCommand(callCtx, platform.GitExecutable(), args...)
	cmd.Dir = meta.wtPath
	cmd.WaitDelay = 500 * time.Millisecond
	env := sanitizedGitEnv()
	env = append(env,
		"GIT_DIR="+shadow,
		"GIT_WORK_TREE="+meta.wtPath,
		"GIT_INDEX_FILE="+filepath.Join(meta.gitDir, "index"),
		"GIT_OBJECT_DIRECTORY="+filepath.Join(meta.commonDir, "objects"),
	)
	cmd.Env = env
	return runGitCommandBounded(callCtx, cancel, cmd, workspaceMaxGitStdoutBytes)
}

func inspectWorktreeStatus(ctx context.Context, wtPath string) worktreeStatusSummary {
	summary := worktreeStatusSummary{files: []string{}}
	out, outputTruncated, err := shadowGitStatus(ctx, wtPath)
	if err != nil {
		summary.truncated = true
		return summary
	}
	if outputTruncated {
		summary.truncated = true
		if lastNul := strings.LastIndexByte(out, 0); lastNul >= 0 {
			out = out[:lastNul]
		} else {
			return summary
		}
	}
	parts := strings.Split(out, "\x00")
	seen := map[string]bool{}
	for i := 0; i < len(parts); i++ {
		entry := parts[i]
		if len(entry) < 4 {
			continue
		}
		x := entry[0]
		y := entry[1]
		filePath := entry[3:]
		if x == 'R' || x == 'C' || y == 'R' || y == 'C' {
			// -z emits original path as the next NUL-separated record for renames/copies.
			i++
		}
		if filePath == "" {
			continue
		}
		summary.dirtyCount++
		if x == '?' && y == '?' {
			summary.untrackedCount++
		} else {
			if x != ' ' && x != '?' {
				summary.stagedCount++
			}
			if y != ' ' && y != '?' {
				summary.unstagedCount++
			}
		}
		norm := filepath.ToSlash(filePath)
		if !seen[norm] {
			seen[norm] = true
			if len(summary.files) < workspaceMaxStatusFiles {
				summary.files = append(summary.files, norm)
			} else {
				summary.truncated = true
			}
		}
	}
	sort.Strings(summary.files)
	return summary
}
