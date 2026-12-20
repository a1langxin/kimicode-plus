package scheduler

import (
	"bytes"
	"context"
	"errors"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"
	"time"
)

func initSchedulerGitSubmoduleSource(t *testing.T, files map[string]string) string {
	t.Helper()
	repo := t.TempDir()
	runSchedulerTestGit(t, repo, "init", "-q")
	runSchedulerTestGit(t, repo, "config", "user.email", "scheduler-test@example.invalid")
	runSchedulerTestGit(t, repo, "config", "user.name", "Scheduler Test")
	runSchedulerTestGit(t, repo, "config", "core.autocrlf", "false")
	for name, content := range files {
		path := filepath.Join(repo, filepath.FromSlash(name))
		if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
			t.Fatal(err)
		}
		if err := os.WriteFile(path, []byte(content), 0o600); err != nil {
			t.Fatal(err)
		}
	}
	runSchedulerTestGit(t, repo, "add", "-A")
	runSchedulerTestGit(t, repo, "-c", "commit.gpgsign=false", "commit", "-qm", "init")
	return repo
}

func addSchedulerGitSubmodule(t *testing.T, repo, source, name string) string {
	t.Helper()
	runSchedulerTestGit(t, repo, "-c", "protocol.file.allow=always", "-c", "core.autocrlf=false", "submodule", "add", "-q", filepath.ToSlash(source), name)
	target := filepath.Join(repo, filepath.FromSlash(name))
	runSchedulerTestGit(t, target, "config", "core.autocrlf", "false")
	runSchedulerTestGit(t, repo, "add", "-A")
	runSchedulerTestGit(t, repo, "-c", "commit.gpgsign=false", "commit", "-qm", "add submodule "+name)
	return target
}

func TestCheckGitWorktreeRefusesSubmoduleFilterWithoutExecutingIt(t *testing.T) {
	requireSchedulerGit(t)
	repo := initSchedulerGitRepo(t)
	source := initSchedulerGitSubmoduleSource(t, map[string]string{
		".gitattributes": "*.txt filter=scheduler-evil\n",
		"tracked.txt":    "clean\n",
	})
	sub := addSchedulerGitSubmodule(t, repo, source, "sub")
	marker := filepath.Join(t.TempDir(), "submodule-filter-invoked")
	hook, err := filepath.Abs(os.Args[0])
	if err != nil {
		t.Fatal(err)
	}
	hook = filepath.ToSlash(hook)
	if strings.ContainsAny(hook, " \t") {
		hook = `"` + hook + `"`
	}
	runSchedulerTestGit(t, sub, "config", "filter.scheduler-evil.clean", hook)
	runSchedulerTestGit(t, sub, "config", "filter.scheduler-evil.required", "true")
	t.Setenv(schedulerGitHelperEnv, schedulerGitHook)
	t.Setenv(schedulerGitMarkerEnv, marker)

	if err := os.WriteFile(filepath.Join(sub, "tracked.txt"), []byte("dirty\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	future := time.Now().Add(2 * time.Minute)
	if err := os.Chtimes(filepath.Join(sub, "tracked.txt"), future, future); err != nil {
		t.Fatal(err)
	}

	status := CheckGitWorktree(context.Background(), repo)
	if !status.IsGitRepo || status.Clean || !strings.Contains(status.Error, "子模块") || !strings.Contains(status.Error, "过滤器") {
		t.Fatalf("submodule filter must fail closed with submodule context: %+v", status)
	}
	if _, err := os.Stat(marker); !errors.Is(err, os.ErrNotExist) {
		t.Fatalf("submodule filter was executed during preflight (stat err = %v)", err)
	}
}

func TestCheckGitWorktreeChecksSubmodulesFromRepositorySubdirectory(t *testing.T) {
	requireSchedulerGit(t)
	repo := initSchedulerGitRepo(t)
	source := initSchedulerGitSubmoduleSource(t, map[string]string{"tracked.txt": "clean\n"})
	sub := addSchedulerGitSubmodule(t, repo, source, "sub")
	workDir := filepath.Join(repo, "work")
	if err := os.MkdirAll(workDir, 0o700); err != nil {
		t.Fatal(err)
	}
	if err := os.WriteFile(filepath.Join(workDir, "note.txt"), []byte("ok\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	runSchedulerTestGit(t, repo, "add", "work")
	runSchedulerTestGit(t, repo, "-c", "commit.gpgsign=false", "commit", "-qm", "add work")

	status := CheckGitWorktree(context.Background(), workDir)
	if !status.IsGitRepo || !status.Clean || status.Error != "" {
		t.Fatalf("clean submodule should remain usable: %+v", status)
	}

	if err := os.WriteFile(filepath.Join(sub, "tracked.txt"), []byte("changed\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	status = CheckGitWorktree(context.Background(), workDir)
	if !status.IsGitRepo || status.Clean || status.DirtyCount == 0 || status.Error != "" {
		t.Fatalf("dirty submodule must block preflight from a repository subdirectory: %+v", status)
	}

	runSchedulerTestGit(t, sub, "checkout", "--", "tracked.txt")
	runSchedulerTestGit(t, sub, "config", "status.showUntrackedFiles", "no")
	if err := os.WriteFile(filepath.Join(sub, "untracked.txt"), []byte("new\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	status = CheckGitWorktree(context.Background(), workDir)
	if !status.IsGitRepo || status.Clean || status.DirtyCount == 0 {
		t.Fatalf("untracked submodule content must block preflight: %+v", status)
	}
}

func TestCheckGitWorktreeAllowsUninitializedEmptySubmodule(t *testing.T) {
	requireSchedulerGit(t)
	repo := initSchedulerGitRepo(t)
	source := initSchedulerGitSubmoduleSource(t, map[string]string{"tracked.txt": "clean\n"})
	sub := addSchedulerGitSubmodule(t, repo, source, "sub")
	if err := os.RemoveAll(sub); err != nil {
		t.Fatal(err)
	}
	if err := os.Mkdir(sub, 0o700); err != nil {
		t.Fatal(err)
	}

	status := CheckGitWorktree(context.Background(), repo)
	if !status.IsGitRepo || !status.Clean || status.Error != "" {
		t.Fatalf("empty uninitialized submodule should remain usable: %+v", status)
	}

	if err := os.WriteFile(filepath.Join(sub, "leftover.txt"), []byte("leftover\n"), 0o600); err != nil {
		t.Fatal(err)
	}
	status = CheckGitWorktree(context.Background(), repo)
	if !status.IsGitRepo || status.Clean || status.DirtyCount == 0 {
		t.Fatalf("non-empty uninitialized submodule must block preflight: %+v", status)
	}
}

func TestSchedulerGitlinkCollectorStreamsAndBoundsOutput(t *testing.T) {
	var collector schedulerGitlinkCollector
	for _, chunk := range []string{
		"100644 aaa 0\tlarge/path/one\x00",
		"160000 bbb 0\tsub/",
		"one\x00100644 ccc 0\tother\x00",
		"160000 ddd 0\tsub/two\x00",
	} {
		if n, err := collector.Write([]byte(chunk)); err != nil || n != len(chunk) {
			t.Fatalf("Write(%q) = %d, %v", chunk, n, err)
		}
	}
	if got, err := collector.result(); err != nil || !slices.Equal(got, []string{"sub/one", "sub/two"}) {
		t.Fatalf("collected gitlinks = %v, %v", got, err)
	}

	var oversized schedulerGitlinkCollector
	huge := bytes.Repeat([]byte("a"), schedulerMaxGitIndexRecordBytes+1)
	if _, err := oversized.Write(huge); err == nil {
		t.Fatal("oversized index record was accepted")
	}

	var truncated schedulerGitlinkCollector
	if _, err := truncated.Write([]byte("160000 bbb 0\tsub")); err != nil {
		t.Fatalf("unexpected write error: %v", err)
	}
	if _, err := truncated.result(); err == nil {
		t.Fatal("unterminated index record was accepted")
	}

	var many schedulerGitlinkCollector
	entry := []byte("160000 bbb 0\tsub\x00")
	var limitErr error
	for i := 0; i <= schedulerMaxGitlinks; i++ {
		if _, limitErr = many.Write(entry); limitErr != nil {
			if i != schedulerMaxGitlinks {
				t.Fatalf("unexpected error at gitlink %d: %v", i, limitErr)
			}
			break
		}
	}
	if limitErr == nil {
		t.Fatal("gitlink count limit was not enforced")
	}
}
