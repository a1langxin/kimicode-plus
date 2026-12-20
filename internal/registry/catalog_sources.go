package registry

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"
)

type openRouterCatalogResponse struct {
	Data []openRouterModel `json:"data"`
}

type openRouterModel struct {
	ID            string `json:"id"`
	CanonicalSlug string `json:"canonical_slug"`
	Name          string `json:"name"`
	ContextLength int64  `json:"context_length"`
	Architecture  struct {
		InputModalities  []string `json:"input_modalities"`
		OutputModalities []string `json:"output_modalities"`
	} `json:"architecture"`
	TopProvider struct {
		ContextLength       int64 `json:"context_length"`
		MaxCompletionTokens int64 `json:"max_completion_tokens"`
	} `json:"top_provider"`
	SupportedParameters []string `json:"supported_parameters"`
}

type cachedSourceRow struct {
	SourceID     string
	SourceURL    string
	Raw          []byte
	RetrievedAt  string
	CheckedAt    string
	ETag         string
	LastModified string
	SHA256       string
	ModelCount   int
	LastError    string
}

func (s *Service) cachedCatalogSource(ctx context.Context, sourceID string) (cachedSourceRow, error) {
	row := cachedSourceRow{SourceID: sourceID}
	err := s.db.QueryRowContext(ctx,
		`SELECT source_url, raw, retrieved_at, checked_at, etag, last_modified, sha256, model_count, last_error FROM registry_catalog_sources WHERE source_id=?`,
		sourceID,
	).Scan(&row.SourceURL, &row.Raw, &row.RetrievedAt, &row.CheckedAt, &row.ETag, &row.LastModified, &row.SHA256, &row.ModelCount, &row.LastError)
	if err == sql.ErrNoRows {
		return row, nil
	}
	return row, err
}

func (s *Service) refreshOpenRouterCatalog(ctx context.Context, client *http.Client, sourceURL string) (summary CatalogSourceSummary, resultErr error) {
	s.openRouterMu.Lock()
	defer s.openRouterMu.Unlock()

	cached, err := s.cachedCatalogSource(ctx, openRouterSourceID)
	if err != nil {
		return CatalogSourceSummary{ID: openRouterSourceID, State: "error", LastError: err.Error()}, err
	}
	checked := s.now().UTC().Format(time.RFC3339Nano)
	defer func() {
		if resultErr != nil {
			recordCtx, cancel := context.WithTimeout(context.WithoutCancel(ctx), time.Second)
			defer cancel()
			errMsg := "REFRESH_FAILED_OLD_SNAPSHOT_RETAINED"
			if len(cached.Raw) > 0 {
				_, _ = s.db.ExecContext(recordCtx, `UPDATE registry_catalog_sources SET checked_at=?, last_error=? WHERE source_id=?`, checked, errMsg, openRouterSourceID)
				summary = CatalogSourceSummary{
					ID:          openRouterSourceID,
					RetrievedAt: cached.RetrievedAt,
					CheckedAt:   checked,
					ModelCount:  cached.ModelCount,
					State:       "ready",
					LastError:   errMsg,
				}
			} else {
				_, _ = s.db.ExecContext(recordCtx,
					`INSERT INTO registry_catalog_sources(source_id,source_url,raw,retrieved_at,checked_at,etag,last_modified,sha256,model_count,last_error) VALUES(?,?,x'','',?,'','','',0,?) ON CONFLICT(source_id) DO UPDATE SET checked_at=excluded.checked_at,last_error=excluded.last_error`,
					openRouterSourceID, sourceURL, checked, errMsg,
				)
				summary = CatalogSourceSummary{
					ID:        openRouterSourceID,
					CheckedAt: checked,
					State:     "error",
					LastError: errMsg,
				}
			}
		}
	}()

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, sourceURL, nil)
	if err != nil {
		return summary, err
	}
	req.Header.Set("Accept", "application/json")
	req.Header.Set("User-Agent", "KimiCodePlus/0.2 (public metadata only)")
	if cached.ETag != "" {
		req.Header.Set("If-None-Match", cached.ETag)
	}
	if cached.LastModified != "" {
		req.Header.Set("If-Modified-Since", cached.LastModified)
	}
	resp, err := client.Do(req)
	if err != nil {
		return summary, fmt.Errorf("openrouter catalog fetch failed: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode == http.StatusNotModified && len(cached.Raw) > 0 {
		if _, err := s.db.ExecContext(ctx, `UPDATE registry_catalog_sources SET checked_at=?, last_error='' WHERE source_id=?`, checked, openRouterSourceID); err != nil {
			return summary, err
		}
		return CatalogSourceSummary{
			ID:          openRouterSourceID,
			RetrievedAt: cached.RetrievedAt,
			CheckedAt:   checked,
			ModelCount:  cached.ModelCount,
			State:       "ready",
		}, nil
	}
	if resp.StatusCode != http.StatusOK {
		return summary, fmt.Errorf("openrouter catalog HTTP %d", resp.StatusCode)
	}
	raw, err := io.ReadAll(io.LimitReader(resp.Body, catalogLimit+1))
	if err != nil {
		return summary, err
	}
	if len(raw) > catalogLimit {
		return summary, fmt.Errorf("openrouter catalog exceeds size limit")
	}
	var parsed openRouterCatalogResponse
	if err := json.Unmarshal(raw, &parsed); err != nil || len(parsed.Data) == 0 {
		return summary, fmt.Errorf("openrouter catalog invalid or empty")
	}
	validCount := 0
	for _, item := range parsed.Data {
		if strings.TrimSpace(item.ID) != "" {
			validCount++
		}
	}
	if validCount == 0 {
		return summary, fmt.Errorf("openrouter catalog contains no models")
	}
	sum := sha256.Sum256(raw)
	shaHex := hex.EncodeToString(sum[:])
	_, err = s.db.ExecContext(ctx,
		`INSERT INTO registry_catalog_sources(source_id,source_url,raw,retrieved_at,checked_at,etag,last_modified,sha256,model_count,last_error)
		 VALUES(?,?,?,?,?,?,?,?,?,'')
		 ON CONFLICT(source_id) DO UPDATE SET source_url=excluded.source_url,raw=excluded.raw,retrieved_at=excluded.retrieved_at,checked_at=excluded.checked_at,etag=excluded.etag,last_modified=excluded.last_modified,sha256=excluded.sha256,model_count=excluded.model_count,last_error=''`,
		openRouterSourceID, sourceURL, raw, checked, checked, resp.Header.Get("ETag"), resp.Header.Get("Last-Modified"), shaHex, validCount,
	)
	if err != nil {
		return summary, err
	}
	return CatalogSourceSummary{
		ID:          openRouterSourceID,
		RetrievedAt: checked,
		CheckedAt:   checked,
		ModelCount:  validCount,
		State:       "ready",
	}, nil
}
