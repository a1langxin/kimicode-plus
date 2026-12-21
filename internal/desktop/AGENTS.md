# 原生宿主接入与跨平台桥

先读[核心包地图](../AGENTS.md)。插件由 `internal/server/plugin_core.go` 对接。原生接入、内嵌 bootstrap 或 Go 契约变更走核心发布。

### 文件归属

L1：`stream` 覆盖 `session_stream_test.go`、`snapshot_retention_test.go`；`performance` 对照同负载；`recovery` 验常驻恢复；`launchers` 验 Windows 启动与附着。

| 子域 | 维护入口 | 职责 |
| --- | --- | --- |
| 宿主附着与 CDP | `attach_*.go`、`auto_attach_background.go`、`cdp*.go`、`inspector_fuse.go`、`launch_agent.go`、`launcher_{darwin,other}.go`、`managed_core_darwin.go`、`pairing.go`、`reopen_sessions.go`、`windows_{attach_state,cdp,host,main}.go` 及 Windows 平台适配 | 实例发现、进程和端口验身、配对、CDP、LaunchAgent、重开会话校验。UI 重附着复用 `attach_service.go` |
| Windows 智能端口避让与自动接入恢复 | `windows_{background_attach,autostart_windows,port_recovery*,reopen_windows}.go`、`kap_session_writes.go` | Windows 下运行 `go test ./internal/desktop -run '^TestWindowsPort' -count=1`，诊断界面见 [状态测试](../../web/tests/windows-attach-status.test.ts) |
| Windows 启动与快捷方式 | `windows_launcher*.go`、`windows_shortcut*.go` | 核心运行记录、启动脚本、安装路径；快捷方式目标、跨目录所有权、原生读写和失败恢复 |
| 常驻恢复 | `resident_options_windows.go`、`resident_task_windows.go`、`resident_options_other.go` | 常驻选项、计划任务与平台适配 |
| KAP 与事件 | `activity.go`、`event*.go`、`kap*.go`、`mock.go`、`transport.go` | KAP 请求、实例身份、事件与旧桥 |
| 核心服务 | `service.go`、`service_actions.go`、`service_payload.go`、`service_bootstrap.go` | 装配、动作分发、参数与默认模型、启动数据。用 `L1 service` 验证 |
| 会话事件 | `session_frame.go`、`session_turns.go`、`session_stream.go` | 回读后核对回合版本；同范围流式快照可替换，状态边界和任务输出保序 |
| 会话数据 | `session_read.go`、`session_cache.go`、`session_retention.go`、`session_view.go`、`session_diff.go` | 实时保留近 50 轮及更早未结束轮，历史独立翻页。裁剪展示载荷，保留审批原始输入和 429 重试提示词。工作区 Diff 复用平台 Git 读取策略，只读父仓库状态和子模块提交引用 |
| 订阅和任务 | `session_watch.go`、`session_replay.go`、`session_tasks.go` | 订阅与释放、断线重放、任务合并、输出分段与会话状态推导 |
| 会话交互 | `session_prompt.go`、`session_reply.go` | 创建、发送去重与交接，审批期限与问题回复 |
| 自动化请求 | `service_automation.go` | 重启恢复、提交互斥、手动压缩、回合限流处理 |
| 官方配置、模型、账号 | `provider_*.go`、`models_catalog.go`、`toml_validate.go`、`accounts_provider.go` | 供应商发现、能力预览、保存回读、账号与模型快照。表单整表保存保留原模型 `overrides`；模型和池共用该字段，逐字段优先读取 |
| 账号管理和存储 | `accounts_manage.go`、`accounts_store.go`、`accounts_credentials.go`、`accounts_oauth.go` | 账号增删、记录及凭据快照；凭据键按环境解析，持刷新锁时不调 KAP。快测 `L1 accounts` |
| 额度和接力 | `accounts_quota.go`、`accounts_feasibility.go`、`accounts_relay.go` | 刷新额度、判断候选账号是否可用、维护优先级和选择接力或等待目标 |
| 账号切换 | `accounts_preflight.go`、`accounts_queue.go`、`accounts_switch_checks.go`、`accounts.go` | 预览会话影响、排队与取消、执行前复核账号身份和续跑条件、协调切换和验证结果 |
| 切换事务 | `accounts_switch_transaction.go`、`accounts_switch_provider.go`、`accounts_switch_identity.go` | 供应商经 KAP 条件回滚并回读；凭据按已验证内容保存或恢复。先释放配置锁再回滚，令牌、账号记录、配置分别计时恢复 |
| 模型池和权限 | `agent_pool_read.go`、`agent_pool_patch.go`、`agent_pool.go`、`agent_rules.go` | 共享 KAP 配置读取及保序 JSON 写入。模型池、权限规则、精确超时与回读由 `L1 agent-pool` 验证。 |
| 原模型强度 | `agent_efforts.go`、`agent_efforts_legacy.go`、`agent_model_recovery.go`、`agent_efforts_toml.go` | 校验档位并在内存更新 `overrides.default_effort`。仅当原编号缺失、旧记录唯一且路由相符时提供恢复候选；选入池后核对外部引用，确认并备份后再写入。 |
| 文件事务 | `agent_pool_toml.go`、`tomlcfg/` | 宿主处理迁移备份与重载时限；`tomlcfg/` 持有文件锁、身份和字节复核、平台原子替换、共享冲突重试及持久恢复。 |
| 配置文本 | `agent_pool_toml_{scan,preserve,rewrite,validate}.go` | 仅在内存扫描、保留非目标字段和注释、重写、校验字段与键顺序。 |
| 缓存、自动化与续跑 | `automation.go`、`automation_scheduler.go`、`cache_keepalive.go`、`cache_service.go`、`recovery.go` | 缓存历史标明本地时间，发送去重、重启恢复。先处理 429 续跑，再检查保活与自动压缩 |
| 空闲保活与发送 | `idle_keepalive.go`、`idle_keepalive_send.go`、`idle_keepalive_settlement.go` | 单次检查和预留、发送前复核与提交、回执和用量结算（含延迟到达的用量）。用 `L1 keepalive` 验证 |
| 保活策略与额度 | `idle_keepalive_policy.go`、`idle_keepalive_quota.go` | 供应商识别、缓存窗口和上下文容量判断、订阅额度与钱包准入。额度判断也供续跑和定时任务使用 |
| 保活任务与记录 | `idle_keepalive_lease.go`、`idle_keepalive_auto.go`、`idle_keepalive_store.go` | 手动保活与常驻设置、自动保活准入和数量限制、会话记录读写及每轮批量预读 |
| 会话活动与保活展示 | `idle_keepalive_activity.go`、`idle_keepalive_origin.go`、`idle_keepalive_view.go` | 用户活动与计时起点、回合来源识别、保活列表及会话状态展示 |
| Host UI 注入与热更 | `host_ui.go`、`inject.go`、`assets/bootstrap.js`、`assets/provider_enhance.js`、`assets/renderer.js`、`testdata/bootstrap_url_probe.cjs`、`testdata/plugin_window_probe.cjs` | 安装 bootstrap 和渲染模块、静态及签名载荷选择、校验、切换、重新附着和失败回滚。`inject.go` 也承载 macOS 附着的注入阶段 |
| 规划流、定时适配、额度与诊断 | `contracts.go`、`diagnostics.go`、`planner_stream.go`、`quota_service.go`、`scheduler_adapter.go` | 宿主契约、日志摘要、规划流、额度刷新和定时适配 |

### 锁与状态所有权

- Windows 自动接入优先保留窗口，仅对持续的端口冲突重试。先核对授权、安全模式和进程，空闲复核限一秒，倒查前页，桌面输入变化则等待。`kap_session_writes.go` 让发送优先，退出与写入互斥。跨进程锁覆盖 `reopening` 与退出，启动前释放；`attachOpMu` 持至启动完成。自动启动失败只清理验身通过的临时端口，禁止强杀。`mu` 保护 `attach.status.windowsPortRecovery`（状态、端口、程序名、失败原因）。

- Windows 宿主路径优先使用显式参数、已验证的当前进程及安装记录；`launcher-config.json` 保存通过 PE/Electron 校验的实际宿主路径供核心更新与自动接入复用。移动安装目录后可重新发现或用 `--kimi-exe` 指定，不得回退为仅查 `%LOCALAPPDATA%\Programs\Kimi Code`。

- 守卫式续跑的顺序为 `switchMu` → `automationMu`，见 `recovery.go` 的检查并提交路径。账号切换使用 `switchMu`，从而不能插入续跑的身份核对与提交之间。定时任务创建会话和发送提示词各自用 `switchMu.TryRLock()` 覆盖 KAP 操作，遇到切换中的写锁时终止该次操作。账号草稿及快照用 `accountMu`，当前 `switchMu` 外层的用法见 `accounts.go`。保留跨进程附着锁与 `attachOpMu` 的现有串行边界，所有重附着路径复用它们。
- `watchOpMu` 串行化订阅状态转换和 RPC，`watchMu` 保护引用及 generation；RPC 期间释放引用表锁。取消/重放失败只能清理所对应的 generation。首订阅与末释放共享官方连接，核心内部监听独立保留；禁止插件关闭时取消别的持有者的官方订阅。`KAPClient` 连接 epoch、`NativeService` 引用映射及 `EventBus` 游标各自负责所对应的状态，前端消费其投影。
- 子代理池和供应商模型写入共用 `acquireProviderModelsLock`，必要的 `config.toml` 事务在该路径内用 `tomlcfg/` 管理文件锁、原子替换和恢复，并通过 KAP 回读。官方配置值由 KAP 回读，禁止增加 UI 或插件私有副本作为配置权威。
- 官方会话由 KAP 数据和帧驱动，`NativeService` 的缓存是会话投影；自动化的待确认发送、收据和恢复由现有 `automation_intents` 及版本/账号守卫维护。进程重启后的未知送达不能等价为未发送。附着由现有运行时记录和进程身份驱动，Windows 自动启动以其 marker 为准。禁止按显示文字、临时 UI 标志或并行持久化表推导第二套状态机。
- Host UI 外部包须通过验签、满足 `minCoreVersion`，且 `entry.Version` 高于独立的 [`webassets.EmbeddedHostUIVersion`](../webassets/package.go)；同版、旧版或非法版本回退内嵌。清理陈旧 `active` 须持目录锁复核清单和摘要，保护并发替换。保持 `host_ui.go` 的整包验证、重附着、隔离与回滚顺序；校验复用 `internal/webassets`，渲染入口见 [web/AGENTS.md](../../web/AGENTS.md)。

### 兼容拆包次序

1. 先用本表确定所有者，在现有包内收窄参数和回调，保留 `NativeService`、`KAPClient` 与 `AttachOptions` 的对外形状。
2. 优先分离纯值处理和平台无关校验，再将 KAP 传输、Host UI 归档与签名校验提取为单向依赖。平台入口和 build tags 随原契约成组验证。拆分期间保留 HTTP 路由、KAP 帧、事件序列及注入入口的兼容门面。
3. 在传输稳定后再拆官方配置、账号切换、缓存及续跑。把每套锁、事务、状态更新和测试作为整体迁移。最后整理 `service.go` 的装配与路由，规划和定时继续通过窄接口接入。


桥接见 `extbridge_*.go`、`extproto/`，引擎在 `internal/extbridge`。从源码目录运行包测试；真实宿主按根级隔离验收，Windows 原生行为须在对应平台验证。

```sh
go test ./internal/desktop/... ./internal/server/... ./cmd/enhanced-kimi/... -count=1
```
