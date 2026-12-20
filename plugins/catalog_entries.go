package plugins

import (
	"embed"
	"encoding/json"
)

// Only manifest metadata is embedded for on-demand entries. The explicit list
// keeps local development packages out of releases. Runtime files and the four
// defaults remain in bundledFS, and trusted digests are pinned independently.
//
//go:embed accounts/plugin.json browser-ext/plugin.json cache-guard/plugin.json cockpit/plugin.json
//go:embed diagnostics/plugin.json guard/plugin.json ledger/plugin.json notifier/plugin.json
//go:embed pass/plugin.json pet/plugin.json planner/plugin.json profiles/plugin.json
//go:embed relay/plugin.json scheduler/plugin.json snippets/plugin.json tweaks/plugin.json
//go:embed worktree/plugin.json
var catalogFS embed.FS

func catalogEntry(dir, category, hint string, recommended bool) OfficialCatalogEntry {
	name := dir + "/plugin.json"
	raw, err := bundledFS.ReadFile(name)
	bundled := err == nil
	if !bundled {
		raw, err = catalogFS.ReadFile(name)
	}
	var entry OfficialCatalogEntry
	if err != nil || json.Unmarshal(raw, &entry) != nil || entry.ID != "kimicode-plus."+dir {
		// A malformed build must fail catalog parity and signing. Do not grant
		// privileges based on a mismatched manifest or read mutable disk files.
		return OfficialCatalogEntry{}
	}
	entry.Category, entry.EntryHint = category, hint
	entry.DefaultInstalled, entry.Recommended = bundled, recommended
	return entry
}

var officialCatalog = []OfficialCatalogEntry{
	catalogEntry("monitor", "core", "左侧栏底部额度看板", true),
	catalogEntry("planner", "workflow", "右侧面板「方案规划」", true),
	catalogEntry("scheduler", "automation", "左侧栏「定时任务」", true),
	catalogEntry("kct", "workflow", "回复里的「思考过程」块", true),
	catalogEntry("accounts", "core", "设置 → 账户 / 头像菜单", true),
	catalogEntry("agent-config", "core", "设置 → 智能体与会话", true),
	catalogEntry("cache-guard", "core", "右侧面板「缓存保活」", true),
	catalogEntry("model-config", "core", "设置 → 模型供应商", true),
	catalogEntry("cockpit", "automation", "左侧栏「任务总览」", true),
	catalogEntry("guard", "diagnostics", "右侧面板「防卡死提醒」", true),
	catalogEntry("relay", "automation", "左侧栏「任务接力」", false),
	catalogEntry("ledger", "diagnostics", "右侧面板「实测核对」", true),
	catalogEntry("notifier", "automation", "右侧面板「消息推送」", false),
	catalogEntry("diagnostics", "diagnostics", "右侧面板「报错排查」", false),
	catalogEntry("pet", "appearance", "窗口右下角 / 右侧面板", false),
	catalogEntry("pass", "workflow", "输入框工具栏「免确认」", false),
	catalogEntry("profiles", "core", "右侧面板「项目配置方案」", false),
	catalogEntry("tweaks", "appearance", "右侧面板「外观与皮肤」 / 扩展设置", false),
	catalogEntry("worktree", "diagnostics", "右侧面板「分支冲突」", false),
	catalogEntry("snippets", "workflow", "输入框工具栏「提示词」", true),
	catalogEntry("browser-ext", "workflow", "设置 → 通用 / 扩展插件", false),
}
