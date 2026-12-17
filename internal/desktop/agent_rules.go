package desktop

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strings"
)

type agentRulesSnapshot struct {
	Revision              string           `json:"revision"`
	Rules                 []map[string]any `json:"rules"`
	DangerousCommandGuard bool             `json:"dangerousCommandGuard"`
}

type agentRulesSnapshotJSON struct {
	Revision              string           `json:"revision"`
	Rules                 []map[string]any `json:"rules"`
	DangerousCommandGuard bool             `json:"dangerousCommandGuard"`
	ReadbackMatched       bool             `json:"readbackMatched"`
}

func normalizeAgentRules(rules []map[string]any) []map[string]any {
	if rules == nil {
		return []map[string]any{}
	}
	return rules
}

func agentRulesRevision(rules []map[string]any, guard bool) string {
	stable := map[string]any{"rules": normalizeAgentRules(rules), "dangerousCommandGuard": guard}
	encoded, err := json.Marshal(stable)
	if err != nil {
		return ""
	}
	sum := sha256.Sum256(encoded)
	return hex.EncodeToString(sum[:])
}

func agentPermissionFields(root map[string]json.RawMessage) (json.RawMessage, bool) {
	raw, ok := root["permission"]
	if !ok {
		raw, ok = root["permissions"]
	}
	if !ok {
		return nil, false
	}
	return raw, isJSONObject(raw)
}

func decodeAgentRules(raw json.RawMessage) ([]map[string]any, bool, error) {
	var fields map[string]json.RawMessage
	if len(raw) == 0 || string(raw) == "null" {
		return []map[string]any{}, true, nil
	}
	if json.Unmarshal(raw, &fields) != nil {
		return []map[string]any{}, true, errors.New("官方配置的 permission 段无效")
	}
	guard := true
	if rawGuard, ok := fields["dangerous_command_guard"]; ok {
		var value bool
		if json.Unmarshal(rawGuard, &value) == nil {
			guard = value
		}
	} else if rawGuard, ok := fields["dangerousCommandGuard"]; ok {
		var value bool
		if json.Unmarshal(rawGuard, &value) == nil {
			guard = value
		}
	}
	rawRules, ok := fields["rules"]
	if !ok {
		return []map[string]any{}, guard, nil
	}
	var rules []map[string]any
	if json.Unmarshal(rawRules, &rules) != nil {
		return []map[string]any{}, guard, errors.New("官方配置的 permission.rules 列表无效")
	}
	return normalizeAgentRules(rules), guard, nil
}

func (s *NativeService) agentsRulesGet(ctx context.Context) (any, error) {
	raw, err := s.kap.Request(ctx, http.MethodGet, "/config", nil)
	if err != nil {
		return nil, err
	}
	root, err := agentConfigRoot(raw)
	if err != nil {
		return nil, err
	}
	permission, _ := agentPermissionFields(root)
	rules, guard, err := decodeAgentRules(permission)
	if err != nil {
		return nil, err
	}
	if rules == nil {
		rules = []map[string]any{}
	}
	return agentRulesSnapshotJSON{
		Revision:              agentRulesRevision(rules, guard),
		Rules:                 rules,
		DangerousCommandGuard: guard,
	}, nil
}

var agentRuleDecisions = map[string]bool{"allow": true, "ask": true, "deny": true}
var agentRuleScopes = map[string]bool{"user": true, "project": true}

func validateAgentRule(rule map[string]any) error {
	decision, _ := rule["decision"].(string)
	if !agentRuleDecisions[decision] {
		return errors.New("规则 decision 只能是 allow、ask 或 deny")
	}
	scope, _ := rule["scope"].(string)
	if !agentRuleScopes[scope] {
		return errors.New("规则 scope 只能是 user 或 project")
	}
	pattern, _ := rule["pattern"].(string)
	pattern = strings.TrimSpace(pattern)
	if pattern == "" {
		return errors.New("规则 pattern 不能为空")
	}
	if strings.Contains(pattern, "(") {
		if !strings.HasSuffix(pattern, ")") {
			return errors.New("规则 pattern 括号不闭合")
		}
		open := strings.Index(pattern, "(")
		if strings.TrimSpace(pattern[:open]) == "" {
			return errors.New("规则 pattern 括号前必须有工具名")
		}
	}
	return nil
}

func agentRulesSetPayload(input map[string]any) (agentRulesSetRequest, error) {
	request := agentRulesSetRequest{}
	allowed := map[string]bool{"revision": true, "rules": true, "dangerousCommandGuard": true}
	for key := range input {
		if !allowed[key] {
			return request, fmt.Errorf("不接受未知字段 %s", key)
		}
	}
	revision, _ := input["revision"].(string)
	request.Revision = strings.TrimSpace(revision)
	rawRules, ok := input["rules"].([]any)
	if !ok {
		return request, errors.New("rules 需要列表")
	}
	request.Rules = make([]map[string]any, 0, len(rawRules))
	for _, item := range rawRules {
		rule, ok := item.(map[string]any)
		if !ok {
			return request, errors.New("rules 每一项必须是对象")
		}
		if err := validateAgentRule(rule); err != nil {
			return request, err
		}
		request.Rules = append(request.Rules, rule)
	}
	if raw, ok := input["dangerousCommandGuard"]; ok {
		value, isBool := raw.(bool)
		if !isBool {
			return request, errors.New("dangerousCommandGuard 需要布尔值")
		}
		request.HasGuard = true
		request.Guard = value
	}
	return request, nil
}

type agentRulesSetRequest struct {
	Revision string
	Rules    []map[string]any
	HasGuard bool
	Guard    bool
}

func buildAgentRulesPatch(request agentRulesSetRequest, currentPermission json.RawMessage) map[string]json.RawMessage {
	// Preserve the permission section's other fields (matcher tables, tool
	// switches the core added later) so the patch carries only what this call owns.
	updates := map[string]json.RawMessage{"rules": marshalJSONValue(request.Rules)}
	if request.HasGuard {
		updates["dangerous_command_guard"] = marshalJSONValue(request.Guard)
	}
	permission := orderedJSONObjectRaw(preservedKeyOrder(currentPermission, nil), updates)
	return map[string]json.RawMessage{"permission": permission}
}

func orderedJSONObjectRaw(order []preservedField, updates map[string]json.RawMessage) json.RawMessage {
	var out bytes.Buffer
	out.WriteByte('{')
	comma := false
	write := func(key string, value json.RawMessage) {
		if value == nil {
			return
		}
		if comma {
			out.WriteByte(',')
		}
		comma = true
		encoded, _ := json.Marshal(key)
		out.Write(encoded)
		out.WriteByte(':')
		out.Write(value)
	}
	for _, field := range order {
		if _, updated := updates[field.Key]; updated {
			continue
		}
		write(field.Key, field.Value)
	}
	for _, key := range []string{"rules", "dangerous_command_guard"} {
		if value, ok := updates[key]; ok && value != nil {
			write(key, value)
		}
	}
	out.WriteByte('}')
	return json.RawMessage(out.Bytes())
}

func (s *NativeService) agentsRulesSet(ctx context.Context, input map[string]any) (any, error) {
	request, err := agentRulesSetPayload(input)
	if err != nil {
		return nil, &NativeError{Code: "AGENT_CONFIG_INVALID", Message: err.Error(), Status: http.StatusBadRequest}
	}
	unlock, err := s.acquireProviderModelsLock(ctx)
	if err != nil {
		return nil, err
	}
	defer unlock()

	s.invalidateOfficialConfigCache()
	raw, err := s.kap.Request(ctx, http.MethodGet, "/config", nil)
	if err != nil {
		return nil, err
	}
	root, err := agentConfigRoot(raw)
	if err != nil {
		return nil, err
	}
	permission, _ := agentPermissionFields(root)
	rules, guard, err := decodeAgentRules(permission)
	if err != nil {
		return nil, err
	}
	live := agentRulesRevision(rules, guard)
	if request.Revision == "" || request.Revision != live {
		return nil, agentConfigConflict()
	}

	patch := buildAgentRulesPatch(request, permission)
	if _, err := s.kap.Request(ctx, http.MethodPost, "/config", patch); err != nil {
		return nil, err
	}
	s.invalidateOfficialConfigCache()

	after, err := s.kap.Request(ctx, http.MethodGet, "/config", nil)
	if err != nil {
		return nil, fmt.Errorf("已提交，无法读回核对：%w", err)
	}
	afterRoot, err := agentConfigRoot(after)
	if err != nil {
		return nil, fmt.Errorf("已提交，无法读回核对：%w", err)
	}
	afterPermission, _ := agentPermissionFields(afterRoot)
	afterRules, afterGuard, err := decodeAgentRules(afterPermission)
	if err != nil {
		return nil, fmt.Errorf("已提交，无法读回核对：%w", err)
	}
	if afterRules == nil {
		afterRules = []map[string]any{}
	}
	expectedGuard := guard
	if request.HasGuard {
		expectedGuard = request.Guard
	}
	matched := agentRulesRevision(afterRules, afterGuard) == agentRulesRevision(request.Rules, expectedGuard)
	if afterGuard != expectedGuard {
		matched = false
	}
	return agentRulesSnapshotJSON{
		Revision:              agentRulesRevision(afterRules, afterGuard),
		Rules:                 afterRules,
		DangerousCommandGuard: afterGuard,
		ReadbackMatched:       matched,
	}, nil
}
