# 原生宿主接入与跨平台桥

先读[核心包地图](../AGENTS.md)。插件由`internal/server/plugin_core.go`对接；原生接入/内嵌bootstrap或Go契约变更走核心发布。

### 文件归属

L1：`stream`覆盖`session_stream_test.go` `snapshot_retention_test.go`；`performance`对照同负载，`recovery`验常驻恢复，`launchers`验Windows启动/附着。

|子域|维护入口|职责|
| --- | --- | --- |
|宿主附着与 CDP|`attach_*.go` `auto_attach_background.go` `cdp*.go` `inspector_fuse.go` `launch_agent.go` `launcher_{darwin,other}.go` `managed_core_darwin.go` `pairing.go` `reopen_sessions.go` `windows_{attach_state,cdp,host,main}.go` 及 Windows 平台适配|实例发现/进程/端口验身/配对/CDP/LaunchAgent/重开会话校验；UI重附着复用`attach_service.go`|
|智能端口避让|`windows_{background_attach,autostart_windows,port_recovery*,reopen_windows}.go`|`L1 launchers`覆盖`TestWindowsPort*`|
|Windows 启动与快捷方式|`windows_launcher*.go` `windows_shortcut*.go`|核心运行记录/启动脚本/安装路径；快捷方式目标/跨目录所有权/原生读写/失败恢复|
|常驻恢复|`resident_{options_windows,task_windows,options_other}.go`|常驻选项/计划任务与平台适配|
|KAP 与事件|`activity.go` `event*.go` `kap*.go` `mock.go` `transport.go`|KAP请求/实例身份/事件与旧桥|
|核心服务|`service{,_actions,_payload,_bootstrap}.go`|装配/动作分发/参数/默认模型/启动数据；测`L1 service`|
|会话事件|`session_{frame,turns,stream}.go`|回读后核对回合版本；同范围流式快照可替换，状态边界/任务输出保序|
|会话数据|`session_{read,cache,retention,view,diff}.go`|实时留近50轮及更早未结束轮，历史独立翻页；裁剪展示载荷，留审批原始输入与429重试提示词；工作区Diff复用平台Git读取策略，只读父仓库状态与子模块提交引用|
|订阅和任务|`session_{watch,replay,tasks}.go`|订阅/释放/断线重放/任务合并/输出分段/会话状态推导|
|会话交互|`session_{prompt,reply}.go`|创建/发送去重/交接/审批期限/问题回复|
|自动化请求|`service_automation.go`|重启恢复/提交互斥/手动压缩/回合限流处理|
|官方配置、模型、账号|`provider_*.go` `models_catalog.go` `toml_validate.go` `accounts_provider.go`|供应商发现/能力预览/保存回读/账号与模型快照；表单整表保存留原模型`overrides`（模型/池共用/逐字段优先读）|
|账号管理和存储|`accounts_{manage,store,credentials,oauth}.go`|账号增删/记录/凭据快照；凭据键按环境解析/持刷新锁不调KAP；快测`L1 accounts`|
|额度和接力|`accounts_{quota,feasibility,relay}.go`|刷新额度/判断候选账号可用性/维护优先级/选接力或等待目标|
|账号切换|`accounts.go` `accounts_{preflight,queue,switch_checks}.go`|预览会话影响/排队/取消/执行前复核账号身份/续跑条件/协调切换与结果验证|
|切换事务|`accounts_switch_{transaction,provider,identity}.go`|供应商经KAP条件回滚并回读/凭据按已验证内容保存/恢复；先释配置锁再回滚，令牌/账号记录/配置分别计时恢复|
|模型池和权限|`agent_pool.go` `agent_pool_{read,patch}.go` `agent_rules.go`|共享KAP配置读取与保序JSON写入；模型池/权限规则/精确超时/回读测`L1 agent-pool`|
|原模型强度|`agent_efforts{,_legacy,_toml}.go` `agent_model_recovery.go`|校验档位并内存更新`overrides.default_effort`；仅当原编号缺失、旧记录唯一且路由相符给恢复候选；选入池后核对外部引用，确认备份再写入|
|文件事务|`agent_pool_toml.go` `tomlcfg/`|宿主处理迁移备份/重载时限；`tomlcfg/`管文件锁/身份/字节复核/平台原子替换/共享冲突重试/持久恢复|
|配置文本|`agent_pool_toml_{scan,preserve,rewrite,validate}.go`|仅内存扫描/留非目标字段/注释/重写/校验字段与键顺序|
|缓存、自动化与续跑|`automation{,_scheduler}.go` `cache_keepalive.go` `cache_service.go` `recovery.go`|缓存历史标本地时间/发送去重/重启恢复；先429续跑再查保活/自动压缩|
|空闲保活与发送|`idle_keepalive{,_send,_settlement}.go`|单次检查/预留/发送前复核与提交/回执/用量结算（含迟到用量）；测`L1 keepalive`|
|保活策略与额度|`idle_keepalive_{policy,quota}.go`|供应商识别/缓存窗口/上下文容量判断/订阅额度/钱包准入；额度判断也供续跑/定时任务|
|保活任务与记录|`idle_keepalive_{lease,auto,store}.go`|手动保活/常驻设置/自动保活准入/数量限制/会话记录读写/每轮批量预读|
|会话活动与保活展示|`idle_keepalive_{activity,origin,view}.go`|用户活动/计时起点/回合来源识别/保活列表/会话状态展示|
|Host UI 注入与热更|`host_ui.go` `inject.go` `assets/{bootstrap,provider_enhance,renderer}.js` `testdata/{bootstrap_url,plugin_window}_probe.cjs`|安装bootstrap/渲染模块/静态/签名载荷选择/校验/切换/重附着/失败回滚；`inject.go`兼管macOS附着注入|
|规划流、定时适配、额度与诊断|`contracts.go` `diagnostics.go` `planner_stream.go` `quota_service.go` `scheduler_adapter.go`|宿主契约/日志摘要/规划流/额度刷新/定时适配|

### 锁与状态所有权

- Windows宿主从显式参数/已验证进程/安装记录定位，PE/Electron校验后写入`launcher-config.json`供更新/自动接入复用；搬迁后重发现或指定`--kimi-exe`，禁止仅查`%LOCALAPPDATA%\Programs\Kimi Code`。
- 续跑（`recovery.go`）按`switchMu`→`automationMu`串行核对身份并提交；切号（`accounts.go`）持`switchMu`、草稿/快照用`accountMu`；定时建会话/发提示各用`switchMu.TryRLock()`覆盖KAP，遇写锁即停。
- 仅端口冲突持续重试：核实授权/安全模式/进程，空闲复核限1秒/倒查前页，桌面输入变化则等待。`kap_session_writes.go`发送优先、退出与写入互斥。重附着复用`attachOpMu`与跨进程锁：跨进程锁覆盖`reopening`与退出/启动前释放，`attachOpMu`持至启动完成。自动启动失败只清验身通过的临时端口，禁止强杀；`mu`护`attach.status.windowsPortRecovery`（状态/端口/程序名/失败原因）。
- `watchOpMu`串行化订阅状态转换/RPC，`watchMu`护引用/generation（RPC期间释引用表锁）；取消/重放失败只清对应generation。首订阅/末释放共享官方连接，核心内部监听独立保留；禁止插件关闭取消别的持有者的官方订阅。`KAPClient`连接epoch/`NativeService`引用映射/`EventBus`游标各管对应状态，前端消费其投影。
- 子代理池/供应商模型写入共用`acquireProviderModelsLock`，必要的`config.toml`事务在该路径内经`tomlcfg/`管文件锁/原子替换/恢复并KAP回读；官方配置只由KAP回读，禁加UI/插件私有副本作配置权威。
- 会话缓存投影KAP数据/帧；`automation_intents`与版本/账号守卫管待确认发送/收据/恢复，重启后未知送达禁当未发送。附着看运行记录/进程身份，Windows自启看marker；禁用文案/UI标志或新表另建状态机。
- `host_ui.go`按序整包验证/重附着/隔离/回滚。复用[webassets](../webassets/package.go)：外部包须验签/满足`minCoreVersion`且`entry.Version > EmbeddedHostUIVersion`否则回退内嵌；清旧`active`须持目录锁复核清单/摘要。见[Web 入口](../../web/AGENTS.md)。

### 兼容拆包次序

1. 按上表定所有者，原包内收窄参数/回调，留`NativeService` `KAPClient` `AttachOptions`对外形状。
2. 先分离纯值处理与平台无关校验，再把KAP传输/Host UI归档/签名校验提为单向依赖；平台入口/build tags随原契约成组验证，期间留HTTP路由/KAP帧/事件序列及注入入口兼容门面。
3. 传输稳定后再拆官方配置/账号切换/缓存及续跑，锁/事务/状态更新/测试整体迁移；最后整理`service.go`装配/路由，规划/定时走窄接口。

桥接见`extbridge_*.go` `extproto/`，引擎在`internal/extbridge`。从源码目录跑包测试；真实宿主按根级隔离验收，Windows原生行为须在对应平台验证。

```sh
go test ./internal/desktop/... ./internal/server/... ./cmd/enhanced-kimi/... -count=1
```

套件根目录的 `测试文件夹/` 可随时整目录删除。正式代码、文档、构建、测试及恢复流程不得依赖其中已有的文件。长期保留的材料必须移出，程序按需自行创建目录。
