package desktop

import (
	"context"
	"database/sql"
	"errors"
	"strings"
	"time"

	"enhancedkimi/internal/cache"
	"enhancedkimi/internal/storage"
)

type sessionKeepAliveRecord struct {
	SessionID           string
	Mode                string
	TargetCount         int
	UntilAt             string
	UsedCount           int
	AnchorAt            string
	AnchorSource        string
	LastRequestAt       string
	LastKeepAliveAt     string
	LastKeepAliveTurnID string
	LastPrompt          string
	LastResult          string
	LastNote            string
	StoppedReason       string
	StoppedDetail       string
	RetryAt             string
	SpentTokens         int64
	Misses              int
	LeaseID             string
	BindingJSON         string
}

const defaultKeepAliveTargetCount = 2

func defaultSessionKeepAliveRecord(id string) sessionKeepAliveRecord {
	return sessionKeepAliveRecord{SessionID: id, Mode: IdleModeDefault, TargetCount: defaultKeepAliveTargetCount}
}

const keepAliveStateColumns = `mode,target_count,until_at,used_count,anchor_at,anchor_source,
	last_request_at,last_keepalive_at,last_keepalive_turn_id,last_prompt,last_result,last_note,
	stopped_reason,stopped_detail,retry_at,spent_tokens,misses,lease_id,binding_json`

// Order matches session_id followed by keepAliveStateColumns.
func (r *sessionKeepAliveRecord) scanTargets() []any {
	return []any{
		&r.SessionID, &r.Mode, &r.TargetCount, &r.UntilAt, &r.UsedCount, &r.AnchorAt, &r.AnchorSource,
		&r.LastRequestAt, &r.LastKeepAliveAt, &r.LastKeepAliveTurnID, &r.LastPrompt, &r.LastResult, &r.LastNote,
		&r.StoppedReason, &r.StoppedDetail, &r.RetryAt, &r.SpentTokens, &r.Misses, &r.LeaseID, &r.BindingJSON,
	}
}

// Interpret legacy values in memory only. Reading a row must not rewrite it.
func (record *sessionKeepAliveRecord) normalizeAfterLoad() {
	if record.TargetCount < idleKeepAliveMinCount || record.TargetCount > idleKeepAliveMaxCount {
		record.TargetCount = defaultKeepAliveTargetCount
	}
	switch record.Mode {
	case "until":
		record.Mode = IdleModeOff
		record.LeaseID = ""
		record.StoppedReason = "legacy_until_removed"
		record.StoppedDetail = "旧版截止时刻保活已停用，请重新选择保活次数"
	case IdleModeDefault, IdleModeOff, IdleModeCount:
	default:
		record.Mode = IdleModeDefault
	}
}

func (s *NativeService) loadSessionKeepAlive(ctx context.Context, id string) (sessionKeepAliveRecord, error) {
	record := defaultSessionKeepAliveRecord(id)
	// A single lookup already has the ID. Keep the original column positions in scan errors.
	row := s.db.QueryRowContext(ctx, `SELECT `+keepAliveStateColumns+` FROM session_keepalive_state WHERE session_id=?`, id)
	err := row.Scan(record.scanTargets()[1:]...)
	if errors.Is(err, sql.ErrNoRows) {
		return record, nil
	}
	record.normalizeAfterLoad()
	return record, err
}

func (s *NativeService) saveSessionKeepAlive(ctx context.Context, record sessionKeepAliveRecord, now time.Time) error {
	_, err := s.db.ExecContext(ctx, `INSERT INTO session_keepalive_state(session_id,`+keepAliveStateColumns+`,updated_at)
		VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
		ON CONFLICT(session_id) DO UPDATE SET
			mode=excluded.mode,target_count=excluded.target_count,until_at=excluded.until_at,used_count=excluded.used_count,
			anchor_at=excluded.anchor_at,anchor_source=excluded.anchor_source,last_request_at=excluded.last_request_at,
			last_keepalive_at=excluded.last_keepalive_at,last_keepalive_turn_id=excluded.last_keepalive_turn_id,
			last_prompt=excluded.last_prompt,last_result=excluded.last_result,last_note=excluded.last_note,
			stopped_reason=excluded.stopped_reason,stopped_detail=excluded.stopped_detail,retry_at=excluded.retry_at,
			spent_tokens=excluded.spent_tokens,misses=excluded.misses,lease_id=excluded.lease_id,
			binding_json=excluded.binding_json,updated_at=excluded.updated_at`,
		record.SessionID, record.Mode, record.TargetCount, record.UntilAt, record.UsedCount, record.AnchorAt, record.AnchorSource,
		record.LastRequestAt, record.LastKeepAliveAt, record.LastKeepAliveTurnID, record.LastPrompt, record.LastResult, record.LastNote,
		record.StoppedReason, record.StoppedDetail, record.RetryAt, record.SpentTokens, record.Misses, record.LeaseID, record.BindingJSON,
		storage.SortableTime(now))
	return err
}

func (s *NativeService) hasActiveManualKeepAliveLease(ctx context.Context) bool {
	if s.db == nil {
		return false
	}
	var one int
	err := s.db.QueryRowContext(ctx, `SELECT 1 FROM session_keepalive_state WHERE mode='count' AND lease_id <> '' AND stopped_reason = '' AND (binding_json = '' OR COALESCE(json_extract(binding_json, '$.leaseSource'), '') NOT IN ('auto_bounded','pinned_auto')) LIMIT 1`).Scan(&one)
	return err == nil
}

func (s *NativeService) activeAutoKeepAliveLeaseIDs(ctx context.Context, now time.Time) map[string]bool {
	active := map[string]bool{}
	if s == nil || s.db == nil {
		return active
	}
	rows, err := s.db.QueryContext(ctx, `SELECT session_id,until_at,used_count,target_count,binding_json FROM session_keepalive_state WHERE mode='count' AND lease_id <> '' AND stopped_reason = ''`)
	if err != nil {
		return active
	}
	defer rows.Close()
	// This direct query uses raw counts and strings. Prefetch normalizes counts and trims the ID and stop reason.
	var r sessionKeepAliveRecord
	for rows.Next() {
		if rows.Scan(&r.SessionID, &r.UntilAt, &r.UsedCount, &r.TargetCount, &r.BindingJSON) != nil {
			continue
		}
		if r.hasRemainingAutoLease(now) {
			active[r.SessionID] = true
		}
	}
	return active
}

// Callers have already filtered by mode, lease ID and stop reason.
func (r *sessionKeepAliveRecord) hasRemainingAutoLease(now time.Time) bool {
	binding, ok := parseKeepAliveLeaseBinding(r.BindingJSON)
	if !ok || binding.LeaseSource != "auto_bounded" {
		return false
	}
	if r.TargetCount > 0 && r.UsedCount >= r.TargetCount {
		return false
	}
	if r.UntilAt == "" {
		return true
	}
	until := parseSortableOrRFC3339(r.UntilAt)
	return until.IsZero() || now.Before(until)
}

type automationTickPrefetch struct {
	records        map[string]sessionKeepAliveRecord
	activeAutoIDs  map[string]bool
	liveBySession  map[string]cache.LiveSignals
	liveLoaded     bool
	lastSteps      map[string]cache.Step
	stepsLoaded    bool
	autoAuthorized bool
}

func (p *automationTickPrefetch) recordFor(ctx context.Context, s *NativeService, id string) (sessionKeepAliveRecord, error) {
	if p != nil && p.records != nil {
		if rec, ok := p.records[id]; ok {
			return rec, nil
		}
		return defaultSessionKeepAliveRecord(id), nil
	}
	s.idleStateMu.Lock()
	rec, err := s.loadSessionKeepAlive(ctx, id)
	s.idleStateMu.Unlock()
	return rec, err
}

func (p *automationTickPrefetch) liveFor(ctx context.Context, s *NativeService, snapshot automationSnapshot) cache.LiveSignals {
	if p != nil && p.liveLoaded {
		return p.liveBySession[snapshot.session.ID]
	}
	return s.automationLive(ctx, snapshot)
}

func (p *automationTickPrefetch) lastStepFor(ctx context.Context, store *cache.Store, id string) (cache.Step, bool, error) {
	if p != nil && p.stepsLoaded {
		step, ok := p.lastSteps[id]
		return step, ok, nil
	}
	return store.LastMainStep(ctx, id)
}

func (s *NativeService) loadAllSessionKeepAlives(ctx context.Context) (map[string]sessionKeepAliveRecord, error) {
	out := map[string]sessionKeepAliveRecord{}
	if s == nil || s.db == nil {
		return out, nil
	}
	rows, err := s.db.QueryContext(ctx, `SELECT session_id,`+keepAliveStateColumns+` FROM session_keepalive_state`)
	if err != nil {
		return out, err
	}
	defer rows.Close()
	var record sessionKeepAliveRecord
	targets := record.scanTargets()
	for rows.Next() {
		if err := rows.Scan(targets...); err != nil {
			continue
		}
		record.normalizeAfterLoad()
		out[record.SessionID] = record
	}
	return out, rows.Err()
}

func (s *NativeService) prefetchAutomationTick(ctx context.Context, now time.Time) *automationTickPrefetch {
	prefetch := &automationTickPrefetch{}
	s.idleStateMu.Lock()
	records, err := s.loadAllSessionKeepAlives(ctx)
	s.idleStateMu.Unlock()
	if err == nil {
		prefetch.records = records
		activeAuto := map[string]bool{}
		for id, rec := range records {
			if rec.Mode != IdleModeCount || strings.TrimSpace(rec.LeaseID) == "" || strings.TrimSpace(rec.StoppedReason) != "" {
				continue
			}
			if rec.hasRemainingAutoLease(now) {
				activeAuto[id] = true
			}
		}
		prefetch.activeAutoIDs = activeAuto
	}
	if store := s.initializedCacheStore(); store != nil {
		if liveMap, lErr := store.LiveAll(ctx); lErr == nil {
			prefetch.liveBySession = liveMap
			prefetch.liveLoaded = true
		}
		if stepsMap, sErr := store.LastMainSteps(ctx); sErr == nil {
			prefetch.lastSteps = stepsMap
			prefetch.stepsLoaded = true
		}
	}
	return prefetch
}

func (s *NativeService) saveKeepAliveChange(ctx context.Context, before, after sessionKeepAliveRecord, now time.Time) bool {
	s.idleStateMu.Lock()
	current, err := s.loadSessionKeepAlive(ctx, before.SessionID)
	if err != nil || current != before {
		s.idleStateMu.Unlock()
		return false
	}
	err = s.saveSessionKeepAlive(ctx, after, now)
	s.idleStateMu.Unlock()
	if err != nil {
		return false
	}
	reasonChanged := after.StoppedReason != before.StoppedReason
	if reasonChanged && shouldPublishKeepAliveAlert(after.StoppedReason) {
		s.publishKeepAliveAlert(after.SessionID, after.StoppedReason, after.StoppedDetail)
	}
	if reasonChanged || after.AnchorAt != before.AnchorAt || after.LeaseID != before.LeaseID {
		s.publishSessionKeepAliveUpdate(ctx, after.SessionID, now)
	}
	return true
}
