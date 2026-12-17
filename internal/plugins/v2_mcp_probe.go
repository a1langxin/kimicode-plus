package plugins

import (
	"encoding/json"
	"fmt"
	"math"
	"net/http"
	"strings"

	"enhancedkimi/internal/redact"
)

// mcpTestPublicFields is the closed field set an mcp.test probe answer may
// carry. Upstream headers/env/config/auth/token/secret keys and anything
// unrecognized never reach the plugin; message/error are rewritten below and
// stay on the list only so the projection keeps those keys shaped.
var mcpTestPublicFields = map[string]bool{
	"name": true, "ok": true, "healthy": true, "status": true,
	"latencyms": true, "durationms": true, "tools": true, "toolcount": true,
	"transport": true, "type": true, "enabled": true, "errorcode": true,
	"statuscode": true,
	"code":       true, "message": true, "error": true, "command": true,
}

var mcpTestAllowedErrorCodes = map[string]bool{
	"TIMEOUT":             true,
	"UNAVAILABLE":         true,
	"UNREACHABLE":         true,
	"AUTH_FAILED":         true,
	"NOT_FOUND":           true,
	"INVALID_CONFIG":      true,
	"CONNECTION_REFUSED":  true,
	"CONNECTION_RESET":    true,
	"PROTOCOL_ERROR":      true,
	"INTERNAL_ERROR":      true,
	"RATE_LIMITED":        true,
	"FORBIDDEN":           true,
	"UNAUTHORIZED":        true,
	"BAD_REQUEST":         true,
	"BAD_GATEWAY":         true,
	"SERVICE_UNAVAILABLE": true,
	"GATEWAY_TIMEOUT":     true,
	"ECONNREFUSED":        true,
	"ETIMEDOUT":           true,
	"ENOTFOUND":           true,
	"EHOSTUNREACH":        true,
	"ECONNRESET":          true,
	"EPIPE":               true,
	"EOF":                 true,
}

func mcpTestScalarString(value any, maxLen int) (string, bool) {
	text, ok := value.(string)
	if !ok {
		return "", false
	}
	trimmed := strings.TrimSpace(text)
	if trimmed == "" {
		return "", false
	}
	if maxLen > 0 && len(trimmed) > maxLen {
		trimmed = trimmed[:maxLen]
	}
	return trimmed, true
}

func mcpTestFiniteNumber(value any) (float64, bool) {
	var n float64
	switch v := value.(type) {
	case float64:
		n = v
	case float32:
		n = float64(v)
	case int:
		n = float64(v)
	case int64:
		n = float64(v)
	case json.Number:
		parsed, err := v.Float64()
		if err != nil {
			return 0, false
		}
		n = parsed
	default:
		return 0, false
	}
	if math.IsNaN(n) || math.IsInf(n, 0) || n < 0 || n > 1e12 {
		return 0, false
	}
	return n, true
}

// sanitizeMCPTestWhitelisted projects the probe answer onto canonical lowercase
// keys with explicit scalar/projected types only. Arbitrary upstream keys,
// mixed-case duplicates (`Message`, `Error`, `StatusCode`) and object-typed
// surprises are dropped; diagnostic `message`/`error` strings are always
// synthesized from fixed host copy so upstream error text can never leak.
func sanitizeMCPTestWhitelisted(value any) any {
	decoded := value
	if raw, ok := value.(json.RawMessage); ok {
		var parsed any
		if err := json.Unmarshal(raw, &parsed); err != nil {
			return map[string]any{"ok": false, "message": "MCP 服务探测失败"}
		}
		decoded = parsed
	}
	obj, ok := decoded.(map[string]any)
	if !ok {
		return map[string]any{"ok": false, "message": "MCP 服务探测失败"}
	}
	out := map[string]any{}
	hadErrorKey := false
	for rawKey, item := range obj {
		lower := strings.ToLower(rawKey)
		switch lower {
		case "error":
			hadErrorKey = true
		case "message":
			// Always synthesized by the host below.
		case "ok":
			if b, ok := item.(bool); ok {
				out["ok"] = b
			}
		case "healthy":
			if b, ok := item.(bool); ok {
				out["healthy"] = b
			}
		case "name":
			if s, ok := mcpTestScalarString(item, 120); ok {
				out["name"] = redactEmbeddedCredentials(s)
			}
		case "status":
			if s, ok := mcpTestScalarString(item, 64); ok {
				out["status"] = redactEmbeddedCredentials(s)
			}
		case "statuscode":
			if n, ok := mcpTestNumericCode(item); ok {
				out["statusCode"] = float64(n)
			}
		case "errorcode":
			if n, ok := mcpTestNumericCode(item); ok {
				out["errorCode"] = float64(n)
			} else if s, ok := mcpTestScalarString(item, 64); ok && mcpTestAllowedErrorCodes[strings.ToUpper(s)] {
				out["errorCode"] = strings.ToUpper(s)
			}
		case "code":
			if n, ok := mcpTestNumericCode(item); ok {
				out["code"] = float64(n)
			}
		case "latencyms":
			if n, ok := mcpTestFiniteNumber(item); ok {
				out["latencyMs"] = n
			}
		case "durationms":
			if n, ok := mcpTestFiniteNumber(item); ok {
				out["durationMs"] = n
			}
		case "toolcount":
			if n, ok := mcpTestNumericCode(item); ok {
				out["toolCount"] = float64(n)
			}
		case "transport":
			if s, ok := mcpTestScalarString(item, 32); ok {
				out["transport"] = redactEmbeddedCredentials(s)
			}
		case "type":
			if s, ok := mcpTestScalarString(item, 32); ok {
				out["type"] = redactEmbeddedCredentials(s)
			}
		case "url":
			if text, ok := item.(string); ok {
				out["url"] = mcpRedactURL(text)
			}
		case "endpoint":
			if text, ok := item.(string); ok {
				out["endpoint"] = mcpRedactURL(text)
			}
		case "uri":
			if text, ok := item.(string); ok {
				out["uri"] = mcpRedactURL(text)
			}
		case "command":
			if text, ok := item.(string); ok {
				out["command"] = mcpRedactCommand(text)
			}
		case "tools":
			if list, ok := item.([]any); ok {
				tools := make([]any, 0, len(list))
				for _, tool := range list {
					if sanitized := sanitizeMCPToolObject(tool); sanitized != nil {
						tools = append(tools, sanitized)
					}
				}
				out["tools"] = tools
			}
		}
	}
	diagnostic := mcpTestDiagnosticText(out)
	if diagnostic != "" {
		out["message"] = diagnostic
		if hadErrorKey {
			out["error"] = diagnostic
		}
	}
	return out
}

// hasAnyKey reports whether any spelling of the given keys is present.
func hasAnyKey(obj map[string]any, keys ...string) bool {
	for name := range obj {
		lower := strings.ToLower(name)
		for _, key := range keys {
			if lower == key {
				return true
			}
		}
	}
	return false
}

// mcpTestStatusWord maps the whitelisted status spelling onto a fixed word.
func mcpTestStatusWord(value any) string {
	if text, ok := value.(string); ok {
		return strings.ToLower(strings.TrimSpace(text))
	}
	return ""
}

// mcpTestNumericCode extracts a bounded numeric code the diagnostic may cite.
// Anything that is not a JSON number never reaches the text.
func mcpTestNumericCode(value any) (int, bool) {
	number, ok := mcpTestFiniteNumber(value)
	if !ok || number != float64(int(number)) || number < 0 || number >= 1e9 {
		return 0, false
	}
	return int(number), true
}

// mcpTestFieldValue reads a projected field case-insensitively: the whitelist
// keeps the upstream spelling of a key, so `statusCode` and `StatusCode` must
// resolve the same way.
func mcpTestFieldValue(projected map[string]any, key string) (any, bool) {
	value, ok := projected[key]
	if ok {
		return value, true
	}
	for name, item := range projected {
		if strings.EqualFold(name, key) {
			return item, true
		}
	}
	return nil, false
}

// mcpTestDiagnosticText chooses the fixed safe diagnostic from the projected
// fields. Every returned string is built from constants plus a bounded number,
// so no upstream text can ride along.
func mcpTestDiagnosticText(projected map[string]any) string {
	if okFlag, ok := projected["ok"].(bool); ok && okFlag {
		return "MCP 服务连接正常"
	}
	statusValue, _ := mcpTestFieldValue(projected, "status")
	if mcpTestStatusWord(statusValue) == "ok" || mcpTestStatusWord(statusValue) == "healthy" {
		return "MCP 服务连接正常"
	}
	if healthy, ok := projected["healthy"].(bool); ok && healthy {
		return "MCP 服务连接正常"
	}
	if text := mcpTestStatusWord(statusValue); strings.Contains(text, "timeout") || strings.Contains(text, "超时") {
		return "MCP 服务探测超时"
	}
	statusRaw, _ := mcpTestFieldValue(projected, "statusCode")
	errorRaw, _ := mcpTestFieldValue(projected, "errorCode")
	codeRaw, _ := mcpTestFieldValue(projected, "code")
	statusCode, hasStatusCode := mcpTestNumericCode(statusRaw)
	errorCode, hasErrorCode := mcpTestNumericCode(errorRaw)
	code, hasCode := mcpTestNumericCode(codeRaw)
	if hasStatusCode && (statusCode == http.StatusRequestTimeout || statusCode == http.StatusGatewayTimeout || statusCode == http.StatusServiceUnavailable) {
		return "MCP 服务探测超时"
	}
	if hasErrorCode {
		return fmt.Sprintf("MCP 服务探测失败（错误码 %d）", errorCode)
	}
	if hasStatusCode {
		return fmt.Sprintf("MCP 服务探测失败（HTTP %d）", statusCode)
	}
	if hasCode && !mcpTestStatusOKCode(code) {
		return fmt.Sprintf("MCP 服务探测失败（错误码 %d）", code)
	}
	return "MCP 服务探测失败"
}

// mcpTestStatusOKCode reports whether a bare code carries the ok meaning.
func mcpTestStatusOKCode(code int) bool {
	return code == 0 || code == http.StatusOK
}

// sanitizeMCPTestPayload applies the same masking to mcp.test answers, where
// error/message/detail/stderr/stdout/output/url are the leak channels. A
// command string is treated as an argv line: its words go through the same
// argument redactor an args list gets.
func sanitizeMCPTestPayload(value any) any {
	decoded := value
	if raw, ok := value.(json.RawMessage); ok {
		var parsed any
		if err := json.Unmarshal(raw, &parsed); err != nil {
			return redact.Text(string(raw))
		}
		decoded = parsed
	}
	switch typed := decoded.(type) {
	case map[string]any:
		out := make(map[string]any, len(typed))
		for name, item := range typed {
			lower := strings.ToLower(name)
			if lower == "url" || lower == "endpoint" || lower == "uri" {
				if text, ok := item.(string); ok {
					out[name] = mcpRedactURL(text)
					continue
				}
			}
			if lower == "command" {
				if text, ok := item.(string); ok {
					out[name] = mcpRedactCommand(text)
					continue
				}
			}
			if text, ok := item.(string); ok {
				out[name] = redactEmbeddedCredentials(text)
				continue
			}
			out[name] = sanitizeMCPTestPayload(item)
		}
		return out
	case []any:
		out := make([]any, len(typed))
		for i, item := range typed {
			out[i] = sanitizeMCPTestPayload(item)
		}
		return out
	case string:
		return redactEmbeddedCredentials(typed)
	default:
		return decoded
	}
}
