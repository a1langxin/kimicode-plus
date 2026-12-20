package scheduler

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"time"

	"enhancedkimi/internal/platform"
)

const (
	schedulerGitHelperEnv   = "ENHANCED_KIMI_SCHEDULER_GIT_HELPER"
	schedulerGitMarkerEnv   = "ENHANCED_KIMI_SCHEDULER_GIT_MARKER"
	schedulerGitHelperMode  = "report"
	schedulerGitPipeHolder  = "pipe-holder"
	schedulerGitPipeChild   = "pipe-child"
	schedulerGitHook        = "fsmonitor"
	schedulerGitHelperLimit = 5 * time.Second
)

type schedulerGitHelperReport struct {
	Args []string          `json:"args"`
	Env  map[string]string `json:"env"`
}

func TestMain(m *testing.M) {
	if mode := os.Getenv(schedulerGitHelperEnv); mode != "" {
		os.Exit(runSchedulerGitTestHelper(mode))
	}
	os.Exit(m.Run())
}

func runSchedulerGitTestHelper(mode string) int {
	switch mode {
	case schedulerGitHelperMode:
		report := schedulerGitHelperReport{
			Args: append([]string(nil), os.Args[1:]...),
			Env:  map[string]string{},
		}
		for _, entry := range os.Environ() {
			key, value, ok := strings.Cut(entry, "=")
			if ok {
				report.Env[strings.ToUpper(key)] = value
			}
		}
		if err := json.NewEncoder(os.Stdout).Encode(report); err != nil {
			fmt.Fprintln(os.Stderr, err)
			return 2
		}
		return 0
	case schedulerGitPipeHolder:
		child := exec.Command(os.Args[0])
		child.Env = schedulerGitTestEnv(os.Environ(), schedulerGitHelperEnv, schedulerGitPipeChild)
		child.Stdout = os.Stdout
		child.Stderr = os.Stderr
		if err := child.Start(); err != nil {
			fmt.Fprintln(os.Stderr, err)
			return 2
		}
		time.Sleep(30 * time.Second)
		_ = child.Wait()
		return 0
	case schedulerGitPipeChild:
		deadline := time.Now().Add(schedulerGitHelperLimit)
		marker := os.Getenv(schedulerGitMarkerEnv)
		for time.Now().Before(deadline) {
			if marker != "" {
				if _, err := os.Stat(marker); err == nil {
					return 0
				}
			}
			time.Sleep(10 * time.Millisecond)
		}
		return 0
	case schedulerGitHook:
		if marker := os.Getenv(schedulerGitMarkerEnv); marker != "" {
			_ = os.WriteFile(marker, []byte("invoked"), 0o600)
		}
		return 1
	default:
		fmt.Fprintf(os.Stderr, "unknown scheduler git helper mode %q\n", mode)
		return 2
	}
}

func schedulerGitTestEnv(environ []string, key, value string) []string {
	out := make([]string, 0, len(environ)+1)
	for _, entry := range environ {
		entryKey, _, ok := strings.Cut(entry, "=")
		if ok && strings.EqualFold(entryKey, key) {
			continue
		}
		out = append(out, entry)
	}
	return append(out, key+"="+value)
}

func useSchedulerGitTestBinary(t *testing.T) {
	t.Helper()
	binary, err := filepath.Abs(os.Args[0])
	if err != nil {
		t.Fatal(err)
	}
	original := gitExecutables
	gitExecutables = []string{binary}
	t.Cleanup(func() {
		gitExecutables = original
	})
}

func TestGitCommandSanitizesEnvironmentAndDisablesHelpers(t *testing.T) {
	useSchedulerGitTestBinary(t)
	t.Setenv(schedulerGitHelperEnv, schedulerGitHelperMode)
	t.Setenv("KIMI_SCHEDULER_AUDIT_KEEP", "keep")

	polluted := map[string]string{
		"GIT_DIR":                         filepath.Join(t.TempDir(), "poison.git"),
		"GIT_WORK_TREE":                   t.TempDir(),
		"GIT_INDEX_FILE":                  filepath.Join(t.TempDir(), "index"),
		"GIT_OBJECT_DIRECTORY":            filepath.Join(t.TempDir(), "objects"),
		"GIT_COMMON_DIR":                  filepath.Join(t.TempDir(), "common"),
		"GIT_NAMESPACE":                   "poison",
		"GIT_CEILING_DIRECTORIES":         t.TempDir(),
		"GIT_DISCOVERY_ACROSS_FILESYSTEM": "1",
		"GIT_CONFIG_PARAMETERS":           "'core.fsmonitor'='poison'",
		"GIT_CONFIG_COUNT":                "1",
		"GIT_CONFIG_KEY_0":                "core.fsmonitor",
		"GIT_CONFIG_VALUE_0":              "poison",
		"GIT_OPTIONAL_LOCKS":              "1",
		"GIT_TERMINAL_PROMPT":             "1",
		"GIT_PAGER":                       "less",
		"GIT_ASKPASS":                     "poison-askpass",
		"LC_ALL":                          "zh_CN.UTF-8",
		"LANG":                            "zh_CN.UTF-8",
		"LANGUAGE":                        "zh_CN",
	}
	for key, value := range polluted {
		t.Setenv(key, value)
	}

	repo := t.TempDir()
	cmd, err := gitCommand(context.Background(), "-C", repo, "status", "--porcelain")
	if err != nil {
		t.Fatal(err)
	}
	if cmd.WaitDelay <= 0 {
		t.Fatalf("WaitDelay = %v, want a bounded positive delay", cmd.WaitDelay)
	}
	var stdout, stderr bytes.Buffer
	cmd.Stdout = &stdout
	cmd.Stderr = &stderr
	if err := platform.RunGit(cmd); err != nil {
		t.Fatalf("helper git failed: %v (%s)", err, stderr.String())
	}
	var report schedulerGitHelperReport
	if err := json.Unmarshal(stdout.Bytes(), &report); err != nil {
		t.Fatalf("decode helper report: %v (%s)", err, stdout.String())
	}

	for key := range polluted {
		if key == "GIT_OPTIONAL_LOCKS" || key == "GIT_TERMINAL_PROMPT" || key == "GIT_PAGER" || key == "LC_ALL" || key == "LANG" || key == "LANGUAGE" {
			continue
		}
		if value, exists := report.Env[strings.ToUpper(key)]; exists {
			t.Errorf("polluted environment variable %s=%q leaked to git", key, value)
		}
	}
	for key, want := range map[string]string{
		"KIMI_SCHEDULER_AUDIT_KEEP": "keep",
		"GIT_TERMINAL_PROMPT":       "0",
		"GIT_OPTIONAL_LOCKS":        "0",
		"GIT_PAGER":                 "cat",
		"LC_ALL":                    "C",
		"LANG":                      "C",
	} {
		if got := report.Env[strings.ToUpper(key)]; got != want {
			t.Errorf("%s = %q, want %q", key, got, want)
		}
	}
	for _, pair := range [][2]string{
		{"-c", "core.fsmonitor=false"},
		{"-c", "core.untrackedCache=false"},
		{"-c", "core.hooksPath="},
		{"-c", "core.pager=cat"},
		{"-c", "core.sshCommand=false"},
		{"-c", "core.editor=false"},
		{"-c", "core.askPass="},
		{"-c", "credential.helper="},
		{"-c", "diff.external="},
	} {
		if !schedulerGitHasArgPair(report.Args, pair[0], pair[1]) {
			t.Errorf("git args do not contain %q %q: %v", pair[0], pair[1], report.Args)
		}
	}
	if !slices.Contains(report.Args, "--no-optional-locks") {
		t.Errorf("git args do not disable optional locks: %v", report.Args)
	}
	wantTail := []string{"-C", repo, "status", "--porcelain"}
	if len(report.Args) < len(wantTail) || !slices.Equal(report.Args[len(report.Args)-len(wantTail):], wantTail) {
		t.Errorf("git args tail = %v, want %v", report.Args, wantTail)
	}
}

func schedulerGitHasArgPair(args []string, first, second string) bool {
	for idx := 0; idx+1 < len(args); idx++ {
		if args[idx] == first && args[idx+1] == second {
			return true
		}
	}
	return false
}

func TestGitCommandWaitDelayBoundsInheritedPipe(t *testing.T) {
	useSchedulerGitTestBinary(t)
	marker := filepath.Join(t.TempDir(), "stop-child")
	t.Setenv(schedulerGitHelperEnv, schedulerGitPipeHolder)
	t.Setenv(schedulerGitMarkerEnv, marker)

	ctx, cancel := context.WithTimeout(context.Background(), 150*time.Millisecond)
	defer cancel()
	cmd, err := gitCommand(ctx, "status")
	if err != nil {
		t.Fatal(err)
	}
	var stdout, stderr bytes.Buffer
	cmd.Stdout = &stdout
	cmd.Stderr = &stderr

	started := time.Now()
	runErr := platform.RunGit(cmd)
	elapsed := time.Since(started)
	if err := os.WriteFile(marker, []byte("stop"), 0o600); err != nil {
		t.Fatal(err)
	}
	if runErr == nil {
		t.Fatal("timed-out git helper unexpectedly succeeded")
	}
	if !errors.Is(ctx.Err(), context.DeadlineExceeded) {
		t.Fatalf("context error = %v, want deadline exceeded", ctx.Err())
	}
	if elapsed >= 2*time.Second {
		t.Fatalf("git command waited %v for a pipe held by an inherited child", elapsed)
	}
}

func TestCheckGitWorktreeIgnoresInheritedGitEnvironment(t *testing.T) {
	requireSchedulerGit(t)
	target := initSchedulerGitRepo(t)
	other := initSchedulerGitRepo(t)
	if err := os.WriteFile(filepath.Join(other, "dirty.txt"), []byte("other\n"), 0o600); err != nil {
		t.Fatal(err)
	}

	t.Setenv("GIT_DIR", filepath.Join(other, ".git"))
	t.Setenv("GIT_WORK_TREE", other)
	t.Setenv("GIT_INDEX_FILE", filepath.Join(other, ".git", "index"))
	t.Setenv("GIT_COMMON_DIR", filepath.Join(other, ".git"))
	t.Setenv("GIT_DISCOVERY_ACROSS_FILESYSTEM", "1")

	status := CheckGitWorktree(context.Background(), target)
	if !status.IsGitRepo || !status.Clean || status.Error != "" {
		t.Fatalf("clean target was polluted by another repository: %+v", status)
	}

	if err := os.WriteFile(filepath.Join(target, "dirty.txt"), []byte("target\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	status = CheckGitWorktree(context.Background(), target)
	if !status.IsGitRepo || status.Clean || status.DirtyCount != 1 || status.Error != "" {
		t.Fatalf("dirty target status = %+v, want exactly one dirty entry", status)
	}
}

func TestCheckGitWorktreeLeavesIndexLockUntouched(t *testing.T) {
	requireSchedulerGit(t)
	repo := initSchedulerGitRepo(t)
	lockPath := filepath.Join(repo, ".git", "index.lock")
	if err := os.WriteFile(lockPath, nil, 0o600); err != nil {
		t.Fatal(err)
	}

	status := CheckGitWorktree(context.Background(), repo)
	if !status.IsGitRepo || !status.Clean || status.Error != "" {
		t.Fatalf("status with an existing index lock = %+v, want clean repo", status)
	}
	if _, err := os.Stat(lockPath); err != nil {
		t.Fatalf("git preflight removed an existing index lock: %v", err)
	}
}

func TestCheckGitWorktreeDisablesFsmonitor(t *testing.T) {
	requireSchedulerGit(t)
	repo := initSchedulerGitRepo(t)
	marker := filepath.Join(t.TempDir(), "fsmonitor-invoked")
	hook, err := filepath.Abs(os.Args[0])
	if err != nil {
		t.Fatal(err)
	}
	hook = filepath.ToSlash(hook)
	if strings.ContainsAny(hook, " \t") {
		hook = `"` + hook + `"`
	}
	runSchedulerTestGit(t, repo, "config", "core.fsmonitor", hook)
	t.Setenv(schedulerGitHelperEnv, schedulerGitHook)
	t.Setenv(schedulerGitMarkerEnv, marker)

	status := CheckGitWorktree(context.Background(), repo)
	if !status.IsGitRepo || !status.Clean || status.Error != "" {
		t.Fatalf("fsmonitor fixture status = %+v, want clean repo", status)
	}
	if _, err := os.Stat(marker); err == nil {
		t.Fatal("repository fsmonitor hook was invoked during preflight")
	}
}

func requireSchedulerGit(t *testing.T) {
	t.Helper()
	if _, err := exec.LookPath("git"); err != nil {
		t.Skip("git binary not found")
	}
}

func initSchedulerGitRepo(t *testing.T) string {
	t.Helper()
	repo := t.TempDir()
	runSchedulerTestGit(t, repo, "init", "-q")
	runSchedulerTestGit(t, repo, "config", "user.email", "scheduler-test@example.invalid")
	runSchedulerTestGit(t, repo, "config", "user.name", "Scheduler Test")
	runSchedulerTestGit(t, repo, "config", "core.autocrlf", "false")
	if err := os.WriteFile(filepath.Join(repo, "clean.txt"), []byte("clean\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	runSchedulerTestGit(t, repo, "add", "clean.txt")
	runSchedulerTestGit(t, repo, "-c", "commit.gpgsign=false", "commit", "-qm", "init")
	return repo
}

func runSchedulerTestGit(t *testing.T, repo string, args ...string) {
	t.Helper()
	commandArgs := append([]string{"-C", repo}, args...)
	cmd := platform.BackgroundCommand(t.Context(), platform.GitExecutable(), commandArgs...)
	cmd.Env = append(platform.GitEnvironment(), "GIT_CONFIG_GLOBAL="+os.DevNull, "GIT_CONFIG_NOSYSTEM=1", "GIT_ATTR_NOSYSTEM=1")
	out, err := cmd.CombinedOutput()
	if err != nil {
		t.Fatalf("git %v failed: %v (%s)", args, err, string(out))
	}
}

func TestCheckGitWorktreeRefusesExternalFilters(t *testing.T) {
	requireSchedulerGit(t)
	repo := initSchedulerGitRepo(t)
	runSchedulerTestGit(t, repo, "config", "filter.example.process", "false")
	status := CheckGitWorktree(t.Context(), repo)
	if !status.IsGitRepo || status.Clean || !strings.Contains(status.Error, "过滤器") {
		t.Fatalf("scheduler must fail closed for external filters: %+v", status)
	}
}
