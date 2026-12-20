package extbridge

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"io"
	"net/http"
	"sort"
	"strings"
	"time"
)

func setExtensionModelsCacheTTL(doc map[string]any) {
	// Official Kimi extension reads `o.cacheTtlSeconds ?? o.cache_ttl_seconds`,
	// so strip any upstream camelCase TTL before setting our short local TTL.
	delete(doc, "cacheTtlSeconds")
	doc["cache_ttl_seconds"] = extensionModelsCacheTTLSeconds
}

func upstreamModelsCacheKey(r *http.Request) string {
	sum := sha256.Sum256([]byte(
		strings.TrimSpace(r.Header.Get("Authorization")) + "\x00" +
			strings.TrimSpace(r.Header.Get("X-Language")) + "\x00" +
			r.URL.RequestURI(),
	))
	return hex.EncodeToString(sum[:])
}

func (m *Manager) getCachedUpstreamModels(key string) (http.Header, []byte, bool) {
	m.modelsCacheMu.Lock()
	defer m.modelsCacheMu.Unlock()
	if m.modelsCache == nil {
		return nil, nil, false
	}
	entry, ok := m.modelsCache[key]
	if !ok || time.Now().After(entry.expiresAt) {
		delete(m.modelsCache, key)
		return nil, nil, false
	}
	return entry.headers.Clone(), append([]byte(nil), entry.body...), true
}

func (m *Manager) putCachedUpstreamModels(key string, headers http.Header, body []byte) {
	m.modelsCacheMu.Lock()
	defer m.modelsCacheMu.Unlock()
	if m.modelsCache == nil {
		m.modelsCache = make(map[string]upstreamModelsCacheEntry)
	}
	now := time.Now()
	for k, v := range m.modelsCache {
		if now.After(v.expiresAt) {
			delete(m.modelsCache, k)
		}
	}
	if len(m.modelsCache) >= maxUpstreamModelsCacheEntries {
		for k := range m.modelsCache {
			delete(m.modelsCache, k)
			if len(m.modelsCache) < maxUpstreamModelsCacheEntries {
				break
			}
		}
	}
	m.modelsCache[key] = upstreamModelsCacheEntry{
		headers:   headers.Clone(),
		body:      append([]byte(nil), body...),
		expiresAt: now.Add(upstreamModelsCacheTTL),
	}
}

func (m *Manager) handleModels(w http.ResponseWriter, r *http.Request, cfg Config, configRev int64) {
	origin := r.Header.Get("Origin")
	if m.isSelfTest(r) {
		base := map[string]any{
			"object":            "list",
			"default_model_id":  "",
			"cache_ttl_seconds": extensionModelsCacheTTLSeconds,
			"data":              []any{},
		}
		m.mergeInjectedModels(r.Context(), base, cfg)
		writeCORSHeaders(w, origin, "")
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")
		w.WriteHeader(http.StatusOK)
		_ = json.NewEncoder(w).Encode(base)
		return
	}

	cacheKey := upstreamModelsCacheKey(r)
	respHeaders, body, cached := m.getCachedUpstreamModels(cacheKey)
	if !cached {
		upReq, err := m.buildUpstreamRequest(r, nil, true)
		if err != nil {
			m.recordError("models_request_failed")
			m.writeOpenAIError(w, origin, http.StatusBadGateway, "upstream_error", "无法连接官方扩展服务，请检查网络后重试。")
			return
		}
		resp, err := m.upstreamClient().Do(upReq)
		if err != nil {
			m.recordError("models_upstream_unreachable")
			m.writeOpenAIError(w, origin, http.StatusBadGateway, "upstream_error", "无法连接官方扩展服务，请检查网络后重试。")
			return
		}
		defer resp.Body.Close()

		var readErr error
		body, readErr = io.ReadAll(io.LimitReader(resp.Body, maxModelsBodyBytes+1))
		if readErr != nil || len(body) > maxModelsBodyBytes {
			m.recordError("models_upstream_read_failed")
			m.writeOpenAIError(w, origin, http.StatusBadGateway, "upstream_error", "读取扩展模型列表失败。")
			return
		}

		if resp.StatusCode != http.StatusOK {
			copyResponseHeaders(w.Header(), resp.Header, false)
			w.WriteHeader(resp.StatusCode)
			_, _ = w.Write(body)
			return
		}
		respHeaders = resp.Header
	}

	var doc map[string]any
	dec := json.NewDecoder(bytes.NewReader(body))
	dec.UseNumber()
	if err := dec.Decode(&doc); err != nil || doc == nil {
		copyResponseHeaders(w.Header(), respHeaders, false)
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write(body)
		return
	}
	if !cached {
		m.putCachedUpstreamModels(cacheKey, respHeaders, body)
	}

	if cfg.InjectModels {
		m.mergeInjectedModels(r.Context(), doc, cfg)
	} else {
		setExtensionModelsCacheTTL(doc)
	}
	out, err := json.Marshal(doc)
	if err != nil {
		copyResponseHeaders(w.Header(), respHeaders, false)
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write(body)
		return
	}
	copyResponseHeaders(w.Header(), respHeaders, true)
	// Never leak another extension origin's cached CORS header across browsers.
	w.Header().Del("Access-Control-Allow-Origin")
	w.Header().Del("Access-Control-Allow-Credentials")
	w.Header().Del("Access-Control-Allow-Methods")
	w.Header().Del("Access-Control-Allow-Headers")
	if isExtensionOrigin(origin) {
		writeCORSHeaders(w, origin, "")
	}
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(out)
	m.recordModelsSynced(configRev)
}

func filterInjectedModels(models []GatewayModel, cfg Config) []GatewayModel {
	if !strings.EqualFold(strings.TrimSpace(cfg.ModelSyncMode), ModelSyncSelected) {
		return models
	}
	if len(cfg.SelectedModelIDs) == 0 {
		return nil
	}
	allowed := make(map[string]struct{}, len(cfg.SelectedModelIDs))
	for _, id := range cfg.SelectedModelIDs {
		if trimmed := strings.TrimSpace(id); trimmed != "" {
			allowed[trimmed] = struct{}{}
		}
	}
	out := make([]GatewayModel, 0, len(allowed))
	for _, gm := range models {
		if _, ok := allowed[gm.ID]; ok {
			out = append(out, gm)
		}
	}
	return out
}

func (m *Manager) mergeInjectedModels(ctx context.Context, doc map[string]any, cfg Config) {
	models := filterInjectedModels(m.listModels(ctx), cfg)
	if len(models) == 0 {
		setExtensionModelsCacheTTL(doc)
		return
	}
	existing, _ := doc["data"].([]any)
	extraOfficial, _ := doc["more_models"].([]any)
	extraOfficialCamel, _ := doc["moreModels"].([]any)
	officialPool := make([]any, 0, len(existing)+len(extraOfficial)+len(extraOfficialCamel))
	officialPool = append(officialPool, existing...)
	officialPool = append(officialPool, extraOfficial...)
	officialPool = append(officialPool, extraOfficialCamel...)

	officialNames := make(map[string]bool)
	if !cfg.HideOfficialModels {
		for _, raw := range officialPool {
			obj, _ := raw.(map[string]any)
			if obj == nil {
				continue
			}
			if dn, _ := obj["display_name"].(string); strings.TrimSpace(dn) != "" {
				officialNames[strings.ToLower(strings.TrimSpace(dn))] = true
			}
		}
	}
	ordered := orderGatewayModels(models, cfg.TargetModelID)
	seen := make(map[string]struct{}, len(ordered)+len(officialPool))
	merged := make([]any, 0, len(ordered)+len(officialPool))

	// When official models are shown, keep all official models (including
	// upstream more_models/moreModels) first as one contiguous block and place
	// imported models cleanly after them so official entries never trail below
	// imported kcp/ models.
	if !cfg.HideOfficialModels {
		for _, raw := range officialPool {
			if obj, _ := raw.(map[string]any); obj != nil {
				if id, _ := obj["id"].(string); id != "" {
					if _, dup := seen[id]; dup {
						continue
					}
					seen[id] = struct{}{}
				}
			}
			merged = append(merged, raw)
		}
	}

	firstInjectedExtID := ""
	targetExists := false
	for _, gm := range ordered {
		if gm.ID == "" {
			continue
		}
		extID := m.profile.ModelPrefix + gm.ID
		if _, dup := seen[extID]; dup {
			continue
		}
		seen[extID] = struct{}{}
		if firstInjectedExtID == "" {
			firstInjectedExtID = extID
		}
		if cfg.TargetModelID != "" && gm.ID == cfg.TargetModelID {
			targetExists = true
		}
		merged = append(merged, buildExtensionModelEntryWithOfficial(m.profile, gm, officialNames))
	}
	if cfg.HideOfficialModels && firstInjectedExtID == "" {
		setExtensionModelsCacheTTL(doc)
		return
	}
	doc["data"] = merged
	delete(doc, "more_models")
	delete(doc, "moreModels")
	setExtensionModelsCacheTTL(doc)
	if cfg.OverrideOfficial && targetExists {
		doc["default_model_id"] = m.profile.ModelPrefix + cfg.TargetModelID
	} else if cfg.HideOfficialModels && firstInjectedExtID != "" {
		if targetExists {
			doc["default_model_id"] = m.profile.ModelPrefix + cfg.TargetModelID
		} else {
			doc["default_model_id"] = firstInjectedExtID
		}
	}
}

func orderGatewayModels(models []GatewayModel, targetID string) []GatewayModel {
	out := append([]GatewayModel(nil), models...)
	sort.SliceStable(out, func(i, j int) bool {
		a, b := out[i], out[j]
		if targetID != "" {
			aTarget := a.ID == targetID
			bTarget := b.ID == targetID
			if aTarget != bTarget {
				return aTarget
			}
		}
		if a.IsKimiCode != b.IsKimiCode {
			return a.IsKimiCode
		}
		return false
	})
	return out
}

// CleanModelDisplayName strips raw provider-slug prefixes and duplicate
// trailing " · <provider>" suffixes so extension dropdown labels stay concise.
func CleanModelDisplayName(displayName, id, providerLabel string) string {
	name := strings.TrimSpace(displayName)
	if name == "" {
		name = strings.TrimSpace(id)
	}
	if slash := strings.Index(name, "/"); slash > 0 && slash < len(name)-1 {
		prefix := name[:slash]
		if !strings.ContainsAny(prefix, " \t") {
			name = strings.TrimSpace(name[slash+1:])
		}
	}
	if provider := strings.TrimSpace(providerLabel); provider != "" {
		for _, sep := range []string{" · ", "·", " - "} {
			suffix := sep + provider
			if strings.HasSuffix(name, suffix) {
				trimmed := strings.TrimSpace(strings.TrimSuffix(name, suffix))
				if trimmed != "" {
					name = trimmed
				}
				break
			}
		}
	}
	return name
}

func buildExtensionModelEntryWithOfficial(profile Profile, gm GatewayModel, officialNames map[string]bool) map[string]any {
	profile = profile.Normalize()
	name := CleanModelDisplayName(gm.DisplayName, gm.ID, gm.ProviderLabel)
	if len(officialNames) > 0 && officialNames[strings.ToLower(strings.TrimSpace(name))] {
		if gm.IsKimiCode {
			if !strings.Contains(strings.ToLower(name), "code") {
				name += " (Code)"
			}
		} else {
			name += profile.ModelCollisionTag
		}
	}
	desc := profile.ModelDefaultDesc
	if provider := strings.TrimSpace(gm.ProviderLabel); provider != "" {
		desc = provider + profile.ModelProviderSuffix
	}
	ctxWin := gm.ContextWindow
	if ctxWin <= 0 {
		ctxWin = 131072
	}
	entry := map[string]any{
		"id":                 profile.ModelPrefix + gm.ID,
		"object":             "model",
		"display_name":       name,
		"description":        desc,
		"max_context_tokens": ctxWin,
	}
	if len(gm.SupportedEfforts) > 0 {
		opts := make([]map[string]any, 0, len(gm.SupportedEfforts))
		for _, effort := range gm.SupportedEfforts {
			e := strings.TrimSpace(effort)
			if e == "" {
				continue
			}
			opts = append(opts, map[string]any{
				"effort":       e,
				"display_name": effortDisplayName(e),
			})
		}
		if len(opts) > 0 {
			entry["reasoning_effort_options"] = opts
			if def := strings.TrimSpace(gm.DefaultEffort); def != "" {
				entry["default_reasoning_effort"] = def
			} else {
				entry["default_reasoning_effort"] = opts[0]["effort"]
			}
		}
	}
	return entry
}

func effortDisplayName(effort string) string {
	switch strings.ToLower(effort) {
	case "low":
		return "Low"
	case "medium":
		return "Medium"
	case "high":
		return "High"
	case "xhigh":
		return "XHigh"
	case "max":
		return "Max"
	case "off", "none":
		return "Off"
	default:
		return effort
	}
}
