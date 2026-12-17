package plugins

import (
	"encoding/json"
	"strings"

	"enhancedkimi/internal/redact"
)

// mcpSensitiveFieldNames are JSON field names a standalone credential value is
// routinely stored under in an MCP answer. Any non-trivial value under one of
// them is masked wholesale: an opaque token has no format redact.Text can spot.
var mcpSensitiveFieldNames = map[string]bool{
	"token": true, "apikey": true, "api_key": true, "secret": true,
	"password": true, "passwd": true, "pass": true, "auth": true,
	"authorization": true, "bearer": true, "cookie": true,
	"credential": true, "credentials": true, "privatekey": true,
	"private_key": true, "clientsecret": true, "client_secret": true,
	"accesstoken": true, "access_token": true, "refreshtoken": true,
	"refresh_token": true, "sessiontoken": true, "session_token": true,
	"authtoken": true, "auth_token": true, "apikeyheader": true,
	"api_key_header": true, "secretkey": true, "secret_key": true,
	"accesskey": true, "access_key": true,
}

// mcpInsensitiveFieldNames keep their values even where the name contains a
// sensitive substring: status shapes and identifiers are not credentials.
var mcpInsensitiveFieldNames = map[string]bool{
	"enabled": true, "name": true, "id": true, "status": true,
	"type": true, "transport": true, "tools": true, "ok": true,
	"latencyms": true, "latency_ms": true, "state": true, "mode": true,
	"count": true, "kind": true, "version": true, "title": true,
}

// mcpRedactLeafValue masks one scalar leaf: strings go through URL and
// KEY=VALUE scrubbing plus redact.Text, non-empty non-bool scalars under a
// sensitive name become the placeholder.
func mcpRedactLeafValue(value any, key string) any {
	switch typed := value.(type) {
	case nil, bool:
		return value
	case string:
		return redactEmbeddedCredentials(typed)
	case float64, int, int64:
		return value
	default:
		_ = typed
		return mcpRedactedPlaceholder
	}
}

// mcpMaskSensitiveField masks every leaf of one sensitive-named field. A map
// value is an opaque credential bundle, so all of its leaves are masked rather
// than trusting any inner key name.
func mcpMaskSensitiveField(value any) any {
	switch typed := value.(type) {
	case nil, bool:
		return value
	case map[string]any:
		out := make(map[string]any, len(typed))
		for name, item := range typed {
			out[name] = mcpMaskSensitiveField(item)
		}
		return out
	case []any:
		out := make([]any, len(typed))
		for i, item := range typed {
			out[i] = mcpMaskSensitiveField(item)
		}
		return out
	case string:
		if typed == "" {
			return typed
		}
		return mcpRedactedPlaceholder
	case float64, int, int64:
		return value
	default:
		return mcpRedactedPlaceholder
	}
}

// mcpRedactValue walks one decoded JSON value from an MCP answer and masks the
// fields a plugin must not see. Maps are rewritten, slices are kept positional.
func mcpRedactValue(value any, key string) any {
	switch typed := value.(type) {
	case map[string]any:
		out := make(map[string]any, len(typed))
		for name, item := range typed {
			lower := strings.ToLower(name)
			switch {
			case mcpSensitiveFieldNames[lower] && !mcpInsensitiveFieldNames[lower]:
				out[name] = mcpMaskSensitiveField(item)
			case lower == "env" || lower == "headers":
				out[name] = mcpRedactStringMap(item)
			case lower == "url" || lower == "endpoint" || lower == "uri" || lower == "href":
				if text, ok := item.(string); ok {
					out[name] = mcpRedactURL(text)
				} else {
					out[name] = mcpRedactValue(item, name)
				}
			case lower == "args" || lower == "argv":
				if list, ok := item.([]any); ok {
					// One sequential walk tracks whether a sensitive flag is still
					// waiting for its value, so mixed arrays stay positional: a
					// string after a sensitive flag is masked like any other value,
					// and a non-string there is masked too — never turned into
					// null by the string-only path that used to require
					// allStrings before touching anything.
					redone := make([]any, len(list))
					holdValue := false
					for i, v := range list {
						if s, isStr := v.(string); isStr {
							if holdValue {
								redone[i] = mcpRedactedPlaceholder
								holdValue = false
								continue
							}
							redone[i] = mcpRedactArgValue(s)
							trimmed := strings.TrimSpace(s)
							if !strings.Contains(trimmed, "=") && mcpSensitiveArgFlagLike(trimmed) {
								holdValue = true
							}
							continue
						}
						if holdValue {
							redone[i] = mcpRedactedPlaceholder
							holdValue = false
							continue
						}
						redone[i] = mcpRedactValue(v, name)
					}
					out[name] = redone
				} else {
					out[name] = mcpRedactValue(item, name)
				}
			case lower == "command":
				if text, ok := item.(string); ok {
					out[name] = mcpRedactCommand(text)
				} else {
					out[name] = mcpRedactValue(item, name)
				}
			default:
				out[name] = mcpRedactValue(item, name)
			}
		}
		return out
	case []any:
		out := make([]any, len(typed))
		for i, item := range typed {
			out[i] = mcpRedactValue(item, key)
		}
		return out
	case string:
		return redactEmbeddedCredentials(typed)
	default:
		return value
	}
}

// mcpRedactStringMap keeps the key names of an env/header map and replaces every
// value with the redaction marker, so the plugin still sees configuration shape.
func mcpRedactStringMap(value any) map[string]any {
	out := map[string]any{}
	switch typed := value.(type) {
	case map[string]any:
		for name := range typed {
			out[name] = mcpRedactedPlaceholder
		}
	case []any:
		// Some servers serialize headers as [{name,value}]; keep names, drop values.
		for _, item := range typed {
			if entry, ok := item.(map[string]any); ok {
				if name, ok := entry["name"].(string); ok {
					out[name] = mcpRedactedPlaceholder
				}
			}
		}
	}
	return out
}

// mcpRedactMixedArgs masks one mixed-type args array in a single ordered walk:
// strings get flag/value scrubbing (including the hold-value rule for a
// sensitive flag), non-strings are masked wholesale while a sensitive flag
// holds, and every other non-string is recursively redacted. Nothing becomes
// null and positions never shift.
func mcpRedactMixedArgs(list []any) []any {
	out := make([]any, len(list))
	holdValue := false
	for i, v := range list {
		if s, isStr := v.(string); isStr {
			if holdValue {
				out[i] = mcpRedactedPlaceholder
				holdValue = false
				continue
			}
			out[i] = mcpRedactArgValue(s)
			trimmed := strings.TrimSpace(s)
			if !strings.Contains(trimmed, "=") && mcpSensitiveArgFlagLike(trimmed) {
				holdValue = true
			}
			continue
		}
		if holdValue {
			out[i] = mcpRedactedPlaceholder
			holdValue = false
			continue
		}
		out[i] = mcpRedactValue(v, "args")
	}
	return out
}

// sanitizeMCPPayload redacts one core MCP answer before it is handed to a
// plugin. Non-JSON answers are passed through redact.Text so error strings
// cannot leak tokens either.
func sanitizeMCPPayload(value any) any {
	switch typed := value.(type) {
	case nil:
		return nil
	case json.RawMessage:
		var decoded any
		if err := json.Unmarshal(typed, &decoded); err != nil {
			return redact.Text(string(typed))
		}
		return sanitizeMCPPayload(decoded)
	case string:
		return redact.Text(typed)
	default:
		return mcpRedactValue(typed, "")
	}
}
