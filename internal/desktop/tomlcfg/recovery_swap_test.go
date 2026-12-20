//go:build linux || darwin

package tomlcfg

import (
	"bytes"
	"errors"
	"testing"
)

func TestRecoveryPreservesLastMinuteConfigEdits(t *testing.T) {
	old := []byte("default_model = 'overwritten'\n")
	pending := []byte("default_model = 'recovery'\n")
	newer := []byte("default_model = 'newer'\n")
	for _, mode := range []string{"in-place", "replace", "swap-unsupported"} {
		t.Run(mode, func(t *testing.T) {
			resetConfigTOMLTestHooks(t)
			_, _, root := setupConfigTOMLFile(t, old)
			name, err := persistConfigTOMLRecovery(root, old, pending)
			if err != nil {
				t.Fatal(err)
			}
			if mode == "swap-unsupported" {
				AtomicSwapFn = func(string, string, string) error { return ErrAtomicSwapUnsupported }
			}
			injected := false
			TestBeforeAtomicSwapHook = func() {
				if injected || mode == "swap-unsupported" {
					return
				}
				injected = true
				if mode == "in-place" {
					if err := root.WriteFile("config.toml", newer, 0o600); err != nil {
						t.Fatal(err)
					}
					return
				}
				if err := root.WriteFile("other.tmp", newer, 0o600); err != nil {
					t.Fatal(err)
				}
				if err := root.Rename("other.tmp", "config.toml"); err != nil {
					t.Fatal(err)
				}
			}
			err = WriteSafeConfigTOMLAtomicIfUnchanged(root, old, []byte("default_model = 'proposed'\n"))
			if !errors.Is(err, ErrConfigTOMLChangedConcurrently) {
				t.Fatalf("want conflict, got %v", err)
			}
			want := newer
			if mode == "swap-unsupported" {
				want = old
			} else if !injected {
				t.Fatal("concurrent write injection did not fire")
			}
			if got, err := ReadSafeConfigTOML(root); err != nil || !bytes.Equal(got, want) {
				t.Errorf("live config = %q, want %q (err: %v)", got, want, err)
			}
			if got, err := root.ReadFile(name); err != nil || !bytes.Equal(got, pending) {
				t.Errorf("pending backup = %q, want %q (err: %v)", got, pending, err)
			}
		})
	}
}
