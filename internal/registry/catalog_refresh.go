package registry

import (
	"context"
	"fmt"
	"net/http"
	"sync"
	"time"
)

const (
	OpenRouterCatalogURL        = "https://openrouter.ai/api/v1/models"
	DefaultCatalogFreshTTL      = 12 * time.Hour
	catalogRefreshRetryCooldown = 5 * time.Minute
	openRouterSourceID          = "openrouter"
)

type CatalogSourceSummary struct {
	ID          string `json:"id"`
	RetrievedAt string `json:"retrievedAt,omitempty"`
	CheckedAt   string `json:"checkedAt,omitempty"`
	ModelCount  int    `json:"modelCount"`
	State       string `json:"state"` // "ready", "empty", "error"
	LastError   string `json:"lastError,omitempty"`
}

type catalogRefresh struct {
	done   chan struct{}
	status SmartCatalogStatus
	err    error
}

type SmartCatalogStatus struct {
	RetrievedAt string                 `json:"retrievedAt,omitempty"`
	CheckedAt   string                 `json:"checkedAt,omitempty"`
	ModelCount  int                    `json:"modelCount"`
	Stale       bool                   `json:"stale"`
	Refreshing  bool                   `json:"refreshing"`
	LastError   string                 `json:"lastError,omitempty"`
	Sources     []CatalogSourceSummary `json:"sources"`
}

func (s *Service) CatalogStatus(ctx context.Context) SmartCatalogStatus {
	if ctx == nil {
		ctx = context.Background()
	}
	status := SmartCatalogStatus{Sources: []CatalogSourceSummary{{ID: "models.dev"}, {ID: openRouterSourceID}}}
	if idx := s.loadSmartCatalogIndex(ctx); idx != nil {
		status.ModelCount = len(idx.canonicalList)
		status.Sources[0].ModelCount = idx.modelsDevCount
		status.Sources[1].ModelCount = idx.openRouterCount
	}
	var newestRetrieved, newestChecked time.Time
	now := s.now().UTC()
	for i := range status.Sources {
		source := &status.Sources[i]
		var err error
		if i == 0 {
			err = s.db.QueryRowContext(ctx, `SELECT retrieved_at, checked_at, last_error FROM registry_catalog WHERE id=1`).Scan(&source.RetrievedAt, &source.CheckedAt, &source.LastError)
		} else {
			err = s.db.QueryRowContext(ctx, `SELECT COALESCE(retrieved_at,''), COALESCE(checked_at,''), COALESCE(last_error,'')
				FROM (SELECT 1) LEFT JOIN registry_catalog_sources ON source_id=?`, source.ID).Scan(&source.RetrievedAt, &source.CheckedAt, &source.LastError)
		}
		if err != nil {
			source.LastError = "CATALOG_CACHE_READ_FAILED"
		}
		source.State = "empty"
		if source.ModelCount > 0 {
			source.State = "ready"
		} else if source.LastError != "" {
			source.State = "error"
		}
		retrieved, _ := time.Parse(time.RFC3339Nano, source.RetrievedAt)
		checked, _ := time.Parse(time.RFC3339Nano, source.CheckedAt)
		if retrieved.After(newestRetrieved) {
			newestRetrieved, status.RetrievedAt = retrieved, source.RetrievedAt
		}
		if checked.After(newestChecked) {
			newestChecked, status.CheckedAt = checked, source.CheckedAt
		}
		status.Stale = status.Stale || source.State != "ready" || source.LastError != "" || checked.IsZero() || now.Sub(checked) >= DefaultCatalogFreshTTL
		if status.LastError == "" && source.LastError != "" {
			status.LastError = source.ID + ": " + source.LastError
		}
	}
	s.refreshMu.Lock()
	status.Refreshing = s.refresh != nil
	s.refreshMu.Unlock()
	return status
}

func (s *Service) RefreshCatalogAll(ctx context.Context) (SmartCatalogStatus, error) {
	if ctx == nil {
		ctx = context.Background()
	}
	s.refreshMu.Lock()
	if flight := s.refresh; flight != nil {
		s.refreshMu.Unlock()
		select {
		case <-ctx.Done():
			return SmartCatalogStatus{}, ctx.Err()
		case <-flight.done:
			return flight.status, flight.err
		}
	}
	flight := s.beginCatalogRefresh()
	s.refreshMu.Unlock()
	return s.runCatalogRefresh(ctx, flight)
}

func (s *Service) beginCatalogRefresh() *catalogRefresh {
	flight := &catalogRefresh{done: make(chan struct{})}
	s.refresh = flight
	s.lastRefreshAttempt = s.now().UTC()
	return flight
}

func (s *Service) runCatalogRefresh(ctx context.Context, flight *catalogRefresh) (status SmartCatalogStatus, err error) {
	defer func() {
		s.refreshMu.Lock()
		flight.status, flight.err = status, err
		s.refresh = nil
		close(flight.done)
		s.refreshMu.Unlock()
	}()
	if s.refreshAllHook != nil {
		status, err = s.refreshAllHook(ctx)
	} else {
		mdClient := catalogHTTPClient("models.dev")
		defer mdClient.CloseIdleConnections()
		orClient := catalogHTTPClient("openrouter.ai")
		defer orClient.CloseIdleConnections()
		status, err = s.refreshAllWithClients(ctx, mdClient, PublicCatalogURL, orClient, OpenRouterCatalogURL)
	}
	status.Refreshing = false
	return status, err
}

func (s *Service) refreshAllWithClients(ctx context.Context, mdClient *http.Client, mdURL string, orClient *http.Client, orURL string) (SmartCatalogStatus, error) {
	var wg sync.WaitGroup
	var mdErr, orErr error
	wg.Add(2)
	go func() {
		defer wg.Done()
		_, mdErr = s.refreshCatalog(ctx, mdClient, mdURL)
	}()
	go func() {
		defer wg.Done()
		_, orErr = s.refreshOpenRouterCatalog(ctx, orClient, orURL)
	}()
	wg.Wait()
	status := s.CatalogStatus(ctx)
	if mdErr != nil && orErr != nil {
		return status, fmt.Errorf("公共模型库更新失败（models.dev: %v; openrouter: %v）", mdErr, orErr)
	}
	return status, nil
}

func (s *Service) EnsureCatalogFresh(ctx context.Context) {
	if !s.CatalogStatus(ctx).Stale {
		return
	}
	s.refreshMu.Lock()
	if s.refresh != nil || (!s.lastRefreshAttempt.IsZero() && s.now().Sub(s.lastRefreshAttempt) < catalogRefreshRetryCooldown) {
		s.refreshMu.Unlock()
		return
	}
	flight := s.beginCatalogRefresh()
	s.refreshMu.Unlock()
	go func() {
		ctx, cancel := context.WithTimeout(context.Background(), 25*time.Second)
		defer cancel()
		_, _ = s.runCatalogRefresh(ctx, flight)
	}()
}
