package plugins

import (
	"bytes"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"path/filepath"
	"strings"
	"testing"

	"enhancedkimi/internal/storage"
	bundle "enhancedkimi/plugins"
)

func TestBundledMonitorServesThreeRevisionBoundAssets(t *testing.T) {
	const id = "kimicode-plus.monitor"
	files, err := bundle.BundledPlugins()
	if err != nil {
		t.Fatal(err)
	}
	root := t.TempDir()
	db, err := storage.Open(filepath.Join(root, "plugins.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	mgr, err := New(db, func() bool { return false }, WithDataDir(root), WithHostVersion("1.3.7"),
		WithBundled(bundle.BundledPlugins), WithOfficialSets(bundle.OfficialDigestSets),
		WithUpdater(UpdateOptions{CoreVersion: "0.2.28+local.8"}))
	if err != nil {
		t.Fatal(err)
	}
	defer mgr.Close()
	if err := mgr.ReleaseBundled(t.Context(), files); err != nil {
		t.Fatal(err)
	}
	item, err := mgr.Enable(t.Context(), id)
	if err != nil || item.Version != "1.1.11" {
		t.Fatalf("enable Monitor: %+v, %v", item, err)
	}
	mux := http.NewServeMux()
	mgr.Register(mux)
	query := url.Values{
		"version": {item.Version}, "updatedAt": {item.UpdatedAt},
		"capabilities": {strings.Join(item.Capabilities, ",")},
	}
	read := func(path, revision string) *httptest.ResponseRecorder {
		result := httptest.NewRecorder()
		mux.ServeHTTP(result, httptest.NewRequest(http.MethodGet, APIPrefix+"/plugins/"+id+"/assets/"+path+"?"+revision, nil))
		return result
	}
	assets := []string{"assets/rive/rive.js", "assets/rive/rive.wasm", "assets/rive/kimi_avatar_web-PnsTWI-X.riv"}
	for _, asset := range assets {
		response := read(asset, query.Encode())
		if response.Code != http.StatusOK {
			t.Fatalf("%s: HTTP %d %s", asset, response.Code, response.Body.String())
		}
		var body struct {
			Path, Source, Encoding, Version, UpdatedAt string
			Capabilities                               []string
		}
		if err := json.Unmarshal(response.Body.Bytes(), &body); err != nil {
			t.Fatal(err)
		}
		data := []byte(body.Source)
		if body.Encoding == "base64" {
			data, err = base64.StdEncoding.DecodeString(body.Source)
			if err != nil {
				t.Fatal(err)
			}
		}
		if len(data) == 0 || !bytes.Equal(data, files[id][asset]) || body.Path != asset || body.Version != item.Version ||
			body.UpdatedAt != item.UpdatedAt || strings.Join(body.Capabilities, ",") != query.Get("capabilities") {
			t.Fatalf("%s: HTTP asset differs from the active embedded revision", asset)
		}
	}
	query.Set("version", "1.1.9")
	if response := read(assets[0], query.Encode()); response.Code != http.StatusConflict || !strings.Contains(response.Body.String(), "PLUGIN_REVISION_MISMATCH") {
		t.Fatalf("stale revision: HTTP %d %s", response.Code, response.Body.String())
	}
	if err := mgr.Disable(t.Context(), id); err != nil {
		t.Fatal(err)
	}
	if response := read(assets[0], ""); response.Code != http.StatusConflict || !strings.Contains(response.Body.String(), "PLUGIN_DISABLED") {
		t.Fatalf("disabled: HTTP %d %s", response.Code, response.Body.String())
	}
}
