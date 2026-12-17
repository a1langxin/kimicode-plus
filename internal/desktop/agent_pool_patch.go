package desktop

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
)

func agentPoolEntriesFromInput(raw any, allowEmpty bool) ([]agentPoolEntry, error) {
	items, ok := raw.([]any)
	if !ok {
		return nil, errors.New("entries 需要列表")
	}
	if len(items) == 0 {
		if allowEmpty {
			return []agentPoolEntry{}, nil
		}
		return nil, errors.New("entries 需要非空列表，清空模型池请传 clearPool: true")
	}
	entries := make([]agentPoolEntry, 0, len(items))
	seen := make(map[string]bool, len(items))
	for _, item := range items {
		object, ok := item.(map[string]any)
		if !ok {
			return nil, errors.New("entries 每一项必须是对象")
		}
		key, _ := object["key"].(string)
		key = strings.TrimSpace(key)
		if key == "" {
			return nil, errors.New("entries 不允许空 key")
		}
		if seen[key] {
			return nil, fmt.Errorf("entries 中模型 %s 重复", key)
		}
		seen[key] = true
		desc, _ := object["desc"].(string)
		entries = append(entries, agentPoolEntry{Key: key, Desc: strings.TrimSpace(desc)})
	}
	return entries, nil
}

func agentInputInt(raw any, present bool, name string, min, max int) (int, bool, error) {
	if !present || raw == nil {
		return 0, false, nil
	}
	value, err := numberValue(raw)
	if err != nil {
		return 0, false, fmt.Errorf("%s 需要整数", name)
	}
	if value < int64(min) || value > int64(max) {
		return 0, false, fmt.Errorf("%s 需要在 %d 到 %d 之间", name, min, max)
	}
	return int(value), true, nil
}

func agentPoolSetPayload(input map[string]any) (agentPoolSetRequest, error) {
	request := agentPoolSetRequest{}
	allowed := map[string]bool{
		"revision": true, "entries": true, "defaultModel": true, "fixedEfforts": true,
		"clearPool": true, "timeoutMinutes": true, "timeoutMs": true, "maxStepsPerTurn": true,
		"clearTimeout": true, "clearMaxSteps": true, "effortMode": true, "migrateLegacy": true,
	}
	for key := range input {
		if !allowed[key] {
			return request, fmt.Errorf("不接受未知字段 %s", key)
		}
	}
	revision, _ := input["revision"].(string)
	request.Revision = strings.TrimSpace(revision)
	if rawClear, hasClear := input["clearPool"]; hasClear {
		val, ok := rawClear.(bool)
		if !ok {
			return request, errors.New("clearPool 需要布尔值")
		}
		request.ClearPool = val
	}
	rawEntries, hasEntries := input["entries"]
	if hasEntries {
		if rawEntries == nil {
			if !request.ClearPool {
				return request, errors.New("清空模型池请显式传 clearPool: true")
			}
		} else {
			entries, err := agentPoolEntriesFromInput(rawEntries, request.ClearPool)
			if err != nil {
				return request, err
			}
			if request.ClearPool && len(entries) > 0 {
				return request, errors.New("clearPool 与非空 entries 不能同时提交")
			}
			if len(entries) > 0 {
				request.Entries = entries
				request.HasEntries = true
			}
		}
	}
	rawDefault, hasDefault := input["defaultModel"]
	if hasDefault {
		if rawDefault == nil {
			request.DefaultModel = ""
			request.HasDefaultModel = true
		} else if text, ok := rawDefault.(string); ok {
			request.DefaultModel = strings.TrimSpace(text)
			request.HasDefaultModel = true
		} else {
			return request, errors.New("defaultModel 需要字符串")
		}
	}
	var err error
	if raw, present := input["timeoutMinutes"]; present {
		request.TimeoutMinutes, request.HasTimeoutMinutes, err = agentInputInt(raw, present, "timeoutMinutes", 1, 120)
		if err != nil {
			return request, err
		}
	}
	if raw, present := input["timeoutMs"]; present {
		request.TimeoutMs, request.HasTimeoutMs, err = agentInputInt(raw, present, "timeoutMs", 1000, 120*60000)
		if err != nil {
			return request, err
		}
	}
	if raw, present := input["maxStepsPerTurn"]; present {
		request.MaxStepsPerTurn, request.HasMaxStepsPerTurn, err = agentInputInt(raw, present, "maxStepsPerTurn", 1, 5000)
		if err != nil {
			return request, err
		}
	}
	if rawClearTimeout, hasClearTimeout := input["clearTimeout"]; hasClearTimeout {
		val, ok := rawClearTimeout.(bool)
		if !ok {
			return request, errors.New("clearTimeout 需要布尔值")
		}
		request.ClearTimeout = val
	}
	if rawClearMaxSteps, hasClearMaxSteps := input["clearMaxSteps"]; hasClearMaxSteps {
		val, ok := rawClearMaxSteps.(bool)
		if !ok {
			return request, errors.New("clearMaxSteps 需要布尔值")
		}
		request.ClearMaxSteps = val
	}
	timeoutModes := 0
	if request.ClearTimeout {
		timeoutModes++
	}
	if request.HasTimeoutMinutes {
		timeoutModes++
	}
	if request.HasTimeoutMs {
		timeoutModes++
	}
	if timeoutModes > 1 {
		return request, errors.New("clearTimeout、timeoutMinutes 与 timeoutMs 不能同时提交")
	}
	if request.HasTimeoutMs {
		request.HasTimeout = true
		request.TargetTimeoutMs = request.TimeoutMs
	} else if request.HasTimeoutMinutes {
		request.HasTimeout = true
		request.TargetTimeoutMs = request.TimeoutMinutes * 60000
	}
	if request.ClearMaxSteps && request.HasMaxStepsPerTurn {
		return request, errors.New("clearMaxSteps 与 maxStepsPerTurn 不能同时提交")
	}
	if !request.ClearPool && !request.HasEntries && !request.HasDefaultModel && !request.HasTimeout && !request.HasMaxStepsPerTurn && !request.ClearTimeout && !request.ClearMaxSteps {
		return request, errors.New("没有需要保存的改动")
	}
	return request, nil
}

type agentPoolSetRequest struct {
	Revision           string
	Entries            []agentPoolEntry
	HasEntries         bool
	DefaultModel       string
	HasDefaultModel    bool
	ClearPool          bool
	TimeoutMinutes     int
	HasTimeoutMinutes  bool
	TimeoutMs          int
	HasTimeoutMs       bool
	HasTimeout         bool
	TargetTimeoutMs    int
	ClearTimeout       bool
	MaxStepsPerTurn    int
	HasMaxStepsPerTurn bool
	ClearMaxSteps      bool
}

func normalizeAgentPoolEntries(entries []agentPoolEntry) []agentPoolEntry {
	if len(entries) == 0 {
		return nil
	}
	out := make([]agentPoolEntry, len(entries))
	for i, entry := range entries {
		desc := entry.Desc
		if desc == "" {
			desc = entry.Key
		}
		out[i] = agentPoolEntry{Key: entry.Key, Desc: desc}
	}
	return out
}

func needsSecondaryModelReset(currentEntries, targetEntries []agentPoolEntry) bool {
	if len(currentEntries) == 0 {
		return false
	}
	if len(targetEntries) < len(currentEntries) {
		return true
	}
	for i, cur := range currentEntries {
		if targetEntries[i].Key != cur.Key {
			return true
		}
	}
	return false
}

func resolveSecondaryDefaultModel(request agentPoolSetRequest, targetEntries []agentPoolEntry, currentDefault string) string {
	if request.HasDefaultModel {
		return request.DefaultModel
	}
	if currentDefault != "" {
		for _, entry := range targetEntries {
			if entry.Key == currentDefault {
				return currentDefault
			}
		}
	}
	if len(targetEntries) > 0 {
		return targetEntries[0].Key
	}
	return ""
}

func buildAgentPoolPatch(request agentPoolSetRequest, currentSecondary json.RawMessage, currentEntries []agentPoolEntry, currentDefault string) (map[string]json.RawMessage, []agentPoolEntry, string, bool, error) {
	patch := map[string]json.RawMessage{}
	expectedEntries := currentEntries
	expectedDefault := currentDefault
	needsReset := false

	if request.ClearPool {
		patch["secondary_model"] = json.RawMessage("null")
		expectedEntries = nil
		expectedDefault = ""
	} else if request.HasEntries || request.HasDefaultModel {
		targetEntries := currentEntries
		if request.HasEntries {
			targetEntries = normalizeAgentPoolEntries(request.Entries)
		}
		if len(targetEntries) == 0 {
			return nil, nil, "", false, errors.New("当前模型池为空，修改 defaultModel 需同时提供 entries")
		}
		var secondary map[string]json.RawMessage
		if len(currentSecondary) > 0 && string(currentSecondary) != "null" {
			if json.Unmarshal(currentSecondary, &secondary) != nil {
				secondary = map[string]json.RawMessage{}
			}
		} else {
			secondary = map[string]json.RawMessage{}
		}
		preservedSet := map[string]bool{}
		for key := range secondary {
			switch key {
			case "models", "default_model", "defaultModel", "model":
			default:
				preservedSet[key] = true
			}
		}
		expectedDefault = resolveSecondaryDefaultModel(request, targetEntries, currentDefault)
		models := orderedJSONObject(targetEntries)
		secondaryPatch := buildOrderedSecondary(currentSecondary, preservedKeyOrder(currentSecondary, preservedSet), models, marshalJSONValue(expectedDefault))
		patch["secondary_model"] = secondaryPatch
		expectedEntries = targetEntries
		needsReset = needsSecondaryModelReset(currentEntries, targetEntries)
	}

	if request.HasTimeout {
		patch["subagent"] = marshalJSONValue(map[string]int{"timeout_ms": request.TargetTimeoutMs})
	}
	if request.HasMaxStepsPerTurn {
		patch["loop_control"] = marshalJSONValue(map[string]int{"max_steps_per_turn": request.MaxStepsPerTurn})
	}
	return patch, expectedEntries, expectedDefault, needsReset, nil
}

func preservedKeyOrder(raw json.RawMessage, preserved map[string]bool) []preservedField {
	if len(raw) == 0 || string(raw) == "null" || !json.Valid(raw) {
		return nil
	}
	decoder := json.NewDecoder(bytes.NewReader(raw))
	decoder.UseNumber()
	if token, err := decoder.Token(); err != nil || token != json.Delim('{') {
		return nil
	}
	fields := []preservedField{}
	for decoder.More() {
		field, err := decoder.Token()
		if err != nil {
			return fields
		}
		key := field.(string)
		var value json.RawMessage
		if err := decoder.Decode(&value); err != nil {
			return fields
		}
		if preserved != nil && !preserved[key] {
			continue
		}
		fields = append(fields, preservedField{Key: key, Value: value})
	}
	return fields
}

type preservedField struct {
	Key   string
	Value json.RawMessage
}

func buildOrderedSecondary(current json.RawMessage, preserved []preservedField, models json.RawMessage, defaultModel json.RawMessage) json.RawMessage {
	var out bytes.Buffer
	out.WriteByte('{')
	comma := false
	write := func(key string, value json.RawMessage) {
		if comma {
			out.WriteByte(',')
		}
		comma = true
		encoded, _ := json.Marshal(key)
		out.Write(encoded)
		out.WriteByte(':')
		out.Write(value)
	}
	for _, field := range preserved {
		if field.Key == "models" || field.Key == "default_model" || field.Key == "defaultModel" || field.Key == "model" {
			continue
		}
		write(field.Key, field.Value)
	}
	write("models", models)
	write("default_model", defaultModel)
	out.WriteByte('}')
	return json.RawMessage(out.Bytes())
}

func marshalJSONValue(value any) json.RawMessage {
	encoded, err := json.Marshal(value)
	if err != nil {
		return json.RawMessage("null")
	}
	return json.RawMessage(encoded)
}

func orderedJSONObject(entries []agentPoolEntry) json.RawMessage {
	var out bytes.Buffer
	out.WriteByte('{')
	for index, entry := range entries {
		if index > 0 {
			out.WriteByte(',')
		}
		encodedKey, _ := json.Marshal(entry.Key)
		out.Write(encodedKey)
		out.WriteByte(':')
		desc := entry.Desc
		if desc == "" {
			// The official config stores one entry per pool model; reuse the key as
			// the value when the client sent no description so the write stays lossless.
			desc = entry.Key
		}
		out.Write(marshalJSONValue(desc))
	}
	out.WriteByte('}')
	return json.RawMessage(out.Bytes())
}

func (r agentPoolSetRequest) validateDefault(current []agentPoolEntry) error {
	if r.ClearPool || !r.HasDefaultModel {
		return nil
	}
	if r.DefaultModel == "" {
		if !r.HasEntries {
			return errors.New("清空 defaultModel 需要同时 clearPool 或提供 entries")
		}
		return nil
	}
	if r.HasEntries {
		current = r.Entries
	}
	for _, entry := range current {
		if entry.Key == r.DefaultModel {
			return nil
		}
	}
	return fmt.Errorf("defaultModel %s 不在 entries 中", r.DefaultModel)
}

// Build the forward and rollback patches together so each uses the same keys.
// Clearing timeout retains an empty subagent table. Clearing steps does not.
func (r agentPoolSetRequest) runtimePatches(original []byte, doc map[string]any) (changes, rollback []tomlIntFieldPatch) {
	add := func(section string, aliases []string, clear, keepEmpty bool, value int) {
		field := tomlIntFieldPatch{Section: section, Canonical: aliases[0], Aliases: aliases}
		change := field
		if clear {
			change.Op = tomlIntFieldRestore
			change.KeepEmptySection = keepEmpty
		} else {
			change.Op = tomlIntFieldSet
			change.Value = int64(value)
		}
		changes = append(changes, change)
		restore := field
		restore.Op = tomlIntFieldRestore
		_, restore.KeepEmptySection = doc[section]
		restore.RestoreEntries = readDiskTOMLIntEntriesOrdered(original, doc, section, aliases)
		rollback = append(rollback, restore)
	}
	if r.HasTimeout || r.ClearTimeout {
		add("subagent", []string{"timeout_ms", "timeoutMs"}, r.ClearTimeout, true, r.TargetTimeoutMs)
	}
	if r.HasMaxStepsPerTurn || r.ClearMaxSteps {
		add("loop_control", []string{"max_steps_per_turn", "maxStepsPerTurn", "max_steps_per_run"}, r.ClearMaxSteps, false, r.MaxStepsPerTurn)
	}
	return changes, rollback
}
