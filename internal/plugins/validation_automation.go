package plugins

import (
	"encoding/json"
	"math"
	"net/http"
)

func validatePluginAutomationSet(payload json.RawMessage) (json.RawMessage, error) {
	var raw map[string]json.RawMessage
	if err := json.Unmarshal(payload, &raw); err != nil || raw == nil {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "automation.set 参数必须是 JSON 对象")
	}
	if len(raw) == 0 {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "automation.set 缺少可编辑字段")
	}
	sanitized := make(map[string]json.RawMessage, len(raw))
	for key, val := range raw {
		switch key {
		case "idleKeepAlive":
			var obj map[string]json.RawMessage
			if err := json.Unmarshal(val, &obj); err != nil || obj == nil {
				return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "idleKeepAlive 必须是对象")
			}
			if len(obj) == 0 {
				return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "idleKeepAlive 缺少可编辑字段")
			}
			for ik, iv := range obj {
				switch ik {
				case "enabled":
					var b bool
					if err := json.Unmarshal(iv, &b); err != nil {
						return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "idleKeepAlive.enabled 必须是布尔值")
					}
				case "pinnedOnly":
					var b bool
					if err := json.Unmarshal(iv, &b); err != nil {
						return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "idleKeepAlive.pinnedOnly 必须是布尔值")
					}
				case "defaultCount":
					if _, err := parseStrictInt64InRange(iv, 1, 20, "idleKeepAlive.defaultCount 须为 1–20 的整数"); err != nil {
						return nil, err
					}
				case "minQuotaPercent":
					if _, err := parseStrictInt64InRange(iv, 0, 100, "idleKeepAlive.minQuotaPercent 须为 0–100 的整数"); err != nil {
						return nil, err
					}
				case "autoMinContextTokens":
					if _, err := parseStrictInt64InRange(iv, 80_000, 2_000_000, "idleKeepAlive.autoMinContextTokens 须为 80000–2000000 的整数"); err != nil {
						return nil, err
					}
				case "autoMaxCount":
					if _, err := parseStrictInt64InRange(iv, 1, 2, "idleKeepAlive.autoMaxCount 须为 1–2 的整数"); err != nil {
						return nil, err
					}
				case "autoMaxDurationMinutes":
					if _, err := parseStrictInt64InRange(iv, 1, 60, "idleKeepAlive.autoMaxDurationMinutes 须为 1–60 的整数"); err != nil {
						return nil, err
					}
				case "autoMaxSessions":
					if _, err := parseStrictInt64InRange(iv, 1, 2, "idleKeepAlive.autoMaxSessions 须为 1–2 的整数"); err != nil {
						return nil, err
					}
				case "autoAllowWallet":
					var allow bool
					if err := json.Unmarshal(iv, &allow); err != nil {
						return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "idleKeepAlive.autoAllowWallet 必须是布尔值")
					}
					if allow {
						return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "受限自动保活不允许自动授权额外钱包额度")
					}
				default:
					return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "插件不允许修改 idleKeepAlive."+ik)
				}
			}
			sanitized["idleKeepAlive"] = val
		case "compaction":
			var obj map[string]json.RawMessage
			if err := json.Unmarshal(val, &obj); err != nil || obj == nil {
				return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "compaction 必须是对象")
			}
			if len(obj) == 0 {
				return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "compaction 缺少可编辑字段")
			}
			for ck, cv := range obj {
				switch ck {
				case "enabled":
					var b bool
					if err := json.Unmarshal(cv, &b); err != nil {
						return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "compaction.enabled 必须是布尔值")
					}
				case "warmOnly":
					var b bool
					if err := json.Unmarshal(cv, &b); err != nil {
						return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "compaction.warmOnly 必须是布尔值")
					}
				case "pinnedOnly":
					var b bool
					if err := json.Unmarshal(cv, &b); err != nil {
						return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "compaction.pinnedOnly 必须是布尔值")
					}
				case "idleMinutes":
					if _, err := parseStrictInt64InRange(cv, 5, 1440, "compaction.idleMinutes 须为 5–1440 的整数"); err != nil {
						return nil, err
					}
				case "contextThreshold":
					if _, err := parseStrictInt64InRange(cv, 1, 100, "compaction.contextThreshold 须为 1–100 的整数"); err != nil {
						return nil, err
					}
				default:
					return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "插件不允许修改 compaction."+ck)
				}
			}
			sanitized["compaction"] = val
		case "recovery":
			var rec map[string]json.RawMessage
			if err := json.Unmarshal(val, &rec); err != nil || rec == nil {
				return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "recovery 必须是对象")
			}
			if len(rec) == 0 {
				return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "recovery 缺少可编辑字段")
			}
			for rk := range rec {
				if rk != "enabled" && rk != "intervalSeconds" {
					return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "插件不允许修改 recovery."+rk)
				}
			}
			sanitized["recovery"] = val
		default:
			return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "插件不允许修改自动化配置节 "+key)
		}
	}
	encoded, err := json.Marshal(sanitized)
	if err != nil {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_PARAMS_INVALID", "无法序列化 automation.set 参数")
	}
	return encoded, nil
}

func parseOptionalInt64(v any) (int64, bool) {
	switch n := v.(type) {
	case float64:
		if n == math.Trunc(n) && n > 0 {
			return int64(n), true
		}
	case int64:
		if n > 0 {
			return n, true
		}
	case int:
		if n > 0 {
			return int64(n), true
		}
	}
	return 0, false
}

