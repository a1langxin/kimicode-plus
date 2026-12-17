package plugins

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"net/url"
	"sort"
	"strings"
	"time"
)

// browserView is one web view owned by one plugin. The core owns the record and
// its authorization; the Electron side owns the actual WebContentsView and is
// told what the core accepted.
type browserView struct {
	PluginID   string `json:"pluginId"`
	InstanceID string `json:"instanceId"`
	ID         string `json:"viewId"`
	URL        string `json:"url"`
	Visible    bool   `json:"visible"`
	Created    string `json:"createdAt"`
}

// owned is the shape every browser answer uses. The host applies an Electron
// operation only for the plugin named here, and that name comes from the
// identity token this call was authorized with — never from the request body.
// A plugin therefore cannot address another plugin's page by naming it.
func owned(view browserView) map[string]any {
	return map[string]any{
		"pluginId":   view.PluginID,
		"instanceId": view.InstanceID,
		"viewId":     view.ID,
		"url":        view.URL,
		"visible":    view.Visible,
		"createdAt":  view.Created,
	}
}

// validateBrowserURL accepts only http(s), bounds the length, and refuses embedded
// credentials, so a plugin cannot smuggle file:, data: or javascript: into the
// isolated browser session.
func validateBrowserURL(raw string) (string, error) {
	raw = strings.TrimSpace(raw)
	if raw == "" || len(raw) > 2048 {
		return "", apiError(http.StatusBadRequest, "PLUGIN_BROWSER_URL", "网页地址必须为 1–2048 个字符")
	}
	parsed, err := url.Parse(raw)
	if err != nil || (parsed.Scheme != "http" && parsed.Scheme != "https") || parsed.Host == "" {
		return "", apiError(http.StatusBadRequest, "PLUGIN_BROWSER_URL", "只允许有效的 http 或 https 地址")
	}
	if parsed.User != nil {
		return "", apiError(http.StatusBadRequest, "PLUGIN_BROWSER_URL", "网页地址不能包含账号或密码")
	}
	return parsed.String(), nil
}

// browserAction handles create, navigate, bounds, visibility, extraction and
// destruction of the caller's own views. A view id is scoped to its owner:
// another plugin's id is reported as missing, not denied, so the answer cannot be
// used to enumerate other plugins.
func (m *Manager) browserAction(ctx context.Context, id, action string, r *http.Request, params json.RawMessage) (any, error) {
	var input struct {
		ViewID     string  `json:"viewId"`
		InstanceID string  `json:"instanceId"`
		URL        string  `json:"url"`
		Visible    bool    `json:"visible"`
		X          float64 `json:"x"`
		Y          float64 `json:"y"`
		Width      float64 `json:"width"`
		Height     float64 `json:"height"`
		Mode       string  `json:"mode"`
		// Adapter is the site adapter a plugin asks the host to run against its
		// own view. The plugin supplies the source and the arguments; the core
		// only bounds and checks them, and the Electron side executes them in the
		// page with no access to the bridge.
		Adapter json.RawMessage `json:"adapter"`
	}
	if err := decodeInto(ctx, r, params, &input); err != nil {
		return nil, err
	}
	viewID := strings.TrimSpace(input.ViewID)
	instanceID := strings.TrimSpace(input.InstanceID)
	if !viewIDExpr.MatchString(instanceID) {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_BROWSER_VIEW", "网页视图实例 ID 无效")
	}
	registryID := instanceID + "/" + viewID
	if action != "browser.open" && viewID == "" {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_BROWSER_VIEW", "缺少 viewId")
	}
	if viewID != "" && !viewIDExpr.MatchString(viewID) {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_BROWSER_VIEW", "viewId 只允许字母、数字、下划线和连字符")
	}
	switch action {
	case "browser.open":
		target, err := validateBrowserURL(input.URL)
		if err != nil {
			return nil, err
		}
		m.mu.Lock()
		if m.views == nil {
			m.views = map[string]map[string]*browserView{}
		}
		views := m.views[id]
		if views == nil {
			views = map[string]*browserView{}
			m.views[id] = views
		}
		if _, exists := views[registryID]; !exists && len(views) >= maxViewsPerPlug {
			m.mu.Unlock()
			return nil, apiError(http.StatusConflict, "PLUGIN_BROWSER_LIMIT", fmt.Sprintf("每个插件最多 %d 个网页视图", maxViewsPerPlug))
		}
		view := &browserView{PluginID: id, InstanceID: instanceID, ID: viewID, URL: target, Created: m.now().UTC().Format(time.RFC3339)}
		views[registryID] = view
		snapshot := *view
		m.mu.Unlock()
		return owned(snapshot), nil
	}
	m.mu.Lock()
	view := m.views[id][registryID]
	if view == nil {
		m.mu.Unlock()
		return nil, apiError(http.StatusNotFound, "PLUGIN_BROWSER_VIEW_MISSING", "没有这个网页视图")
	}
	switch action {
	case "browser.navigate":
		target, err := validateBrowserURL(input.URL)
		if err != nil {
			m.mu.Unlock()
			return nil, err
		}
		view.URL = target
		snapshot := *view
		m.mu.Unlock()
		return owned(snapshot), nil
	case "browser.back", "browser.forward", "browser.reload", "browser.openExternal":
		snapshot := *view
		m.mu.Unlock()
		return owned(snapshot), nil
	case "browser.bounds", "browser.visible":
		visible := input.Visible && input.Width > 0 && input.Height > 0
		view.Visible = visible
		snapshot := *view
		m.mu.Unlock()
		return owned(snapshot), nil
	case "browser.close":
		snapshot := *view
		delete(m.views[id], registryID)
		if len(m.views[id]) == 0 {
			delete(m.views, id)
		}
		m.mu.Unlock()
		answer := owned(snapshot)
		answer["closed"] = true
		return answer, nil
	case "browser.extract", "browser.adapter":
		// Both read the live page, which only the Electron side can do. The answer
		// names the exact view the core authorized, so the renderer cannot be
		// talked into reading a different one. An adapter also carries the source
		// it is asked to run, so the caller's own code travels with the answer
		// instead of being looked up anywhere.
		snapshot := *view
		m.mu.Unlock()
		answer := owned(snapshot)
		if action == "browser.adapter" {
			adapter, adapterErr := normalizeAdapter(input.Adapter)
			if adapterErr != nil {
				return nil, adapterErr
			}
			answer["adapter"] = adapter
		}
		return answer, nil
	}
	m.mu.Unlock()
	return nil, apiError(http.StatusBadRequest, "PLUGIN_ACTION_UNKNOWN", "未知的网页视图动作")
}

// releaseViews drops every view a plugin owns. The Electron side is torn down by
// the renderer when the plugin's scope is released; this registry is the core's
// half of the same transition, so a stopped plugin cannot be addressed again.
func (m *Manager) releaseViews(id string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	delete(m.views, id)
}

// Views reports the views one plugin still owns, which is the observable proof
// that a stopped plugin released everything.
func (m *Manager) Views(id string) []browserView {
	m.mu.Lock()
	defer m.mu.Unlock()
	out := []browserView{}
	for _, view := range m.views[id] {
		out = append(out, *view)
	}
	sort.Slice(out, func(i, j int) bool {
		if out[i].ID == out[j].ID {
			return out[i].InstanceID < out[j].InstanceID
		}
		return out[i].ID < out[j].ID
	})
	return out
}
