package plugins

import (
	"context"
	"encoding/json"
	"net/http"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"
)

const (
	workspaceGitTimeout        = 4 * time.Second
	workspaceTotalBudget       = 10 * time.Second
	workspaceMaxWorktrees      = 64
	workspaceMaxStatusFiles    = 200
	workspaceMaxConflictItems  = 64
	workspaceMaxGitStdoutBytes = 512 << 10
	workspaceMaxGitStderrBytes = 16 << 10
	// workspaceMaxExcludeBytes bounds the .git/info/exclude copy. Real exclude
	// files are tiny; the cap keeps a hostile repo from ballooning the shadow
	// build while still copying legitimate rules.
	workspaceMaxExcludeBytes = 64 << 10
)

type WorkspaceWorktree struct {
	Path           string   `json:"path"`
	Head           string   `json:"head,omitempty"`
	Branch         string   `json:"branch,omitempty"`
	Detached       bool     `json:"detached,omitempty"`
	Bare           bool     `json:"bare,omitempty"`
	Locked         bool     `json:"locked,omitempty"`
	Prunable       bool     `json:"prunable,omitempty"`
	Missing        bool     `json:"missing,omitempty"`
	DirtyCount     int      `json:"dirtyCount"`
	StagedCount    int      `json:"stagedCount"`
	UnstagedCount  int      `json:"unstagedCount"`
	UntrackedCount int      `json:"untrackedCount"`
	ModifiedFiles  []string `json:"modifiedFiles"`
	Truncated      bool     `json:"truncated,omitempty"`
}

type workspaceSessionInput struct {
	ID    string `json:"id"`
	Title string `json:"title,omitempty"`
	CWD   string `json:"cwd"`
}

type workspaceSessionRef struct {
	ID       string `json:"id"`
	Title    string `json:"title,omitempty"`
	CWD      string `json:"cwd"`
	Worktree string `json:"worktree"`
	Branch   string `json:"branch,omitempty"`
}

type workspaceSharedWorktree struct {
	RepoCommonDir string                `json:"repoCommonDir"`
	Worktree      string                `json:"worktree"`
	Branch        string                `json:"branch,omitempty"`
	Sessions      []workspaceSessionRef `json:"sessions"`
}

type workspaceFileConflict struct {
	RepoCommonDir string                `json:"repoCommonDir"`
	File          string                `json:"file"`
	Worktrees     []string              `json:"worktrees"`
	Sessions      []workspaceSessionRef `json:"sessions"`
}

func resolveExistingDir(raw string) (string, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" || len(trimmed) > 2000 || strings.ContainsRune(trimmed, 0) {
		return "", apiError(http.StatusBadRequest, "WORKSPACE_PATH_INVALID", "工作区路径无效")
	}
	cleaned := filepath.Clean(trimmed)
	if !filepath.IsAbs(cleaned) {
		return "", apiError(http.StatusBadRequest, "WORKSPACE_PATH_INVALID", "工作区路径必须是绝对路径")
	}
	info, err := os.Stat(cleaned)
	if err != nil {
		return "", apiError(http.StatusNotFound, "WORKSPACE_PATH_NOT_FOUND", "工作区目录不存在")
	}
	if !info.IsDir() {
		return "", apiError(http.StatusBadRequest, "WORKSPACE_PATH_INVALID", "工作区路径不是目录")
	}
	if resolved, err := filepath.EvalSymlinks(cleaned); err == nil {
		return resolved, nil
	}
	return cleaned, nil
}

// parseWorktreePorcelain returns the worktrees as parsed, uncapped; the caller
// applies workspaceMaxWorktrees so the truncation is visible where the answer
// is assembled.
func parseWorktreePorcelain(raw string) []WorkspaceWorktree {
	var out []WorkspaceWorktree
	var current *WorkspaceWorktree
	flush := func() {
		if current != nil && current.Path != "" {
			if current.ModifiedFiles == nil {
				current.ModifiedFiles = []string{}
			}
			out = append(out, *current)
		}
		current = nil
	}
	for _, line := range strings.Split(raw, "\n") {
		line = strings.TrimRight(line, "\r")
		if line == "" {
			flush()
			continue
		}
		key, val, hasVal := strings.Cut(line, " ")
		if key == "worktree" {
			flush()
			p := filepath.Clean(strings.TrimSpace(val))
			if resolved, err := filepath.EvalSymlinks(p); err == nil {
				p = resolved
			}
			current = &WorkspaceWorktree{Path: p, ModifiedFiles: []string{}}
			continue
		}
		if current == nil {
			continue
		}
		switch key {
		case "HEAD":
			if hasVal {
				current.Head = strings.TrimSpace(val)
			}
		case "branch":
			if hasVal {
				current.Branch = strings.TrimPrefix(strings.TrimSpace(val), "refs/heads/")
			}
		case "detached":
			current.Detached = true
		case "bare":
			current.Bare = true
		case "locked":
			current.Locked = true
		case "prunable":
			current.Prunable = true
		}
	}
	flush()
	return out
}

func (m *Manager) workspaceWorktrees(ctx context.Context, payload json.RawMessage) (any, error) {
	var input struct {
		Path          string `json:"path"`
		IncludeStatus *bool  `json:"includeStatus"`
	}
	if len(payload) > 0 && string(payload) != "null" {
		if err := json.Unmarshal(payload, &input); err != nil {
			return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "动作参数格式无效")
		}
	}
	dir, err := resolveExistingDir(input.Path)
	if err != nil {
		return nil, err
	}
	includeStatus := true
	if input.IncludeStatus != nil {
		includeStatus = *input.IncludeStatus
	}

	budgetCtx, cancel := context.WithTimeout(ctx, workspaceTotalBudget)
	defer cancel()

	topRaw, err := runGitReadOnly(budgetCtx, dir, "rev-parse", "--show-toplevel")
	if err != nil {
		probeFailed := !isNotAGitRepoError(err)
		return map[string]any{
			"isGitRepo": false,
			"repoRoot":  dir,
			"worktrees": []WorkspaceWorktree{},
			"truncated": probeFailed,
		}, nil
	}
	repoRoot := filepath.Clean(strings.TrimSpace(topRaw))
	if resolved, err := filepath.EvalSymlinks(repoRoot); err == nil {
		repoRoot = resolved
	}

	porcelain, listTruncated, err := runGitReadOnlyBounded(budgetCtx, repoRoot, workspaceMaxGitStdoutBytes, "worktree", "list", "--porcelain")
	if err != nil {
		return nil, apiError(http.StatusInternalServerError, "WORKSPACE_GIT_FAILED", "无法读取 Git worktree 列表")
	}
	worktrees := parseWorktreePorcelain(porcelain)
	// A worktree list over the byte or count cap is a truncation the plugin must
	// see: the dropped tail can hold the worktree it is asking about.
	topTruncated := listTruncated
	if len(worktrees) > workspaceMaxWorktrees {
		worktrees = worktrees[:workspaceMaxWorktrees]
		topTruncated = true
	}
	for i := range worktrees {
		info, statErr := os.Stat(worktrees[i].Path)
		if statErr != nil || !info.IsDir() {
			worktrees[i].Missing = true
			continue
		}
		if budgetCtx.Err() != nil && includeStatus && !worktrees[i].Bare {
			// The scan budget ran out before this worktree could be inspected:
			// its status is incomplete and the whole answer is incomplete too.
			worktrees[i].Truncated = true
			topTruncated = true
			continue
		}
		if includeStatus && !worktrees[i].Bare && budgetCtx.Err() == nil {
			st := inspectWorktreeStatus(budgetCtx, worktrees[i].Path)
			worktrees[i].DirtyCount = st.dirtyCount
			worktrees[i].StagedCount = st.stagedCount
			worktrees[i].UnstagedCount = st.unstagedCount
			worktrees[i].UntrackedCount = st.untrackedCount
			worktrees[i].ModifiedFiles = st.files
			worktrees[i].Truncated = st.truncated
			if st.truncated {
				topTruncated = true
			}
		}
	}
	return map[string]any{
		"isGitRepo": true,
		"repoRoot":  repoRoot,
		"worktrees": worktrees,
		"truncated": topTruncated,
	}, nil
}

func resolveGitCommonDir(ctx context.Context, wtRoot string) (string, bool) {
	raw, err := runGitReadOnly(ctx, wtRoot, "rev-parse", "--git-common-dir")
	if err != nil {
		return "", false
	}
	common := strings.TrimSpace(raw)
	if common == "" {
		return "", false
	}
	if !filepath.IsAbs(common) {
		common = filepath.Join(wtRoot, common)
	}
	common = filepath.Clean(common)
	resolved, err := filepath.EvalSymlinks(common)
	if err != nil {
		return "", false
	}
	return resolved, true
}

func resolveGitBranch(ctx context.Context, wtRoot string) string {
	raw, err := runGitReadOnly(ctx, wtRoot, "rev-parse", "--abbrev-ref", "HEAD")
	if err != nil {
		return ""
	}
	return strings.TrimSpace(raw)
}

func (m *Manager) workspaceConflicts(ctx context.Context, payload json.RawMessage) (any, error) {
	var input struct {
		Sessions []workspaceSessionInput `json:"sessions"`
	}
	if len(payload) > 0 && string(payload) != "null" {
		if err := json.Unmarshal(payload, &input); err != nil {
			return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "动作参数格式无效")
		}
	}
	sessionInputTruncated := false
	if len(input.Sessions) > workspaceMaxConflictItems {
		input.Sessions = input.Sessions[:workspaceMaxConflictItems]
		sessionInputTruncated = true
	}

	budgetCtx, cancel := context.WithTimeout(ctx, workspaceTotalBudget)
	defer cancel()

	type wtCacheEntry struct {
		isGit             bool
		wtRoot            string
		commonDir         string
		commonDirResolved bool
		branch            string
		status            worktreeStatusSummary
	}
	cwdCache := map[string]*wtCacheEntry{}
	wtMeta := map[string]*wtCacheEntry{}
	wtSessions := map[string][]workspaceSessionRef{}
	// budgetHit / probeLimited record scans that could not inspect every session
	// cleanly: dropped or unresolvable directories and non-"not a git repo"
	// rev-parse failures mark the whole answer partial.
	budgetHit := false
	probeLimited := false

	for _, s := range input.Sessions {
		cwd := strings.TrimSpace(s.CWD)
		if cwd == "" {
			continue
		}
		if !filepath.IsAbs(cwd) {
			probeLimited = true
			continue
		}
		dir, err := resolveExistingDir(cwd)
		if err != nil {
			probeLimited = true
			continue
		}
		cached, ok := cwdCache[dir]
		if !ok {
			if budgetCtx.Err() != nil {
				budgetHit = true
				break
			}
			topRaw, topErr := runGitReadOnly(budgetCtx, dir, "rev-parse", "--show-toplevel")
			if topErr != nil {
				if budgetCtx.Err() != nil {
					budgetHit = true
					break
				}
				if !isNotAGitRepoError(topErr) {
					probeLimited = true
				}
				cached = &wtCacheEntry{isGit: false}
			} else {
				wtRoot := filepath.Clean(strings.TrimSpace(topRaw))
				if resolved, err := filepath.EvalSymlinks(wtRoot); err == nil {
					wtRoot = resolved
				}
				if existing, exists := wtMeta[wtRoot]; exists {
					cached = existing
				} else {
					commonDir, commonOK := resolveGitCommonDir(budgetCtx, wtRoot)
					if !commonOK {
						probeLimited = true
					}
					branch := resolveGitBranch(budgetCtx, wtRoot)
					status := inspectWorktreeStatus(budgetCtx, wtRoot)
					cached = &wtCacheEntry{
						isGit:             true,
						wtRoot:            wtRoot,
						commonDir:         commonDir,
						commonDirResolved: commonOK,
						branch:            branch,
						status:            status,
					}
					wtMeta[wtRoot] = cached
				}
			}
			cwdCache[dir] = cached
		}
		if !cached.isGit {
			continue
		}
		ref := workspaceSessionRef{
			ID:       strings.TrimSpace(s.ID),
			Title:    strings.TrimSpace(s.Title),
			CWD:      dir,
			Worktree: cached.wtRoot,
			Branch:   cached.branch,
		}
		wtSessions[cached.wtRoot] = append(wtSessions[cached.wtRoot], ref)
	}

	sharedWorktrees := []workspaceSharedWorktree{}
	for wtRoot, refs := range wtSessions {
		if len(refs) >= 2 {
			meta := wtMeta[wtRoot]
			sharedWorktrees = append(sharedWorktrees, workspaceSharedWorktree{
				RepoCommonDir: meta.commonDir,
				Worktree:      wtRoot,
				Branch:        meta.branch,
				Sessions:      refs,
			})
		}
	}
	sort.Slice(sharedWorktrees, func(i, j int) bool {
		return sharedWorktrees[i].Worktree < sharedWorktrees[j].Worktree
	})

	// Group active worktrees by repo common dir and find relative files modified
	// across 2+ distinct worktrees of the same Git repository.
	type repoFileKey struct {
		commonDir string
		file      string
	}
	fileWorktrees := map[repoFileKey][]string{}
	for wtRoot, meta := range wtMeta {
		if !meta.commonDirResolved || meta.commonDir == "" {
			continue
		}
		for _, f := range meta.status.files {
			key := repoFileKey{commonDir: meta.commonDir, file: f}
			fileWorktrees[key] = append(fileWorktrees[key], wtRoot)
		}
	}

	fileConflicts := []workspaceFileConflict{}
	for key, wts := range fileWorktrees {
		if len(wts) < 2 {
			continue
		}
		sort.Strings(wts)
		var refs []workspaceSessionRef
		for _, wt := range wts {
			refs = append(refs, wtSessions[wt]...)
		}
		fileConflicts = append(fileConflicts, workspaceFileConflict{
			RepoCommonDir: key.commonDir,
			File:          key.file,
			Worktrees:     wts,
			Sessions:      refs,
		})
	}
	sort.Slice(fileConflicts, func(i, j int) bool {
		if fileConflicts[i].RepoCommonDir != fileConflicts[j].RepoCommonDir {
			return fileConflicts[i].RepoCommonDir < fileConflicts[j].RepoCommonDir
		}
		return fileConflicts[i].File < fileConflicts[j].File
	})

	repoSummary := make([]map[string]any, 0, len(wtMeta))
	wtKeys := make([]string, 0, len(wtMeta))
	for k := range wtMeta {
		wtKeys = append(wtKeys, k)
	}
	sort.Strings(wtKeys)
	anyTruncated := sessionInputTruncated || budgetHit || probeLimited
	for _, wtRoot := range wtKeys {
		meta := wtMeta[wtRoot]
		if meta.status.truncated {
			anyTruncated = true
		}
		repoSummary = append(repoSummary, map[string]any{
			"repoCommonDir": meta.commonDir,
			"worktree":      meta.wtRoot,
			"branch":        meta.branch,
			"dirtyCount":    meta.status.dirtyCount,
			"modifiedFiles": meta.status.files,
			"truncated":     meta.status.truncated,
			"sessions":      wtSessions[wtRoot],
		})
	}

	return map[string]any{
		"worktrees":       repoSummary,
		"sharedWorktrees": sharedWorktrees,
		"fileConflicts":   fileConflicts,
		"truncated":       anyTruncated,
	}, nil
}
