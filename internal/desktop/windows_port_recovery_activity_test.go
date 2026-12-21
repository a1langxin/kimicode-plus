package desktop

import (
	"context"
	"errors"
	"net/http"
	"sync/atomic"
	"testing"
	"time"
)

func TestWindowsPortRecoverySubmissionRace(t *testing.T) {
	for _, reason := range []string{"scheduled prompt", "pending prompt", "new activity", "desktop input", "same process", "different process"} {
		t.Run(reason, func(t *testing.T) {
			cfg := AttachConfig{DataDir: t.TempDir(), KimiHome: t.TempDir(), Executable: "test-core.exe"}
			proc := WindowsProcessInfo{PID: 456, Started: "2026-01-01T10:00:00.123400Z"}
			s := &NativeService{ctx: t.Context(), kap: NewKAPClient(cfg.KimiHome)}
			var posts atomic.Int32
			entered, release, done := make(chan struct{}), make(chan struct{}), make(chan error, 1)
			server := kapServer(t, func(w http.ResponseWriter, r *http.Request) {
				if r.Method != http.MethodPost {
					t.Errorf("unexpected request: %s", r.Method)
				}
				if posts.Add(1) == 1 && reason == "pending prompt" {
					close(entered)
					<-release
				}
				writeNativeTestEnvelope(w, map[string]string{"user_message_id": "test"})
			})
			s.kap.base, s.kap.token = server.URL, "test-token"
			post := func() error {
				_, err := s.kap.Request(t.Context(), http.MethodPost, "/sessions/test/prompts", map[string]any{"content": "test"})
				return err
			}
			checks, quits := 0, 0
			ops := windowsPortRecoveryOps{
				owner: func(context.Context, int) (windowsAttachTarget, string, error) {
					return windowsAttachTarget{PID: 777, Started: "owner"}, "test.exe", nil
				},
				lastInput: func() (uint32, error) {
					if reason == "desktop input" && checks == 2 {
						return 11, nil
					}
					return 12, nil
				},
				idle: func(_ context.Context, _ string, _ int, input *windowsInputGuard) (time.Time, error) {
					if input != nil {
						if err := input.capture(); err != nil {
							t.Fatal(err)
						}
					}
					checks++
					if reason == "new activity" && checks > 1 {
						return time.Time{}, errReopenSessionsBusy
					}
					return time.Now(), nil
				},
				validate: func(context.Context, WindowsProcessInfo) error {
					if reason == "scheduled prompt" && posts.Load() == 0 {
						if err := post(); err != nil {
							t.Fatalf("prompt did not win: %v", err)
						}
					}
					return nil
				},
				quit: func(WindowsProcessInfo) error {
					quits++
					if native, ok := errors.AsType[*NativeError](post()); !ok || native.Code != "HOST_REOPENING" {
						t.Error("POST was not excluded during shutdown")
					}
					return errors.New("test quit failure")
				},
			}
			step := func() { s.resolvePortConflict(t.Context(), cfg, proc, ops) }
			step()
			if reason == "pending prompt" {
				go func() { done <- post() }()
				select {
				case <-entered:
				case <-time.After(3 * time.Second):
					close(release)
					t.Fatal("POST not received")
				}
			}
			step()
			if reason == "pending prompt" {
				close(release)
				if err := <-done; err != nil {
					t.Fatal(err)
				}
			}
			switch reason {
			case "same process":
				proc.Started = "2026-01-01T10:00:00.1234Z"
				step()
				step()
				if quits != 1 {
					t.Fatalf("same process asked to exit %d times", quits)
				}
				if err := recordWindowsAttachFailure(cfg.DataDir, proc, errWindowsInspectorBusy); err != nil {
					t.Fatal(err)
				}
				report := s.portRecoveryReport(map[string]any{"pid": proc.PID, "attachState": "failed"}, ReadAttachState(cfg.DataDir), true)
				if report.State != "failed" || report.Reason == "" {
					t.Fatalf("lost shutdown failure: %+v", report)
				}
				if err := post(); err != nil || posts.Load() != 1 {
					t.Fatalf("session writes not restored: %v", err)
				}
			case "different process":
				for _, pid := range []int{456, 789} {
					report := s.portRecoveryReport(map[string]any{"pid": pid, "attachState": "failed"}, map[string]any{"hostStarted": "later"}, true)
					if report.State != "previous" {
						t.Fatalf("unrelated failure shown: %+v", report)
					}
				}
			default:
				want := "busy"
				if reason == "desktop input" {
					want = "unknown"
				}
				if quits != 0 || s.portRecovery.State != want || ReadAttachState(cfg.DataDir)["status"] == "reopening" {
					t.Fatalf("activity ignored: quits=%d report=%+v", quits, s.portRecovery)
				}
			}
		})
	}
}
