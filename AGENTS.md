# KimiCode+ 项目协作与发布规范

先按本文件与目标子目录规范维护代码。`plugins/` 是随修改版源码维护的官方插件；独立增强插件在配套仓库 KimiPlus-Plugins 单独维护。

## 同步上游时保护本地定制

采纳上游版本时先核对本地定制与收益，确认升级后再逐模块适配。涉及以下定制时，在本地实现上适配采纳项，并按对应条目验证。禁止用整包、同名插件或生成产物覆盖定制，撤销定制须用户明确同意。

Kimi Code 1.8.0 起，子智能体模型池、档位与调用规则用官方设置。「子代理与权限」可停用，退出特色保护。改旧写入时验权限、配置兼容与回滚（L1 `agent-pool`、`agent-pool-ui`）。独立模型管理插件已封存。

- **Windows 自研：智能端口避让与自动接入恢复**　保留授权、原位优先、空闲重开和端口验身。L1 `launchers`、`recovery`、`web:windows-attach-status`、`web:settings-hierarchy`。
- **插件本地更新**　一起核对 `internal/plugins/`、服务路由、宿主菜单和内嵌资源。保留通用来源自动发现、文件夹或 ZIP 来源、同版本内容比对、权限复核、失败回滚和重启后保留本地来源。运行 L1 `local-update`、`plugin-runtime`。
- **顶栏无胶囊**　顶栏无更新或新功能胶囊、不拉插件更新；核心与插件更新仅在设置页手动检查。L1 `web:host-update` `web:update-diagnostics` `web:renderer-bundle` `web:settings-hierarchy`
- **长会话内存泄漏与卡顿治理**　以已吸收上游改进的本地版本为基线，保留会话展示结果复用、流式更新合并、事件队列内存上限、慢窗口补读和日志分批释放。涉及重叠的性能改动时，用 L1 `stream`、`performance` 对照更新前后相同负载的内存占用、释放和响应耗时，核对首尾文字、事件顺序及补读。涉及缓存记录和用量统计另跑 L1 `cache`、`service`、`keepalive`。出现退化或缺少对照证据时保留本地治理实现，单列待验证差异。

## 项目分层架构与跨会话交接总控

层号表示维护边界。核心 L0 基础、L1 领域、L2 宿主桥、L3 插件微内核、L4 控制面的包归属和实际依赖查[核心包地图](internal/AGENTS.md)。L4 还含 `cmd/` 和 `plugins/` 根级 Go 元数据。L5 从 `web/src/host-entry.tsx` 及 `web/src/host/` 提供宿主 UI、运行时与 SDK；L6 `plugins/<name>/` 通过公开 API、清单和贡献点接入。

### 编辑范围与发布选择

| 会话所有权 | 范围 | 禁区与发布边界 |
| --- | --- | --- |
| 核心 | 所领 `cmd/`、`internal/` 包及对应测试。核心发布与根级插件元数据由其契约所有者维护 | 禁止顺手改 `web/src/` 或 `plugins/<name>/`。CLI、Go API、安全门禁、附着与更新执行器、核心内嵌 bootstrap 的运行时变更走核心发版 |
| Host UI | 所领生产 `web/src/` 导入链、前端构建配置与测试。渲染桥变更由 `build:renderer` 重建 `internal/desktop/assets/{renderer,provider_enhance}.js`，按 `web/AGENTS.md` 核对载荷 | 禁止顺手改 Go 接口、权限、独立插件或退役工作台。可由现有核心承载的四文件载荷走 Host UI 热更，并随下一核心版同步内嵌。需要新增 Go 契约或更换 bootstrap 时先发布兼容核心，再发布适配的 UI |
| 单个官方插件 | 所领 `plugins/<name>/` 的运行时文件、发布说明、测试及其已有源树。跨目录版本登记按 `plugins/AGENTS.md` 明确交接 | 禁止改其他插件、前端宿主和 `internal/`、`cmd/`，也禁止把局部功能写进核心。现有 API 可承载的插件改版走签名的独立热更。四个默认内嵌插件随下一核心版同步快照 |

跨会话先读局部规范和调用链，记录所有者、路径、接口、工作区状态和验收入口。跨层须由对应所有者确认调用方、版本和接口。保留已有修改，交接实际变更、发布通道、验证和未决项。

### 子级 `AGENTS.md` 导航

| 工作入口 | 阅读指引 |
| --- | --- |
| 核心 CLI、附着命令与发布工具 | [cmd/AGENTS.md](cmd/AGENTS.md) |
| 核心包分层、依赖与配置边界 | [internal/AGENTS.md](internal/AGENTS.md) |
| 宿主附着、KAP、会话状态与注入 | [internal/desktop/AGENTS.md](internal/desktop/AGENTS.md) |
| 插件微内核、能力、签名及隔离 | [internal/plugins/AGENTS.md](internal/plugins/AGENTS.md) |
| 生产前端构建、注入与退役工作台 | [web/AGENTS.md](web/AGENTS.md) |
| 官方插件目录、版本同步与模块化 | [plugins/AGENTS.md](plugins/AGENTS.md) |
| 单插件维护 | 读目标插件及 `*-src` 局部指南，风险与验收查[插件审计积压](docs/PLUGIN_AUDIT_BACKLOG.md) |
| 跨层依赖、拆解与兼容路线 | [docs/PROJECT_LAYERING.md](docs/PROJECT_LAYERING.md) |

## 本地开发与验证

在源码根目录执行 `make check`（或前端 `npm run typecheck && npm test`、Go `go test`）。拆分须明确状态归属和释放责任，连同调用方验证事件顺序、并发和回滚。

- **版本与增量构建**：[VERSION](VERSION) 是本地核心版本唯一来源，由 [local_build.py](scripts/local_build.py) 注入，`internal/server/server.go` 保留上游默认值。让构建入口按锁文件、Node 版本和已安装内容复用依赖，输入与产物摘要匹配时复用前端。切换临时用户前用 `go env` 读取当前用户共享的编译缓存和依赖缓存。npm 缓存保留在 `work/npm/`，隔离程序输出到 `work/bin/`，均不纳入提交。
- **生成资源**：构建前记录受跟踪内嵌资源差异，构建后核对生成结果。构建只校验 Monitor 产物，改动其源树后先在源码目录执行 `node plugins/monitor-src/build/bundle.mjs`，生成入口、许可说明和三份 Rive 静态资源。源码目录的 `sh scripts/build.sh` 还会生成 `dist/enhanced-kimi` 和依赖声明。仅在获授权处理上游发布时查阅[上游发行参考](docs/UPSTREAM_RELEASE.md)。
- **隔离验收**：在 `work/` 独立指定 `--data-dir`、`--host-profile`、`--kimi-home`。Windows 用 `L1 recovery` 和 [L3](scripts/accept_resident.py) 的测试进程验证异常恢复、正常停机和关闭恢复，禁用退役脚本。

### L1 目标选择

- `stream` 会话流、`performance` 配对测量、`recovery` 常驻恢复。`web:removed-pages` 等前端用例用 `web:` 加测试文件名，省略 `.test.ts`。
- `command-policy` 扫描 Windows 构建涉及的生产 Go 代码，检查后台进程启动入口。`launchers` 在 Windows 验 CLI 附着与更新重启、回环 HTTP/CDP、快捷方式及恢复、文件选择参数和规划工具 Git 只读行为。`stop-core` 用隔离 Windows 进程验手动结束核心脚本，Windows L2 同样执行。
- `agent-pool` 验模型池、思考强度、权限、配置顺序、并发修改与回滚，保持 `KIMIPP_TEST_EFFORT_KAP` 未设置。`agent-pool-ui` 核对单文件产物、设置槽、详情和草稿。
- `local-update` 验本地来源、同版本替换、授权、回滚和重启。`plugin-runtime` 在内存构建宿主，验本地更新菜单、挂载、事件、主题、停用和同标识更新；L2 已跑前端全套，只补浏览器场景。与 `agent-pool-ui` 共用隔离 Chrome 或 Edge，可设 `SUITE_PANEL_BROWSER`。`plugin-v2` 验网页视图、命令、订阅释放、参数、MCP 返回与审批。平台、客户端联调和符号链接权限相关跳过项单列。
- `service` 验核心动作、会话读写和订阅、事件、任务和配置。压缩结束早于回包的用例用固定时间手动触发，须隔离后台调度器的实时时钟，核对最终状态、请求次数和事件顺序。该项与 L2 全包测试用系统临时区独立子目录，避免 Go 样本继承套件 Git 仓库，用完清理。
- `keepalive` 验保活、用量、自动化并发和恢复，含 Step 2、Step 4 故障注入。`accounts` 验账号、额度、切换、排队、回滚和并发。保留 `TestAccountSwitchRollbackBackup` 等全部场景及真实退出码，对照失败位置、错误与恢复次数。

套件根目录的 `测试文件夹/` 可随时整目录删除。正式代码、文档、构建、测试及恢复流程不得依赖其中已有的文件。长期保留的材料必须移出，程序按需自行创建目录。
