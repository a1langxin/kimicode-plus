package plugins

import (
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

// sessionApprovalPassGuard is the optional host-level gate a sessions.approve
// request may carry. A plugin that resolved an approval through a temporary
// pass names the pass and the paths the approval's tool call may touch; the
// host re-checks both against its own storage and the real filesystem before
// anything reaches the desktop core, so a revocation in another window stops
// the submission here instead of after the fact.
type sessionApprovalPassGuard struct {
	PassID      string   `json:"passId"`
	StorageKey  string   `json:"storageKey"`
	AllowedRoot string   `json:"allowedRoot"`
	WorkingDir  string   `json:"workingDir"`
	Paths       []string `json:"paths"`
	Truncated   bool     `json:"truncated"`
}

// passGuardState is the shape the pass plugin writes under its guard-state
// storage key: one active pass with its lifecycle fields and host-bound root.
type passGuardState struct {
	PassID      string `json:"passId"`
	Status      string `json:"status"`
	Revoked     bool   `json:"revoked"`
	ExpiresAt   string `json:"expiresAt"`
	AllowedRoot string `json:"allowedRoot"`
}

// enforceSessionApprovalPassGuard validates an approval request that carries a
// passGuard object. The storage read and the symlink resolution both happen
// here, in front of the core, so the gate is host-level: no core round trip,
// no plugin-visible mutation, and the guard is stripped from the payload the
// native service finally sees. A missing or malformed guard passes through
// unchanged — the guard is optional; a present-but-invalid one is a hard stop.
func (m *Manager) enforceSessionApprovalPassGuard(ctx context.Context, item entry, input map[string]any) (map[string]any, error) {
	raw, ok := input["passGuard"]
	if !ok || raw == nil {
		return input, nil
	}
	encoded, err := json.Marshal(raw)
	if err != nil {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_PASS_GUARD_INVALID", "passGuard 格式无效")
	}
	var guard sessionApprovalPassGuard
	if err := json.Unmarshal(encoded, &guard); err != nil {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_PASS_GUARD_INVALID", "passGuard 格式无效")
	}
	if strings.TrimSpace(guard.StorageKey) == "" || strings.TrimSpace(guard.PassID) == "" {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_PASS_GUARD_INVALID", "passGuard 缺少 passId 或 storageKey")
	}
	scope := pluginStorageScope(item.source, item.manifest.ID)
	if err := validateStorageKey(guard.StorageKey); err != nil {
		return nil, err
	}
	value, exists, err := storageGet(ctx, m.db, scope, guard.StorageKey)
	if err != nil {
		return nil, apiError(http.StatusInternalServerError, "PLUGIN_STORAGE_FAILED", "无法读取通行证守卫状态")
	}
	if !exists {
		return nil, apiError(http.StatusConflict, "PASS_REVOKED", "通行证不存在或已被撤销，已拒绝提交审批")
	}
	var state passGuardState
	if json.Unmarshal(value, &state) != nil {
		return nil, apiError(http.StatusConflict, "PASS_REVOKED", "通行证守卫状态无法识别，已拒绝提交审批")
	}
	if state.PassID != guard.PassID || state.Revoked || strings.EqualFold(state.Status, "revoked") {
		return nil, apiError(http.StatusConflict, "PASS_REVOKED", "通行证已在其他窗口被撤销或与本请求不匹配，已拒绝提交审批")
	}
	if strings.TrimSpace(state.Status) != "" && !strings.EqualFold(state.Status, "active") {
		return nil, apiError(http.StatusConflict, "PASS_REVOKED", "通行证当前不是激活状态，已拒绝提交审批")
	}
	if expires := strings.TrimSpace(state.ExpiresAt); expires != "" {
		if parsed, parseErr := time.Parse(time.RFC3339, expires); parseErr == nil && !time.Now().Before(parsed) {
			return nil, apiError(http.StatusConflict, "PASS_REVOKED", "通行证已过期，已拒绝提交审批")
		}
	}
	if guard.Truncated {
		return nil, apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "候选路径超出安全核查上限，已拒绝提交审批")
	}
	const maxPassGuardPaths = 32
	const maxPassGuardPathBytes = 512
	if len(guard.WorkingDir) > maxPassGuardPathBytes || len(guard.Paths) > maxPassGuardPaths {
		return nil, apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "候选路径超出安全核查上限，已拒绝提交审批")
	}
	for _, p := range guard.Paths {
		if len(p) > maxPassGuardPathBytes {
			return nil, apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "候选路径超出安全核查上限，已拒绝提交审批")
		}
	}
	// The allowed root is bound to the host-stored pass guard state rather than
	// trusted from the request payload, so a caller cannot omit or widen it.
	if state.AllowedRoot == "" {
		return nil, apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "通行证守卫缺少绑定的允许目录，已拒绝提交审批")
	}
	resolvedStateRoot, err := resolveExistingRealDir(state.AllowedRoot)
	if err != nil {
		return nil, apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "通行证允许目录不存在或无法解析")
	}
	if guard.AllowedRoot != "" {
		resolvedReqRoot, reqErr := resolveExistingRealDir(guard.AllowedRoot)
		if reqErr != nil || resolvedReqRoot != resolvedStateRoot {
			return nil, apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "请求中的允许目录与通行证绑定目录不一致，已拒绝提交审批")
		}
	}
	if err := enforcePassGuardPathBounds(resolvedStateRoot, guard.WorkingDir, guard.Paths); err != nil {
		return nil, err
	}
	// The guard is host-consumed: the native layer receives only the approval
	// fields it understands.
	out := map[string]any{
		"id":            input["id"],
		"sessionId":     input["sessionId"],
		"decision":      input["decision"],
		"expiresAt":     input["expiresAt"],
		"interactionId": input["interactionId"],
		"value":         input["value"],
	}
	if exp, ok := input["passExpiresAt"]; ok && exp != nil {
		out["passExpiresAt"] = exp
	}
	for _, key := range []string{
		"bindingEpoch",
		"expectedBindingEpoch",
		"turnId",
		"expectedTurnId",
		"model",
		"expectedModel",
		"expectedSourceUserId",
		"expectedUserId",
		"expectedSourceWorkspaceId",
		"expectedWorkspaceId",
	} {
		if v, ok := input[key]; ok && v != nil {
			out[key] = v
		}
	}
	return out, nil
}

func resolveExistingRealDir(raw string) (string, error) {
	if raw == "" || strings.ContainsRune(raw, 0) || !filepath.IsAbs(raw) {
		return "", errors.New("invalid root")
	}
	resolved, err := resolvePassGuardComponents("", raw, 0)
	if err != nil {
		return "", err
	}
	clean := filepath.Clean(resolved)
	info, err := os.Stat(clean)
	if err != nil || !info.IsDir() {
		return "", errors.New("root is not a directory")
	}
	return clean, nil
}

// enforcePassGuardPathBounds resolves allowedRoot and every guarded path
// through the real filesystem — following symlinks to the nearest existing
// ancestor for paths that do not exist yet — and refuses anything whose real
// location escapes the real root. String-level checks cannot see a symlinked
// directory; the resolution here is what makes the boundary real.
func enforcePassGuardPathBounds(allowedRoot, workingDir string, paths []string) error {
	cleanRoot, err := resolveExistingRealDir(allowedRoot)
	if err != nil {
		return apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "通行证允许目录不存在或无法解析")
	}
	baseDir := cleanRoot
	if workingDir != "" {
		if isTildePath(workingDir) {
			return apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "工作目录包含宿主主目录前缀，已拒绝提交审批")
		}
		resolvedWD, err := resolvePassGuardComponents(cleanRoot, workingDir, 0)
		if err != nil {
			return apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "通行证保护的工作目录无法解析，已拒绝提交审批")
		}
		if !pathWithinRoot(cleanRoot, resolvedWD) {
			return apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "工作目录越过了通行证允许目录，已拒绝提交审批")
		}
		if info, statErr := os.Stat(resolvedWD); statErr == nil && !info.IsDir() {
			return apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "通行证工作目录不是真实目录，已拒绝提交审批")
		}
		baseDir = resolvedWD
	}
	for _, candidate := range paths {
		if candidate == "" {
			continue
		}
		if isTildePath(candidate) {
			return apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "路径包含宿主主目录前缀，已拒绝提交审批")
		}
		resolved, err := resolvePassGuardComponents(baseDir, candidate, 0)
		if err != nil {
			return apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "通行证保护的路径无法解析，已拒绝提交审批")
		}
		if !pathWithinRoot(cleanRoot, resolved) {
			return apiError(http.StatusForbidden, "PASS_PATH_ESCAPE", "路径越过了通行证允许目录，已拒绝提交审批")
		}
	}
	return nil
}

func isTildePath(raw string) bool {
	return raw == "~" || strings.HasPrefix(raw, "~/") || strings.HasPrefix(raw, "~\\")
}

func pathWithinRoot(cleanRoot, resolved string) bool {
	rel, err := filepath.Rel(cleanRoot, filepath.Clean(resolved))
	if err != nil {
		return false
	}
	return rel != ".." && !strings.HasPrefix(rel, ".."+string(filepath.Separator))
}

// resolvePassGuardComponents resolves rawPath component by component WITHOUT
// lexically collapsing ".." or trimming whitespace (POSIX filenames and symlink
// targets may carry leading or trailing spaces), so paths are evaluated against
// the exact real filesystem targets the OS kernel will traverse.
func resolvePassGuardComponents(baseDir, rawPath string, depth int) (string, error) {
	const maxSymlinkDepth = 40
	if depth > maxSymlinkDepth {
		return "", errors.New("symlink loop")
	}
	if rawPath == "" || strings.ContainsRune(rawPath, 0) {
		return "", errors.New("empty path")
	}
	var cur string
	var rest string
	if filepath.IsAbs(rawPath) {
		vol := filepath.VolumeName(rawPath)
		cur = vol + string(filepath.Separator)
		rest = rawPath[len(vol):]
	} else {
		if baseDir == "" {
			return "", errors.New("relative path without base")
		}
		cur = filepath.Clean(baseDir)
		rest = rawPath
	}
	parts := strings.FieldsFunc(rest, func(r rune) bool {
		return r == '/' || r == filepath.Separator
	})
	for _, seg := range parts {
		if seg == "" || seg == "." {
			continue
		}
		if seg == ".." {
			cur = filepath.Dir(cur)
			continue
		}
		next := filepath.Join(cur, seg)
		info, err := os.Lstat(next)
		if err == nil {
			if info.Mode()&os.ModeSymlink != 0 {
				target, rerr := os.Readlink(next)
				if rerr != nil {
					return "", rerr
				}
				resolvedTarget, rerr := resolvePassGuardComponents(cur, target, depth+1)
				if rerr != nil {
					return "", rerr
				}
				cur = resolvedTarget
				continue
			}
			cur = next
			continue
		}
		if !errors.Is(err, os.ErrNotExist) {
			return "", err
		}
		cur = next
	}
	return filepath.Clean(cur), nil
}
