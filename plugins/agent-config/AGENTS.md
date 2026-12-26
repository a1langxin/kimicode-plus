# 子代理与权限维护交接

`kimicode-plus.agent-config` 1.0.6 是本地修改版的内嵌插件，清单最低核心版本为 `0.2.28`，使用 API v2 的 inline 模式。设置页和官方 `agent-subagent`、`agent-permissions` 槽共用同一个 `renderer.js` 产物。随支持 `effortMode: model` 的核心一起更新。

模型池按官方登记 ID 选择，优先读取 `overrides` 声明的档位。设置或清除原模型默认强度时提交 `effortMode: model` 和池内完整的 `fixedEfforts`，需同时授予 `config:agent:write` 与 `models:write`。旧池确认备份后再加 `migrateLegacy: true`。迁移、统一强度切换、原子替换与回读归核心；仅排序、移除或清空池不清除原模型的默认值。模型供应商和模型管理保存事件需更新下拉选项并保留草稿。`recoverableModelIds` 由核心提供，按旧编号映射到可恢复的原编号；仅选入池的候选需要确认迁移。只设置 `default_model` 时按单行池展示。

## 源码和契约

| 源码 | 职责 |
| --- | --- |
| [`model/`](../agent-config-src/src/model) | 复用 [`build/shared/`](../build/shared/) 的模型键、规则语法与毫秒超时；Profiles 同样在构建时内联这些解析模块。 |
| [`services/agents.js`](../agent-config-src/src/services/agents.js) | 解析 `agents.pool.get` 和 `agents.rules.get` 响应，适配 `ctx.models.list` 和 `models.list`。 |
| [`state/`](../agent-config-src/src/state) | 池及权限草稿转换、刷新代次、配置变更通知和冲突处理。 |
| [`ui/pool-section.js`](../agent-config-src/src/ui/pool-section.js) | 模型池挂载、草稿、刷新及保存。`pool-card.js` 负责卡片与工具栏，`pool-rows.js` 负责行编辑、排序与焦点，`pool-limits.js` 负责超时及步数输入。 |
| [`ui/`](../agent-config-src/src/ui) 和 [`styles/settings.css`](../agent-config-src/src/styles/settings.css) | 两处设置区与共享控件。模型行通过手柄或键盘排序，权限规则按界面顺序模拟。 |
| [`entry/renderer.js`](../agent-config-src/src/entry/renderer.js) | 登记 `kimicode-plus.agent-config.open` 并挂载官方设置槽与插件详情设置。 |

`agents.pool.set` 和 `agents.rules.set` 使用草稿首次编辑时的 revision。比较冲突会读取且展示最新配置，用户可放弃草稿、保留草稿，或明确确认覆盖所展示的版本。后者仍由核心校验 revision。模块内直接通知已挂载表面，DOM 和跨窗消息仅携带变更范围，读取继续走核心权限桥。

`agents.pool.set` 读回匹配后，`configWriteWarning` 为 `backup-unverified` 或 `backup-cleanup` 时在原状态栏同时显示生效结果和警告；`configWriteBackup` 仅以安全的 `.bak` 文件名显示。迁移备份与保留数量继续显示。

本目录和 `agent-config-src/` 归本插件维护。目录登记及当前与历史内容摘要按[插件改版同步](../AGENTS.md#插件改版的五项同步)交接给核心所有者。`AGENTS.md` 和 `RELEASE_NOTES.md` 由打包器排除。

## 构建和验证

从仓库根目录执行。构建使用 `web/` 的 esbuild 依赖。

```sh
node plugins/agent-config-src/build/bundle.mjs
node plugins/agent-config-src/build/bundle.mjs --check
(cd web && npm run test:build && node --test .test-build/web/tests/plugin-agent-profiles-v2.test.js .test-build/web/tests/plugin-stage2.test.js)
go test ./internal/desktop -run 'TestAgents(Pool|Rules)' -count=1
```

套件根目录的 `测试文件夹/` 可随时整目录删除。正式代码、文档、构建、测试及恢复流程不得依赖其中已有的文件。长期保留的材料必须移出，程序按需自行创建目录。
