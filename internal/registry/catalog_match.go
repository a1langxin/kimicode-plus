package registry

import (
	"context"
	"slices"
	"sort"
	"strings"
)

type UpstreamModelMeta struct {
	ID               string
	DisplayName      string
	MaxContextSize   int64
	MaxOutputSize    int64
	ImageIn          *bool
	VideoIn          *bool
	ToolUse          *bool
	Thinking         string // "", "none", "toggle", "always"
	AdaptiveThinking *bool
	SupportEfforts   []string
	DefaultEffort    string
}

type ModelSuggestionDetail struct {
	ImageIn          *bool    `json:"image_in,omitempty"`
	VideoIn          *bool    `json:"video_in,omitempty"`
	ToolUse          *bool    `json:"tool_use,omitempty"`
	Thinking         string   `json:"thinking,omitempty"`
	AdaptiveThinking *bool    `json:"adaptive_thinking,omitempty"`
	SupportEfforts   []string `json:"support_efforts,omitempty"`
	DefaultEffort    string   `json:"default_effort,omitempty"`
	MaxContextSize   int64    `json:"max_context_size,omitempty"`
	MaxOutputSize    int64    `json:"max_output_size,omitempty"`
}

type ModelMatchCandidate struct {
	CanonicalID string                `json:"canonicalId"`
	DisplayName string                `json:"displayName"`
	Vendor      string                `json:"vendor,omitempty"`
	MatchLevel  string                `json:"matchLevel"`  // "L1_upstream", "L2_official_exact", "L3_name_match", "L4_family_heuristic"
	SourceLabel string                `json:"sourceLabel"` // "厂商直出", "官方精确", "按名称匹配", "规则推测"
	Confidence  float64               `json:"confidence"`
	Suggestion  ModelSuggestionDetail `json:"suggestion"`
}

func mergeSuggestionMissing(primary, fallback ModelSuggestionDetail) ModelSuggestionDetail {
	out := primary
	if out.ImageIn == nil {
		out.ImageIn = fallback.ImageIn
	}
	if out.VideoIn == nil {
		out.VideoIn = fallback.VideoIn
	}
	if out.ToolUse == nil {
		out.ToolUse = fallback.ToolUse
	}
	if out.Thinking == "" {
		out.Thinking = fallback.Thinking
	}
	if out.AdaptiveThinking == nil && out.Thinking == "toggle" {
		out.AdaptiveThinking = fallback.AdaptiveThinking
	}
	if len(out.SupportEfforts) == 0 && len(fallback.SupportEfforts) > 0 && out.Thinking != "none" {
		out.SupportEfforts = slices.Clone(fallback.SupportEfforts)
	}
	if out.DefaultEffort == "" && out.Thinking != "none" {
		out.DefaultEffort = fallback.DefaultEffort
	}
	if out.MaxContextSize <= 0 {
		out.MaxContextSize = fallback.MaxContextSize
	}
	if out.MaxOutputSize <= 0 {
		out.MaxOutputSize = fallback.MaxOutputSize
	}
	return out
}

func upstreamHasMetadata(u *UpstreamModelMeta) bool {
	if u == nil {
		return false
	}
	return u.MaxContextSize > 0 || u.MaxOutputSize > 0 || u.ImageIn != nil || u.VideoIn != nil ||
		u.ToolUse != nil || u.Thinking != "" || u.AdaptiveThinking != nil || len(u.SupportEfforts) > 0
}

func suggestionFromUpstream(u *UpstreamModelMeta) ModelSuggestionDetail {
	if u == nil {
		return ModelSuggestionDetail{}
	}
	return ModelSuggestionDetail{
		ImageIn:          u.ImageIn,
		VideoIn:          u.VideoIn,
		ToolUse:          u.ToolUse,
		Thinking:         u.Thinking,
		AdaptiveThinking: u.AdaptiveThinking,
		SupportEfforts:   slices.Clone(u.SupportEfforts),
		DefaultEffort:    u.DefaultEffort,
		MaxContextSize:   u.MaxContextSize,
		MaxOutputSize:    u.MaxOutputSize,
	}
}

func (s *Service) resolveCatalogMatch(idx *smartCatalogIndex, providerID, baseURL, protocol, modelID string) *ModelMatchCandidate {
	rawLower := strings.ToLower(strings.TrimSpace(modelID))
	primary, relaxed, thinkingHint := NormalizeModelName(modelID)
	if rawLower == "" || primary == "" {
		return nil
	}
	var vendorKey string
	if idx != nil {
		vendorKey = ResolveVendorKey(providerID, baseURL, protocol, idx.vendorByURL)
	} else {
		vendorKey = ResolveVendorKey(providerID, baseURL, protocol, nil)
	}

	if idx != nil && vendorKey != "" {
		var entry *indexedCatalogModel
		if vm := idx.byVendorExact[vendorKey]; vm != nil {
			entry = vm[rawLower]
			if entry == nil {
				if slash := strings.IndexByte(rawLower, '/'); slash > 0 {
					entry = vm[rawLower[slash+1:]]
				}
			}
		}
		if entry == nil {
			if vm := idx.byVendorNorm[vendorKey]; vm != nil {
				entry = vm[primary]
				if entry == nil && relaxed != "" {
					entry = vm[relaxed]
				}
			}
		}
		if entry != nil {
			sug := enrichThinkingFromFamily(modelID, entry.Suggestion, thinkingHint)
			return &ModelMatchCandidate{
				CanonicalID: entry.CanonicalID,
				DisplayName: entry.DisplayName,
				Vendor:      entry.Vendor,
				MatchLevel:  "L2_official_exact",
				SourceLabel: "官方精确",
				Confidence:  0.95,
				Suggestion:  sug,
			}
		}
	}

	if idx != nil {
		var entry *indexedCatalogModel
		if list := idx.byPrimary[primary]; len(list) > 0 {
			entry = list[0]
		} else if relaxed != "" {
			if list := idx.byPrimary[relaxed]; len(list) > 0 {
				entry = list[0]
			} else if list := idx.byRelaxed[relaxed]; len(list) > 0 {
				entry = list[0]
			}
		}
		if entry != nil {
			sug := enrichThinkingFromFamily(modelID, entry.Suggestion, thinkingHint)
			return &ModelMatchCandidate{
				CanonicalID: entry.CanonicalID,
				DisplayName: entry.DisplayName,
				Vendor:      entry.Vendor,
				MatchLevel:  "L3_name_match",
				SourceLabel: "按名称匹配",
				Confidence:  0.85,
				Suggestion:  sug,
			}
		}
	}

	return MatchModelHeuristic(modelID)
}

func (s *Service) ResolveModelMatch(ctx context.Context, providerID, baseURL, protocol, modelID string, upstream *UpstreamModelMeta) *ModelMatchCandidate {
	return s.resolveModelMatch(s.loadSmartCatalogIndex(ctx), providerID, baseURL, protocol, modelID, upstream)
}

func (s *Service) ResolveModelMatches(ctx context.Context, providerID, baseURL, protocol string, models []UpstreamModelMeta) map[string]*ModelMatchCandidate {
	matches := make(map[string]*ModelMatchCandidate, len(models))
	if len(models) == 0 {
		return matches
	}
	idx := s.loadSmartCatalogIndex(ctx)
	for i := range models {
		model := &models[i]
		if match := s.resolveModelMatch(idx, providerID, baseURL, protocol, model.ID, model); match != nil {
			matches[model.ID] = match
		}
	}
	return matches
}

func (s *Service) resolveModelMatch(idx *smartCatalogIndex, providerID, baseURL, protocol, modelID string, upstream *UpstreamModelMeta) *ModelMatchCandidate {
	modelID = strings.TrimSpace(modelID)
	if modelID == "" {
		return nil
	}
	catalogMatch := s.resolveCatalogMatch(idx, providerID, baseURL, protocol, modelID)

	if upstreamHasMetadata(upstream) {
		_, _, thinkingHint := NormalizeModelName(modelID)
		sug := suggestionFromUpstream(upstream)
		displayName := strings.TrimSpace(upstream.DisplayName)
		canonicalID := modelID
		vendor := ""
		if catalogMatch != nil {
			sug = mergeSuggestionMissing(sug, catalogMatch.Suggestion)
			if displayName == "" {
				displayName = catalogMatch.DisplayName
			}
			canonicalID = catalogMatch.CanonicalID
			vendor = catalogMatch.Vendor
		}
		sug = enrichThinkingFromFamily(modelID, sug, thinkingHint)
		if displayName == "" {
			displayName = modelID
		}
		return &ModelMatchCandidate{
			CanonicalID: canonicalID,
			DisplayName: displayName,
			Vendor:      vendor,
			MatchLevel:  "L1_upstream",
			SourceLabel: "厂商直出",
			Confidence:  1.0,
			Suggestion:  sug,
		}
	}
	return catalogMatch
}

func tokenizeModelQuery(s string) []string {
	parts := strings.FieldsFunc(strings.ToLower(s), func(r rune) bool {
		return !(r >= 'a' && r <= 'z' || r >= '0' && r <= '9' || r == '.')
	})
	out := make([]string, 0, len(parts))
	for _, p := range parts {
		if p != "" {
			out = append(out, p)
		}
	}
	return out
}

func (s *Service) ResolveModelCandidates(ctx context.Context, providerID, baseURL, protocol, modelID string, limit int) []ModelMatchCandidate {
	modelID = strings.TrimSpace(modelID)
	if len(modelID) < 2 {
		return nil
	}
	if limit <= 0 {
		limit = 3
	}
	idx := s.loadSmartCatalogIndex(ctx)
	primary, relaxed, thinkingHint := NormalizeModelName(modelID)
	if primary == "" {
		return nil
	}

	results := make([]ModelMatchCandidate, 0, limit)
	seen := map[string]bool{}

	if exact := s.resolveCatalogMatch(idx, providerID, baseURL, protocol, modelID); exact != nil {

		if exact.MatchLevel != "L4_family_heuristic" {
			results = append(results, *exact)
			seen[strings.ToLower(exact.CanonicalID)] = true
			pKey, _, _ := NormalizeModelName(exact.CanonicalID)
			seen[pKey] = true
		}
	}

	if idx != nil && len(idx.canonicalList) > 0 && len(results) < limit {
		queryTokens := tokenizeModelQuery(primary)
		type scored struct {
			entry *indexedCatalogModel
			score float64
		}
		var matches []scored
		for _, entry := range idx.canonicalList {
			if seen[entry.PrimaryKey] || seen[strings.ToLower(entry.CanonicalID)] {
				continue
			}
			var score float64
			switch {
			case strings.HasPrefix(entry.PrimaryKey, primary):
				score = 0.82 - float64(len(entry.PrimaryKey)-len(primary))*0.005
			case relaxed != "" && strings.HasPrefix(entry.PrimaryKey, relaxed):
				score = 0.78 - float64(len(entry.PrimaryKey)-len(relaxed))*0.005
			case strings.Contains(entry.PrimaryKey, primary):
				score = 0.72
			case len(queryTokens) >= 2:
				matched := 0
				for _, tok := range queryTokens {
					if strings.Contains(entry.PrimaryKey, tok) || strings.Contains(strings.ToLower(entry.DisplayName), tok) {
						matched++
					}
				}
				if matched == len(queryTokens) {
					score = 0.70
				}
			}
			if score <= 0 {
				continue
			}

			score += float64(entry.Authority) * 0.0005
			matches = append(matches, scored{entry: entry, score: score})
		}
		sort.Slice(matches, func(i, j int) bool {
			if matches[i].score != matches[j].score {
				return matches[i].score > matches[j].score
			}
			return matches[i].entry.PrimaryKey < matches[j].entry.PrimaryKey
		})
		for _, m := range matches {
			if len(results) >= limit {
				break
			}
			if seen[m.entry.PrimaryKey] {
				continue
			}
			seen[m.entry.PrimaryKey] = true
			sug := enrichThinkingFromFamily(m.entry.CanonicalID, m.entry.Suggestion, thinkingHint)
			results = append(results, ModelMatchCandidate{
				CanonicalID: m.entry.CanonicalID,
				DisplayName: m.entry.DisplayName,
				Vendor:      m.entry.Vendor,
				MatchLevel:  "L3_name_match",
				SourceLabel: "按名称匹配",
				Confidence:  0.75,
				Suggestion:  sug,
			})
		}
	}

	if len(results) == 0 {
		if heur := MatchModelHeuristic(modelID); heur != nil {
			results = append(results, *heur)
		}
	}
	return results
}
