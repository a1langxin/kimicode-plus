package desktop

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"

	"enhancedkimi/internal/registry"
	"enhancedkimi/internal/storage"
)

type noBgRefreshCatalog struct {
	*registry.Service
}

func (noBgRefreshCatalog) EnsureCatalogFresh(context.Context) {}

func TestProviderDiscoverModelsSavedProviderAndKeyNeverExposed(t *testing.T) {
	const secretKey = "sk-super-secret-do-not-leak-98765"
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.URL.Path != "/v1/models" {
			http.NotFound(w, r)
			return
		}
		if r.Header.Get("Authorization") != "Bearer "+secretKey {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		if r.Header.Get("X-Custom-Tenant") != "team-a" {
			w.WriteHeader(http.StatusForbidden)
			return
		}
		w.Write([]byte(`{
			"data": [
				{
					"id": "claude-sonnet-4-5-20250929",
					"display_name": "Claude Sonnet 4.5",
					"context_length": 200000,
					"max_output_tokens": 64000,
					"architecture": {"input_modalities": ["text", "image"]},
					"supported_parameters": ["tools", "reasoning"]
				},
				{
					"id": "group/kimi-k2.5"
				}
			]
		}`))
	}))
	defer upstream.Close()

	kapSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		switch {
		case r.Method == http.MethodGet && r.URL.Path == "/api/v1/providers/my-relay":
			writeNativeTestEnvelope(w, map[string]any{
				"id":             "my-relay",
				"type":           "openai",
				"base_url":       upstream.URL + "/v1",
				"api_key":        secretKey,
				"custom_headers": map[string]string{"X-Custom-Tenant": "team-a"},
			})
		case r.Method == http.MethodGet && r.URL.Path == "/api/v1/config":
			writeNativeTestEnvelope(w, map[string]any{
				"providers": map[string]any{
					"my-relay": map[string]any{
						"type":     "openai",
						"base_url": upstream.URL + "/v1",
					},
				},
				"models": map[string]any{
					"my-relay/group/kimi-k2.5": map[string]any{
						"provider":         "my-relay",
						"model":            "group/kimi-k2.5",
						"max_context_size": 262144,
					},
				},
			})
		default:
			http.NotFound(w, r)
		}
	}))
	defer kapSrv.Close()

	db, err := storage.Open(filepath.Join(t.TempDir(), "discover.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	reg, err := registry.New(db)
	if err != nil {
		t.Fatal(err)
	}
	kap := NewKAPClient("")
	kap.base, kap.token = kapSrv.URL, "synthetic"
	service, err := NewNativeService(db, kap, t.TempDir(), func() bool { return false })
	if err != nil {
		t.Fatal(err)
	}
	defer service.Close()
	service.UsePublicModelCatalog(noBgRefreshCatalog{reg})

	res, err := service.Action(context.Background(), "providers.discoverModels", json.RawMessage(`{"providerId":"my-relay"}`))
	if err != nil {
		t.Fatal(err)
	}
	raw, _ := json.Marshal(res)
	if strings.Contains(string(raw), secretKey) || strings.Contains(string(raw), "team-a") {
		t.Fatalf("discoverModels leaked secrets: %s", raw)
	}
	var parsed struct {
		Total  int `json:"total"`
		Models []struct {
			ID          string                         `json:"id"`
			DisplayName string                         `json:"displayName"`
			Existing    bool                           `json:"existing"`
			MatchLevel  string                         `json:"matchLevel"`
			SourceLabel string                         `json:"sourceLabel"`
			Suggestion  registry.ModelSuggestionDetail `json:"suggestion"`
		} `json:"models"`
	}
	if err := json.Unmarshal(raw, &parsed); err != nil {
		t.Fatal(err)
	}
	if parsed.Total != 2 || len(parsed.Models) != 2 {
		t.Fatalf("unexpected discover result: %s", raw)
	}
	// Existing models sort first.
	if !parsed.Models[0].Existing || parsed.Models[0].ID != "group/kimi-k2.5" {
		t.Fatalf("expected existing kimi-k2.5 first: %+v", parsed.Models)
	}
	if parsed.Models[1].ID != "claude-sonnet-4-5-20250929" || parsed.Models[1].MatchLevel != "L1_upstream" || parsed.Models[1].Suggestion.MaxContextSize != 200000 {
		t.Fatalf("expected L1 upstream metadata on claude: %+v", parsed.Models[1])
	}
	other := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		t.Error("saved connection sent a request to the replacement address")
		w.Write([]byte(`{"data":[]}`))
	}))
	defer other.Close()
	for _, extra := range []string{`,"baseUrl":"` + other.URL + `"`, `,"type":"gemini"`, `,"apiKey":"replacement"`, `,"customHeaders":{"X-Other":"replacement"}`} {
		_, err := service.Action(context.Background(), "providers.discoverModels", json.RawMessage(`{"providerId":"my-relay"`+extra+`}`))
		if err == nil || !strings.Contains(err.Error(), "原连接") || strings.Contains(err.Error(), secretKey) {
			t.Fatalf("invalid saved connection override result: %v", err)
		}
	}
}

func TestProviderDiscoverModelsAnthropicAndGeminiPaginationAndUnsavedForm(t *testing.T) {
	anthropicSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("x-api-key") != "ant-key" || r.Header.Get("anthropic-version") == "" {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		if r.URL.Query().Get("after_id") == "" {
			w.Write([]byte(`{"data":[{"id":"claude-opus-4-6","display_name":"Claude Opus 4.6"}],"has_more":true,"last_id":"claude-opus-4-6"}`))
			return
		}
		w.Write([]byte(`{"data":[{"id":"claude-opus-4-6"},{"id":"claude-sonnet-4-6","display_name":"Claude Sonnet 4.6"}],"has_more":false}`))
	}))
	defer anthropicSrv.Close()

	geminiSrv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("x-goog-api-key") != "gem-key" {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		if r.URL.Query().Get("pageToken") == "page-2" {
			w.Write([]byte(`{"models":[{"name":"models/gemini-2.5-pro"},{"name":"models/gemini-2.5-flash"}]}`))
			return
		}
		w.Write([]byte(`{
			"nextPageToken": "page-2",
			"models": [
				{
					"name": "models/gemini-2.5-pro",
					"displayName": "Gemini 2.5 Pro",
					"inputTokenLimit": 1048576,
					"outputTokenLimit": 65536,
					"supportedGenerationMethods": ["generateContent"]
				},
				{
					"name": "models/text-embedding-004",
					"displayName": "Embedding",
					"supportedGenerationMethods": ["embedContent"]
				}
			]
		}`))
	}))
	defer geminiSrv.Close()

	db, err := storage.Open(filepath.Join(t.TempDir(), "discover-proto.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	reg, _ := registry.New(db)
	service, err := NewNativeService(db, NewKAPClient(""), t.TempDir(), func() bool { return false })
	if err != nil {
		t.Fatal(err)
	}
	defer service.Close()
	service.UsePublicModelCatalog(noBgRefreshCatalog{reg})

	antRes, err := service.Action(context.Background(), "providers.discoverModels", json.RawMessage(`{
		"type": "anthropic",
		"baseUrl": "`+anthropicSrv.URL+`",
		"apiKey": "ant-key"
	}`))
	if err != nil {
		t.Fatal(err)
	}
	antMap := antRes.(map[string]any)
	if antMap["total"].(int) != 2 {
		t.Fatalf("anthropic paginated total = %v, want 2", antMap["total"])
	}

	gemRes, err := service.Action(context.Background(), "providers.discoverModels", json.RawMessage(`{
		"type": "gemini",
		"baseUrl": "`+geminiSrv.URL+`/v1beta",
		"apiKey": "gem-key"
	}`))
	if err != nil {
		t.Fatal(err)
	}
	rawGem, _ := json.Marshal(gemRes)
	if gemRes.(map[string]any)["total"].(int) != 2 || strings.Contains(string(rawGem), "text-embedding-004") || !strings.Contains(string(rawGem), "gemini-2.5-pro") || !strings.Contains(string(rawGem), "gemini-2.5-flash") || !strings.Contains(string(rawGem), "1048576") {
		t.Fatalf("gemini discovery mismatch: %s", rawGem)
	}
}

func TestProviderResolveModelPreviewSingleAndBatch(t *testing.T) {
	db, err := storage.Open(filepath.Join(t.TempDir(), "preview.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	reg, _ := registry.New(db)
	service, err := NewNativeService(db, NewKAPClient(""), t.TempDir(), func() bool { return false })
	if err != nil {
		t.Fatal(err)
	}
	defer service.Close()
	service.UsePublicModelCatalog(noBgRefreshCatalog{reg})

	single, err := service.Action(context.Background(), "providers.resolveModelPreview", json.RawMessage(`{
		"baseUrl": "https://relay.example.com/v1",
		"modelId": "anthropic/claude-sonnet-4-6"
	}`))
	if err != nil {
		t.Fatal(err)
	}
	rawSingle, _ := json.Marshal(single)
	if !strings.Contains(string(rawSingle), "Claude Sonnet 4.6") || !strings.Contains(string(rawSingle), "L4_family_heuristic") {
		t.Fatalf("single preview mismatch: %s", rawSingle)
	}

	batch, err := service.Action(context.Background(), "providers.resolveModelPreview", json.RawMessage(`{
		"models": ["deepseek-r1", "kimi-k2.5"]
	}`))
	if err != nil {
		t.Fatal(err)
	}
	rawBatch, _ := json.Marshal(batch)
	if !strings.Contains(string(rawBatch), "deepseek-r1") || !strings.Contains(string(rawBatch), "kimi-k2.5") {
		t.Fatalf("batch preview mismatch: %s", rawBatch)
	}

	models := make([]string, 501)
	for i := range models {
		models[i] = fmt.Sprintf("vendor-%d/claude-sonnet-4-6", i)
	}
	preview := func(ids []string) map[string]*registry.ModelMatchCandidate {
		t.Helper()
		payload, _ := json.Marshal(map[string]any{"models": ids})
		result, err := service.Action(context.Background(), "providers.resolveModelPreview", payload)
		if err != nil {
			t.Fatal(err)
		}
		return result.(map[string]any)["matches"].(map[string]*registry.ModelMatchCandidate)
	}
	if got := preview(models); len(got) != 500 || got[models[499]] == nil || got[models[500]] != nil {
		t.Fatalf("one request must stop at 500 models, got %d", len(got))
	}
	if got := preview(models[500:]); len(got) != 1 || got[models[500]] == nil {
		t.Fatal("the next request must preview model 501")
	}
}

func TestProviderDiscoverModelsOpenAIFallbackPaginationAndRedirectDenial(t *testing.T) {
	const secret = "discovery-test-key"
	other := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		t.Error("discovery followed a redirect")
		w.WriteHeader(http.StatusOK)
	}))
	defer other.Close()
	upstream := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("Authorization") != "Bearer "+secret {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		switch r.URL.Path {
		case "/redirect/models":
			http.Redirect(w, r, other.URL, http.StatusFound)
		case "/v1/models":
			if r.URL.Query().Get("after") == "last:first" {
				w.Write([]byte(`{"data":[{"id":"models/first"},{"id":"second","displayName":"` + secret + `"},{"id":"` + secret + `"}]}`))
				return
			}
			w.Write([]byte(`{"data":[{"id":"models/first"}],"has_more":true,"last_id":"last:first"}`))
		default:
			http.NotFound(w, r)
		}
	}))
	defer upstream.Close()
	service := &NativeService{}
	for _, tc := range []struct{ path, failure string }{{"", ""}, {"/redirect", "重定向"}} {
		body, _ := json.Marshal(map[string]any{"protocol": "openai", "baseUrl": upstream.URL + tc.path + "?key=" + secret, "apiKey": secret})
		value, err := service.Action(context.Background(), "providers.discoverModels", body)
		if tc.failure != "" {
			if err == nil || !strings.Contains(err.Error(), tc.failure) || strings.Contains(err.Error(), secret) {
				t.Fatalf("redirect discovery: %v", err)
			}
			continue
		}
		if err != nil {
			t.Fatal(err)
		}
		result := value.(map[string]any)
		encoded, _ := json.Marshal(result)
		if result["total"] != 2 || result["truncated"] != false || strings.Contains(string(encoded), secret) || !strings.Contains(string(encoded), "models/first") {
			t.Fatalf("unexpected discovery result: %s", encoded)
		}
	}
}

type providerCatalogActionProbe struct {
	*registry.Service
	requested, refreshed bool
}

func (probe *providerCatalogActionProbe) EnsureCatalogFresh(context.Context) { probe.requested = true }
func (probe *providerCatalogActionProbe) CatalogStatus(context.Context) registry.SmartCatalogStatus {
	return registry.SmartCatalogStatus{Stale: !probe.refreshed}
}
func (probe *providerCatalogActionProbe) RefreshCatalogAll(ctx context.Context) (registry.SmartCatalogStatus, error) {
	probe.refreshed = true
	return probe.CatalogStatus(ctx), nil
}

func TestProviderCatalogActionsStatusAndManualRefresh(t *testing.T) {
	probe := &providerCatalogActionProbe{}
	service := &NativeService{}
	service.UsePublicModelCatalog(probe)
	status, err := service.Action(context.Background(), "providers.catalogStatus", nil)
	if err != nil || !probe.requested || !status.(registry.SmartCatalogStatus).Stale {
		t.Fatalf("catalog status: %+v, %v", status, err)
	}
	status, err = service.Action(context.Background(), "providers.catalogRefresh", nil)
	if err != nil || !probe.refreshed || status.(registry.SmartCatalogStatus).Stale {
		t.Fatalf("catalog refresh: %+v, %v", status, err)
	}
}
