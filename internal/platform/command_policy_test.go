package platform

import (
	"go/ast"
	"go/build"
	"go/parser"
	"go/token"
	"io/fs"
	"path/filepath"
	"strings"
	"testing"
)

func TestWindowsCommandLaunchSites(t *testing.T) {
	target := build.Default
	target.GOOS, target.GOARCH, target.CgoEnabled = "windows", "amd64", false
	// These launches manage their own process flags or cannot run on Windows.
	exceptions := map[string]bool{
		"internal/platform/command_windows.go:BackgroundCommand":                 true,
		"internal/extbridge/trust_windows.go:certutilCommand":                    true,
		"internal/desktop/cdp_platform_windows.go:windowsSpawnInspectable":       true,
		"internal/updater/process_windows.go:cleanupSupervisor":                  true,
		"internal/updater/supervisor.go:startSupervisor":                         true,
		"internal/updater/supervisor.go:startCore":                               true,
		"internal/desktop/accounts_preflight.go:detectRunningKimiCLIWithOptions": true,
		"internal/desktop/cdp.go:darwinPS":                                       true,
		"internal/desktop/cdp.go:inspectorPortOwner":                             true,
		"internal/desktop/launch_agent.go:loaded":                                true,
		"internal/desktop/launch_agent.go:bootstrap":                             true,
		"internal/desktop/launch_agent.go:bootout":                               true,
		"internal/desktop/launch_agent.go:loadedLaunchProgram":                   true,
		"internal/kctmigration/service.go:realSystem":                            true,
	}
	source := filepath.Join("..", "..")
	for _, dir := range []string{"internal", "cmd", "plugins"} {
		err := filepath.WalkDir(filepath.Join(source, dir), func(path string, entry fs.DirEntry, err error) error {
			if err != nil {
				return err
			}
			if entry.IsDir() || !strings.HasSuffix(path, ".go") || strings.HasSuffix(path, "_test.go") {
				return nil
			}
			if ok, err := target.MatchFile(filepath.Dir(path), entry.Name()); err != nil || !ok {
				return err
			}
			files := token.NewFileSet()
			file, err := parser.ParseFile(files, path, nil, parser.ImportsOnly)
			if err != nil {
				return err
			}
			name := ""
			for _, imp := range file.Imports {
				if imp.Path.Value == `"os/exec"` {
					name = "exec"
					if imp.Name != nil {
						name = imp.Name.Name
					}
				}
			}
			if name == "" {
				return nil
			}
			file, err = parser.ParseFile(files, path, nil, parser.SkipObjectResolution)
			if err != nil {
				return err
			}
			rel, err := filepath.Rel(source, path)
			if err != nil {
				return err
			}
			for _, decl := range file.Decls {
				if fn, ok := decl.(*ast.FuncDecl); ok && exceptions[filepath.ToSlash(rel)+":"+fn.Name.Name] {
					continue
				}
				ast.Inspect(decl, func(n ast.Node) bool {
					s, ok := n.(*ast.SelectorExpr)
					if !ok || s.Sel.Name != "Command" && s.Sel.Name != "CommandContext" {
						return true
					}
					if id, ok := s.X.(*ast.Ident); ok && id.Name == name {
						t.Errorf("%s: use platform.BackgroundCommand for Windows background work", files.Position(s.Pos()))
					}
					return true
				})
			}
			return nil
		})
		if err != nil {
			t.Fatal(err)
		}
	}
}
