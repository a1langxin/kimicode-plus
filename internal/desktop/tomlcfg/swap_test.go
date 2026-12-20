package tomlcfg

import (
	"bytes"
	"errors"
	"os"
	"path/filepath"
	"runtime"
	"strings"
	"testing"
)

func TestConfigTOMLSwapConflictPreservesExternalWrites(t *testing.T) {
	resetConfigTOMLTestHooks(t)
	// 3. Fallback non-swap path (Windows / unsupported FS): in-place concurrent append
	// must NOT self-deadlock on flock, must return conflict, and must preserve appended bytes.
	t.Run("fallback-non-swap/in-place-append-no-deadlock", func(t *testing.T) {
		dir := t.TempDir()
		cfgPath := filepath.Join(dir, "config.toml")
		orig := []byte("default_model = \"main/primary\"\n")
		if err := os.WriteFile(cfgPath, orig, 0o600); err != nil {
			t.Fatal(err)
		}
		root, err := OpenSafeKimiHomeRoot(dir)
		if err != nil {
			t.Fatal(err)
		}
		defer root.Close()

		AtomicSwapFn = func(string, string, string) error { return ErrAtomicSwapUnsupported }
		appended := "\n[providers.other]\ntype = \"anthropic\"\n"
		TestBeforeAtomicSwapHook = func() {
			cur, rErr := os.ReadFile(cfgPath)
			if rErr == nil {
				_ = os.WriteFile(cfgPath, append(cur, []byte(appended)...), 0o600)
			}
		}
		defer func() {
			AtomicSwapFn = AtomicSwapInDir
			TestBeforeAtomicSwapHook = nil
		}()

		err = WriteSafeConfigTOMLAtomicIfUnchanged(root, orig, []byte("default_model = \"changed\"\n"))
		if !errors.Is(err, ErrConfigTOMLChangedConcurrently) {
			t.Fatalf("fallback in-place append err = %v, want ErrConfigTOMLChangedConcurrently", err)
		}
		got, err := os.ReadFile(cfgPath)
		if err != nil {
			t.Fatal(err)
		}
		if !strings.Contains(string(got), "[providers.other]") {
			t.Fatalf("fallback path lost concurrent in-place append:\n%s", got)
		}
	})

	// 4. Fallback non-swap path: third-party atomic rename between pre-check and Rename
	// is caught by SameFile check right before Rename.
	t.Run("fallback-non-swap/atomic-rename-caught-by-samefile", func(t *testing.T) {
		dir := t.TempDir()
		cfgPath := filepath.Join(dir, "config.toml")
		orig := []byte("default_model = \"main/primary\"\n")
		if err := os.WriteFile(cfgPath, orig, 0o600); err != nil {
			t.Fatal(err)
		}
		root, err := OpenSafeKimiHomeRoot(dir)
		if err != nil {
			t.Fatal(err)
		}
		defer root.Close()

		AtomicSwapFn = func(string, string, string) error { return ErrAtomicSwapUnsupported }
		replacement := append(append([]byte(nil), orig...), []byte("\n[providers.atomic]\ntype = \"openai\"\n")...)
		var renameErr error
		TestBeforeAtomicSwapHook = func() {
			other := filepath.Join(dir, "thirdparty.tmp")
			if wErr := os.WriteFile(other, replacement, 0o600); wErr == nil {
				if otherRoot, oErr := os.OpenRoot(dir); oErr == nil {
					renameErr = otherRoot.Rename("thirdparty.tmp", "config.toml")
					_ = otherRoot.Close()
				} else {
					renameErr = os.Rename(other, cfgPath)
				}
				if renameErr != nil {
					_ = os.Remove(other)
				}
			}
		}
		defer func() {
			AtomicSwapFn = AtomicSwapInDir
			TestBeforeAtomicSwapHook = nil
		}()

		err = WriteSafeConfigTOMLAtomicIfUnchanged(root, orig, []byte("default_model = \"changed\"\n"))
		if renameErr != nil {
			t.Skipf("OS refused concurrent atomic rename while config.toml handle is open (target already protected): %v", renameErr)
		}
		if !errors.Is(err, ErrConfigTOMLChangedConcurrently) {
			t.Fatalf("fallback atomic-rename err = %v, want ErrConfigTOMLChangedConcurrently", err)
		}
		got, err := os.ReadFile(cfgPath)
		if err != nil {
			t.Fatal(err)
		}
		if !bytes.Equal(got, replacement) {
			t.Fatalf("fallback path overwrote concurrent atomic rename:\nwant:\n%s\ngot:\n%s", replacement, got)
		}
	})

	// 5. Fourth writer arrives between initial swap and conflict swap-back -> newer
	// fourth-party file (whether distinct bytes or same-bytes atomic replace with a new
	// inode) is preserved instead of being overwritten by stale data.
	t.Run("swap-conflict/fourth-writer-preserved", func(t *testing.T) {
		if runtime.GOOS != "darwin" && runtime.GOOS != "linux" {
			t.Skip("atomic directory-entry swap is only supported on Darwin and Linux")
		}
		dir := t.TempDir()
		cfgPath := filepath.Join(dir, "config.toml")
		orig := []byte("default_model = \"main/primary\"\n")
		if err := os.WriteFile(cfgPath, orig, 0o600); err != nil {
			t.Fatal(err)
		}
		root, err := OpenSafeKimiHomeRoot(dir)
		if err != nil {
			t.Fatal(err)
		}
		defer root.Close()

		data := []byte("default_model = \"changed\"\n")
		thirdParty := append(append([]byte(nil), orig...), []byte("\n[providers.third]\ntype = \"openai\"\n")...)
		var fourthInfo os.FileInfo
		TestBeforeAtomicSwapHook = func() {
			_ = os.WriteFile(cfgPath, thirdParty, 0o600)
		}
		TestBeforeSwapBackHook = func() {
			// Fourth party atomically replaces config.toml with the exact same bytes as
			// `data` (new inode); SameFile must detect the new inode and keep it.
			other := filepath.Join(dir, "fourth.tmp")
			if wErr := os.WriteFile(other, data, 0o600); wErr == nil {
				fourthInfo, _ = os.Lstat(other)
				_ = os.Rename(other, cfgPath)
			}
		}
		defer func() {
			TestBeforeAtomicSwapHook = nil
			TestBeforeSwapBackHook = nil
		}()

		err = WriteSafeConfigTOMLAtomicIfUnchanged(root, orig, data)
		if !errors.Is(err, ErrConfigTOMLChangedConcurrently) {
			t.Fatalf("fourth-writer swap err = %v, want ErrConfigTOMLChangedConcurrently", err)
		}
		got, err := os.ReadFile(cfgPath)
		if err != nil {
			t.Fatal(err)
		}
		if !bytes.Equal(got, data) {
			t.Fatalf("fourth-party same-bytes atomic replacement lost during conflict swap-back:\nwant:\n%s\ngot:\n%s", data, got)
		}
		liveInfo, err := os.Lstat(cfgPath)
		if err != nil || fourthInfo == nil || !os.SameFile(fourthInfo, liveInfo) {
			t.Fatalf("expected config.toml to keep the fourth-party inode, got err=%v", err)
		}
	})
}
