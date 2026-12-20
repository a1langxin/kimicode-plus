package registry

import (
	"context"
	"encoding/json"
	"maps"
	"slices"
	"sort"
	"strings"
)

type indexedCatalogModel struct {
	Source      string // "models.dev" or "openrouter"
	Vendor      string
	RawID       string
	CanonicalID string
	DisplayName string
	PrimaryKey  string
	RelaxedKey  string
	Authority   int
	Suggestion  ModelSuggestionDetail
}

type smartCatalogIndex struct {
	modelsDevSHA    string
	openRouterSHA   string
	modelsDevCount  int
	openRouterCount int
	byVendorExact   map[string]map[string]*indexedCatalogModel
	byVendorNorm    map[string]map[string]*indexedCatalogModel
	byPrimary       map[string][]*indexedCatalogModel
	byRelaxed       map[string][]*indexedCatalogModel
	canonicalList   []*indexedCatalogModel
	vendorByURL     map[string]string
}

func boolValPtr(v bool) *bool {
	b := v
	return &b
}

func (s *Service) loadSmartCatalogIndex(ctx context.Context) *smartCatalogIndex {
	s.smartMu.Lock()
	defer s.smartMu.Unlock()
	var modelsDevSHA, openRouterSHA string
	err := s.db.QueryRowContext(ctx, `SELECT md.sha256, COALESCE(orr.sha256, '') FROM registry_catalog md
		LEFT JOIN registry_catalog_sources orr ON orr.source_id=? WHERE md.id=1`, openRouterSourceID).Scan(&modelsDevSHA, &openRouterSHA)
	if err != nil {
		return s.smartIdx
	}
	if s.smartIdx != nil && s.smartIdx.modelsDevSHA == modelsDevSHA && s.smartIdx.openRouterSHA == openRouterSHA {
		return s.smartIdx
	}
	mdCached, mdErr := s.cachedCatalog(ctx)
	orRow, orErr := s.cachedCatalogSource(ctx, openRouterSourceID)
	if mdErr != nil || orErr != nil {
		return s.smartIdx
	}

	idx := &smartCatalogIndex{
		modelsDevSHA:  mdCached.status.SHA256,
		openRouterSHA: orRow.SHA256,
		byVendorExact: map[string]map[string]*indexedCatalogModel{},
		byVendorNorm:  map[string]map[string]*indexedCatalogModel{},
		byPrimary:     map[string][]*indexedCatalogModel{},
		byRelaxed:     map[string][]*indexedCatalogModel{},
		vendorByURL:   map[string]string{},
	}

	addEntry := func(entry *indexedCatalogModel) {
		if entry.PrimaryKey == "" {
			return
		}
		if entry.Vendor != "" {
			if idx.byVendorExact[entry.Vendor] == nil {
				idx.byVendorExact[entry.Vendor] = map[string]*indexedCatalogModel{}
			}
			rawLower := strings.ToLower(entry.RawID)
			if existing := idx.byVendorExact[entry.Vendor][rawLower]; existing == nil || entry.Authority > existing.Authority {
				idx.byVendorExact[entry.Vendor][rawLower] = entry
			}
			if idx.byVendorNorm[entry.Vendor] == nil {
				idx.byVendorNorm[entry.Vendor] = map[string]*indexedCatalogModel{}
			}
			if existing := idx.byVendorNorm[entry.Vendor][entry.PrimaryKey]; existing == nil || entry.Authority > existing.Authority {
				idx.byVendorNorm[entry.Vendor][entry.PrimaryKey] = entry
			}
		}
		idx.byPrimary[entry.PrimaryKey] = append(idx.byPrimary[entry.PrimaryKey], entry)
		if entry.RelaxedKey != "" {
			idx.byRelaxed[entry.RelaxedKey] = append(idx.byRelaxed[entry.RelaxedKey], entry)
		}
	}

	for _, provID := range slices.Sorted(maps.Keys(mdCached.providers)) {
		prov := mdCached.providers[provID]
		vendor := canonicalVendor(provID)
		if prov.API != "" {
			if host, norm := normalizeBaseURLForVendor(prov.API); host != "" {
				if _, exists := idx.vendorByURL[norm]; !exists {
					idx.vendorByURL[norm] = vendor
				}
				if _, exists := idx.vendorByURL[host]; !exists {
					idx.vendorByURL[host] = vendor
				}
			}
		}
		for _, key := range slices.Sorted(maps.Keys(prov.Models)) {
			m := prov.Models[key]
			modelID := strings.TrimSpace(m.ID)
			if modelID == "" {
				modelID = strings.TrimSpace(key)
			}
			if modelID == "" {
				continue
			}
			primary, relaxed, _ := NormalizeModelName(modelID)
			sug := suggestionFromModelsDev(m)
			entry := &indexedCatalogModel{
				Source:      "models.dev",
				Vendor:      vendor,
				RawID:       modelID,
				CanonicalID: modelID,
				DisplayName: cleanDisplayName(m.Name, modelID),
				PrimaryKey:  primary,
				RelaxedKey:  relaxed,
				Authority:   vendorAuthorityScore(vendor, "models.dev"),
				Suggestion:  sug,
			}
			addEntry(entry)
			idx.modelsDevCount++
		}
	}

	if len(orRow.Raw) > 0 {
		var parsed openRouterCatalogResponse
		if json.Unmarshal(orRow.Raw, &parsed) == nil {
			for _, m := range parsed.Data {
				modelID := strings.TrimSpace(m.ID)
				if modelID == "" {
					continue
				}
				vendor := "openrouter"
				shortID := modelID
				if slash := strings.IndexByte(modelID, '/'); slash > 0 && slash < len(modelID)-1 {
					vendor = canonicalVendor(modelID[:slash])
					shortID = modelID[slash+1:]
				}
				primary, relaxed, _ := NormalizeModelName(modelID)
				sug := suggestionFromOpenRouter(m)

				orEntry := &indexedCatalogModel{
					Source:      openRouterSourceID,
					Vendor:      "openrouter",
					RawID:       modelID,
					CanonicalID: shortID,
					DisplayName: cleanDisplayName(m.Name, shortID),
					PrimaryKey:  primary,
					RelaxedKey:  relaxed,
					Authority:   vendorAuthorityScore("openrouter", openRouterSourceID),
					Suggestion:  sug,
				}
				addEntry(orEntry)
				if vendor != "openrouter" {
					originEntry := &indexedCatalogModel{
						Source:      openRouterSourceID,
						Vendor:      vendor,
						RawID:       shortID,
						CanonicalID: shortID,
						DisplayName: cleanDisplayName(m.Name, shortID),
						PrimaryKey:  primary,
						RelaxedKey:  relaxed,
						Authority:   vendorAuthorityScore(vendor, openRouterSourceID) - 2,
						Suggestion:  sug,
					}
					addEntry(originEntry)
				}
				idx.openRouterCount++
			}
		}
	}

	sortEntries := func(list []*indexedCatalogModel) {
		sort.Slice(list, func(i, j int) bool {
			if list[i].Authority != list[j].Authority {
				return list[i].Authority > list[j].Authority
			}

			li := suggestionRichness(list[i].Suggestion)
			lj := suggestionRichness(list[j].Suggestion)
			if li != lj {
				return li > lj
			}
			return list[i].RawID < list[j].RawID
		})
	}
	for k, list := range idx.byPrimary {
		sortEntries(list)
		idx.byPrimary[k] = list
		idx.canonicalList = append(idx.canonicalList, list[0])
	}
	for k, list := range idx.byRelaxed {
		sortEntries(list)
		idx.byRelaxed[k] = list
	}
	sort.Slice(idx.canonicalList, func(i, j int) bool {
		if idx.canonicalList[i].Authority != idx.canonicalList[j].Authority {
			return idx.canonicalList[i].Authority > idx.canonicalList[j].Authority
		}
		return idx.canonicalList[i].PrimaryKey < idx.canonicalList[j].PrimaryKey
	})

	s.smartIdx = idx
	return idx
}

func suggestionRichness(s ModelSuggestionDetail) int {
	score := 0
	if s.MaxContextSize > 0 {
		score += 2
	}
	if s.MaxOutputSize > 0 {
		score += 2
	}
	if s.ImageIn != nil {
		score++
	}
	if s.ToolUse != nil {
		score++
	}
	if s.Thinking != "" {
		score++
	}
	return score
}

func suggestionFromModelsDev(m modelsDevModel) ModelSuggestionDetail {
	var out ModelSuggestionDetail
	if m.Modalities != nil {
		hasImage, hasVideo := false, false
		for _, mod := range m.Modalities.Input {
			switch strings.ToLower(strings.TrimSpace(mod)) {
			case "image":
				hasImage = true
			case "video":
				hasVideo = true
			}
		}
		out.ImageIn = boolValPtr(hasImage)
		out.VideoIn = boolValPtr(hasVideo)
	}
	if m.ToolCall != nil {
		out.ToolUse = boolValPtr(*m.ToolCall)
	}
	if m.Reasoning != nil {
		if *m.Reasoning {
			out.Thinking = "toggle"
		} else {
			out.Thinking = "none"
		}
	}
	if m.Limit != nil {
		ctxLimit := m.Limit.Context
		if ctxLimit <= 0 {
			ctxLimit = m.Limit.Input
		}
		if ctxLimit > 0 {
			out.MaxContextSize = int64(ctxLimit)
		}
		if m.Limit.Output > 0 {
			out.MaxOutputSize = int64(m.Limit.Output)
		}
	}
	return out
}

func suggestionFromOpenRouter(m openRouterModel) ModelSuggestionDetail {
	var out ModelSuggestionDetail
	if len(m.Architecture.InputModalities) > 0 {
		hasImage, hasVideo := false, false
		for _, mod := range m.Architecture.InputModalities {
			switch strings.ToLower(strings.TrimSpace(mod)) {
			case "image":
				hasImage = true
			case "video":
				hasVideo = true
			}
		}
		out.ImageIn = boolValPtr(hasImage)
		out.VideoIn = boolValPtr(hasVideo)
	}
	if len(m.SupportedParameters) > 0 {
		hasTools, hasReasoning := false, false
		for _, param := range m.SupportedParameters {
			switch strings.ToLower(strings.TrimSpace(param)) {
			case "tools", "tool_choice":
				hasTools = true
			case "reasoning", "include_reasoning":
				hasReasoning = true
			}
		}
		out.ToolUse = boolValPtr(hasTools)
		if hasReasoning {
			out.Thinking = "toggle"
		} else {
			out.Thinking = "none"
		}
	}
	ctxLimit := m.ContextLength
	if ctxLimit <= 0 {
		ctxLimit = m.TopProvider.ContextLength
	}
	if ctxLimit > 0 {
		out.MaxContextSize = ctxLimit
	}
	if m.TopProvider.MaxCompletionTokens > 0 {
		out.MaxOutputSize = m.TopProvider.MaxCompletionTokens
	}
	return out
}
