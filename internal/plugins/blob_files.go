package plugins

import (
	"bytes"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io/fs"
	"net/http"
	"os"
	"path"
	"path/filepath"
	"strings"

	"enhancedkimi/internal/platform"
)

func blobScopeDirName(source, pluginID string) string {
	if source == SourceLocal {
		return "local--" + pluginID
	}
	return "official--" + pluginID
}

func (m *Manager) pluginDataRootPath() string {
	if strings.TrimSpace(m.dataDir) == "" {
		return ""
	}
	return filepath.Join(m.dataDir, "plugin-data")
}

// openRootChild locks one named child directory of parent into a new os.Root.
// The Lstat-before-OpenRoot dance matters because os.Root paths may contain
// relative symlinks that resolve inside the root: a hostile symlink at the
// top level would otherwise be followed to wherever it points. A child that
// does not exist yields (nil, nil) when create is false; with create it is
// made first.
func openRootChild(parent *os.Root, name string, create bool) (*os.Root, error) {
	if name == "" || name == "." || name == ".." || strings.ContainsAny(name, `/\`) {
		return nil, fmt.Errorf("非法的目录段 %q", name)
	}
	info, err := parent.Lstat(name)
	if errors.Is(err, fs.ErrNotExist) {
		if !create {
			return nil, nil
		}
		if mkErr := parent.Mkdir(name, 0o700); mkErr != nil && !errors.Is(mkErr, fs.ErrExist) {
			return nil, mkErr
		}
		info, err = parent.Lstat(name)
	}
	if err != nil {
		return nil, err
	}
	if info.Mode()&os.ModeSymlink != 0 || !info.IsDir() {
		return nil, fmt.Errorf("拒绝跟随符号链接目录 %s", name)
	}
	return parent.OpenRoot(name)
}

// openPluginDataRoot returns the plugin-data root reached level by level from
// the manager's held data root. Every hop re-verifies that the child is a real
// directory, never a symlink, so a runtime path swap cannot escape.
func (m *Manager) openPluginDataRoot(create bool) (*os.Root, error) {
	if m.dataRoot == nil {
		return nil, errors.New("数据目录不可用")
	}
	return openRootChild(m.dataRoot, "plugin-data", create)
}

func (m *Manager) pluginBlobScopeDir(source, pluginID string) string {
	root := m.pluginDataRootPath()
	if root == "" {
		return ""
	}
	return filepath.Join(root, blobScopeDirName(source, pluginID))
}

func (m *Manager) openPluginBlobsRoot(source, pluginID string, create bool) (*os.Root, error) {
	if m.dataRoot == nil {
		return nil, apiError(http.StatusServiceUnavailable, "PLUGIN_STORAGE_FAILED", "插件文件存储目录不可用")
	}
	dataRoot, err := m.openPluginDataRoot(create)
	if err != nil {
		return nil, apiError(http.StatusInternalServerError, "PLUGIN_STORAGE_FAILED", "无法准备插件文件存储目录")
	}
	if dataRoot == nil {
		return nil, nil
	}
	defer dataRoot.Close()
	scopeName := blobScopeDirName(source, pluginID)
	scopeRoot, err := openRootChild(dataRoot, scopeName, create)
	if err != nil {
		return nil, apiError(http.StatusInternalServerError, "PLUGIN_STORAGE_FAILED", "无法准备插件文件存储目录")
	}
	if scopeRoot == nil {
		return nil, nil
	}
	defer scopeRoot.Close()
	blobsRoot, err := openRootChild(scopeRoot, "blobs", create)
	if err != nil {
		return nil, apiError(http.StatusInternalServerError, "PLUGIN_STORAGE_FAILED", "无法打开插件文件存储目录")
	}
	if blobsRoot == nil {
		return nil, nil
	}
	return blobsRoot, nil
}

func verifySafeExistingDirChain(parts ...string) (string, bool, error) {
	if len(parts) == 0 || strings.TrimSpace(parts[0]) == "" {
		return "", false, errors.New("数据目录不可用")
	}
	cur := filepath.Clean(parts[0])
	info, err := os.Lstat(cur)
	if errors.Is(err, fs.ErrNotExist) {
		return "", false, nil
	}
	if err != nil {
		return "", false, err
	}
	if info.Mode()&os.ModeSymlink != 0 || !info.IsDir() {
		return "", false, errors.New("基础数据目录不能是符号链接")
	}
	for _, seg := range parts[1:] {
		if seg == "" || seg == "." || seg == ".." || strings.ContainsAny(seg, `/\`) {
			return "", false, fmt.Errorf("非法的目录段 %q", seg)
		}
		next := filepath.Join(cur, seg)
		info, err := os.Lstat(next)
		if errors.Is(err, fs.ErrNotExist) {
			return "", false, nil
		}
		if err != nil {
			return "", false, err
		}
		if info.Mode()&os.ModeSymlink != 0 || !info.IsDir() {
			return "", false, fmt.Errorf("拒绝跟随符号链接目录 %s", seg)
		}
		cur = next
	}
	return cur, true, nil
}

var _ = verifySafeExistingDirChain

// stagePluginBlobDirRemoval renames the scope directory to its .removing- twin
// inside the held plugin-data root, so the rename is judged against the same
// directory handle the manager opened at startup rather than a path an
// attacker could have swapped.
func (m *Manager) stagePluginBlobDirRemoval(source, pluginID string) (string, error) {
	m.blobMu.Lock()
	defer m.blobMu.Unlock()
	if m.dataRoot == nil {
		return "", nil
	}
	dataRoot, err := m.openPluginDataRoot(false)
	if err != nil {
		return "", err
	}
	if dataRoot == nil {
		return "", nil
	}
	defer dataRoot.Close()
	scopeName := blobScopeDirName(source, pluginID)
	target := scopeName
	pending := ".removing-" + scopeName
	info, err := dataRoot.Lstat(target)
	if errors.Is(err, fs.ErrNotExist) {
		if pInfo, pErr := dataRoot.Lstat(pending); pErr == nil {
			if pInfo.Mode()&os.ModeSymlink != 0 || !pInfo.IsDir() {
				return "", errors.New("插件数据暂存目录无效或为符号链接")
			}
			return pending, nil
		} else if !errors.Is(pErr, fs.ErrNotExist) {
			return "", pErr
		}
		return "", nil
	}
	if err != nil {
		return "", err
	}
	if info.Mode()&os.ModeSymlink != 0 || !info.IsDir() {
		return "", errors.New("插件数据目录无效或为符号链接")
	}
	if pInfo, pErr := dataRoot.Lstat(pending); pErr == nil {
		if pInfo.Mode()&os.ModeSymlink != 0 {
			return "", errors.New("插件数据暂存目录是符号链接")
		}
		if err := platform.RetryFileOperation(func() error { return dataRoot.RemoveAll(pending) }); err != nil {
			return "", err
		}
	} else if !errors.Is(pErr, fs.ErrNotExist) {
		return "", pErr
	}
	if err := platform.RetryFileOperation(func() error { return dataRoot.Rename(target, pending) }); err != nil {
		return "", err
	}
	return pending, nil
}

// restorePluginBlobDirRemoval undoes one staged removal inside the held
// plugin-data root. The pending name must be the .removing- twin of this
// scope's directory; anything else is refused.
func (m *Manager) restorePluginBlobDirRemoval(source, pluginID, pending string) error {
	if pending == "" {
		return nil
	}
	m.blobMu.Lock()
	defer m.blobMu.Unlock()
	if m.dataRoot == nil {
		return nil
	}
	dataRoot, err := m.openPluginDataRoot(false)
	if err != nil || dataRoot == nil {
		return err
	}
	defer dataRoot.Close()
	scopeName := blobScopeDirName(source, pluginID)
	expectedPending := ".removing-" + scopeName
	if filepath.Clean(pending) != expectedPending && pending != expectedPending {
		return errors.New("待恢复的插件数据暂存路径不匹配")
	}
	pInfo, pErr := dataRoot.Lstat(expectedPending)
	if errors.Is(pErr, fs.ErrNotExist) {
		return nil
	}
	if pErr != nil {
		return pErr
	}
	if pInfo.Mode()&os.ModeSymlink != 0 || !pInfo.IsDir() {
		return errors.New("插件数据暂存目录无效或为符号链接")
	}
	target := scopeName
	if _, err := dataRoot.Lstat(target); errors.Is(err, fs.ErrNotExist) {
		return platform.RetryFileOperation(func() error { return dataRoot.Rename(expectedPending, target) })
	}
	return nil
}

// recoverStagedBlobDirs runs once at manager start, after the install records
// are loaded. UninstallWithOptions renames `<scope>` to `.removing-<scope>` and
// removes it only after the tombstone transaction commits; a crash between those
// steps otherwise strands the data forever.
//
// A `.removing-<scope>` with a matching installed entry means the crash happened
// before the commit, so the rename is rolled back when the live directory is
// absent. A `.removing-<scope>` with no installed entry means the commit landed,
// so the staged directory is leftover data and is removed. Entries that are
// neither a real directory nor reachable (symlink) are dropped without being
// followed.
func (m *Manager) recoverStagedBlobDirs() {
	if m.dataRoot == nil {
		return
	}
	dataRoot, err := m.openPluginDataRoot(false)
	if err != nil || dataRoot == nil {
		return
	}
	defer dataRoot.Close()
	dir, readErr := dataRoot.Open(".")
	if readErr != nil {
		return
	}
	entries, err := dir.ReadDir(-1)
	_ = dir.Close()
	if err != nil {
		return
	}
	m.mu.Lock()
	installed := make(map[string]*entry, len(m.entries))
	for id, item := range m.entries {
		installed[blobScopeDirName(item.source, id)] = item
	}
	m.mu.Unlock()
	for _, ent := range entries {
		name := ent.Name()
		if !strings.HasPrefix(name, ".removing-") || name == ".removing-" {
			continue
		}
		scopeName := strings.TrimPrefix(name, ".removing-")
		info, lstatErr := dataRoot.Lstat(name)
		if lstatErr != nil || info.Mode()&os.ModeSymlink != 0 || !info.IsDir() {
			// A symlinked or unreadable leftover is removed, never followed.
			_ = platform.RetryFileOperation(func() error { return dataRoot.RemoveAll(name) })
			continue
		}
		item, hasEntry := installed[scopeName]
		if !hasEntry {
			_ = platform.RetryFileOperation(func() error { return dataRoot.RemoveAll(name) })
			continue
		}
		if _, statErr := dataRoot.Lstat(scopeName); errors.Is(statErr, fs.ErrNotExist) {
			_ = m.restorePluginBlobDirRemoval(item.source, item.manifest.ID, name)
			continue
		}
		// Live directory already exists: the recovery ran late. Keep live, drop staged.
		_ = platform.RetryFileOperation(func() error { return dataRoot.RemoveAll(name) })
	}
}

// finishPluginBlobDirRemoval deletes one staged `.removing-<scope>` directory
// through the held plugin-data root. The pending name must be a legal single
// path segment (`.removing-` prefixed, no separators, no `..`), so the removal
// always lands inside plugin-data even if a caller passes a composed path, and
// a same-named file in the process working directory is never touched.
func (m *Manager) finishPluginBlobDirRemoval(pendingName string) error {
	if pendingName == "" {
		return nil
	}
	if !strings.HasPrefix(pendingName, ".removing-") || strings.ContainsAny(pendingName, `/\`) || pendingName == ".." || filepath.Clean(pendingName) != pendingName || path.Base(pendingName) != pendingName {
		return fmt.Errorf("非法的插件数据暂存目录名 %q", pendingName)
	}
	if strings.Contains(pendingName, "..") {
		return fmt.Errorf("非法的插件数据暂存目录名 %q", pendingName)
	}
	dataRoot, err := m.openPluginDataRoot(false)
	if err != nil {
		return err
	}
	if dataRoot == nil {
		return nil
	}
	defer dataRoot.Close()
	return platform.RetryFileOperation(func() error { return dataRoot.RemoveAll(pendingName) })
}

func readBlobIndexLocked(root *os.Root) (pluginBlobIndex, error) {
	idx := pluginBlobIndex{Version: 1, Items: []PluginBlobMeta{}}
	if root == nil {
		return idx, nil
	}
	info, err := root.Lstat("index.json")
	if errors.Is(err, fs.ErrNotExist) {
		return idx, nil
	}
	if err != nil {
		return idx, err
	}
	if info.Mode()&os.ModeSymlink != 0 || !info.Mode().IsRegular() {
		return idx, errors.New("blob index is not a regular file")
	}
	data, err := root.ReadFile("index.json")
	if err != nil {
		return idx, err
	}
	if len(bytes.TrimSpace(data)) == 0 {
		return idx, nil
	}
	if err := json.Unmarshal(data, &idx); err != nil {
		return idx, err
	}
	if idx.Items == nil {
		idx.Items = []PluginBlobMeta{}
	}
	return idx, nil
}

func writeBlobIndexAtomicLocked(root *os.Root, idx pluginBlobIndex) error {
	idx.Version = 1
	if idx.Items == nil {
		idx.Items = []PluginBlobMeta{}
	}
	encoded, err := json.MarshalIndent(idx, "", "  ")
	if err != nil {
		return err
	}
	encoded = append(encoded, '\n')
	var rnd [8]byte
	_, _ = rand.Read(rnd[:])
	tmpName := ".index-" + hex.EncodeToString(rnd[:]) + ".tmp"
	f, err := root.OpenFile(tmpName, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o600)
	if err != nil {
		return err
	}
	cleanup := true
	defer func() {
		if cleanup {
			_ = root.Remove(tmpName)
		}
	}()
	if _, err := f.Write(encoded); err != nil {
		_ = f.Close()
		return err
	}
	if err := f.Sync(); err != nil {
		_ = f.Close()
		return err
	}
	if err := f.Close(); err != nil {
		return err
	}
	if err := platform.RetryFileOperation(func() error {
		return root.Rename(tmpName, "index.json")
	}); err != nil {
		return err
	}
	cleanup = false
	return nil
}

func writeBlobFileAtomicLocked(root *os.Root, id string, data []byte) error {
	fileName := id + ".bin"
	var rnd [8]byte
	_, _ = rand.Read(rnd[:])
	tmpName := ".blob-" + hex.EncodeToString(rnd[:]) + ".tmp"
	f, err := root.OpenFile(tmpName, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o600)
	if err != nil {
		return err
	}
	cleanup := true
	defer func() {
		if cleanup {
			_ = root.Remove(tmpName)
		}
	}()
	if _, err := f.Write(data); err != nil {
		_ = f.Close()
		return err
	}
	if err := f.Sync(); err != nil {
		_ = f.Close()
		return err
	}
	if err := f.Close(); err != nil {
		return err
	}
	if err := platform.RetryFileOperation(func() error {
		return root.Rename(tmpName, fileName)
	}); err != nil {
		return err
	}
	cleanup = false
	return nil
}

func blobIndexTotalBytes(idx pluginBlobIndex) int64 {
	var total int64
	for _, it := range idx.Items {
		total += it.Size
	}
	return total
}
