package desktop

import (
	"bytes"
	"encoding/json"
	"errors"
	"strings"
)

var redactedProviderKeys = map[string]bool{
	"api_key":     true,
	"apiKey":      true,
	"api_key_env": true,
	"apiKeyEnv":   true,
	"has_api_key": true,
	"hasApiKey":   true,
	"oauth":       true,
}

var credentialKeyNormalizer = strings.NewReplacer("_", "", "-", "")

func isConfigCredential(key string) bool {
	key = credentialKeyNormalizer.Replace(strings.ToLower(key))
	switch key {
	case "apikey", "apikeyenv", "oauth", "authorization", "proxyauthorization", "cookie", "setcookie",
		"token", "accesstoken", "refreshtoken", "idtoken", "authtoken", "bearertoken", "password",
		"secret", "clientsecret", "privatekey", "credentials", "env", "customheaders", "headers":
		return true
	}
	return false
}

func visibleConfig(raw json.RawMessage) (json.RawMessage, error) {
	if !json.Valid(raw) {
		return nil, errors.New("官方配置响应无效")
	}
	decoder := json.NewDecoder(bytes.NewReader(raw))
	decoder.UseNumber()
	var result bytes.Buffer
	if err := writeVisibleConfigValue(&result, decoder, configRoot); err != nil {
		return nil, err
	}
	return json.RawMessage(result.Bytes()), nil
}

type configObjectKind uint8

const (
	configValue configObjectKind = iota
	configRoot
	configSecondaryModel
	configIdentityMap
)

// Read config objects in their original order: secondary_model uses that order as priority.
func writeVisibleConfigValue(out *bytes.Buffer, decoder *json.Decoder, kind configObjectKind) error {
	token, err := decoder.Token()
	if err != nil {
		return err
	}
	if token != json.Delim('{') && token != json.Delim('[') {
		encoded, err := json.Marshal(token)
		if err != nil {
			return err
		}
		out.Write(encoded)
		return nil
	}
	out.WriteByte(byte(token.(json.Delim)))
	comma := false
	for decoder.More() {
		var key string
		childKind := configValue
		if token == json.Delim('{') {
			field, err := decoder.Token()
			if err != nil {
				return err
			}
			key = field.(string)
			if kind != configIdentityMap && isConfigCredential(key) {
				var skipped json.RawMessage
				if err := decoder.Decode(&skipped); err != nil {
					return err
				}
				continue
			}
			switch {
			case kind == configRoot && key == "secondary_model":
				childKind = configSecondaryModel
			case kind == configRoot && key == "providers", (kind == configRoot || kind == configSecondaryModel) && key == "models":
				childKind = configIdentityMap
			}
		}
		if comma {
			out.WriteByte(',')
		}
		if token == json.Delim('{') {
			encoded, _ := json.Marshal(key)
			out.Write(encoded)
			out.WriteByte(':')
		}
		if err := writeVisibleConfigValue(out, decoder, childKind); err != nil {
			return err
		}
		comma = true
	}
	end, err := decoder.Token()
	if err != nil {
		return err
	}
	out.WriteByte(byte(end.(json.Delim)))
	return nil
}

func decodeJSONValue(raw json.RawMessage) (any, error) {
	decoder := json.NewDecoder(strings.NewReader(string(raw)))
	decoder.UseNumber()
	var value any
	if err := decoder.Decode(&value); err != nil {
		return nil, err
	}
	return value, nil
}

func cloneStringMap(in map[string]string) map[string]string {
	if len(in) == 0 {
		return nil
	}
	out := make(map[string]string, len(in))
	for k, v := range in {
		out[k] = v
	}
	return out
}

func cloneBoolPtr(v *bool) *bool {
	if v == nil {
		return nil
	}
	copyValue := *v
	return &copyValue
}

func cloneInt64Ptr(v *int64) *int64 {
	if v == nil {
		return nil
	}
	copyValue := *v
	return &copyValue
}

func boolPtr(v bool) *bool {
	return &v
}

// Optional fields carry omitempty: the official config leaves a field out when
// it has no value, so a readback that includes it would be indistinguishable
// from a stored one.
type modelConfig struct {
	Provider         string            `json:"provider"`
	Model            string            `json:"model"`
	MaxContextSize   int64             `json:"maxContextSize"`
	MaxOutputSize    *int64            `json:"maxOutputSize,omitempty"`
	Capabilities     []string          `json:"capabilities,omitempty"`
	DisplayName      string            `json:"displayName,omitempty"`
	AdaptiveThinking *bool             `json:"adaptiveThinking,omitempty"`
	SupportEfforts   []string          `json:"supportEfforts,omitempty"`
	DefaultEffort    string            `json:"defaultEffort,omitempty"`
	OffEffort        string            `json:"offEffort,omitempty"`
	CustomHeaders    map[string]string `json:"customHeaders,omitempty"`
	Env              map[string]string `json:"env,omitempty"`
	Extra            map[string]any    `json:"-"`
}

var knownModelKeys = map[string]bool{
	"provider":          true,
	"model":             true,
	"maxContextSize":    true,
	"max_context_size":  true,
	"maxOutputSize":     true,
	"max_output_size":   true,
	"capabilities":      true,
	"displayName":       true,
	"display_name":      true,
	"adaptiveThinking":  true,
	"adaptive_thinking": true,
	"supportEfforts":    true,
	"support_efforts":   true,
	"defaultEffort":     true,
	"default_effort":    true,
	"offEffort":         true,
	"off_effort":        true,
	"customHeaders":     true,
	"custom_headers":    true,
	"env":               true,
}

func decodeConfigExtras(rawFields map[string]json.RawMessage, known map[string]bool) map[string]any {
	var extras map[string]any
	for key, val := range rawFields {
		if known[key] || redactedProviderKeys[key] {
			continue
		}
		decoded, err := decodeJSONValue(val)
		if err != nil {
			continue
		}
		if extras == nil {
			extras = map[string]any{}
		}
		extras[key] = decoded
	}
	return extras
}

func configObjectWithExtras(extras map[string]any, known map[string]bool) map[string]any {
	out := map[string]any{}
	for key, val := range extras {
		if !known[key] && !redactedProviderKeys[key] {
			out[key] = val
		}
	}
	return out
}

func (m *modelConfig) UnmarshalJSON(data []byte) error {
	var raw struct {
		Provider              string            `json:"provider"`
		Model                 string            `json:"model"`
		MaxContextSizeCamel   int64             `json:"maxContextSize"`
		MaxContextSizeSnake   int64             `json:"max_context_size"`
		MaxOutputSizeCamel    *int64            `json:"maxOutputSize"`
		MaxOutputSizeSnake    *int64            `json:"max_output_size"`
		Capabilities          []string          `json:"capabilities"`
		DisplayNameCamel      string            `json:"displayName"`
		DisplayNameSnake      string            `json:"display_name"`
		AdaptiveThinkingCamel *bool             `json:"adaptiveThinking"`
		AdaptiveThinkingSnake *bool             `json:"adaptive_thinking"`
		SupportEffortsCamel   []string          `json:"supportEfforts"`
		SupportEffortsSnake   []string          `json:"support_efforts"`
		DefaultEffortCamel    string            `json:"defaultEffort"`
		DefaultEffortSnake    string            `json:"default_effort"`
		OffEffortCamel        string            `json:"offEffort"`
		OffEffortSnake        string            `json:"off_effort"`
		CustomHeadersCamel    map[string]string `json:"customHeaders"`
		CustomHeadersSnake    map[string]string `json:"custom_headers"`
		Env                   map[string]string `json:"env"`
	}
	if err := json.Unmarshal(data, &raw); err != nil {
		return err
	}
	rawFields := map[string]json.RawMessage{}
	if err := json.Unmarshal(data, &rawFields); err != nil {
		return err
	}
	*m = modelConfig{
		Provider:     raw.Provider,
		Model:        raw.Model,
		Capabilities: raw.Capabilities,
	}
	if raw.MaxContextSizeCamel != 0 {
		m.MaxContextSize = raw.MaxContextSizeCamel
	} else {
		m.MaxContextSize = raw.MaxContextSizeSnake
	}
	if raw.MaxOutputSizeCamel != nil {
		m.MaxOutputSize = cloneInt64Ptr(raw.MaxOutputSizeCamel)
	} else {
		m.MaxOutputSize = cloneInt64Ptr(raw.MaxOutputSizeSnake)
	}
	if raw.DisplayNameCamel != "" {
		m.DisplayName = raw.DisplayNameCamel
	} else {
		m.DisplayName = raw.DisplayNameSnake
	}
	if raw.AdaptiveThinkingCamel != nil {
		m.AdaptiveThinking = cloneBoolPtr(raw.AdaptiveThinkingCamel)
	} else if raw.AdaptiveThinkingSnake != nil {
		m.AdaptiveThinking = cloneBoolPtr(raw.AdaptiveThinkingSnake)
	}
	if len(raw.SupportEffortsCamel) > 0 {
		m.SupportEfforts = append([]string(nil), raw.SupportEffortsCamel...)
	} else if len(raw.SupportEffortsSnake) > 0 {
		m.SupportEfforts = append([]string(nil), raw.SupportEffortsSnake...)
	}
	if raw.DefaultEffortCamel != "" {
		m.DefaultEffort = raw.DefaultEffortCamel
	} else {
		m.DefaultEffort = raw.DefaultEffortSnake
	}
	if raw.OffEffortCamel != "" {
		m.OffEffort = raw.OffEffortCamel
	} else {
		m.OffEffort = raw.OffEffortSnake
	}
	if len(raw.CustomHeadersSnake) > 0 {
		m.CustomHeaders = cloneStringMap(raw.CustomHeadersSnake)
	} else if len(raw.CustomHeadersCamel) > 0 {
		m.CustomHeaders = cloneStringMap(raw.CustomHeadersCamel)
	}
	if len(raw.Env) > 0 {
		m.Env = cloneStringMap(raw.Env)
	}
	m.Extra = decodeConfigExtras(rawFields, knownModelKeys)
	return nil
}

func (m modelConfig) MarshalJSON() ([]byte, error) {
	out := configObjectWithExtras(m.Extra, knownModelKeys)
	out["provider"] = m.Provider
	out["model"] = m.Model
	out["maxContextSize"] = m.MaxContextSize
	if m.MaxOutputSize != nil {
		out["maxOutputSize"] = *m.MaxOutputSize
	}
	if len(m.Capabilities) > 0 {
		out["capabilities"] = m.Capabilities
	}
	if m.DisplayName != "" {
		out["displayName"] = m.DisplayName
	}
	if m.AdaptiveThinking != nil {
		out["adaptiveThinking"] = *m.AdaptiveThinking
	}
	if len(m.SupportEfforts) > 0 {
		out["supportEfforts"] = m.SupportEfforts
	}
	if m.DefaultEffort != "" {
		out["defaultEffort"] = m.DefaultEffort
	}
	if m.OffEffort != "" {
		out["offEffort"] = m.OffEffort
	}
	if len(m.CustomHeaders) > 0 {
		out["customHeaders"] = m.CustomHeaders
	}
	if len(m.Env) > 0 {
		out["env"] = m.Env
	}
	return json.Marshal(out)
}

type providerConfig struct {
	Type          string            `json:"type"`
	BaseURL       string            `json:"base_url,omitempty"`
	DefaultModel  string            `json:"default_model,omitempty"`
	CustomHeaders map[string]string `json:"custom_headers,omitempty"`
	Env           map[string]string `json:"env,omitempty"`
	Extra         map[string]any    `json:"-"`
}

var knownProviderKeys = map[string]bool{
	"type":           true,
	"base_url":       true,
	"baseUrl":        true,
	"default_model":  true,
	"defaultModel":   true,
	"custom_headers": true,
	"customHeaders":  true,
	"env":            true,
}

func (p *providerConfig) UnmarshalJSON(data []byte) error {
	var raw struct {
		Type               string            `json:"type"`
		BaseURLSnake       string            `json:"base_url"`
		BaseURLCamel       string            `json:"baseUrl"`
		DefaultModelSnake  string            `json:"default_model"`
		DefaultModelCamel  string            `json:"defaultModel"`
		CustomHeadersSnake map[string]string `json:"custom_headers"`
		CustomHeadersCamel map[string]string `json:"customHeaders"`
		Env                map[string]string `json:"env"`
	}
	if err := json.Unmarshal(data, &raw); err != nil {
		return err
	}
	rawFields := map[string]json.RawMessage{}
	if err := json.Unmarshal(data, &rawFields); err != nil {
		return err
	}
	*p = providerConfig{Type: raw.Type}
	if strings.TrimSpace(raw.BaseURLSnake) != "" {
		p.BaseURL = strings.TrimSpace(raw.BaseURLSnake)
	} else {
		p.BaseURL = strings.TrimSpace(raw.BaseURLCamel)
	}
	if strings.TrimSpace(raw.DefaultModelSnake) != "" {
		p.DefaultModel = strings.TrimSpace(raw.DefaultModelSnake)
	} else {
		p.DefaultModel = strings.TrimSpace(raw.DefaultModelCamel)
	}
	if len(raw.CustomHeadersSnake) > 0 {
		p.CustomHeaders = cloneStringMap(raw.CustomHeadersSnake)
	} else if len(raw.CustomHeadersCamel) > 0 {
		p.CustomHeaders = cloneStringMap(raw.CustomHeadersCamel)
	}
	if len(raw.Env) > 0 {
		p.Env = cloneStringMap(raw.Env)
	}
	p.Extra = decodeConfigExtras(rawFields, knownProviderKeys)
	return nil
}

func (p providerConfig) MarshalJSON() ([]byte, error) {
	out := configObjectWithExtras(p.Extra, knownProviderKeys)
	out["type"] = p.Type
	if p.BaseURL != "" {
		out["base_url"] = p.BaseURL
	}
	if p.DefaultModel != "" {
		out["default_model"] = p.DefaultModel
	}
	if len(p.CustomHeaders) > 0 {
		out["custom_headers"] = p.CustomHeaders
	}
	if len(p.Env) > 0 {
		out["env"] = p.Env
	}
	return json.Marshal(out)
}

type configSnapshot struct {
	Providers map[string]providerConfig `json:"providers"`
	Models    map[string]modelConfig    `json:"models"`
}

// providerModelKey is the single definition of a model key. The official catalog,
// the config map and secondary_model all use the same provider-qualified string,
// so every read and write goes through this.
func providerModelKey(providerID, model string) string {
	return providerID + "/" + model
}

func splitModelKey(key string) (string, string) {
	index := strings.Index(key, "/")
	if index <= 0 || index == len(key)-1 {
		return "", ""
	}
	return key[:index], key[index+1:]
}

func isManagedProvider(id string) bool { return strings.HasPrefix(id, "managed:") }

func providerBody(providerID string, provider providerConfig, models []any, includedModels map[string]bool) map[string]any {
	body := map[string]any{}
	for key, val := range provider.Extra {
		if knownProviderKeys[key] || redactedProviderKeys[key] {
			continue
		}
		body[key] = val
	}
	body["type"] = provider.Type
	body["models"] = models
	if provider.BaseURL != "" {
		body["base_url"] = provider.BaseURL
	}
	if provider.DefaultModel != "" {
		defaultModelID := strings.TrimSpace(provider.DefaultModel)
		if owner, modelID := splitModelKey(defaultModelID); owner == providerID && modelID != "" {
			defaultModelID = modelID
		}
		if defaultModelID != "" && includedModels[defaultModelID] {
			body["default_model"] = defaultModelID
		}
	}
	if len(provider.CustomHeaders) > 0 {
		body["custom_headers"] = cloneStringMap(provider.CustomHeaders)
	}
	if len(provider.Env) > 0 {
		body["env"] = cloneStringMap(provider.Env)
	}
	return body
}
