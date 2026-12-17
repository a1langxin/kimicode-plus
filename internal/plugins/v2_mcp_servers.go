package plugins

import (
	"encoding/json"
	"strings"

	"enhancedkimi/internal/redact"
)

// mcpServersPublicFields is the closed field set an mcp.servers server object
// may carry to a plugin. Anything else — config blobs, auth objects, unknown
// credential-shaped keys — is dropped before the plugin sees the answer.
var mcpServersPublicFields = map[string]bool{
	"name": true, "id": true, "status": true, "enabled": true,
	"transport": true, "type": true, "tools": true, "toolcount": true,
	"command": true, "args": true, "url": true, "endpoint": true,
	"env": true, "headers": true, "config": true,
}

// mcpConfigPublicFields is the closed field set a server's config sub-object
// may expose; the same masking rules as the parent apply to what survives.
var mcpConfigPublicFields = map[string]bool{
	"enabled": true, "disabled": true, "transport": true, "type": true,
	"command": true, "args": true, "url": true, "env": true, "headers": true,
}

// mcpToolPublicFields is the closed field set one tool description keeps.
var mcpToolPublicFields = map[string]bool{
	"name": true, "description": true, "inputSchema": true,
}

// mcpProjectToWhitelist copies only the allowlisted keys of one object, applies
// a per-key masker to each kept value and recurses into nested allowlisted
// objects. The masker is applied even to kept keys, so a hostile value inside
// a public field (a token in `status`, a secret in `message`) is still
// scrubbed.
func mcpProjectToWhitelist(value any, fields map[string]bool, mask func(key string, item any) any) map[string]any {
	obj, ok := value.(map[string]any)
	if !ok {
		return nil
	}
	out := make(map[string]any, len(fields))
	for name, item := range obj {
		if !fields[strings.ToLower(name)] {
			continue
		}
		lower := strings.ToLower(name)
		if lower == "config" {
			// config is re-projected through its own whitelist before masking.
			if sub, ok := item.(map[string]any); ok {
				filtered := make(map[string]any, len(sub))
				for subName, subItem := range sub {
					if mcpConfigPublicFields[strings.ToLower(subName)] {
						filtered[subName] = subItem
					}
				}
				out[name] = mask(name, filtered)
				continue
			}
			continue
		}
		out[name] = mask(name, item)
	}
	return out
}

// sanitizeMCPServersPayload projects every server object onto the public field
// whitelist and masks what survives: env/headers keep key names with
// [REDACTED] values, args go through the mixed-type arg masker, URLs and
// command strings are scrubbed, and every other value is recursively redacted.
// KAP answers may alias the server list under both `servers` and `items`; both
// names must resolve to the same projected list, because the generic masker
// would otherwise keep unknown fields of the aliased copy — including the
// credentials the whitelist exists to drop.
func sanitizeMCPServersPayload(value any) any {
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
		rawList, hasServers := typed["servers"].([]any)
		if !hasServers {
			rawList, hasServers = typed["items"].([]any)
		}
		if hasServers {
			cleanList := make([]any, len(rawList))
			for i, server := range rawList {
				cleanList[i] = sanitizeMCPServerObject(server)
			}
			out := make(map[string]any, len(typed))
			for name, item := range typed {
				if name == "servers" || name == "items" {
					continue
				}
				out[name] = mcpRedactValue(item, name)
			}
			out["servers"] = cleanList
			out["items"] = cleanList
			return out
		}
		return mcpRedactValue(typed, "")
	case json.RawMessage:
		return redact.Text(string(typed))
	case string:
		return redact.Text(typed)
	default:
		return mcpRedactValue(typed, "")
	}
}

// sanitizeMCPServerObject whitelists and masks one server record. The `tools`
// list is projected to name/description/inputSchema only; a non-shape answer
// (an unexpected list of strings, say) is masked element-wise instead.
func sanitizeMCPServerObject(value any) any {
	mask := func(key string, item any) any {
		lower := strings.ToLower(key)
		switch {
		case lower == "env" || lower == "headers":
			return mcpRedactStringMap(item)
		case lower == "args":
			if list, ok := item.([]any); ok {
				return mcpRedactMixedArgs(list)
			}
			return mcpRedactValue(item, key)
		case lower == "url" || lower == "endpoint":
			if text, ok := item.(string); ok {
				return mcpRedactURL(text)
			}
			return mcpRedactValue(item, key)
		case lower == "command":
			if text, ok := item.(string); ok {
				return mcpRedactCommand(text)
			}
			return mcpRedactValue(item, key)
		case lower == "tools":
			if list, ok := item.([]any); ok {
				tools := make([]any, len(list))
				for i, tool := range list {
					tools[i] = sanitizeMCPToolObject(tool)
				}
				return tools
			}
			return mcpRedactValue(item, key)
		}
		return mcpRedactValue(item, key)
	}
	projected := mcpProjectToWhitelist(value, mcpServersPublicFields, mask)
	if projected == nil {
		return mcpRedactValue(value, "")
	}
	return projected
}

// sanitizeMCPToolObject whitelists one tool record to name/description/
// inputSchema with recursive masking over what survives. Non-object entries are
// dropped rather than falling back to raw text masking so arbitrary upstream
// strings cannot smuggle opaque credentials.
func sanitizeMCPToolObject(value any) map[string]any {
	mask := func(key string, item any) any {
		if text, ok := item.(string); ok {
			return redactEmbeddedCredentials(text)
		}
		return mcpRedactValue(item, key)
	}
	return mcpProjectToWhitelist(value, mcpToolPublicFields, mask)
}
