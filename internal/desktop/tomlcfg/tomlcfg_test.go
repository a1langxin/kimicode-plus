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

func clearConfigTOMLTestHooks() {
	AtomicSwapFn = AtomicSwapInDir
	TestBeforeAtomicSwapHook = nil
	TestBeforeSwapBackHook = nil
	TestBeforeConfigTOMLVerifyHook = nil
	TestBeforeConfigTOMLRenameHook = nil
}

func resetConfigTOMLTestHooks(t *testing.T) {
	t.Helper()
	clearConfigTOMLTestHooks()
	t.Cleanup(clearConfigTOMLTestHooks)
}

func assertNoConfigTOMLTempFiles(t *testing.T, dir string) {
	t.Helper()
	entries, err := os.ReadDir(dir)
	if err != nil {
		t.Fatal(err)
	}
	for _, entry := range entries {
		if strings.HasPrefix(entry.Name(), ".config.toml.ekd-") {
			t.Fatalf("temporary config.toml file left behind: %s", entry.Name())
		}
	}
}

func openFileInfo(path string) (os.FileInfo, error) {
	file, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer file.Close()
	return file.Stat()
}

func TestConfigTOMLFallbackRevalidatesBeforeRenameAndKeepsRollback(t *testing.T) {
	resetConfigTOMLTestHooks(t)
	orig := []byte("default_model = \"main/primary\"\n")
	replacement := []byte("default_model = \"changed\"\n")
	thirdParty := append(append([]byte(nil), orig...), []byte("\n[providers.other]\ntype = \"openai\"\n")...)

	setup := func(t *testing.T) (string, string, *os.Root) {
		t.Helper()
		dir := t.TempDir()
		cfgPath := filepath.Join(dir, "config.toml")
		if err := os.WriteFile(cfgPath, orig, 0o600); err != nil {
			t.Fatal(err)
		}
		root, err := OpenSafeKimiHomeRoot(dir)
		if err != nil {
			t.Fatal(err)
		}
		t.Cleanup(func() { _ = root.Close() })
		return dir, cfgPath, root
	}

	t.Run("requires-a-verifiable-replacement", func(t *testing.T) {
		resetConfigTOMLTestHooks(t)
		dir, cfgPath, root := setup(t)
		AtomicSwapFn = func(string, string, string) error { return ErrAtomicSwapUnsupported }
		writeErr := WriteSafeConfigTOMLAtomicIfUnchanged(root, orig, replacement)
		want := replacement
		if runtime.GOOS == "windows" {
			if writeErr != nil {
				t.Fatalf("verified fallback write failed: %v", writeErr)
			}
		} else {
			if !errors.Is(writeErr, ErrAtomicSwapUnsupported) {
				t.Fatalf("want refusal when swap is unavailable, got %v", writeErr)
			}
			want = orig
		}
		got, err := os.ReadFile(cfgPath)
		if err != nil || !bytes.Equal(got, want) {
			t.Fatalf("fallback write content mismatch: err=%v got=%q want=%q", err, got, want)
		}
		assertNoConfigTOMLTempFiles(t, dir)
	})

	t.Run("fallback-rechecks-original-bytes", func(t *testing.T) {
		resetConfigTOMLTestHooks(t)
		dir, cfgPath, root := setup(t)
		AtomicSwapFn = func(string, string, string) error { return ErrAtomicSwapUnsupported }
		TestBeforeAtomicSwapHook = func() {
			if err := os.WriteFile(cfgPath, thirdParty, 0o600); err != nil {
				t.Errorf("inject concurrent write: %v", err)
			}
		}
		err := WriteSafeConfigTOMLAtomicIfUnchanged(root, orig, replacement)
		if !errors.Is(err, ErrConfigTOMLChangedConcurrently) {
			t.Fatalf("err = %v, want ErrConfigTOMLChangedConcurrently", err)
		}
		got, readErr := os.ReadFile(cfgPath)
		if readErr != nil || !bytes.Equal(got, thirdParty) {
			t.Fatalf("concurrent write was overwritten: readErr=%v got=%q", readErr, got)
		}
		assertNoConfigTOMLTempFiles(t, dir)
	})

	t.Run("fallback-rechecks-identity-for-same-bytes-replacement", func(t *testing.T) {
		resetConfigTOMLTestHooks(t)
		dir, cfgPath, root := setup(t)
		AtomicSwapFn = func(string, string, string) error { return ErrAtomicSwapUnsupported }
		var replacementInfo os.FileInfo
		TestBeforeAtomicSwapHook = func() {
			tmp := filepath.Join(dir, "third-party.tmp")
			if err := os.WriteFile(tmp, orig, 0o600); err != nil {
				t.Errorf("write replacement: %v", err)
				return
			}
			var idErr error
			replacementInfo, idErr = openFileInfo(tmp)
			if idErr != nil {
				t.Errorf("stat replacement via open handle: %v", idErr)
				return
			}
			// Windows 上 MoveFileEx 替换被当前写入器打开的 config.toml 会返回
			// Access is denied；用 os.Root.Rename 模拟有效的原子目录项替换。
			otherRoot, err := os.OpenRoot(dir)
			if err != nil {
				t.Errorf("open third-party root: %v", err)
				return
			}
			defer otherRoot.Close()
			if err := otherRoot.Rename("third-party.tmp", "config.toml"); err != nil {
				t.Errorf("replace config.toml: %v", err)
			}
		}
		err := WriteSafeConfigTOMLAtomicIfUnchanged(root, orig, replacement)
		if !errors.Is(err, ErrConfigTOMLChangedConcurrently) {
			t.Fatalf("err = %v, want ErrConfigTOMLChangedConcurrently", err)
		}
		liveInfo, statErr := openFileInfo(cfgPath)
		if statErr != nil || replacementInfo == nil || !os.SameFile(replacementInfo, liveInfo) {
			t.Fatalf("same-bytes replacement inode was overwritten: statErr=%v", statErr)
		}
		assertNoConfigTOMLTempFiles(t, dir)
	})

	t.Run("locked-write-rechecks-temp-before-rename", func(t *testing.T) {
		resetConfigTOMLTestHooks(t)
		dir, cfgPath, root := setup(t)
		TestBeforeConfigTOMLVerifyHook = func() {
			entries, err := os.ReadDir(dir)
			if err != nil {
				t.Errorf("read dir: %v", err)
				return
			}
			for _, entry := range entries {
				if strings.HasPrefix(entry.Name(), ".config.toml.ekd-") {
					if err := os.WriteFile(filepath.Join(dir, entry.Name()), []byte("tampered\n"), 0o600); err != nil {
						t.Errorf("tamper temp file: %v", err)
					}
					return
				}
			}
			t.Error("temporary config.toml file not found")
		}
		err := WriteSafeConfigTOMLAtomic(root, replacement)
		if err == nil {
			t.Fatal("expected tampered temp file to be rejected")
		}
		got, readErr := os.ReadFile(cfgPath)
		if readErr != nil || !bytes.Equal(got, orig) {
			t.Fatalf("target was overwritten despite tampered temp: readErr=%v got=%q", readErr, got)
		}
		assertNoConfigTOMLTempFiles(t, dir)
	})

	t.Run("fallback-protects-write-between-verify-and-replacement", func(t *testing.T) {
		resetConfigTOMLTestHooks(t)
		dir, cfgPath, root := setup(t)
		AtomicSwapFn = func(string, string, string) error { return ErrAtomicSwapUnsupported }
		injected := false
		TestBeforeConfigTOMLRenameHook = func() {
			if injected {
				return
			}
			injected = true
			if err := os.WriteFile(cfgPath, thirdParty, 0o600); err != nil {
				t.Errorf("inject write before rename: %v", err)
			}
		}
		err := WriteSafeConfigTOMLAtomicIfUnchanged(root, orig, replacement)
		wantErr := ErrConfigTOMLChangedConcurrently
		if runtime.GOOS != "windows" {
			wantErr = ErrAtomicSwapUnsupported
		}
		if !injected || !errors.Is(err, wantErr) {
			t.Fatalf("injected = %v, err = %v, want %v", injected, err, wantErr)
		}
		got, readErr := os.ReadFile(cfgPath)
		if readErr != nil || !bytes.Equal(got, thirdParty) {
			t.Fatalf("concurrent write was lost: readErr=%v got=%q", readErr, got)
		}
		assertNoConfigTOMLTempFiles(t, dir)
	})

	t.Run("locked-write-rechecks-target-before-rename", func(t *testing.T) {
		resetConfigTOMLTestHooks(t)
		dir, cfgPath, root := setup(t)
		TestBeforeConfigTOMLVerifyHook = func() {
			if err := os.WriteFile(cfgPath, thirdParty, 0o600); err != nil {
				t.Errorf("inject concurrent write: %v", err)
			}
		}
		err := WriteSafeConfigTOMLAtomic(root, replacement)
		if !errors.Is(err, ErrConfigTOMLChangedConcurrently) {
			t.Fatalf("err = %v, want ErrConfigTOMLChangedConcurrently", err)
		}
		got, readErr := os.ReadFile(cfgPath)
		if readErr != nil || !bytes.Equal(got, thirdParty) {
			t.Fatalf("concurrent write was overwritten: readErr=%v got=%q", readErr, got)
		}
		assertNoConfigTOMLTempFiles(t, dir)
	})

	t.Run("locked-write-does-not-overwrite-newly-created-target", func(t *testing.T) {
		resetConfigTOMLTestHooks(t)
		dir := t.TempDir()
		cfgPath := filepath.Join(dir, "config.toml")
		root, err := OpenSafeKimiHomeRoot(dir)
		if err != nil {
			t.Fatal(err)
		}
		defer root.Close()
		TestBeforeConfigTOMLVerifyHook = func() {
			if err := os.WriteFile(cfgPath, thirdParty, 0o600); err != nil {
				t.Errorf("create target concurrently: %v", err)
			}
		}
		err = WriteSafeConfigTOMLAtomic(root, replacement)
		if !errors.Is(err, ErrConfigTOMLChangedConcurrently) {
			t.Fatalf("err = %v, want ErrConfigTOMLChangedConcurrently", err)
		}
		got, readErr := os.ReadFile(cfgPath)
		if readErr != nil || !bytes.Equal(got, thirdParty) {
			t.Fatalf("newly created target was overwritten: readErr=%v got=%q", readErr, got)
		}
		assertNoConfigTOMLTempFiles(t, dir)
	})
}
