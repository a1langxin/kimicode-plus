package plugins

import (
	"encoding/json"
	"net/http"
	"testing"
)

// Match the JSON crossing the plugin/core boundary, including absent vs explicit
// zero, false and empty values. Field order in a JSON object is immaterial.
func TestV2ForwardedParameters(t *testing.T) {
	for _, tt := range []struct {
		name, action, input, want string
	}{
		{"account zero and empty", "accounts.switch",
			`{"id":" a ","expectedPid":0,"force":false,"expectedBindingEpoch":0,"expectedSourceWorkspaceId":" ","expectedTargetWorkspaceId":"","expectedTurnId":" ","allowWallet":null}`,
			`{"id":"a","expectedPid":0,"force":false,"expectedBindingEpoch":0,"expectedSourceWorkspaceId":"","expectedTargetWorkspaceId":""}`},
		{"continue zero and empty", "sessions.continue",
			`{"id":" s ","expectedWorkspaceId":" ","expectedAccountId":"  ","expectedContextRevision":" rev ","bindingEpoch":0,"expectedBindingEpoch":0}`,
			`{"id":" s ","expectedWorkspaceId":"","expectedContextRevision":"rev"}`},
		{"compact fallback", "sessions.compact",
			`{"id":" ","sessionId":" other ","bindingEpoch":3,"expectedBindingEpoch":0}`,
			`{"id":"other","expectedBindingEpoch":3}`},
		{"compact precedence", "sessions.compact",
			`{"id":" s ","sessionId":"other","bindingEpoch":3,"expectedBindingEpoch":4}`,
			`{"id":"s","expectedBindingEpoch":4}`},
		{"approval precedence", "sessions.approve",
			`{"sessionId":" s ","interactionId":"i","expiresAt":0,"passExpiresAt":88,"expectedWorkspaceId":" ","expectedUserId":""}`,
			`{"id":"s","interactionId":"i","value":null,"expiresAt":0,"expectedWorkspaceId":""}`},
		{"approval legacy expiry", "sessions.approve",
			`{"id":"s","interactionId":"i","value":false,"expiresAt":null,"passExpiresAt":12}`,
			`{"id":"s","interactionId":"i","value":false,"expiresAt":12}`},
		{"pin bounds and false", "keepalive.session.set",
			`{"sessionId":"s","mode":" pin ","targetCount":20,"durationMinutes":480,"pinned":false,"allowWallet":false,"pinnedDurationMinutes":60,"untilAt":" "}`,
			`{"id":"s","mode":"pin","targetCount":20,"durationMinutes":480,"pinned":false,"allowWallet":false,"pinnedDurationMinutes":60}`},
		{"wait fallback and floor", "sessions.wait", `{"id":"s","timeoutMs":1.5,"timeout_ms":1}`, `{"id":"s","timeoutMs":100}`},
		{"wait precedence", "sessions.wait", `{"id":"s","timeoutMs":250,"timeout_ms":500}`, `{"id":"s","timeoutMs":250}`},
		{"task aliases", "tasks.stop", `{"id":"s","taskId":" ","task_id":" t ","agentId":" one ","agent_id":"two"}`, `{"id":"s","taskId":"t","agentId":"one"}`},
		{"tool aliases", "tools.list", `{"sessionId":" ","session_id":" alt ","id":"s"}`, `{"sessionId":"alt"}`},
		{"history projection", "sessions.history", `{"id":"s","beforeOrdinal":0,"pageSize":100}`, `{"id":"s","before":0,"size":100,"agentId":null}`},
	} {
		t.Run(tt.name, func(t *testing.T) {
			var input, want map[string]any
			if err := json.Unmarshal([]byte(tt.input), &input); err != nil {
				t.Fatal(err)
			}
			if err := json.Unmarshal([]byte(tt.want), &want); err != nil {
				t.Fatal(err)
			}
			input["unrelated"] = "ignored"
			if err := validateSessionAction(tt.action, input); err != nil {
				t.Fatal(err)
			}
			gotJSON, err := json.Marshal(forwardParams(tt.action, input))
			if err != nil {
				t.Fatal(err)
			}
			wantJSON, err := json.Marshal(want)
			if err != nil {
				t.Fatal(err)
			}
			if string(gotJSON) != string(wantJSON) {
				t.Fatalf("%s forwarded %s, want %s", tt.action, gotJSON, wantJSON)
			}
		})
	}
}

// Multiple invalid fields must still identify the same first problem to the caller.
func TestV2ParameterErrorOrder(t *testing.T) {
	for _, tt := range []struct {
		action, input, code, message string
	}{
		{"accounts.switch", `{"id":"a","expectedPid":-1,"force":0}`, "PLUGIN_PARAMS_INVALID", "force 必须是布尔值"},
		{"accounts.switch", `{"id":"a","expectedTargetId":false,"expectedSourceWorkspaceId":4}`, "PLUGIN_PARAMS_INVALID", "expectedSourceWorkspaceId 必须是字符串"},
		{"sessions.approve", `{"id":"s","bindingEpoch":-1}`, "PLUGIN_APPROVAL_REQUIRED", "缺少审批 ID"},
		{"sessions.approve", `{"id":"s","interactionId":"i","bindingEpoch":-1,"expectedBindingEpoch":-2,"decision":0}`, "PLUGIN_PARAMS_INVALID", "bindingEpoch 必须是非负整数"},
		{"sessions.continue", `{"sessionId":"s","expectedTurnId":0}`, "PLUGIN_SESSION_REQUIRED", "缺少会话 ID"},
		{"sessions.continue", `{"id":"s","expectedTurnId":0,"bindingEpoch":-1}`, "PLUGIN_PARAMS_INVALID", "expectedTurnId 必须是字符串"},
		{"sessions.compact", `{"id":"s","bindingEpoch":-1,"expectedBindingEpoch":1.5}`, "PLUGIN_PARAMS_INVALID", "expectedBindingEpoch 必须是非负整数"},
		{"keepalive.session.set", `{"id":"s","mode":"pin","pinnedDurationMinutes":20}`, "PLUGIN_PARAMS_INVALID", "pinned 必须是布尔值"},
		{"sessions.history", `{"id":"s","beforeOrdinal":-1,"pageSize":1.5}`, "PLUGIN_HISTORY_PAGE", "pageSize 必须是 1–100 的整数"},
	} {
		t.Run(tt.action, func(t *testing.T) {
			var input map[string]any
			if err := json.Unmarshal([]byte(tt.input), &input); err != nil {
				t.Fatal(err)
			}
			err := validateSessionAction(tt.action, input)
			got, ok := err.(*Error)
			if !ok || got.Status != http.StatusBadRequest || got.Code != tt.code || got.Message != tt.message {
				t.Fatalf("%s returned %#v, want 400 %s %q", tt.input, err, tt.code, tt.message)
			}
		})
	}
}
