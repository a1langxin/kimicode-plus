package plugins

import (
	"errors"
	"fmt"
	"regexp"
	"strings"
)

func (m Manifest) validateContributes() error {
	if m.Contributes == nil {
		return nil
	}
	c := m.Contributes
	if len(c.Commands) > 64 {
		return errors.New("contributes.commands 最多 64 项")
	}
	seenCommands := make(map[string]bool, len(c.Commands))
	for _, command := range c.Commands {
		if !commandIDPattern.MatchString(command.ID) {
			return fmt.Errorf("contributes.commands.id %q 无效", command.ID)
		}
		if seenCommands[command.ID] {
			return fmt.Errorf("contributes.commands.id %q 重复", command.ID)
		}
		seenCommands[command.ID] = true
		if strings.TrimSpace(command.Title) == "" || len(command.Title) > 80 {
			return fmt.Errorf("contributes.commands %s 的 title 必须为 1–80 个字符", command.ID)
		}
	}
	if len(c.Entries) > 16 {
		return errors.New("contributes.entries 最多 16 项")
	}
	seenEntries := make(map[string]bool, len(c.Entries))
	for _, entry := range c.Entries {
		if !contributionIDExpr.MatchString(entry.ID) {
			return fmt.Errorf("contributes.entries.id %q 无效", entry.ID)
		}
		if seenEntries[entry.ID] {
			return fmt.Errorf("contributes.entries.id %q 重复", entry.ID)
		}
		seenEntries[entry.ID] = true
		if strings.TrimSpace(entry.Title) == "" || len(entry.Title) > 80 {
			return fmt.Errorf("contributes.entries %s 的 title 必须为 1–80 个字符", entry.ID)
		}
		if entry.Icon != "" {
			if len(entry.Icon) > 64 {
				return fmt.Errorf("contributes.entries %s 的 icon 不超过 64 个字符", entry.ID)
			}
			if strings.ContainsAny(entry.Icon, "<>") || strings.IndexFunc(entry.Icon, func(r rune) bool {
				return r < 0x20 || r == 0x7f
			}) >= 0 {
				return fmt.Errorf("contributes.entries %s 的 icon 不能包含控制字符或 <>", entry.ID)
			}
		}
		if !isKnownEntrySlot(entry.Slot) {
			return fmt.Errorf("contributes.entries %s 的 slot %q 无效，仅支持 entry、sidebar-nav、main-area 或 right-panel", entry.ID, entry.Slot)
		}
	}
	if c.SettingsSchema != nil {
		schema := c.SettingsSchema
		if len(schema.Fields) > 64 {
			return errors.New("contributes.settingsSchema.fields 最多 64 项")
		}
		seenKeys := make(map[string]bool, len(schema.Fields))
		for _, field := range schema.Fields {
			switch field.Type {
			case "string", "number", "boolean", "select", "textarea", "secret":
			default:
				return fmt.Errorf("contributes.settingsSchema 字段类型只允许 string、number、boolean、select、textarea 或 secret，收到 %q", field.Type)
			}
			if field.Type == "select" {
				if len(field.Options) == 0 {
					return fmt.Errorf("contributes.settingsSchema 字段 %s 是 select 类型但缺少 options", field.Key)
				}
				for _, opt := range field.Options {
					if strings.TrimSpace(opt.Value) == "" {
						return fmt.Errorf("contributes.settingsSchema 字段 %s 包含空选项值", field.Key)
					}
				}
			}
			if err := validateSettingsBounds(field.Key, field.Min, field.Max, field.Step, field.Pattern); err != nil {
				return fmt.Errorf("contributes.settingsSchema %w", err)
			}
			if !settingsKeyExpr.MatchString(field.Key) {
				return fmt.Errorf("contributes.settingsSchema 字段键名 %q 无效", field.Key)
			}
			if seenKeys[field.Key] {
				return fmt.Errorf("contributes.settingsSchema 字段键名 %q 重复", field.Key)
			}
			seenKeys[field.Key] = true
		}
		if schema.Type != "" && schema.Type != "object" {
			return fmt.Errorf("contributes.settingsSchema.type 只允许 object，收到 %q", schema.Type)
		}
		if schema.Title != "" && len(schema.Title) > 80 {
			return errors.New("contributes.settingsSchema.title 不超过 80 个字符")
		}
		if schema.Description != "" && len(schema.Description) > 500 {
			return errors.New("contributes.settingsSchema.description 不超过 500 个字符")
		}
		if len(schema.Properties) > 64 {
			return errors.New("contributes.settingsSchema.properties 最多 64 项")
		}
		if len(schema.Properties) > 0 {
			seenProps := make(map[string]bool, len(schema.Properties))
			for name, prop := range schema.Properties {
				if !settingsKeyExpr.MatchString(name) {
					return fmt.Errorf("contributes.settingsSchema.properties 键名 %q 无效", name)
				}
				if seenProps[name] {
					return fmt.Errorf("contributes.settingsSchema.properties 键名 %q 重复", name)
				}
				seenProps[name] = true
				switch prop.Type {
				case "", "string", "number", "integer", "boolean", "select", "textarea", "secret":
				default:
					return fmt.Errorf("contributes.settingsSchema.properties %s 类型只允许 string、number、integer、boolean、select、textarea 或 secret，收到 %q", name, prop.Type)
				}
				if prop.Format != "" && len(prop.Format) > 64 {
					return fmt.Errorf("contributes.settingsSchema.properties %s 的 format 过长", name)
				}
				if prop.Type == "select" && len(prop.Options) == 0 && len(prop.Enum) == 0 {
					return fmt.Errorf("contributes.settingsSchema.properties %s 是 select 类型但缺少 options 或 enum", name)
				}
				if len(prop.Enum) > 64 {
					return fmt.Errorf("contributes.settingsSchema.properties %s 的 enum 最多 64 项", name)
				}
				for _, val := range prop.Enum {
					switch v := val.(type) {
					case string:
						if strings.TrimSpace(v) == "" {
							return fmt.Errorf("contributes.settingsSchema.properties %s 的 enum 包含空字符串", name)
						}
					case float64, bool:
					default:
						return fmt.Errorf("contributes.settingsSchema.properties %s 的 enum 只允许字符串、数字或布尔值", name)
					}
				}
				for _, opt := range prop.Options {
					if strings.TrimSpace(opt.Value) == "" {
						return fmt.Errorf("contributes.settingsSchema.properties %s 包含空选项值", name)
					}
				}
				if err := validateSettingsBounds(name, prop.Min, prop.Max, prop.Step, prop.Pattern); err != nil {
					return fmt.Errorf("contributes.settingsSchema.properties %w", err)
				}
			}
		}
		seenRequired := make(map[string]bool, len(schema.Required))
		for _, name := range schema.Required {
			if _, ok := schema.Properties[name]; !ok {
				return fmt.Errorf("contributes.settingsSchema.required 引用了未声明的属性 %q", name)
			}
			if seenRequired[name] {
				return fmt.Errorf("contributes.settingsSchema.required 属性 %q 重复", name)
			}
			seenRequired[name] = true
		}
	}
	return nil
}

func validateSettingsBounds(name string, min, max, step *float64, pattern string) error {
	if min != nil && max != nil && *min > *max {
		return fmt.Errorf("字段 %s 的 min 不能大于 max", name)
	}
	if step != nil && *step <= 0 {
		return fmt.Errorf("字段 %s 的 step 必须大于 0", name)
	}
	if pattern != "" {
		if _, err := regexp.Compile(pattern); err != nil {
			return fmt.Errorf("字段 %s 的 pattern 正则无效：%w", name, err)
		}
	}
	return nil
}
