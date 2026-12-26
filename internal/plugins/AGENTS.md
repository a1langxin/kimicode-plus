# 插件微内核与安全边界

本包管理安装、授权、启停、动作、资产和签名更新。`enhancedkimi/plugins` 是核心拥有的包清单、内嵌资源、摘要和公钥输入，单个插件的实现归 `plugins/<name>/`。与 `desktop` 的交互经 `Core` 适配接口与 `internal/server/plugin_core.go` 装配。

| 入口与文件 | 边界 |
| --- | --- |
| `manifest.go`、`capability.go`、`action_capability.go`、`manager.go`、`install.go`、`store.go` | 清单解析与 v1/v2 能力形状、服务端动作授权表、安装/启停/回收、持久化、安装来源和显式同意。保留 safe mode、安装修订、token、授予能力与资源所有者检查 |
| `extbridge.go`、`capability_query.go` | `extbridge:manage` 能力、动作前置校验（请求体不得含控制字符/换行）、交互式动作的并发串行与活动记录，以及按生命周期状态查询已授予/生效/安全模式后可恢复能力。`extbridge` 事件作用域同样按 `extbridge:manage` 放行 |
| `actions.go`、`adapter.go`、`error.go`、`platform.go`、`attachments.go` | `Manager.Call`/`runAction` 是公共入口，现有基础动作和 v2 专用能力均经同一授权链。`agents.pool.set` 携带 `fixedEfforts` 或 `migrateLegacy` 时，在 `config:agent:write` 之外还须有 `models:write`。`error.go` 维护 `Error`/`APIError` 对外错误边界。Windows 能力差异和附件身份检查留在对应核心路径 |
| `v2.go`、`v2_validation.go`、`v2_pass_guard.go` | 核心动作映射、参数转发、会话与附件交接，字段和超时校验，审批时回读通行证并核对路径 |
| `v2_views.go`、`v2_commands.go` | 网页视图和命令的注册、归属和回收，停用时取消尚未返回的请求 |
| `v2_session_watch.go`、`v2_task_watch.go`、`v2_watch_counts.go`、`v2_watch_cleanup.go` | 会话及任务的订阅与撤销、计数和代际、掉线处理与停用清理。保留 `sessionWatchMu` 对订阅变更和转发的串行约束 |
| `v2_mcp_servers.go`、`v2_mcp_probe.go`、`v2_mcp_values.go`、`v2_mcp_text.go` | 服务列表和探测结果分别限定可见字段，嵌套数据和文本分别脱敏 |
| `official.go`、`update_sign.go`、`update.go`、`catalog.go` | Ed25519 签名清单、当前及历史摘要白名单、已验证官方来源、归档大小及 SHA-256、安装文件 `ContentDigest`、双源下载与版本兼容。首次安装和更新均复核包内的宿主、核心要求及权限。更新后的官方身份须能重启再验，官方、内嵌及本地来源的存储/凭据按现有作用域隔离 |
| `install_{files,load,bundled,adoption}.go`、`uninstall.go`、`update_{install,commit,activation,transaction,recovery}.go` | 安装文件、状态和启动恢复。Windows 文件占用保留可验证的旧版本和事务供重试；恢复服从手动停用意图，重装先清理已完成卸载的暂存文件和回滚记录。本地备份复核完整目录摘要 |
| `blob.go`、`blob_files.go` | 按来源、插件 ID 与授予能力管理二进制数据，保留 `os.Root` 路径约束、格式与容量验证、索引原子落盘及暂存清理 |
| `netproxy.go`、`netguard.go`、`credentials.go` | 按 action、host grant、已验证来源和具名凭据约束出站请求。维持 DNS 校验与 IP 绑定、重定向和地址限制、响应体上限；在核心侧绑定所需凭据 |
| `workspace_read.go`、`workspace_git.go`、`workspace_status.go` | 受限只读 Git 工作区操作，沿用影子索引隔离配置、净化环境和限时限量读取，复用 `internal/platform` 的后台命令和进程树清理 |
| `notifier_delivery.go` | Vault 中按安装作用域存通道密钥，传输复用地址与 grant 约束；保留去重、并发合并、失败重试和脱敏接口 |
| `local_sources.go`、`local_update.go` | 本地更新优先用安装或绑定的来源，旧安装只在套件两个插件目录按 ID 唯一匹配。记录来源与本地安装同事务保存，卸载清除。切换到本地版或新增能力时重新核对授权；同来源只复用仍有效的已授权项。 |
| `legal.go`、`devwatch.go` | 许可与第三方来源元数据，开发目录监听和本地调试安装。开发安装保留本地信任等级 |

`lifecycle.go` 编排启用后的启动回调和按原因触发的停用回调：手动、故障、换包、安全模式、退出、卸载。停用时撤销 token，释放视图、命令、订阅、租约和暂存附件；服务侧 `plugin_lifecycle.go` 接续规划线程和调度。内嵌换包失败时恢复旧文件并重新启用，已绑定的本地安装优先于内嵌包。

宿主的 `ctx.assets` 复用 `manager.go` 的静态文件入口。读取绑定启用插件的 revision；服务端限制清单入口及自身 `assets/`，验证路径、大小和读取后的版本，二进制返回 base64。包升级需跑 `TestBundledMonitorServesThreeRevisionBoundAssets`。

当前专用耦合包括 `netproxy.go:25`、`:401`、`:608` 的 `KCTPluginID` 与翻译端点策略，`credentials.go:86`、`:275` 的 KCT 具名凭据与兼容处理，以及 `actions.go:855`、`:883`、`:933`、`:992`、`:1034` 的 KCT 设置变更校验。后续抽象必须等价保留已验证安装来源、端点绑定、存储原子性及凭据隔离。另见 [跨层耦合清单](../../docs/PROJECT_LAYERING.md)。

安全模式在启动恢复、安装与更新提交、启用发布、令牌签发及动作入口复核，防止准备阶段的旧判断覆盖最新状态。能力声明由服务端执行。插件 ID、前端菜单、SDK 类型和签名各自不足以授予动作；授权由安装身份、有效 token、能力、来源、完整性和资源所有权共同确定。禁止把官方信任转给同 ID 的本地安装，禁止让 renderer 读取核心凭据，禁止扩大文件、网络、进程访问或绕开停用、卸载和 tombstone。现有官方确认与本地第三方逐项能力审查遵循根级发布契约。

官方磁盘包读取与官方摘要复用 `internal/pluginpackage.IsRuntimeFile`。`AGENTS.md`、发布说明、其他排除项不进入官方运行时文件集合；发布说明经单独元数据路径读取。本地第三方完整目录摘要有独立契约，勿扩大过滤范围。热更新来源遵循根契约的 CNB 优先、GitHub 回退。

```sh
go test ./internal/plugins/... ./internal/server/... -count=1
go test ./internal/pluginpackage/... ./plugins/... ./cmd/plugin-release/... -count=1
```

套件根目录的 `测试文件夹/` 可随时整目录删除。正式代码、文档、构建、测试及恢复流程不得依赖其中已有的文件。长期保留的材料必须移出，程序按需自行创建目录。
