package server

import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"enhancedkimi/internal/security"
	"enhancedkimi/internal/storage"
)

func TestUpdateStartupIsManualEvenWithLegacyPreference(t *testing.T) {
	t.Setenv("EKD_UPDATE_REPO", "example/releases")
	t.Setenv("EKD_UPDATE_REQUIRE_SIGNATURE", "0")
	dir := t.TempDir()
	if err := os.WriteFile(filepath.Join(dir, "update-prefs.json"), []byte(`{"autoCheck":true}`), 0o600); err != nil {
		t.Fatal(err)
	}
	coreChecks := make(chan struct{}, 4)
	remote := httptest.NewTLSServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path == "/repos/example/releases/releases/latest" {
			coreChecks <- struct{}{}
			w.Header().Set("Content-Type", "application/json")
			fmt.Fprint(w, `{"tag_name":"v999.0.0"}`)
			return
		}
		http.NotFound(w, r)
	}))
	defer remote.Close()
	db, err := storage.Open(filepath.Join(dir, "core.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	guard := security.New("127.0.0.1:8321")
	app, err := NewWithNative(db, guard, false, "", NativeOptions{
		Home: t.TempDir(), DataDir: dir, EnableAutoUpdateCheck: true,
		UpdateAPIBaseURL: remote.URL, UpdateHTTPClient: remote.Client(),
		PluginUpdateReleaseBaseURL: remote.URL, PluginUpdateMirrorBaseURL: "off",
	})
	if err != nil {
		t.Fatal(err)
	}
	defer app.Close()

	select {
	case <-coreChecks:
		t.Fatal("the retired startup check contacted the core update source")
	case <-time.After(16 * time.Second):
	}

	req := httptest.NewRequest(http.MethodPost, "http://"+guard.Host()+"/enhance/v1/update/check", nil)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+guard.PairingToken())
	res := httptest.NewRecorder()
	app.Handler.ServeHTTP(res, req)
	if res.Code != http.StatusOK || !strings.Contains(res.Body.String(), `"latestVersion":"999.0.0"`) || len(coreChecks) != 1 {
		t.Fatalf("manual check: HTTP %d, requests=%d, %s", res.Code, len(coreChecks), res.Body)
	}
}
