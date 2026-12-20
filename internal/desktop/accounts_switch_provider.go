package desktop

import (
	"context"
	"errors"
	"fmt"
	"maps"
	"net/http"
	"reflect"
	"time"
)

type switchProvider struct {
	oauthKey  string
	oauthHost string
	baseURL   string
}

var switchProviderFields = []string{"baseUrl", "base_url", "type", "apiKey"}
var switchOAuthFields = []string{"key", "oauthHost", "oauth_host", "host", "storage"}

func (p switchProvider) patch(current map[string]any) map[string]any {
	provider := maps.Clone(current)
	if provider == nil {
		provider = map[string]any{"type": "kimi", "apiKey": ""}
	}
	original, _ := current["oauth"].(map[string]any)
	oauth := maps.Clone(original)
	if oauth == nil {
		oauth = map[string]any{}
	}
	delete(provider, "base_url")
	provider["baseUrl"] = p.baseURL
	delete(oauth, "host")
	delete(oauth, "oauth_host")
	oauth["key"] = "oauth/" + sanitizeOAuthKey(p.oauthKey)
	if _, ok := oauth["storage"]; !ok {
		oauth["storage"] = "file"
	}
	if p.oauthHost != "" {
		oauth["oauthHost"] = p.oauthHost
	} else {
		delete(oauth, "oauthHost")
	}
	provider["oauth"] = oauth
	return provider
}

func matchingSwitchField(a, b map[string]any, key string) bool {
	x, hasX := a[key]
	y, hasY := b[key]
	return hasX == hasY && reflect.DeepEqual(x, y)
}

func restoreSwitchFields(latest, previous, written map[string]any, fields []string) error {
	for _, key := range fields {
		if matchingSwitchField(latest, previous, key) {
			continue
		}
		if !matchingSwitchField(latest, written, key) {
			return fmt.Errorf("官方供应商配置字段 %s 发生并发修改", key)
		}
		if value, present := previous[key]; present {
			latest[key] = value
		} else {
			delete(latest, key)
		}
	}
	return nil
}

func restoreSwitchProvider(latest, previous, written map[string]any) (map[string]any, error) {
	if latest == nil {
		if previous == nil {
			return nil, nil
		}
		return nil, errors.New("官方供应商配置已被其他操作删除")
	}
	provider := maps.Clone(latest)
	if err := restoreSwitchFields(provider, previous, written, switchProviderFields); err != nil {
		return nil, err
	}
	latestOAuth, _ := latest["oauth"].(map[string]any)
	previousOAuth, hadOAuth := previous["oauth"].(map[string]any)
	writtenOAuth, _ := written["oauth"].(map[string]any)
	if latestOAuth == nil {
		if !matchingSwitchField(latest, previous, "oauth") {
			return nil, errors.New("官方供应商 OAuth 配置发生并发修改")
		}
	} else {
		oauth := maps.Clone(latestOAuth)
		if err := restoreSwitchFields(oauth, previousOAuth, writtenOAuth, switchOAuthFields); err != nil {
			return nil, err
		}
		if len(oauth) != 0 || hadOAuth {
			provider["oauth"] = oauth
		} else if value, present := previous["oauth"]; present {
			provider["oauth"] = value
		} else {
			delete(provider, "oauth")
		}
	}
	if previous == nil {
		if len(provider) != 0 {
			return nil, errors.New("本次创建的官方供应商配置包含并发修改")
		}
		return nil, nil
	}
	return provider, nil
}

func (tx *accountSwitchTransaction) writeProvider(ctx context.Context, provider map[string]any) error {
	_, err := tx.service.kap.Request(ctx, http.MethodPost, "/config", map[string]any{
		"providers": map[string]any{defaultManagedProviderID: provider},
	})
	tx.service.invalidateOfficialConfigCache()
	return err
}

func (p switchProvider) matches(configuredKey string, managed map[string]any) bool {
	key, host, base := managedProviderRoute(managed)
	return managed != nil && key == configuredKey && host == p.oauthHost && normalizeBindingBaseURL(base) == normalizeBindingBaseURL(p.baseURL)
}

func matchingSwitchFields(a, b map[string]any) bool {
	for _, key := range switchProviderFields {
		if !matchingSwitchField(a, b, key) {
			return false
		}
	}
	aOAuth, _ := a["oauth"].(map[string]any)
	bOAuth, _ := b["oauth"].(map[string]any)
	for _, key := range switchOAuthFields {
		if !matchingSwitchField(aOAuth, bOAuth, key) {
			return false
		}
	}
	return (a == nil) == (b == nil) && ((aOAuth != nil && bOAuth != nil) || matchingSwitchField(a, b, "oauth"))
}

func (tx *accountSwitchTransaction) checkAppliedProvider(ctx context.Context) error {
	current, _, err := tx.service.readManagedProviderObject(ctx)
	if err != nil {
		return fmt.Errorf("官方供应商配置回读校验未通过：%w", err)
	}
	expected := tx.writtenProvider
	if expected == nil {
		expected = tx.previousProvider
	}
	if !tx.destination.matches(tx.destination.oauthKey, current) || !matchingSwitchFields(current, expected) {
		return errors.New("官方供应商配置回读校验未通过：配置与目标账号不符")
	}
	return nil
}

func (tx *accountSwitchTransaction) applyProvider(ctx context.Context) error {
	s := tx.service
	s.configSaveMu.Lock()
	defer s.configSaveMu.Unlock()
	current, exists, err := s.readManagedProviderObject(ctx)
	if err != nil {
		return fmt.Errorf("写入前复核官方供应商配置失败：%w", err)
	}
	if !matchingSwitchFields(current, tx.initialProvider) {
		return &NativeError{Code: "CONFIG_CONFLICT", Status: http.StatusConflict, Message: "切换期间官方供应商配置被外部修改，已中止切换"}
	}
	tx.previousProvider = current
	dest := tx.destination
	if dest.matches(dest.oauthKey, current) {
		return nil
	}
	tx.writtenProvider = dest.patch(current)
	if err := tx.writeProvider(ctx, tx.writtenProvider); err != nil {
		if !exists {
			return fmt.Errorf("补回官方账号供应商配置失败：%w", err)
		}
		return fmt.Errorf("同步官方账号凭据路径失败：%w", err)
	}
	return tx.checkAppliedProvider(ctx)
}

func (tx *accountSwitchTransaction) restoreProvider() error {
	s := tx.service
	s.configSaveMu.Lock()
	defer s.configSaveMu.Unlock()
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	latest, _, err := s.readManagedProviderObject(ctx)
	if err != nil {
		return fmt.Errorf("回滚前读取失败：%w", err)
	}
	restore, err := restoreSwitchProvider(latest, tx.previousProvider, tx.writtenProvider)
	if err != nil {
		return err
	}
	if reflect.DeepEqual(latest, restore) {
		return nil
	}
	if err := tx.writeProvider(ctx, restore); err != nil {
		return err
	}
	actual, _, err := s.readManagedProviderObject(ctx)
	if err != nil {
		return fmt.Errorf("回滚后回读失败：%w", err)
	}
	if !reflect.DeepEqual(actual, restore) {
		return errors.New("回滚后回读不符：供应商配置未恢复到预期状态")
	}
	return nil
}
