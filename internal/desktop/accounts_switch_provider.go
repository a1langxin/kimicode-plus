package desktop

import (
	"context"
	"errors"
	"fmt"
	"maps"
	"net/http"
)

type switchProvider struct {
	oauthKey  string
	oauthHost string
	baseURL   string
}

// Copy only the two maps we edit. The original object remains intact for rollback.
func copySwitchProvider(current map[string]any) (map[string]any, map[string]any) {
	provider := maps.Clone(current)
	original, _ := current["oauth"].(map[string]any)
	oauth := maps.Clone(original)
	if oauth == nil {
		oauth = map[string]any{}
	}
	delete(provider, "base_url")
	delete(oauth, "host")
	delete(oauth, "oauth_host")
	provider["oauth"] = oauth
	return provider, oauth
}

func (p switchProvider) patch(current map[string]any) map[string]any {
	if current == nil {
		// A signed-out client may have no managed provider yet.
		current = map[string]any{"type": "kimi", "apiKey": ""}
	}
	provider, oauth := copySwitchProvider(current)
	provider["baseUrl"] = p.baseURL
	oauth["key"] = "oauth/" + sanitizeOAuthKey(p.oauthKey)
	if _, ok := oauth["storage"]; !ok {
		oauth["storage"] = "file"
	}
	if p.oauthHost != "" {
		oauth["oauthHost"] = p.oauthHost
	} else {
		delete(oauth, "oauthHost")
	}
	return provider
}

// Merge only switch-owned fields into the latest version, retaining unrelated concurrent edits.
func restoreSwitchProvider(latest, previous map[string]any) map[string]any {
	provider, oauth := copySwitchProvider(latest)
	if base, ok := previous["baseUrl"]; ok {
		provider["baseUrl"] = base
	} else if base, ok := previous["base_url"]; ok {
		provider["baseUrl"] = base
	}
	if prev, ok := previous["oauth"].(map[string]any); ok {
		if key, ok := prev["key"]; ok {
			oauth["key"] = key
		}
		if host, ok := prev["oauthHost"]; ok {
			oauth["oauthHost"] = host
		} else if host, ok := prev["oauth_host"]; ok {
			oauth["oauthHost"] = host
		} else {
			delete(oauth, "oauthHost")
		}
	}
	return provider
}

func (tx *accountSwitchTransaction) recheckProvider(ctx context.Context) error {
	s := tx.service
	key, host, base, exists, err := s.readManagedProviderConfig(ctx)
	if !tx.providerExists {
		if err != nil {
			return fmt.Errorf("写入前复核官方供应商配置失败：%w", err)
		}
		if exists {
			return &NativeError{Code: "CONFIG_CONFLICT", Status: http.StatusConflict, Message: "切换期间官方供应商配置已被其他操作创建，已中止切换"}
		}
		return nil
	}
	if err != nil {
		return fmt.Errorf("读取官方供应商配置失败：%w", err)
	}
	source := tx.source
	if !exists || key != source.oauthKey || host != source.oauthHost || normalizeBindingBaseURL(base) != normalizeBindingBaseURL(source.baseURL) {
		return &NativeError{Code: "CONFIG_CONFLICT", Status: http.StatusConflict, Message: "切换期间官方供应商配置被外部修改，已中止切换"}
	}
	current, ok, err := s.readManagedProviderObject(ctx)
	if err != nil {
		return fmt.Errorf("读取官方供应商配置失败：%w", err)
	}
	if !ok {
		return errors.New("切换期间官方供应商配置发生变化")
	}
	tx.previousProvider = current
	return nil
}

func (tx *accountSwitchTransaction) writeProvider(ctx context.Context, provider any) error {
	_, err := tx.service.kap.Request(ctx, http.MethodPost, "/config", map[string]any{
		"providers": map[string]any{defaultManagedProviderID: provider},
	})
	tx.service.invalidateOfficialConfigCache()
	return err
}

// Release configSaveMu before the caller starts rollback, which needs the same lock.
func (tx *accountSwitchTransaction) applyProvider(ctx context.Context) error {
	if tx.providerExists && !tx.keysDiffer {
		return nil
	}
	s := tx.service
	s.configSaveMu.Lock()
	if err := tx.recheckProvider(ctx); err != nil {
		s.configSaveMu.Unlock()
		return err
	}
	dest := tx.destination
	patch := dest.patch(tx.previousProvider)
	// The server may apply the patch before returning an error.
	tx.patchAttempted = true
	if err := tx.writeProvider(ctx, patch); err != nil {
		s.configSaveMu.Unlock()
		if !tx.providerExists {
			return fmt.Errorf("补回官方账号供应商配置失败：%w", err)
		}
		return fmt.Errorf("同步官方账号凭据路径失败：%w", err)
	}
	key, host, base, exists, err := s.readManagedProviderConfig(ctx)
	s.configSaveMu.Unlock()
	if err != nil || !exists || key != sanitizeOAuthKey(dest.oauthKey) || host != dest.oauthHost || normalizeBindingBaseURL(base) != normalizeBindingBaseURL(dest.baseURL) {
		return errors.New("官方供应商配置回读校验未通过")
	}
	return nil
}

func (tx *accountSwitchTransaction) restoreProvider(ctx context.Context) error {
	s := tx.service
	s.configSaveMu.Lock()
	defer s.configSaveMu.Unlock()
	var restore any // nil removes a provider that did not exist before this switch.
	if previous := tx.previousProvider; previous != nil {
		restore = previous
		if latest, exists, err := s.readManagedProviderObject(ctx); err == nil && exists && latest != nil {
			restore = restoreSwitchProvider(latest, previous)
		}
	}
	return tx.writeProvider(ctx, restore)
}
