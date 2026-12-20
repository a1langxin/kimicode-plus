package workspace

import (
	"errors"
	"fmt"
	"io/fs"
	"os"
	"strings"
)

const worktreesDirectoryName = ".ekd-worktrees"

var errUnsafeWorktreeLocation = errors.New("工作树目录必须是仓库内的普通目录，不能是符号链接、junction 或其他重解析点")

type worktreeLocationGuard struct {
	repository     *os.Root
	repositoryInfo os.FileInfo
	parent         *os.Root
	parentInfo     os.FileInfo
	name           string
}

func (g *worktreeLocationGuard) close() {
	_ = g.parent.Close()
	_ = g.repository.Close()
}

// openVerifiedWorktreeDirectory opens one direct child of an already pinned
// directory. os.Root rejects reparse points, while the Lstat and SameFile
// checks also reject symlinks that remain inside the root and path swaps made
// between lookup and open. create may create a missing directory, but callers
// that only validate a request pass false.
func openVerifiedWorktreeDirectory(parent *os.Root, name string, create bool) (*os.Root, error) {
	if name == "" || name == "." || name == ".." || strings.ContainsAny(name, `/\`) {
		return nil, fmt.Errorf("%w：非法目录名 %q", errUnsafeWorktreeLocation, name)
	}
	info, err := parent.Lstat(name)
	if errors.Is(err, fs.ErrNotExist) {
		if !create {
			return nil, err
		}
		if mkdirErr := parent.Mkdir(name, 0o700); mkdirErr != nil && !errors.Is(mkdirErr, fs.ErrExist) {
			return nil, fmt.Errorf("创建 %s 目录失败：%w", name, mkdirErr)
		}
		info, err = parent.Lstat(name)
	}
	if err != nil {
		return nil, err
	}
	if !info.IsDir() || info.Mode()&os.ModeSymlink != 0 {
		return nil, fmt.Errorf("%w：%s", errUnsafeWorktreeLocation, name)
	}
	child, err := parent.OpenRoot(name)
	if err != nil {
		return nil, fmt.Errorf("%w：无法安全打开 %s（%v）", errUnsafeWorktreeLocation, name, err)
	}
	opened, err := child.Stat(".")
	if err != nil || !opened.IsDir() || opened.Mode()&os.ModeSymlink != 0 || !os.SameFile(info, opened) {
		_ = child.Close()
		if err != nil {
			return nil, fmt.Errorf("%w：无法核对 %s（%v）", errUnsafeWorktreeLocation, name, err)
		}
		return nil, fmt.Errorf("%w：%s 在打开前被替换", errUnsafeWorktreeLocation, name)
	}
	return child, nil
}

func validateWorktreeLocation(repository, name string) error {
	root, err := os.OpenRoot(repository)
	if err != nil {
		return err
	}
	defer root.Close()
	parent, err := openVerifiedWorktreeDirectory(root, worktreesDirectoryName, false)
	if errors.Is(err, fs.ErrNotExist) {
		return nil
	}
	if err != nil {
		return err
	}
	defer parent.Close()
	target, err := openVerifiedWorktreeDirectory(parent, name, false)
	if err == nil {
		return target.Close()
	}
	if errors.Is(err, fs.ErrNotExist) {
		return nil
	}
	return err
}

func prepareWorktreeLocation(repository, name string) (*worktreeLocationGuard, error) {
	root, err := os.OpenRoot(repository)
	if err != nil {
		return nil, err
	}
	repositoryInfo, err := root.Stat(".")
	if err != nil || !repositoryInfo.IsDir() {
		_ = root.Close()
		if err != nil {
			return nil, err
		}
		return nil, errors.New("仓库路径不是目录")
	}
	parent, err := openVerifiedWorktreeDirectory(root, worktreesDirectoryName, true)
	if err != nil {
		_ = root.Close()
		return nil, err
	}
	parentInfo, err := parent.Stat(".")
	if err != nil || !parentInfo.IsDir() {
		_ = parent.Close()
		_ = root.Close()
		if err != nil {
			return nil, err
		}
		return nil, fmt.Errorf("%w：%s 不是目录", errUnsafeWorktreeLocation, worktreesDirectoryName)
	}
	if target, err := openVerifiedWorktreeDirectory(parent, name, false); err == nil {
		_ = target.Close()
	} else if !errors.Is(err, fs.ErrNotExist) {
		_ = parent.Close()
		_ = root.Close()
		return nil, err
	}
	return &worktreeLocationGuard{
		repository:     root,
		repositoryInfo: repositoryInfo,
		parent:         parent,
		parentInfo:     parentInfo,
		name:           name,
	}, nil
}

func (g *worktreeLocationGuard) verify() error {
	root, err := os.OpenRoot(g.repository.Name())
	if err != nil {
		return fmt.Errorf("%w：无法重新打开仓库（%v）", errUnsafeWorktreeLocation, err)
	}
	defer root.Close()
	repositoryInfo, err := root.Stat(".")
	if err != nil || !repositoryInfo.IsDir() || !os.SameFile(g.repositoryInfo, repositoryInfo) {
		return fmt.Errorf("%w：仓库路径在创建期间发生变化", errUnsafeWorktreeLocation)
	}
	parent, err := openVerifiedWorktreeDirectory(root, worktreesDirectoryName, false)
	if errors.Is(err, fs.ErrNotExist) {
		return fmt.Errorf("%w：%s 在创建期间被移除", errUnsafeWorktreeLocation, worktreesDirectoryName)
	}
	if err != nil {
		return err
	}
	defer parent.Close()
	parentInfo, err := parent.Stat(".")
	if err != nil || !parentInfo.IsDir() || !os.SameFile(g.parentInfo, parentInfo) {
		return fmt.Errorf("%w：%s 在创建期间被替换", errUnsafeWorktreeLocation, worktreesDirectoryName)
	}
	target, err := openVerifiedWorktreeDirectory(parent, g.name, false)
	if errors.Is(err, fs.ErrNotExist) {
		return fmt.Errorf("%w：Git 未在仓库内创建 %s", errUnsafeWorktreeLocation, g.name)
	}
	if err != nil {
		return err
	}
	return target.Close()
}
