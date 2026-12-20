package plugins

import (
	"bytes"
	"context"
	"errors"
	"io"
	"os"
	"os/exec"
	"runtime"
	"strings"
	"time"

	"enhancedkimi/internal/platform"
)

type limitedBytesBuffer struct {
	buf bytes.Buffer
	max int
}

func (l *limitedBytesBuffer) String() string {
	return l.buf.String()
}

func (l *limitedBytesBuffer) Write(p []byte) (int, error) {
	if l.max > 0 && l.buf.Len() < l.max {
		remain := l.max - l.buf.Len()
		if len(p) > remain {
			_, _ = l.buf.Write(p[:remain])
		} else {
			_, _ = l.buf.Write(p)
		}
	}
	return len(p), nil
}

func sanitizedGitEnv() []string {
	allow := map[string]bool{
		"PATH":       true,
		"HOME":       true,
		"USER":       true,
		"LOGNAME":    true,
		"SYSTEMROOT": true,
		"WINDIR":     true,
		"COMSPEC":    true,
		"TMPDIR":     true,
		"TEMP":       true,
		"TMP":        true,
		"LC_CTYPE":   true,
	}
	env := make([]string, 0, len(allow)+6)
	for _, entry := range os.Environ() {
		key, _, ok := strings.Cut(entry, "=")
		if !ok {
			continue
		}
		if allow[strings.ToUpper(key)] {
			env = append(env, entry)
		}
	}
	env = append(env,
		// isNotAGitRepoError matches the untranslated diagnostic.
		"LC_ALL=C", "LANG=C",
		"GIT_TERMINAL_PROMPT=0",
		"GIT_CONFIG_NOSYSTEM=1",
		"GIT_CONFIG_GLOBAL="+os.DevNull,
		"GIT_OPTIONAL_LOCKS=0",
		"GIT_ALLOW_PROTOCOL=",
		// attributes come from repo .gitattributes and can name external filter
		// programs; the repo copy stays reachable so this switch alone is not
		// enough, which is why the status command also neutralizes the named
		// filters it declares (see gitConfigNeutralizingArgs).
		"GIT_ATTR_NOSYSTEM=1",
	)
	return env
}

// gitBaseSafetyArgs are the switches every git invocation gets, whatever it
// reads. They close the machine-wide and repo-reachable external-program hooks
// that do not depend on the repo config: fsmonitor daemons, hook scripts,
// diff.external, pager/editor/askpass helpers and the attributes file lookup.
// Repo-config-declared filters and textconv drivers are unreachable in a
// different way: the shadow-dir status run below never reads the real config
// at all.
func gitBaseSafetyArgs(nullPath string) []string {
	args := []string{
		"-c", "core.fsmonitor=false",
		"-c", "core.untrackedCache=false",
		"-c", "core.hooksPath=",
		"-c", "core.pager=cat",
		"-c", "core.sshCommand=false",
		"-c", "core.editor=false",
		"-c", "core.askPass=",
		"-c", "diff.external=",
		"-c", "diff.noprefix=true",
		"-c", "status.submoduleSummary=false",
		"-c", "status.showUntrackedFiles=normal",
		"-c", "credential.helper=",
		"-c", "core.attributesFile=" + nullPath,
	}
	if runtime.GOOS == "windows" {
		// The sanitized environment omits the Git for Windows system setting.
		args = append(args, "-c", "core.longpaths=true")
	}
	return args
}

type gitCommandError struct {
	err    error
	stderr string
}

func (e *gitCommandError) Error() string {
	if e == nil || e.err == nil {
		return ""
	}
	return e.err.Error()
}

func (e *gitCommandError) Unwrap() error {
	if e == nil {
		return nil
	}
	return e.err
}

func isNotAGitRepoError(err error) bool {
	var gErr *gitCommandError
	if !errors.As(err, &gErr) {
		return false
	}
	var exitErr *exec.ExitError
	if !errors.As(gErr.err, &exitErr) || exitErr.ExitCode() != 128 {
		return false
	}
	return strings.Contains(strings.ToLower(gErr.stderr), "not a git repository")
}

func runGitCommandBounded(callCtx context.Context, cancel context.CancelFunc, cmd *exec.Cmd, maxStdout int) (string, bool, error) {
	stderr := &limitedBytesBuffer{max: workspaceMaxGitStderrBytes}
	cmd.Stderr = stderr
	stdoutPipe, err := cmd.StdoutPipe()
	if err != nil {
		return "", false, err
	}
	closeTree, err := platform.StartGit(cmd)
	if err != nil {
		_ = stdoutPipe.Close()
		return "", false, err
	}
	defer closeTree()
	if maxStdout <= 0 {
		maxStdout = workspaceMaxGitStdoutBytes
	}
	type pipeReadResult struct {
		out       string
		truncated bool
		err       error
	}
	readCh := make(chan pipeReadResult, 1)
	go func() {
		var out bytes.Buffer
		buf := make([]byte, 16<<10)
		truncated := false
		var readErr error
		for {
			n, rErr := stdoutPipe.Read(buf)
			if n > 0 {
				remain := maxStdout - out.Len()
				if n > remain {
					if remain > 0 {
						_, _ = out.Write(buf[:remain])
					}
					truncated = true
					cancel()
					_ = stdoutPipe.Close()
					break
				}
				_, _ = out.Write(buf[:n])
			}
			if rErr != nil {
				if rErr != io.EOF {
					readErr = rErr
				}
				break
			}
		}
		readCh <- pipeReadResult{out: out.String(), truncated: truncated, err: readErr}
	}()

	var res pipeReadResult
	select {
	case res = <-readCh:
	case <-callCtx.Done():
		_ = cmd.Cancel()
		_ = stdoutPipe.Close()
		res = <-readCh
	}
	waitErr := cmd.Wait()
	if res.truncated {
		return res.out, true, nil
	}
	if res.err != nil {
		return "", false, res.err
	}
	if waitErr != nil {
		return "", false, &gitCommandError{err: waitErr, stderr: stderr.String()}
	}
	return res.out, false, nil
}

func runGitReadOnlyBounded(ctx context.Context, dir string, maxStdout int, args ...string) (string, bool, error) {
	callCtx, cancel := context.WithTimeout(ctx, workspaceGitTimeout)
	defer cancel()
	fullArgs := gitBaseSafetyArgs(os.DevNull)
	fullArgs = append(fullArgs,
		"--no-optional-locks",
		"--literal-pathspecs",
		"-C", dir,
	)
	fullArgs = append(fullArgs, args...)
	cmd := platform.BackgroundCommand(callCtx, platform.GitExecutable(), fullArgs...)
	cmd.WaitDelay = 500 * time.Millisecond
	cmd.Env = sanitizedGitEnv()
	return runGitCommandBounded(callCtx, cancel, cmd, maxStdout)
}

func runGitReadOnly(ctx context.Context, dir string, args ...string) (string, error) {
	out, _, err := runGitReadOnlyBounded(ctx, dir, workspaceMaxGitStdoutBytes, args...)
	return out, err
}
