# 分支冲突提醒维护交接

## 身份卡

- `kimicode-plus.worktree`，分支冲突提醒，`1.0.3`。按需签名安装的官方扩展，支持独立热更（源树见 [worktree-src](../worktree-src/AGENTS.md)）。
- `apiVersion: 2`，`executionMode: sandbox`，`minCoreVersion: 0.2.15`，`hostVersions: ["1.*"]`。
- 运行时文件为 `plugin.json`、`frame.js`、`LICENSE`。`entry.frame` 为 `frame.js`，宿主按 `worktree-panel` 贡献点打开右侧面板。

## 所有权与禁区

- 维护本目录及独立源树 `plugins/worktree-src/`。禁止手改生成的 `frame.js`，构建后运行 `node plugins/worktree-src/build/bundle.mjs --check`。源树、测试与构建脚本放在发行目录外，构建输出为自包含的 `frame.js`。
- 其他插件、Host UI、`internal/` 与 `cmd/` 交给各自所有者。改版按[五项同步](../AGENTS.md#插件改版的五项同步)交接，运行时文件、摘要与 ZIP 归档范围见该处第 2 项。

## 契约与跨层耦合

- [宿主](../../web/src/plugin-runtime/sandbox-module.ts) 按[清单](plugin.json)注册 `kimicode-plus.worktree.open`，`frame.js` 不重复注册或跨插件调用。
- 查 `sessions.open` 转发、活跃会话及 iframe `srcdoc` 挂载时读 [mountSandboxFrame](../../web/src/plugin-runtime/sandbox.ts)。复制与文本导出保留[用户动作校验](../../web/src/host/plugin-host.ts)。
- 订阅用于刷新的一组 `session:<id>`，按候选变化增减；面板偏好通过 `../worktree-src/src/state/prefs.js` 读写存储。
- 保留 `mount(ctx, root)` 与清理函数，所有模块及样式构建期内联。扫描只用授权的 `workspace:read` 桥接，保留[工作树与冲突查询](../../internal/plugins/workspace_read.go)的截断、路径错误和会话归属语义。

## 代码地图

运行时 `frame.js` 由 `../worktree-src/` 构建生成，请到源树维护：

- `../worktree-src/src/model/{path-key,aggregate,coverage}.js`：路径规范化（含文件系统大小写、`canonicalId`/`realpath` 别名归并）、工作树与冲突汇总、覆盖率分母核算。
- `../worktree-src/src/services/{sessions,workspace,report}.js`：时间戳解析、受控并发仓库查询与 Markdown 报告生成。
- `../worktree-src/src/state/{cache,scan-plan,prefs}.js`：按仓库有界 TTL 缓存与强制刷新失效、事件驱动/隐藏暂停合并调度、面板偏好存储。
- `../worktree-src/src/ui/{dom,radar,worktrees}.js` 与 `../worktree-src/src/entry/frame.js`：冲突雷达与原地卡片更新（保持展开态与文件列表滚动）、沙箱入口 `mount(ctx, root)`。

## 演进记录与审计闭环

- `1.0.2` 已完成 `worktree-src/` 模块化拆分并解决首轮审计与独立复核全部 P1/P2（权威路径与大小写不敏感卷归并、可扫描集合分母与限制说明、按仓库缓存与按需拉取改动状态、收起态强制刷新同步失效缓存、过滤过期 `conflictCache` 防 0ms 刷新循环、首屏上手提示与滚动保持）。[全量插件优化清单](../../docs/PLUGIN_AUDIT_BACKLOG.md#worktree)

## 独立验证命令

从仓库根目录运行，覆盖单文件逐字节构建、Go 工作树与冲突 API 及前端回归。

```sh
node plugins/worktree-src/build/bundle.mjs --check
go test ./plugins -run '^TestOfficialCatalogMatchesCurrentPluginPackages$' -count=1
go test ./internal/plugins -run 'TestStage4(WorkspaceReadWorktreesAndConflicts|SandboxManifestValidation)$' -count=1
(cd web && npm run test:build && node --test .test-build/web/tests/plugin-worktree-v2.test.js .test-build/web/tests/plugin-sandbox.test.js)
```

套件根目录的 `测试文件夹/` 可随时整目录删除。正式代码、文档、构建、测试及恢复流程不得依赖其中已有的文件。长期保留的材料必须移出，程序按需自行创建目录。
