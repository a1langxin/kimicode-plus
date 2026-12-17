package plugins

import (
	"encoding/json"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"sort"
	"strings"

	"enhancedkimi/internal/pluginpackage"
)

// OfficialCatalogEntry is the offline guidance metadata for one official plugin.
// It carries no module bytes: the core presents it before any online check so the
// page can offer on-demand first installs, and the signed catalog fills in the
// verifiable archive metadata after a successful check.
type OfficialCatalogEntry struct {
	ID               string   `json:"id"`
	Name             string   `json:"name"`
	Description      string   `json:"description,omitempty"`
	Version          string   `json:"version"`
	APIVersion       int      `json:"apiVersion,omitempty"`
	MinCoreVersion   string   `json:"minCoreVersion,omitempty"`
	HostVersions     []string `json:"hostVersions,omitempty"`
	Capabilities     []string `json:"capabilities,omitempty"`
	Category         string   `json:"category,omitempty"`
	EntryHint        string   `json:"entryHint,omitempty"`
	DefaultInstalled bool     `json:"defaultInstalled,omitempty"`
	Recommended      bool     `json:"recommended,omitempty"`
}

// officialCatalog mirrors the shipped plugins/<dir> manifests. Keep every entry
// in step with the plugin directory it names; the digest tests catch drift.
var officialCatalog = []OfficialCatalogEntry{
	{
		ID:               "kimicode-plus.monitor",
		Name:             "Monitor",
		Version:          "1.1.9",
		APIVersion:       1,
		Description:      "在左侧栏底部常驻显示 5 小时/每周额度、每日用量和外部余额。",
		MinCoreVersion:   "0.2.23",
		HostVersions:     []string{"1.*"},
		Capabilities:     []string{"metrics:read", "ui:sidebar", "ui:settings", "storage"},
		Category:         "core",
		EntryHint:        "左侧栏底部额度看板",
		DefaultInstalled: true,
		Recommended:      true,
	},
	{
		ID:             "kimicode-plus.planner",
		Name:           "方案规划",
		Version:        "1.0.13",
		APIVersion:     2,
		Description:    "从网页或本地项目整理需求方案，编辑确认后一键交给新对话执行。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:entry", "ui:right-panel", "ui:layout", "browser:view", "planner:run", "handoff", "models:read", "sessions:read", "commands", "storage"},
		Category:       "workflow",
		EntryHint:      "右侧面板「方案规划」",
		Recommended:    true,
	},
	{
		ID:             "kimicode-plus.scheduler",
		Name:           "定时任务",
		Version:        "1.1.4",
		APIVersion:     2,
		Description:    "按设定的时间自动给指定项目发消息干活，电脑关机错过也能补跑。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:sidebar-nav", "ui:main-area", "ui:entry", "ui:right-panel", "sessions:read", "models:read", "schedule:manage"},
		Category:       "automation",
		EntryHint:      "左侧栏「定时任务」",
		Recommended:    true,
	},
	{
		ID:               "kimicode-plus.kct",
		Name:             "思考翻译",
		Version:          "1.0.12",
		APIVersion:       1,
		Description:      "把英文思考过程自动翻成中文，代码和链接不变，随时可切回原文。",
		MinCoreVersion:   "0.2.15",
		HostVersions:     []string{"1.*"},
		Capabilities:     []string{"ui:thinking", "ui:settings", "storage", "net:edge.microsoft.com", "net:translate.googleapis.com", "net:https", "net:127.0.0.1", "net:::1", "net:localhost", "credentials:translator"},
		Category:         "workflow",
		EntryHint:        "回复里的「思考过程」块",
		DefaultInstalled: true,
		Recommended:      true,
	},
	{
		ID:             "kimicode-plus.accounts",
		Name:           "多账号切换",
		Version:        "1.1.4",
		APIVersion:     2,
		Description:    "同时登录多个账号并看剩余额度，撞限时一键切号接着跑当前任务。",
		MinCoreVersion: "0.2.25",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:settings", "ui:settings-slot", "ui:floating", "accounts:read", "accounts:manage", "metrics:read", "sessions:read", "sessions:send", "storage", "commands"},
		Category:       "core",
		EntryHint:      "设置 → 账户 / 头像菜单",
		Recommended:    true,
	},
	{
		ID:               "kimicode-plus.agent-config",
		Name:             "子代理与权限",
		Version:          "1.0.6",
		APIVersion:       2,
		Description:      "设置子代理的模型顺序、思考强度、运行步数上限和危险命令拦截规则。",
		MinCoreVersion:   "0.2.28",
		HostVersions:     []string{"1.*"},
		Capabilities:     []string{"ui:settings", "ui:settings-slot", "config:read", "config:agent:write", "models:read", "models:write", "commands"},
		Category:         "core",
		EntryHint:        "设置 → 智能体与会话",
		DefaultInstalled: true,
		Recommended:      true,
	},
	{
		ID:             "kimicode-plus.cache-guard",
		Name:           "缓存保活与续跑",
		Version:        "1.0.6",
		APIVersion:     2,
		Description:    "在右侧面板用 1–8 小时滚轮开启单次或常驻缓存保活，支持临期趁热压缩，遇限流暂停时额度刷新优先续跑原任务。",
		MinCoreVersion: "0.2.27",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:entry", "ui:right-panel", "ui:settings", "metrics:read", "automation:manage", "recovery:manage", "commands"},
		Category:       "core",
		EntryHint:      "右侧面板「缓存保活」",
		Recommended:    true,
	},
	{
		ID:               "kimicode-plus.model-config",
		Name:             "模型能力配置",
		Version:          "1.0.3",
		APIVersion:       2,
		Description:      "给各家模型设置识图、思考深度和字数上限，支持一键套用推荐值。",
		MinCoreVersion:   "0.2.15",
		HostVersions:     []string{"1.*"},
		Capabilities:     []string{"ui:settings", "ui:provider-form", "models:read", "models:write", "commands"},
		Category:         "core",
		EntryHint:        "设置 → 模型供应商",
		DefaultInstalled: true,
		Recommended:      true,
	},
	{
		ID:             "kimicode-plus.cockpit",
		Name:           "任务总览",
		Version:        "1.0.9",
		APIVersion:     2,
		Description:    "一处查看正在跑、等你确认和需要排查的对话，也可以用悬浮小窗看进展。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:entry", "ui:sidebar-nav", "ui:main-area", "ui:right-panel", "ui:hud", "ui:floating", "sessions:read", "sessions:approve", "sessions:abort", "metrics:read", "commands", "storage"},
		Category:       "automation",
		EntryHint:      "左侧栏「任务总览」",
		Recommended:    true,
	},
	{
		ID:             "kimicode-plus.guard",
		Name:           "防卡死提醒",
		Version:        "1.0.5",
		APIVersion:     2,
		Description:    "后台体检工具连续失败、任务无进展和缓存命中下滑，给出原因和会话入口。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:entry", "ui:right-panel", "ui:floating", "ui:settings", "sessions:read", "sessions:history", "sessions:abort", "metrics:read", "storage", "commands"},
		Category:       "diagnostics",
		EntryHint:      "右侧面板「防卡死提醒」",
		Recommended:    true,
	},
	{
		ID:             "kimicode-plus.relay",
		Name:           "任务接力",
		Version:        "1.0.5",
		APIVersion:     2,
		Description:    "把任务拆成规划、开发、审查等几步，自动按顺序交给不同模型接着做。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:sidebar-nav", "ui:main-area", "ui:right-panel", "ui:entry", "sessions:read", "sessions:send", "handoff", "models:read", "metrics:read", "storage", "commands"},
		Category:       "automation",
		EntryHint:      "左侧栏「任务接力」",
	},
	{
		ID:             "kimicode-plus.ledger",
		Name:           "实测核对",
		Version:        "1.0.4",
		APIVersion:     2,
		Description:    "把 AI 真实跑过的构建测试命令列出来，核对它有没有真测，可导出报告。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:entry", "ui:right-panel", "ui:main-area", "sessions:read", "sessions:history", "storage", "commands"},
		Category:       "diagnostics",
		EntryHint:      "右侧面板「实测核对」",
		Recommended:    true,
	},
	{
		ID:             "kimicode-plus.notifier",
		Name:           "消息推送与提示音",
		Version:        "1.1.4",
		APIVersion:     2,
		Description:    "任务跑完、报错或等你确认时，推到飞书、钉钉、手机或播放自定义铃声。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:entry", "ui:right-panel", "ui:settings", "sessions:read", "metrics:read", "storage", "storage:blob", "credentials:notifier-channels", "net:https", "commands"},
		Category:       "automation",
		EntryHint:      "右侧面板「消息推送」",
	},
	{
		ID:             "kimicode-plus.diagnostics",
		Name:           "MCP 与报错排查",
		Version:        "1.0.3",
		APIVersion:     2,
		Description:    "一键检查外部工具是否连得上，把反复重试的一堆报错归成最早的真实原因。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:entry", "ui:right-panel", "sessions:read", "sessions:history", "mcp:probe", "storage", "commands"},
		Category:       "diagnostics",
		EntryHint:      "右侧面板「报错排查」",
	},
	{
		ID:             "kimicode-plus.pet",
		Name:           "桌面宠物",
		Version:        "1.0.6",
		APIVersion:     2,
		Description:    "窗口里养一只会动的小像素宠，支持导入自定义形象，有审批时举牌提醒。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:floating", "ui:entry", "ui:right-panel", "sessions:read", "storage", "storage:blob", "commands"},
		Category:       "appearance",
		EntryHint:      "窗口右下角 / 右侧面板",
	},
	{
		ID:             "kimicode-plus.pass",
		Name:           "临时免确认",
		Version:        "1.0.4",
		APIVersion:     2,
		Description:    "在当前会话和目录内限时放行已选的只读操作，随时撤销。测试与构建仍需确认。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:entry", "ui:right-panel", "ui:composer-toolbar", "sessions:read", "sessions:approve", "storage", "commands"},
		Category:       "workflow",
		EntryHint:      "输入框工具栏「免确认」",
	},
	{
		ID:             "kimicode-plus.profiles",
		Name:           "项目配置方案",
		Version:        "1.0.3",
		APIVersion:     2,
		Description:    "按不同项目文件夹记住各自常用的模型和权限，切项目时一键套用。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:entry", "ui:right-panel", "ui:floating", "config:read", "config:write", "config:agent:write", "models:read", "sessions:read", "storage", "commands"},
		Category:       "core",
		EntryHint:      "右侧面板「项目配置方案」",
	},
	{
		ID:             "kimicode-plus.tweaks",
		Name:           "外观与皮肤",
		Version:        "2.0.5",
		APIVersion:     2,
		Description:    "一键切换内置轻量配色模板与高度自定义主题款式，支持一图自动取色生皮、壁纸毛玻璃、字体与宽屏微调、受检自定义 CSS 及皮肤包导入导出，停用立即还原官方原样。",
		MinCoreVersion: "0.2.23",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:settings", "ui:entry", "ui:right-panel", "ui:floating", "sessions:read", "storage", "storage:blob", "commands"},
		Category:       "appearance",
		EntryHint:      "右侧面板「外观与皮肤」 / 扩展设置",
	},
	{
		ID:             "kimicode-plus.worktree",
		Name:           "分支冲突提醒",
		Version:        "1.0.2",
		APIVersion:     2,
		Description:    "多开对话改代码时，自动检查哪些分支改了同一个文件，提前提醒避免覆盖。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:entry", "ui:right-panel", "workspace:read", "sessions:read", "storage", "commands"},
		Category:       "diagnostics",
		EntryHint:      "右侧面板「分支冲突」",
	},
	{
		ID:             "kimicode-plus.snippets",
		Name:           "提示词与收藏",
		Version:        "1.0.3",
		APIVersion:     2,
		Description:    "输入框一键插入常用提示词，收藏好回答，还能自动打码导出分享图。",
		MinCoreVersion: "0.2.15",
		HostVersions:   []string{"1.*"},
		Capabilities:   []string{"ui:entry", "ui:right-panel", "ui:composer-toolbar", "sessions:read", "sessions:history", "storage", "commands"},
		Category:       "workflow",
		EntryHint:      "输入框工具栏「提示词」",
		Recommended:    true,
	},
}

// OfficialCatalog returns the lightweight built-in guidance for every official
// plugin. The list is compiled in, so it is available offline and before the
// first signed-catalog check; it never carries archives or digests, which only
// the signed catalog can vouch for.
func OfficialCatalog() []OfficialCatalogEntry {
	out := make([]OfficialCatalogEntry, len(officialCatalog))
	copy(out, officialCatalog)
	return out
}

// CheckOfficialIDSet verifies a loaded plugin set matches the official catalog
// exactly: every official plugin must be present, and nothing outside the
// catalog may sneak into a signed release. Packaging runs this before signing so
// an unregistered development plugin in the repository directory fails the build
// instead of silently shipping inside plugins-manifest.json.
func CheckOfficialIDSet(loaded map[string]map[string][]byte) error {
	official := map[string]bool{}
	for _, item := range officialCatalog {
		official[item.ID] = true
	}
	var missing, extra []string
	for id := range official {
		if _, ok := loaded[id]; !ok {
			missing = append(missing, id)
		}
	}
	for id := range loaded {
		if !official[id] {
			extra = append(extra, id)
		}
	}
	sort.Strings(missing)
	sort.Strings(extra)
	if len(missing) > 0 {
		return fmt.Errorf("missing official plugins: %s", strings.Join(missing, ", "))
	}
	if len(extra) > 0 {
		return fmt.Errorf("unregistered plugins not present in the official catalog: %s", strings.Join(extra, ", "))
	}
	return nil
}

// CurrentOfficialDigests holds the canonical content digest of each official plugin.
var CurrentOfficialDigests = map[string]string{
	"kimicode-plus.accounts":     "b56877a9a1aa9ca634d84cbdc1b41df4b3d7e8ac7ad3cab9b4211b8b795e4736",
	"kimicode-plus.agent-config": "d113b82888ffaddc660491a98119d1ee3f38961ba43aa1e51da546051cbe707f",
	"kimicode-plus.cache-guard":  "0679ea6ce2f1b1fc65c8d6229ffdbdd20b13ebcede6ad08700388c855ba54a54",
	"kimicode-plus.cockpit":      "1af6b1081b37af1acb76c965b74b8cfb56f37beccd1504a0553371b69ed9ee3b",
	"kimicode-plus.diagnostics":  "875f27a0295f075439770fc3f935670228e129bf681795fbb70e766adcb2a7ae",
	"kimicode-plus.guard":        "0ade379062ff96146cc3f9273251794ad384ba2e105a0e6110858d090a89abc4",
	"kimicode-plus.kct":          "d82e37ff1a16f8be38a6bc94f488dbdd162ddc433ec3cb247670e6a616f6d611",
	"kimicode-plus.ledger":       "b438abb2427c78933a8348706f8bbdc9521c32e3ca8fc1257d247ce801942b5d",
	"kimicode-plus.model-config": "c74889ff7b247ba68616f59df72819568740b22857ec5cb607c79ead76c0a779",
	"kimicode-plus.monitor":      "944a5b965496db67d25f649f219d043c13bdea2fadeebf3258c6aa57074b87b6",
	"kimicode-plus.notifier":     "a810afea1e413ec12ced5af6159de3d9fe7bb77e00a8b289df9be50cad6edc7a",
	"kimicode-plus.pass":         "42b2c794c3e8771052b171d3e3afa624cab6a914c250dca43527a5d0ff77a28c",
	"kimicode-plus.pet":          "755b061c43fb0914af610790e904f0d6fd9b68e881ad9e576087242c65e58c8d",
	"kimicode-plus.planner":      "46f8f3de86f59a84b31f283910395a336b5147c3ed88e9a953e24e1fc39f4798",
	"kimicode-plus.profiles":     "06869b95b2e685752b33766b37c511051238d0ddd46fa1d632521bfc3aa74c2f",
	"kimicode-plus.relay":        "f219b1f1943fe029b5e8bb83ff477ecb539a64b88738b875684585ba5e0dbfbc",
	"kimicode-plus.scheduler":    "8864757ccf134e5994fa857b12086564faef8a047825ffbcb2c09a2481c19fcc",
	"kimicode-plus.snippets":     "2fd283600912efbdd2c1707a0efdb12614638d6762e77822ea900f4c445a20a0",
	"kimicode-plus.tweaks":       "ad84e18d3c16ab0c7965c39e75fef44b23414ed1358a2eb323ff7f44feb0886b",
	"kimicode-plus.worktree":     "f85b26cbc52be0fc32e8e57d994319f1abefc74e60ac5659f1aaa7dbefb1a1af",
}

// OfficialDigests keeps the single-digest contract the original manager options
// used: the digest each official plugin currently ships. Historic digests stay
// in OfficialDigestSets, which is what the manager consults.
func OfficialDigests() (map[string]string, error) {
	out := make(map[string]string, len(CurrentOfficialDigests))
	for id, digest := range CurrentOfficialDigests {
		out[id] = digest
	}
	return out, nil
}

// skippedPluginDir excludes the hello template, the shared build
// implementation, standalone source trees and dot directories from packaged
// releases.
func skippedPluginDir(name string) bool {
	return strings.HasPrefix(name, ".") || name == "example-hello" || name == "build" || strings.HasSuffix(name, "-src")
}

// LoadDiskPlugins scans dir for official plugin directories (a directory that
// contains a plugin.json). The template, the shared build implementation and
// the build-source directories are skipped.
// Every entry in a plugin directory must be a regular file or directory.
func LoadDiskPlugins(dir string) (map[string]map[string][]byte, error) {
	return loadDiskPlugins(dir, nil)
}

func LoadDiskPluginsWithNotes(dir string) (map[string]map[string][]byte, map[string]string, error) {
	notes := map[string]string{}
	files, err := loadDiskPlugins(dir, notes)
	return files, notes, err
}

func loadDiskPlugins(dir string, notes map[string]string) (map[string]map[string][]byte, error) {
	cleaned := filepath.Clean(dir)
	dirInfo, err := os.Lstat(cleaned)
	if err != nil {
		return nil, err
	}
	if dirInfo.Mode()&os.ModeSymlink != 0 {
		return nil, fmt.Errorf("plugins directory %s must not be a symlink", dir)
	}
	if !dirInfo.IsDir() {
		return nil, fmt.Errorf("plugins directory %s is not a directory", dir)
	}
	dirRoot, err := os.OpenRoot(cleaned)
	if err != nil {
		return nil, err
	}
	defer dirRoot.Close()

	topFile, err := dirRoot.Open(".")
	if err != nil {
		return nil, err
	}
	topStat, err := topFile.Stat()
	if err != nil {
		_ = topFile.Close()
		return nil, err
	}
	if !topStat.IsDir() || !os.SameFile(dirInfo, topStat) {
		_ = topFile.Close()
		return nil, fmt.Errorf("plugins directory %s changed while opening", dir)
	}
	entries, err := topFile.ReadDir(-1)
	_ = topFile.Close()
	if err != nil {
		return nil, err
	}
	sort.Slice(entries, func(i, j int) bool { return entries[i].Name() < entries[j].Name() })

	out := map[string]map[string][]byte{}
	for _, entry := range entries {
		name := entry.Name()
		if skippedPluginDir(name) {
			continue
		}
		info, err := dirRoot.Lstat(name)
		if err != nil {
			return nil, err
		}
		if info.Mode()&os.ModeSymlink != 0 {
			return nil, fmt.Errorf("plugin directory %s must not be a symlink", name)
		}
		if !info.IsDir() {
			continue
		}
		pkgRoot, err := dirRoot.OpenRoot(name)
		if err != nil {
			return nil, err
		}
		var releaseNotes string
		var notesOut *string
		if notes != nil {
			notesOut = &releaseNotes
		}
		files, err := readPlainPluginTree(pkgRoot, name, info, notesOut)
		_ = pkgRoot.Close()
		if err != nil {
			return nil, err
		}
		raw, hasManifest := files["plugin.json"]
		if !hasManifest {
			continue
		}
		var header struct {
			ID string `json:"id"`
		}
		if err := json.Unmarshal(raw, &header); err != nil {
			return nil, fmt.Errorf("plugin %s has an unreadable manifest: %w", name, err)
		}
		if header.ID == "" {
			return nil, fmt.Errorf("plugin %s has no id", name)
		}
		if _, duplicate := out[header.ID]; duplicate {
			return nil, fmt.Errorf("plugin id %s appears twice under %s", header.ID, dir)
		}
		out[header.ID] = files
		if notes != nil {
			notes[header.ID] = releaseNotes
		}
	}
	return out, nil
}

// readPlainPluginTree validates and reads a plugin directory in a single pass
// under confined per-directory os.Root handles, verifying each opened directory
// and file against Lstat via os.SameFile and addressing every child strictly by
// its direct name inside its pinned parent os.Root so no parent-path swap or
// check-then-read TOCTOU window can succeed.
func readPlainPluginTree(root *os.Root, label string, expectedRootInfo os.FileInfo, releaseNotes *string) (map[string][]byte, error) {
	files := map[string][]byte{}
	var walkRoot func(relDir string, dirRoot *os.Root, expectedInfo os.FileInfo) error
	walkRoot = func(relDir string, dirRoot *os.Root, expectedInfo os.FileInfo) error {
		d, err := dirRoot.Open(".")
		if err != nil {
			return fmt.Errorf("plugin %s is unreadable: %w", label, err)
		}
		dStat, err := d.Stat()
		if err != nil {
			_ = d.Close()
			return fmt.Errorf("plugin %s is unreadable: %w", label, err)
		}
		if !dStat.IsDir() || (expectedInfo != nil && !os.SameFile(expectedInfo, dStat)) {
			_ = d.Close()
			return fmt.Errorf("plugin %s: directory %s changed while opening", label, relDir)
		}
		children, err := d.ReadDir(-1)
		_ = d.Close()
		if err != nil {
			return fmt.Errorf("plugin %s is unreadable: %w", label, err)
		}
		sort.Slice(children, func(i, j int) bool { return children[i].Name() < children[j].Name() })
		for _, child := range children {
			name := child.Name()
			relPath := name
			if relDir != "." {
				relPath = relDir + "/" + name
			}
			linfo, err := dirRoot.Lstat(name)
			if err != nil {
				return fmt.Errorf("plugin %s: entry %s: %w", label, relPath, err)
			}
			lmode := linfo.Mode()
			if lmode&os.ModeSymlink != 0 {
				return fmt.Errorf("plugin %s contains a symlink at %s; packaging only accepts plain files and directories", label, relPath)
			}
			if !lmode.IsDir() && !lmode.IsRegular() {
				return fmt.Errorf("plugin %s contains a non-regular file at %s (mode %s); packaging only accepts plain files and directories", label, relPath, lmode)
			}
			if lmode.IsDir() {
				subRoot, err := dirRoot.OpenRoot(name)
				if err != nil {
					return fmt.Errorf("plugin %s: open dir %s: %w", label, relPath, err)
				}
				walkErr := walkRoot(relPath, subRoot, linfo)
				_ = subRoot.Close()
				if walkErr != nil {
					return walkErr
				}
				continue
			}
			isNotes := releaseNotes != nil && relPath == "RELEASE_NOTES.md"
			if !isNotes && !pluginpackage.IsRuntimeFile(relPath) {
				continue
			}
			f, err := dirRoot.Open(name)
			if err != nil {
				return fmt.Errorf("plugin %s: open %s: %w", label, relPath, err)
			}
			fInfo, err := f.Stat()
			if err != nil {
				_ = f.Close()
				return fmt.Errorf("plugin %s: stat %s: %w", label, relPath, err)
			}
			if !os.SameFile(linfo, fInfo) {
				_ = f.Close()
				return fmt.Errorf("plugin %s: entry %s changed while opening", label, relPath)
			}
			if !fInfo.Mode().IsRegular() {
				_ = f.Close()
				return fmt.Errorf("plugin %s contains a non-regular file at %s (mode %s); packaging only accepts plain files and directories", label, relPath, fInfo.Mode())
			}
			data, err := io.ReadAll(f)
			_ = f.Close()
			if err != nil {
				return fmt.Errorf("plugin %s: read %s: %w", label, relPath, err)
			}
			if isNotes {
				*releaseNotes = strings.TrimSpace(string(data))
			} else {
				files[relPath] = data
			}
		}
		return nil
	}
	if err := walkRoot(".", root, expectedRootInfo); err != nil {
		return nil, err
	}
	return files, nil
}
