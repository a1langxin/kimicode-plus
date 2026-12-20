package desktop

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net"
	"net/http"
	"net/url"
	"strings"
	"time"

	"enhancedkimi/internal/registry"
)

const (
	discoverHTTPTimeout   = 15 * time.Second
	discoverMaxPageBytes  = 4 << 20
	discoverMaxPages      = 10
	discoverMaxModels     = 2000
	previewMaxBatchModels = 500
)

func validateDiscoveryBaseURL(raw string) (*url.URL, error) {
	parsed, err := url.Parse(strings.TrimSpace(raw))
	if err != nil || parsed.Hostname() == "" || parsed.Opaque != "" {
		return nil, errors.New("请先填写有效的接口地址（Base URL）")
	}
	if parsed.Scheme != "http" && parsed.Scheme != "https" {
		return nil, errors.New("接口地址仅支持 http 或 https 协议")
	}
	if parsed.User != nil || parsed.Fragment != "" {
		return nil, errors.New("接口地址不能包含内嵌账号密码或片段")
	}
	return parsed, nil
}

func sameDiscoveryEndpoint(a, b string) bool {
	left, errLeft := validateDiscoveryBaseURL(a)
	right, errRight := validateDiscoveryBaseURL(b)
	return errLeft == nil && errRight == nil && left.Scheme == right.Scheme &&
		strings.EqualFold(left.Host, right.Host) && left.RawQuery == right.RawQuery &&
		strings.TrimRight(left.EscapedPath(), "/") == strings.TrimRight(right.EscapedPath(), "/")
}

func newDiscoveryHTTPClient(base *url.URL, hasAuth bool) (*http.Client, error) {
	if hasAuth && base.Scheme == "http" && !strings.EqualFold(base.Hostname(), "localhost") && !net.ParseIP(base.Hostname()).IsLoopback() {
		return nil, errors.New("带有凭据的模型发现需要 HTTPS 或本机回环地址")
	}
	return &http.Client{
		Timeout:       discoverHTTPTimeout,
		Transport:     &http.Transport{TLSHandshakeTimeout: 5 * time.Second, IdleConnTimeout: 15 * time.Second},
		CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
	}, nil
}

func formatDiscoveryHTTPError(status int) error {
	switch {
	case status == http.StatusUnauthorized || status == http.StatusForbidden:
		return fmt.Errorf("上游鉴权失败（HTTP %d）：API Key 无效或无权限访问模型列表", status)
	case status == http.StatusNotFound:
		return errors.New("该接口不支持自动拉取模型列表（HTTP 404），可在下方手动输入模型名获得自动匹配推荐")
	case status >= 300 && status < 400:
		return errors.New("已阻止上游重定向，请直接填写最终接口地址")
	default:
		return fmt.Errorf("上游模型列表接口返回 HTTP %d", status)
	}
}

func doDiscoveryGET(ctx context.Context, client *http.Client, target *url.URL, headers map[string]string) ([]byte, int, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, target.String(), nil)
	if err != nil {
		return nil, 0, errors.New("无效的模型列表请求地址")
	}
	for k, v := range headers {
		if v != "" {
			req.Header.Set(k, v)
		}
	}
	req.Header.Set("Accept", "application/json")
	resp, err := client.Do(req)
	if err != nil {
		if errors.Is(err, context.DeadlineExceeded) {
			return nil, 0, errors.New("拉取模型列表超时，请检查接口地址或网络连接")
		}
		if ctx.Err() != nil {
			return nil, 0, ctx.Err()
		}
		return nil, 0, errors.New("无法连接上游模型列表接口，请检查接口地址或网络连接")
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, resp.StatusCode, nil
	}
	body, err := io.ReadAll(io.LimitReader(resp.Body, discoverMaxPageBytes+1))
	if err != nil {
		return nil, resp.StatusCode, errors.New("读取上游模型列表失败")
	}
	if len(body) > discoverMaxPageBytes {
		return nil, resp.StatusCode, errors.New("上游模型列表响应体积超过限制")
	}
	return body, resp.StatusCode, nil
}

func joinModelsPath(base *url.URL, preferV1 bool) url.URL {
	u := *base
	path := strings.TrimRight(u.Path, "/")
	switch {
	case strings.HasSuffix(path, "/models"):
		u.Path = path
	case preferV1 && !strings.HasSuffix(path, "/v1") && !strings.HasSuffix(path, "/v1beta") && !strings.HasSuffix(path, "/v1alpha"):
		u.Path = path + "/v1/models"
	default:
		u.Path = path + "/models"
	}
	return u
}

type discoveryPage struct {
	Data          []map[string]any `json:"data"`
	Models        []map[string]any `json:"models"`
	HasMore       bool             `json:"has_more"`
	LastID        string           `json:"last_id"`
	NextPageToken string           `json:"nextPageToken"`
}

func fetchUpstreamModels(ctx context.Context, client *http.Client, protocol string, base *url.URL, apiKey string, headers map[string]string) ([]registry.UpstreamModelMeta, bool, error) {
	proto := strings.ToLower(strings.TrimSpace(protocol))
	anthropic := strings.Contains(proto, "anthropic")
	gemini := strings.Contains(proto, "gemini") || strings.Contains(proto, "google")
	cursorKey := "after"
	switch {
	case anthropic:
		cursorKey = "after_id"
		if headers["Anthropic-Version"] == "" {
			headers["Anthropic-Version"] = "2023-06-01"
		}
		if apiKey != "" {
			headers["X-Api-Key"] = apiKey
		}
	case gemini:
		cursorKey = "pageToken"
		if apiKey != "" {
			headers["X-Goog-Api-Key"] = apiKey
		}
	default:
		if apiKey != "" && headers["Authorization"] == "" {
			headers["Authorization"] = "Bearer " + apiKey
		}
	}
	endpoint := joinModelsPath(base, anthropic)
	seen := map[string]bool{}
	seenCursors := map[string]bool{}
	out := make([]registry.UpstreamModelMeta, 0)
	var cursor string
	for page := 0; page < discoverMaxPages; page++ {
		target := endpoint
		if cursor != "" {
			q := target.Query()
			q.Set(cursorKey, cursor)
			target.RawQuery = q.Encode()
		}
		raw, status, err := doDiscoveryGET(ctx, client, &target, headers)
		if err == nil && page == 0 && status == http.StatusNotFound && !anthropic && !gemini {
			fallback := joinModelsPath(base, true)
			if fallback.Path != endpoint.Path {
				endpoint = fallback
				raw, status, err = doDiscoveryGET(ctx, client, &endpoint, headers)
			}
		}
		if err != nil {
			return nil, false, err
		}
		if status != http.StatusOK {
			return nil, false, formatDiscoveryHTTPError(status)
		}
		var payload discoveryPage
		if err := json.Unmarshal(raw, &payload); err != nil {
			if anthropic || gemini || json.Unmarshal(raw, &payload.Data) != nil {
				return nil, false, errors.New("无法解析上游模型列表响应（非标准 JSON 结构）")
			}
		}
		items := payload.Data
		if gemini || items == nil {
			items = payload.Models
		}
		for _, item := range items {
			if gemini && !isGeminiGenerationModel(item) {
				continue
			}
			meta, ok := parseGenericUpstreamModel(item)
			if gemini {
				meta.ID = strings.TrimPrefix(meta.ID, "models/")
			}
			if !ok || meta.ID == "" || seen[meta.ID] {
				continue
			}
			if len(out) == discoverMaxModels {
				return out, true, nil
			}
			seen[meta.ID] = true
			out = append(out, meta)
		}
		if gemini {
			cursor = payload.NextPageToken
			if cursor == "" {
				return out, false, nil
			}
		} else {
			if !payload.HasMore {
				return out, false, nil
			}
			cursor = payload.LastID
			if !anthropic && cursor == "" && len(items) > 0 {
				cursor = stringInput(items[len(items)-1], "id")
			}
		}
		if cursor == "" || seenCursors[cursor] || len(out) == discoverMaxModels {
			return out, true, nil
		}
		seenCursors[cursor] = true
	}
	return out, true, nil
}

func isGeminiGenerationModel(item map[string]any) bool {
	methods := cleanWireStringList(item["supportedGenerationMethods"])
	for _, method := range methods {
		if strings.EqualFold(method, "generateContent") {
			return true
		}
	}
	return len(methods) == 0
}
