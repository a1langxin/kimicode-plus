package registry

import (
	"net/url"
	"regexp"
	"strings"
)

var officialHostVendors = map[string]string{
	"api.openai.com":                    "openai",
	"api.anthropic.com":                 "anthropic",
	"generativelanguage.googleapis.com": "google",
	"api.deepseek.com":                  "deepseek",
	"api.moonshot.cn":                   "moonshotai",
	"api.moonshot.ai":                   "moonshotai",
	"api.kimi.com":                      "moonshotai",
	"open.bigmodel.cn":                  "zhipuai",
	"api.z.ai":                          "zhipuai",
	"api.minimaxi.com":                  "minimax",
	"api.minimax.io":                    "minimax",
	"api.minimax.chat":                  "minimax",
	"dashscope.aliyuncs.com":            "alibaba",
	"dashscope-intl.aliyuncs.com":       "alibaba",
	"api.x.ai":                          "xai",
	"openrouter.ai":                     "openrouter",
	"api.groq.com":                      "groq",
	"api.mistral.ai":                    "mistral",
	"api.siliconflow.cn":                "siliconflow",
	"api.siliconflow.com":               "siliconflow",
	"ark.cn-beijing.volces.com":         "volcengine",
	"ark.ap-southeast.bytepluses.com":   "volcengine",
	"api.together.xyz":                  "togetherai",
	"api.fireworks.ai":                  "fireworks-ai",
	"api.perplexity.ai":                 "perplexity",
	"api.cohere.com":                    "cohere",
	"api.cohere.ai":                     "cohere",
}

var vendorAliasMap = map[string]string{
	"openai":         "openai",
	"anthropic":      "anthropic",
	"claude":         "anthropic",
	"google":         "google",
	"gemini":         "google",
	"deepseek":       "deepseek",
	"deepseek-ai":    "deepseek",
	"moonshot":       "moonshotai",
	"moonshotai":     "moonshotai",
	"moonshotai-cn":  "moonshotai",
	"kimi":           "moonshotai",
	"zhipu":          "zhipuai",
	"zhipuai":        "zhipuai",
	"z-ai":           "zhipuai",
	"zai":            "zhipuai",
	"bigmodel":       "zhipuai",
	"minimax":        "minimax",
	"minimaxi":       "minimax",
	"alibaba":        "alibaba",
	"alibaba-cn":     "alibaba",
	"qwen":           "alibaba",
	"dashscope":      "alibaba",
	"xai":            "xai",
	"x-ai":           "xai",
	"openrouter":     "openrouter",
	"groq":           "groq",
	"mistral":        "mistral",
	"mistralai":      "mistral",
	"meta-llama":     "meta",
	"meta":           "meta",
	"cohere":         "cohere",
	"perplexity":     "perplexity",
	"siliconflow":    "siliconflow",
	"volcengine":     "volcengine",
	"bytedance":      "volcengine",
	"bytedance-seed": "volcengine",
	"togetherai":     "togetherai",
	"fireworks-ai":   "fireworks-ai",
}

func canonicalVendor(raw string) string {
	key := strings.ToLower(strings.TrimSpace(raw))
	if mapped, ok := vendorAliasMap[key]; ok {
		return mapped
	}
	return key
}

func vendorAuthorityScore(vendor, source string) int {
	v := canonicalVendor(vendor)
	base := 10
	switch v {
	case "anthropic", "openai", "google", "deepseek", "moonshotai", "zhipuai", "minimax", "alibaba", "xai", "mistral", "cohere", "perplexity", "meta":
		base = 100
	case "openrouter":
		base = 60
	case "volcengine", "groq", "togetherai", "fireworks-ai", "siliconflow":
		base = 40
	}
	if source == "models.dev" {
		base += 5
	}
	return base
}

func normalizeBaseURLForVendor(raw string) (host string, normalized string) {
	u, err := url.Parse(strings.TrimSpace(raw))
	if err != nil || u.Hostname() == "" {
		return "", ""
	}
	host = strings.ToLower(u.Hostname())
	path := strings.TrimRight(strings.ToLower(u.Path), "/")
	for _, suffix := range []string{
		"/compatible-mode/v1",
		"/api/coding/paas/v4",
		"/api/paas/v4",
		"/openai/v1",
		"/v1beta",
		"/v1alpha",
		"/anthropic",
		"/openai",
		"/v1",
	} {
		if strings.HasSuffix(path, suffix) {
			path = strings.TrimRight(strings.TrimSuffix(path, suffix), "/")
			break
		}
	}
	return host, host + path
}

func ResolveVendorKey(providerID, baseURL, protocol string, endpointVendors map[string]string) string {
	if host, norm := normalizeBaseURLForVendor(baseURL); host != "" {
		if vendor, ok := officialHostVendors[host]; ok {
			return vendor
		}
		if endpointVendors != nil {
			if vendor, ok := endpointVendors[norm]; ok {
				return vendor
			}
			if vendor, ok := endpointVendors[host]; ok {
				return vendor
			}
		}

		return ""
	}
	if pid := canonicalVendor(providerID); pid != "" {
		switch pid {
		case "openai", "anthropic", "google", "deepseek", "moonshotai", "zhipuai", "minimax", "alibaba", "xai", "openrouter", "groq", "mistral", "cohere", "perplexity":
			return pid
		}
	}
	return ""
}

var gatewayPrefixes = []string{
	"openai/", "anthropic/", "google/", "deepseek/", "deepseek-ai/",
	"moonshotai/", "moonshot/", "z-ai/", "zhipuai/", "zhipu/", "minimax/",
	"qwen/", "alibaba/", "x-ai/", "xai/", "meta-llama/", "mistralai/",
	"cohere/", "perplexity/", "nvidia/", "bytedance/", "bytedance-seed/",
	"volcengine/", "bedrock/", "vertex/", "azure/", "openrouter/",
	"models/", "group/", "auto/", "pro/", "free/", "magpie/", "kimi-code/",
}

var (
	reDateISO     = regexp.MustCompile(`-20\d{2}-\d{2}-\d{2}$`)
	reDateCompact = regexp.MustCompile(`-20\d{6}$`)
	reDateMMDD    = regexp.MustCompile(`-(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])$`)
	reVersionDash = regexp.MustCompile(`(^|-)([a-z]*\d)-(\d)(?:-|$)`)
)

func normalizeVersionDashes(s string) string {

	out := s
	for i := 0; i < 3; i++ {
		next := reVersionDash.ReplaceAllStringFunc(out, func(m string) string {
			sub := reVersionDash.FindStringSubmatch(m)
			if len(sub) != 4 {
				return m
			}

			prefix, left, right := sub[1], sub[2], sub[3]
			trailing := ""
			if strings.HasSuffix(m, "-") {
				trailing = "-"
			}
			return prefix + left + "." + right + trailing
		})
		if next == out {
			break
		}
		out = next
	}
	return out
}

func NormalizeModelName(raw string) (primary string, relaxed string, thinkingHint bool) {
	s := strings.ToLower(strings.TrimSpace(raw))
	if s == "" {
		return "", "", false
	}
	if colon := strings.IndexByte(s, ':'); colon > 0 {
		tag := s[colon+1:]
		if strings.Contains(tag, "thinking") || strings.Contains(tag, "reason") {
			thinkingHint = true
		}
		s = s[:colon]
	}

	for i := 0; i < 4; i++ {
		trimmed := s
		for _, prefix := range gatewayPrefixes {
			if strings.HasPrefix(trimmed, prefix) && len(trimmed) > len(prefix) {
				trimmed = trimmed[len(prefix):]
				break
			}
		}
		if trimmed == s {
			break
		}
		s = trimmed
	}
	s = strings.TrimSpace(s)
	if strings.Contains(s, "thinking") || strings.Contains(s, "reasoner") {
		thinkingHint = true
	}
	primary = normalizeVersionDashes(s)

	rel := primary
	for i := 0; i < 3; i++ {
		prev := rel
		rel = reDateISO.ReplaceAllString(rel, "")
		rel = reDateCompact.ReplaceAllString(rel, "")
		rel = reDateMMDD.ReplaceAllString(rel, "")
		for _, suffix := range []string{"-turbo-preview", "-preview", "-highspeed", "-latest", "-thinking", "-exp"} {
			if strings.HasSuffix(rel, suffix) && len(rel) > len(suffix)+2 {
				if suffix == "-thinking" {
					thinkingHint = true
				}
				rel = strings.TrimSuffix(rel, suffix)
			}
		}
		rel = normalizeVersionDashes(strings.TrimRight(rel, "-"))
		if rel == prev {
			break
		}
	}
	return primary, rel, thinkingHint
}

func cleanDisplayName(name, fallbackID string) string {
	name = strings.TrimSpace(name)
	if name == "" {
		return fallbackID
	}
	if idx := strings.Index(name, ": "); idx > 0 && idx < 32 {
		rest := strings.TrimSpace(name[idx+2:])
		if rest != "" {
			name = rest
		}
	}

	name = strings.TrimSpace(strings.TrimSuffix(name, "(free)"))
	return name
}
