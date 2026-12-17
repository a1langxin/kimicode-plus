package desktop

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"net/http"
)

// AddonFeatureState are the optional surfaces kept out of the core product.
// Both default to false: an unset or unreadable row never enables an addon.
type AddonFeatureState struct {
	Planner      bool `json:"planner"`
	MultiSession bool `json:"multiSession"`
}

const addonFeaturesKey = "features"

func (s *NativeService) addonFeatures(ctx context.Context) (AddonFeatureState, error) {
	state := AddonFeatureState{}
	var raw string
	err := s.db.QueryRowContext(ctx, `SELECT data FROM native_state WHERE key=?`, addonFeaturesKey).Scan(&raw)
	if errors.Is(err, sql.ErrNoRows) {
		return state, nil
	}
	if err != nil {
		return state, err
	}
	if err = json.Unmarshal([]byte(raw), &state); err != nil {
		return AddonFeatureState{}, errors.New("附加功能设置无法读取，请重新保存")
	}
	return state, nil
}

func (s *NativeService) storeAddonFeatures(ctx context.Context, state AddonFeatureState) error {
	data, err := json.Marshal(state)
	if err != nil {
		return err
	}
	_, err = s.db.ExecContext(ctx, `INSERT INTO native_state(key,data) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET data=excluded.data`, addonFeaturesKey, string(data))
	return err
}

func (s *NativeService) setAddonFeatures(ctx context.Context, payload json.RawMessage) (AddonFeatureState, error) {
	s.featureMu.Lock()
	defer s.featureMu.Unlock()
	state, err := s.addonFeatures(ctx)
	if err != nil {
		return state, err
	}
	previous := state
	if err = json.Unmarshal(payload, &state); err != nil {
		return previous, errors.New("附加功能设置格式无效")
	}
	if err = s.storeAddonFeatures(ctx, state); err != nil {
		return previous, err
	}
	if state != previous {
		s.bus.Publish("features", state)
	}
	return state, nil
}

func (s *NativeService) plannerWorkspace(ctx context.Context, id string) (string, error) {
	raw, err := s.kap.Request(ctx, http.MethodGet, "/sessions/"+id, nil)
	if err != nil {
		return "", err
	}
	session, err := mapNativeSession(raw)
	if err != nil {
		return "", err
	}
	if session.CWD == "" {
		return s.cwd, nil
	}
	return session.CWD, nil
}

func (s *NativeService) bootstrap(ctx context.Context) (map[string]any, error) {
	sessions, err := s.kap.Sessions(ctx)
	if err != nil {
		return nil, err
	}
	models, err := s.kap.Models(ctx)
	if err != nil {
		return nil, err
	}
	features, err := s.addonFeatures(ctx)
	if err != nil {
		return nil, err
	}
	s.mu.Lock()
	planner := s.planner
	s.mu.Unlock()
	threads := any([]any{})
	if planner != nil && features.Planner {
		threads, err = planner.PlannerThreads(ctx)
		if err != nil {
			return nil, err
		}
	}
	recovery, err := s.automationSettings(ctx)
	if err != nil {
		return nil, err
	}
	// models is the single catalog every picker reads: the official list, whose
	// keys are provider-qualified and match secondary_model.
	return map[string]any{"cwd": s.cwd, "models": models, "nativeModels": models, "threads": threads, "sessions": sessions, "recovery": recovery.Recovery, "features": features}, nil
}
