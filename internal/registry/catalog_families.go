package registry

import (
	"slices"
	"strings"
)

type familyRule struct {
	match            func(norm string) bool
	canonicalID      string
	displayName      string
	vendor           string
	imageIn          *bool
	videoIn          *bool
	toolUse          *bool
	thinking         string
	adaptiveThinking *bool
	efforts          []string
	defaultEffort    string
	contextSize      int64
	outputSize       int64
}

var familyRules = []familyRule{

	{
		match: func(n string) bool {
			return strings.Contains(n, "claude") && strings.Contains(n, "4.6") && strings.Contains(n, "opus")
		},
		canonicalID: "claude-opus-4-6", displayName: "Claude Opus 4.6", vendor: "anthropic",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking: "toggle", adaptiveThinking: boolValPtr(true), efforts: []string{"low", "medium", "high", "max"}, defaultEffort: "high",
		contextSize: 200000, outputSize: 128000,
	},
	{
		match: func(n string) bool {
			return strings.Contains(n, "claude") && strings.Contains(n, "4.6") && strings.Contains(n, "sonnet")
		},
		canonicalID: "claude-sonnet-4-6", displayName: "Claude Sonnet 4.6", vendor: "anthropic",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking: "toggle", adaptiveThinking: boolValPtr(true), efforts: []string{"low", "medium", "high", "max"}, defaultEffort: "high",
		contextSize: 200000, outputSize: 64000,
	},

	{
		match: func(n string) bool {
			return strings.Contains(n, "claude") && strings.Contains(n, "4.5") && strings.Contains(n, "opus")
		},
		canonicalID: "claude-opus-4-5", displayName: "Claude Opus 4.5", vendor: "anthropic",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking: "toggle", adaptiveThinking: boolValPtr(true), efforts: []string{"low", "medium", "high"}, defaultEffort: "high",
		contextSize: 200000, outputSize: 64000,
	},
	{
		match: func(n string) bool {
			return strings.Contains(n, "claude") && strings.Contains(n, "4.5") && strings.Contains(n, "sonnet")
		},
		canonicalID: "claude-sonnet-4-5", displayName: "Claude Sonnet 4.5", vendor: "anthropic",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking: "toggle", adaptiveThinking: boolValPtr(true), efforts: []string{"low", "medium", "high"}, defaultEffort: "high",
		contextSize: 200000, outputSize: 64000,
	},
	{
		match: func(n string) bool {
			return strings.Contains(n, "claude") && strings.Contains(n, "4.5") && strings.Contains(n, "haiku")
		},
		canonicalID: "claude-haiku-4-5", displayName: "Claude Haiku 4.5", vendor: "anthropic",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking: "toggle", efforts: []string{"low", "medium", "high"},
		contextSize: 200000, outputSize: 64000,
	},

	{
		match: func(n string) bool {
			return strings.Contains(n, "claude") && (strings.Contains(n, "sonnet-4") || strings.Contains(n, "4-sonnet") || strings.Contains(n, "opus-4") || strings.Contains(n, "4-opus") || strings.Contains(n, "3.7"))
		},
		canonicalID: "claude-sonnet-4", displayName: "Claude 4 / 3.7", vendor: "anthropic",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking: "toggle", efforts: []string{"low", "medium", "high"},
		contextSize: 200000, outputSize: 64000,
	},

	{
		match:       func(n string) bool { return strings.Contains(n, "claude") && strings.Contains(n, "3.5") },
		canonicalID: "claude-3.5-sonnet", displayName: "Claude 3.5", vendor: "anthropic",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "none",
		contextSize: 200000, outputSize: 8192,
	},

	{
		match: func(n string) bool {
			return strings.HasPrefix(n, "gpt-5.2") || strings.HasPrefix(n, "gpt-5.3") || strings.HasPrefix(n, "gpt-5.4") || (strings.HasPrefix(n, "gpt-5") && strings.Contains(n, "codex"))
		},
		canonicalID: "gpt-5.2", displayName: "GPT-5 Series", vendor: "openai",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking: "toggle", efforts: []string{"low", "medium", "high", "xhigh"}, defaultEffort: "medium",
		contextSize: 400000, outputSize: 128000,
	},

	{
		match:       func(n string) bool { return strings.HasPrefix(n, "gpt-5") || strings.HasPrefix(n, "gpt-6") },
		canonicalID: "gpt-5", displayName: "GPT-5", vendor: "openai",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking: "toggle", efforts: []string{"low", "medium", "high"}, defaultEffort: "medium",
		contextSize: 400000, outputSize: 128000,
	},

	{
		match: func(n string) bool {
			return strings.HasPrefix(n, "o1") || strings.HasPrefix(n, "o3") || strings.HasPrefix(n, "o4")
		},
		canonicalID: "o3", displayName: "OpenAI o-series", vendor: "openai",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking: "always", efforts: []string{"low", "medium", "high"}, defaultEffort: "medium",
		contextSize: 200000, outputSize: 100000,
	},

	{
		match:       func(n string) bool { return strings.HasPrefix(n, "gpt-4.1") },
		canonicalID: "gpt-4.1", displayName: "GPT-4.1", vendor: "openai",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "none",
		contextSize: 1047576, outputSize: 32768,
	},

	{
		match:       func(n string) bool { return strings.HasPrefix(n, "gpt-4o") },
		canonicalID: "gpt-4o", displayName: "GPT-4o", vendor: "openai",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "none",
		contextSize: 128000, outputSize: 16384,
	},

	{
		match:       func(n string) bool { return strings.HasPrefix(n, "gemini-3") },
		canonicalID: "gemini-3-pro", displayName: "Gemini 3", vendor: "google",
		imageIn: boolValPtr(true), videoIn: boolValPtr(true), toolUse: boolValPtr(true),
		thinking: "toggle", efforts: []string{"low", "medium", "high"}, defaultEffort: "high",
		contextSize: 1048576, outputSize: 65536,
	},

	{
		match:       func(n string) bool { return strings.HasPrefix(n, "gemini-2.5-pro") },
		canonicalID: "gemini-2.5-pro", displayName: "Gemini 2.5 Pro", vendor: "google",
		imageIn: boolValPtr(true), videoIn: boolValPtr(true), toolUse: boolValPtr(true),
		thinking: "always", efforts: []string{"low", "medium", "high"},
		contextSize: 1048576, outputSize: 65536,
	},

	{
		match:       func(n string) bool { return strings.HasPrefix(n, "gemini-2.5-flash") },
		canonicalID: "gemini-2.5-flash", displayName: "Gemini 2.5 Flash", vendor: "google",
		imageIn: boolValPtr(true), videoIn: boolValPtr(true), toolUse: boolValPtr(true),
		thinking: "toggle", efforts: []string{"low", "medium", "high"},
		contextSize: 1048576, outputSize: 65536,
	},

	{
		match:       func(n string) bool { return strings.HasPrefix(n, "gemini-2.0") },
		canonicalID: "gemini-2.0-flash", displayName: "Gemini 2.0 Flash", vendor: "google",
		imageIn: boolValPtr(true), videoIn: boolValPtr(true), toolUse: boolValPtr(true),
		thinking:    "none",
		contextSize: 1048576, outputSize: 8192,
	},

	{
		match: func(n string) bool {
			return strings.HasPrefix(n, "kimi-k3") || strings.HasPrefix(n, "k3.1") || n == "k3"
		},
		canonicalID: "kimi-k3.1", displayName: "Kimi K3.1", vendor: "moonshotai",
		imageIn: boolValPtr(true), videoIn: boolValPtr(true), toolUse: boolValPtr(true),
		thinking: "toggle", efforts: []string{"low", "medium", "high", "max"}, defaultEffort: "high",
		contextSize: 1048576, outputSize: 65536,
	},

	{
		match: func(n string) bool {
			return strings.HasPrefix(n, "kimi-k2.5") || strings.HasPrefix(n, "k2.5") || strings.Contains(n, "kimi-for-coding")
		},
		canonicalID: "kimi-k2.5", displayName: "Kimi K2.5", vendor: "moonshotai",
		imageIn: boolValPtr(true), videoIn: boolValPtr(true), toolUse: boolValPtr(true),
		thinking: "toggle", efforts: []string{"low", "medium", "high"},
		contextSize: 262144, outputSize: 32768,
	},

	{
		match:       func(n string) bool { return strings.Contains(n, "kimi-k2") && strings.Contains(n, "thinking") },
		canonicalID: "kimi-k2-thinking", displayName: "Kimi K2 Thinking", vendor: "moonshotai",
		imageIn: boolValPtr(false), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "always",
		contextSize: 262144, outputSize: 32768,
	},

	{
		match:       func(n string) bool { return strings.HasPrefix(n, "kimi-k2") },
		canonicalID: "kimi-k2", displayName: "Kimi K2", vendor: "moonshotai",
		imageIn: boolValPtr(false), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "none",
		contextSize: 262144, outputSize: 32768,
	},

	{
		match: func(n string) bool {
			return strings.HasPrefix(n, "deepseek-r1") || strings.HasPrefix(n, "deepseek-reasoner")
		},
		canonicalID: "deepseek-r1", displayName: "DeepSeek R1", vendor: "deepseek",
		imageIn: boolValPtr(false), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "always",
		contextSize: 131072, outputSize: 65536,
	},

	{
		match: func(n string) bool {
			return strings.HasPrefix(n, "deepseek-v3.1") || strings.HasPrefix(n, "deepseek-v3.2") || strings.HasPrefix(n, "deepseek-v4")
		},
		canonicalID: "deepseek-v3.2", displayName: "DeepSeek V3.2", vendor: "deepseek",
		imageIn: boolValPtr(false), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "toggle",
		contextSize: 131072, outputSize: 65536,
	},

	{
		match: func(n string) bool {
			return strings.HasPrefix(n, "deepseek-v3") || strings.HasPrefix(n, "deepseek-chat")
		},
		canonicalID: "deepseek-chat", displayName: "DeepSeek V3", vendor: "deepseek",
		imageIn: boolValPtr(false), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "none",
		contextSize: 131072, outputSize: 8192,
	},

	{
		match: func(n string) bool {
			return (strings.HasPrefix(n, "glm-4.5") || strings.HasPrefix(n, "glm-4.6") || strings.HasPrefix(n, "glm-4.7") || strings.HasPrefix(n, "glm-5")) && (strings.HasSuffix(n, "v") || strings.Contains(n, "-v-") || strings.Contains(n, "vision"))
		},
		canonicalID: "glm-4.5v", displayName: "GLM-4.5V", vendor: "zhipuai",
		imageIn: boolValPtr(true), videoIn: boolValPtr(true), toolUse: boolValPtr(true),
		thinking:    "toggle",
		contextSize: 131072, outputSize: 65536,
	},

	{
		match: func(n string) bool {
			return strings.HasPrefix(n, "glm-4.5") || strings.HasPrefix(n, "glm-4.6") || strings.HasPrefix(n, "glm-4.7") || strings.HasPrefix(n, "glm-5")
		},
		canonicalID: "glm-4.6", displayName: "GLM-4.6", vendor: "zhipuai",
		imageIn: boolValPtr(false), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "toggle",
		contextSize: 200000, outputSize: 65536,
	},

	{
		match:       func(n string) bool { return strings.Contains(n, "minimax-m4") || n == "m4" },
		canonicalID: "minimax-m4", displayName: "MiniMax M4", vendor: "minimax",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking: "toggle", efforts: []string{"low", "medium", "high", "max"}, defaultEffort: "high",
		contextSize: 1000000, outputSize: 65536,
	},

	{
		match:       func(n string) bool { return strings.Contains(n, "minimax-m2") },
		canonicalID: "minimax-m2.5", displayName: "MiniMax M2.5", vendor: "minimax",
		imageIn: boolValPtr(false), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "toggle",
		contextSize: 204800, outputSize: 65536,
	},

	{
		match:       func(n string) bool { return strings.Contains(n, "minimax-m1") },
		canonicalID: "minimax-m1", displayName: "MiniMax M1", vendor: "minimax",
		imageIn: boolValPtr(false), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "always",
		contextSize: 1000000, outputSize: 40000,
	},

	{
		match: func(n string) bool {
			return (strings.HasPrefix(n, "qwen3") || strings.HasPrefix(n, "qwen-3") || strings.HasPrefix(n, "qwen2.5-vl")) && strings.Contains(n, "vl")
		},
		canonicalID: "qwen3-vl", displayName: "Qwen3 VL", vendor: "alibaba",
		imageIn: boolValPtr(true), videoIn: boolValPtr(true), toolUse: boolValPtr(true),
		thinking:    "toggle",
		contextSize: 131072, outputSize: 32768,
	},

	{
		match:       func(n string) bool { return strings.HasPrefix(n, "qwq") },
		canonicalID: "qwq-32b", displayName: "QwQ", vendor: "alibaba",
		imageIn: boolValPtr(false), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "always",
		contextSize: 131072, outputSize: 32768,
	},

	{
		match:       func(n string) bool { return strings.HasPrefix(n, "qwen3") || strings.HasPrefix(n, "qwen-3") },
		canonicalID: "qwen3", displayName: "Qwen3", vendor: "alibaba",
		imageIn: boolValPtr(false), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "toggle",
		contextSize: 262144, outputSize: 32768,
	},

	{
		match:       func(n string) bool { return strings.HasPrefix(n, "grok-4") },
		canonicalID: "grok-4", displayName: "Grok 4", vendor: "xai",
		imageIn: boolValPtr(true), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "toggle",
		contextSize: 256000, outputSize: 65536,
	},
	{
		match:       func(n string) bool { return strings.HasPrefix(n, "grok-3") },
		canonicalID: "grok-3", displayName: "Grok 3", vendor: "xai",
		imageIn: boolValPtr(false), videoIn: boolValPtr(false), toolUse: boolValPtr(true),
		thinking:    "toggle",
		contextSize: 131072, outputSize: 32768,
	},
}

func MatchModelHeuristic(rawModelID string) *ModelMatchCandidate {
	primary, relaxed, thinkingHint := NormalizeModelName(rawModelID)
	if primary == "" {
		return nil
	}
	for _, rule := range familyRules {
		if rule.match(primary) || (relaxed != "" && relaxed != primary && rule.match(relaxed)) {
			thinking := rule.thinking
			if thinkingHint && thinking == "none" {
				thinking = "toggle"
			}
			sug := ModelSuggestionDetail{
				ImageIn:          rule.imageIn,
				VideoIn:          rule.videoIn,
				ToolUse:          rule.toolUse,
				Thinking:         thinking,
				AdaptiveThinking: rule.adaptiveThinking,
				SupportEfforts:   slices.Clone(rule.efforts),
				DefaultEffort:    rule.defaultEffort,
				MaxContextSize:   rule.contextSize,
				MaxOutputSize:    rule.outputSize,
			}
			return &ModelMatchCandidate{
				CanonicalID: rule.canonicalID,
				DisplayName: rule.displayName,
				Vendor:      rule.vendor,
				MatchLevel:  "L4_family_heuristic",
				SourceLabel: "规则推测",
				Confidence:  0.65,
				Suggestion:  sug,
			}
		}
	}
	return nil
}

func enrichThinkingFromFamily(modelID string, sug ModelSuggestionDetail, thinkingHint bool) ModelSuggestionDetail {
	if thinkingHint && (sug.Thinking == "" || sug.Thinking == "none") {
		sug.Thinking = "toggle"
	}
	heur := MatchModelHeuristic(modelID)
	if heur == nil {
		return sug
	}
	hs := heur.Suggestion
	if sug.Thinking == "" {
		sug.Thinking = hs.Thinking
	} else if sug.Thinking == "toggle" && hs.Thinking == "always" {

		sug.Thinking = "always"
	}
	if sug.Thinking != "none" && sug.Thinking != "" {
		if len(sug.SupportEfforts) == 0 && len(hs.SupportEfforts) > 0 {
			sug.SupportEfforts = slices.Clone(hs.SupportEfforts)
		}
		if sug.AdaptiveThinking == nil && hs.AdaptiveThinking != nil && sug.Thinking == "toggle" {
			sug.AdaptiveThinking = boolValPtr(*hs.AdaptiveThinking)
		}
		if sug.DefaultEffort == "" && hs.DefaultEffort != "" {
			sug.DefaultEffort = hs.DefaultEffort
		}
	}
	return sug
}
