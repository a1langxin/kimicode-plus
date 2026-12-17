package desktop

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"net/http"
	"strings"
)

type agentPoolEntry struct {
	Key  string `json:"key"`
	Desc string `json:"desc"`
}

type agentPoolSnapshot struct {
	agentEffortState
	Revision        string           `json:"revision"`
	Entries         []agentPoolEntry `json:"entries"`
	DefaultModel    string           `json:"defaultModel"`
	TimeoutMinutes  int              `json:"timeoutMinutes"`
	TimeoutMs       int              `json:"timeoutMs"`
	MaxStepsPerTurn int              `json:"maxStepsPerTurn"`
}

type agentPoolSetResult struct {
	agentPoolSnapshot
	ReadbackMatched bool   `json:"readbackMatched"`
	MigrationBackup string `json:"migrationBackup,omitempty"`
	LegacyRetained  int    `json:"legacyRetained,omitempty"`
}

func agentPoolRevision(entries []agentPoolEntry, defaultModel string, timeoutMs, maxStepsPerTurn int) string {
	stable := map[string]any{
		"entries":         entries,
		"defaultModel":    defaultModel,
		"timeoutMs":       timeoutMs,
		"maxStepsPerTurn": maxStepsPerTurn,
	}
	encoded, err := json.Marshal(stable)
	if err != nil {
		return ""
	}
	sum := sha256.Sum256(encoded)
	return hex.EncodeToString(sum[:])
}

// readSecondaryModel scans the official /config with a raw token decoder so the
// models map keeps the exact key order the config file holds: that order is the
// subagent pool's drag priority, and any map-based decode would silently
// alphabetise it.
func readSecondaryModel(raw json.RawMessage) (json.RawMessage, error) {
	if !isJSONObject(raw) {
		return nil, errors.New("官方配置响应无效")
	}
	decoder := json.NewDecoder(bytes.NewReader(raw))
	decoder.UseNumber()
	secondary := json.RawMessage("null")
	var scan func() error
	scan = func() error {
		token, err := decoder.Token()
		if err != nil {
			return err
		}
		if token != json.Delim('{') {
			return nil
		}
		for decoder.More() {
			field, err := decoder.Token()
			if err != nil {
				return err
			}
			key := field.(string)
			var value json.RawMessage
			if err := decoder.Decode(&value); err != nil {
				return err
			}
			if key == "secondary_model" {
				secondary = value
			}
		}
		if _, err := decoder.Token(); err != nil {
			return err
		}
		return nil
	}
	if err := scan(); err != nil {
		return nil, err
	}
	return secondary, nil
}
func skipJSONValue(decoder *json.Decoder) error {
	token, err := decoder.Token()
	if err != nil {
		return err
	}
	if token != json.Delim('{') && token != json.Delim('[') {
		return nil
	}
	for decoder.More() {
		if token == json.Delim('{') {
			if _, err := decoder.Token(); err != nil {
				return err
			}
		}
		if err := skipJSONValue(decoder); err != nil {
			return err
		}
	}
	_, err = decoder.Token()
	return err
}

type agentSecondaryModel struct {
	Models       json.RawMessage
	DefaultModel string
}

func decodeAgentSecondaryModel(raw json.RawMessage) agentSecondaryModel {
	result := agentSecondaryModel{}
	if len(raw) == 0 || !json.Valid(raw) || string(raw) == "null" {
		return result
	}
	var fields map[string]json.RawMessage
	if json.Unmarshal(raw, &fields) != nil {
		return result
	}
	if models, ok := fields["models"]; ok && isJSONObject(models) {
		result.Models = models
	}
	for _, key := range []string{"defaultModel", "default_model", "model"} {
		if value, ok := fields[key]; ok {
			var text string
			if json.Unmarshal(value, &text) == nil && strings.TrimSpace(text) != "" {
				result.DefaultModel = strings.TrimSpace(text)
				break
			}
		}
	}
	return result
}

func (s agentSecondaryModel) entries() []agentPoolEntry {
	entries := orderedModelEntries(s.Models)
	if len(entries) == 0 && s.DefaultModel != "" {
		return []agentPoolEntry{{Key: s.DefaultModel}}
	}
	return entries
}

// orderedModelEntries returns the pool entries in config key order.
func orderedModelEntries(raw json.RawMessage) []agentPoolEntry {
	if len(raw) == 0 || string(raw) == "null" {
		return nil
	}
	decoder := json.NewDecoder(bytes.NewReader(raw))
	decoder.UseNumber()
	token, err := decoder.Token()
	if err != nil || token != json.Delim('{') {
		return nil
	}
	entries := []agentPoolEntry{}
	for decoder.More() {
		field, err := decoder.Token()
		if err != nil {
			return entries
		}
		key := field.(string)
		var value any
		if err := decoder.Decode(&value); err != nil {
			return entries
		}
		desc := ""
		switch item := value.(type) {
		case string:
			desc = item
		case map[string]any:
			for _, descKey := range []string{"desc", "description", "label", "name"} {
				if text, ok := item[descKey].(string); ok && text != "" {
					desc = text
					break
				}
			}
		}
		entries = append(entries, agentPoolEntry{Key: key, Desc: desc})
	}
	return entries
}

type agentRawIntField struct {
	key     string
	value   int64
	present bool
}

func readAgentRawIntField(root map[string]json.RawMessage, outer string, keys ...string) agentRawIntField {
	var outerFields map[string]json.RawMessage
	if raw, ok := root[outer]; ok && isJSONObject(raw) {
		if json.Unmarshal(raw, &outerFields) != nil {
			return agentRawIntField{}
		}
	}
	for _, key := range keys {
		if key == "" {
			continue
		}
		raw, ok := outerFields[key]
		if !ok {
			continue
		}
		trimmed := bytes.TrimSpace(raw)
		if len(trimmed) == 0 || string(trimmed) == "null" {
			continue
		}
		var value json.Number
		if json.Unmarshal(trimmed, &value) == nil {
			if parsed, err := value.Int64(); err == nil {
				return agentRawIntField{key: key, value: parsed, present: true}
			}
		}
	}
	return agentRawIntField{}
}

func readAgentIntConfig(root map[string]json.RawMessage, outer string, keys ...string) int {
	var outerFields map[string]json.RawMessage
	if raw, ok := root[outer]; ok && isJSONObject(raw) {
		if json.Unmarshal(raw, &outerFields) != nil {
			return 0
		}
	}
	if len(keys) == 0 {
		keys = []string{outer}
	}
	for _, key := range keys {
		if key == "" {
			continue
		}
		if raw, ok := outerFields[key]; ok {
			var value json.Number
			if json.Unmarshal(raw, &value) == nil {
				parsed, err := value.Int64()
				if err == nil && parsed > 0 && parsed <= int64(^uint(0)>>1) {
					return int(parsed)
				}
				return 0
			}
		}
	}
	return 0
}

func agentConfigRoot(raw json.RawMessage) (map[string]json.RawMessage, error) {
	if !isJSONObject(raw) {
		return nil, errors.New("官方配置响应无效")
	}
	var root map[string]json.RawMessage
	if json.Unmarshal(raw, &root) != nil {
		return nil, errors.New("官方配置响应无效")
	}
	return root, nil
}

// agentPoolState belongs to one KAP response. Keep ordered model IDs, including
// effort aliases, until the point where the UI needs their logical names.
type agentPoolState struct {
	secondary            json.RawMessage
	entries              []agentPoolEntry
	defaultModel         string
	efforts              agentEffortState
	timeoutMs, steps     int
	rawTimeout, rawSteps agentRawIntField
}

func (s *NativeService) readAgentPool(ctx context.Context) (agentPoolState, error) {
	raw, err := s.kap.Request(ctx, http.MethodGet, "/config", nil)
	if err != nil {
		return agentPoolState{}, err
	}
	root, err := agentConfigRoot(raw)
	if err != nil {
		return agentPoolState{}, err
	}
	secondary, err := readSecondaryModel(raw)
	if err != nil {
		return agentPoolState{}, err
	}
	parsed := decodeAgentSecondaryModel(secondary)
	entries := parsed.entries()
	// Raw fields distinguish a missing value from zero during rollback. Display
	// values use the existing positive integer and alias precedence rules.
	timeoutKeys := []string{"timeout_ms", "timeoutMs"}
	stepKeys := []string{"max_steps_per_turn", "maxStepsPerTurn", "max_steps_per_run"}
	return agentPoolState{
		secondary:    secondary,
		entries:      entries,
		defaultModel: parsed.DefaultModel,
		efforts:      readPoolEfforts(root, entries),
		timeoutMs:    readAgentIntConfig(root, "subagent", timeoutKeys...),
		steps:        readAgentIntConfig(root, "loop_control", stepKeys...),
		rawTimeout:   readAgentRawIntField(root, "subagent", timeoutKeys...),
		rawSteps:     readAgentRawIntField(root, "loop_control", stepKeys...),
	}, nil
}

func (p agentPoolState) revision() string {
	return p.efforts.revision(agentPoolRevision(p.entries, p.defaultModel, p.timeoutMs, p.steps))
}

func (p agentPoolState) sameDiskPool(doc map[string]any) bool {
	parsed := decodeAgentSecondaryModel(marshalJSONValue(doc["secondary_model"]))
	entries := parsed.entries()
	if parsed.DefaultModel != p.defaultModel || len(entries) != len(p.entries) {
		return false
	}
	desc := make(map[string]string, len(entries))
	for _, entry := range entries {
		desc[entry.Key] = entry.Desc
	}
	for _, entry := range p.entries {
		if value, ok := desc[entry.Key]; !ok || value != entry.Desc {
			return false
		}
	}
	return true
}

func (p agentPoolState) snapshot() agentPoolSnapshot {
	entries, def := p.efforts.logical(p.entries, p.defaultModel)
	return agentPoolSnapshot{
		agentEffortState: p.efforts,
		Revision:         p.revision(),
		Entries:          entries,
		DefaultModel:     def,
		TimeoutMinutes:   p.timeoutMs / 60000,
		TimeoutMs:        p.timeoutMs,
		MaxStepsPerTurn:  p.steps,
	}
}

func (s *NativeService) agentsPoolGet(ctx context.Context) (any, error) {
	pool, err := s.readAgentPool(ctx)
	if err != nil {
		return nil, err
	}
	return pool.snapshot(), nil
}

func sameAgentEntries(expected, actual []agentPoolEntry) bool {
	if len(expected) != len(actual) {
		return false
	}
	for index := range expected {
		if expected[index].Key != actual[index].Key || expected[index].Desc != actual[index].Desc {
			return false
		}
	}
	return true
}

// Rollback verifies presence and value, independent of the alias KAP returned.
func (f agentRawIntField) sameValue(other agentRawIntField) bool {
	return f.present == other.present && (!f.present || f.value == other.value)
}
