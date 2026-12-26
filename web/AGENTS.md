# 注入式前端与插件宿主

本目录生产入口仅下表三条。改前从入口沿imports定位目标;提升UI/插件能力须与[核心所有者](../internal/AGENTS.md)交接。

|构建命令(在 `web/`)|入口|产物与消费者|
| --- | --- | --- |
|`npm run build:renderer`|`vite.renderer.config.ts` → `src/host/index.ts` 与 `src/host/provider-form/index.js`|`../internal/desktop/assets/renderer.js` `provider_enhance.js`:Go内嵌，bootstrap同作用域装载;两入口各生成无顶层import/export的单文件|
|`npm run build:host`|`vite.host.config.ts` → `src/host-entry.tsx` 的 `mountSurface` 及运行时导出|`dist-host/enhancement.js` `dist-host/enhancement.css`;`../scripts/embed_webassets.sh`拷至`../internal/webassets/dist/host/`并生成核心状态根页|
|`npm run build:sdk`|`tsconfig.sdk.json` → `src/plugin-sdk/index.ts` `src/plugin-sdk/redact.ts`|`dist-sdk/index.d.ts` `dist-sdk/{data-types,redact}.d.ts`仅声明输出，运行时由生产Host UI提供|

宿主UI沿`src/host/` `src/host-entry.tsx`追踪，设置/会话面板见`src/components/`;`src/plugin-runtime/`管运行时，`src/plugin-sdk/`管公开契约。

### 插件启动与释放

- [runtime.ts](src/plugin-runtime/runtime.ts)管启停/`runtime-types.ts`定契约;[plugin-context.ts](src/plugin-runtime/plugin-context.ts)组装接口，配置变更清配置/模型/池缓存;停用取消实例请求/订阅，迟到任务订阅按原实例释放。`activation-state.ts`管实例/首挂等待与超时，`sandbox-module.ts`管沙箱面板/命令/设置，`sandbox.ts`管跨帧通信。
- [bridge.ts](src/plugin-runtime/bridge.ts)校验动作权限转发;[session-api.ts](src/plugin-runtime/session-api.ts)管会话/工具/MCP/规划/交接/任务订阅(按实例计数，旧实例清晚到回包);[data-api.ts](src/plugin-runtime/data-api.ts):附件/网络/存储，[browser-api.ts](src/plugin-runtime/browser-api.ts):网页视图/导航(见`tests/runtime-watches.test.ts`);`ctx.assets`经[asset-api.ts](src/plugin-runtime/asset-api.ts)按插件版本读`assets/`、停用取消(见`tests/plugin-runtime-lifecycle-audit.test.ts`)。
- [commands.ts](src/plugin-runtime/commands.ts)管命令占位/交接/执行，同名重登记按句柄释放(`tests/runtime-commands.test.ts`);[event-pump.ts](src/plugin-runtime/event-pump.ts)校验订阅权限，每批最多32个作用域轮询;[runtime-reports.ts](src/plugin-runtime/runtime-reports.ts)区分通道故障/插件错误，限主窗确认更新/上报致命故障。
- [mount-lifecycle.ts](src/plugin-runtime/mount-lifecycle.ts):首挂/异步渲染/晚到清理回调;[surface-mounts.ts](src/plugin-runtime/surface-mounts.ts):挂载/释放，主区/右栏重绘留宿主容器;[settings-mount.ts](src/plugin-runtime/settings-mount.ts):设置权限/挂载，自动表单先于自定义内容(`tests/runtime-{panels,settings}.test.ts`)。
- [ui-host.ts](src/plugin-runtime/ui-host.ts)共享主题监听/浮层顺序/样式，各界面独立释放控件;[theme.ts](src/plugin-runtime/theme.ts)读颜色/备用值，[theme-watch.ts](src/plugin-runtime/theme-watch.ts)监听变更;[window-api.ts](src/plugin-runtime/window-api.ts)管目录选择/设置/小窗/布局，[navigation.ts](src/plugin-runtime/navigation.ts)管菜单/侧栏，点击加载/释放留同名新入口(`tests/runtime-window.test.ts`)。
- `src/host/plugin-host.ts`对清单/令牌/入口资源短暂不可用退避重试;切换实例按登记句柄释放，右栏容器短暂消失留选择。测`tests/{plugin-stage2,runtime-sharing,native-host}.test.ts`。

### 退役边界与回归位置

独立工作台已退役:无`dev` `build` `preview`脚本或`web/dist`产物，`App` `AppShell` `PairingScreen` `main` `pages/`、旧路由与宿主单例已删除;`PageError`在`components/Surfaces.tsx`(`PluginSettings`用)。旧管理窗口/模型/凭据页/任务桥页及workspace/browser/chat/usage导入分支不进生产图。

有效旧回归已接真实实现:

- 模型目录/模型池/数字校验/权限读回(`plugins/agent-config-src/`):`tests/models.test.ts` `settings-readback.test.ts` `dangerous-guard.test.ts` `management-window.test.ts` `host-ux.test.ts`。
- 缓存指标/策略合并/策略写入的读取门控/串行/编辑保护/图表(`plugins/cache-guard-src/`):`tests/{cache-settings,plugin-cache-guard-v2}.test.ts`。
- 账号额度/忙碌会话切号/原生菜单(`plugins/accounts-src/`及发行包):`tests/accounts.test.ts`。
- 退役文件/旧npm脚本/生产插件挂载点:`tests/{removed-pages,settings-hierarchy}.test.ts`。

[插件标签](src/host/official-settings-plugins.ts)重选返回目录/恢复焦点并释放`PluginSettingsPanel`;`PluginUpdateMenu.tsx`主按钮查签名目录/箭头查本地(`L1 plugin-runtime`验证)。标题栏按钮挂在`.ch-spacer`后，欢迎页用平台标题栏([标题栏测试](tests/dom-contracts-titlebar.test.ts))。

生产样式以`host-entry.tsx`导入链为准，含`src/styles/{plugin-local-updates,plugin-browser-ext,workbench}.css`;UIKit另用`?raw`导出`src/plugin-runtime/ui/kit.css`。嵌入复制`web/public/`(含图标/字体/许可证)。

### 宿主共享 DOM 能力

`installNativeRenderer`插件激活前装两条总线(均需0.2.23+核心)，宿主与`plugin-runtime/theme-watch.ts`共用观察总线。Tweaks只用共享观察/侧栏服务，不回退本地MutationObserver或自建样式;服务缺失显式诊断/允许重试注册:

- `globalThis[Symbol.for('ekdp.dom-observer.v1')]`:`observe({ target, childList?, subtree?, attributes?, attributeFilter? }, callback)`返回幂等dispose，同target/options共享底层`MutationObserver`，回调收原生records。托管=自身或任一祖先带`data-ekdp-managed`:目标在托管子树内整体按自写静默(宿主写入与嵌套插件变更同滤，防ensure回环);子树外纯managed新增静默/外部移除managed照常投递(守护方可感知重建)。无轮询、无空回调，卸载须释放订阅;宿主入页元素一律经`markSelfManaged`打标(`web/tests/host-dom-guards.test.ts`源码守卫)。
- `globalThis[Symbol.for('ekdp.sidebar-tidy.v1')]`:`sync(owner, enabled)`同步注册owner并返回幂等dispose(关闭/卸载释放);Tweaks用`tweaks`/Monitor按需以`monitor`消费。宿主集中管安全测量/共享CSS/`ksb-sidebar-tidy`/`data-ekdp-sidebar-tidy-owners`，末个owner释放恢复进入前class/attr。侧栏缺失只按body childList(非subtree)定向等挂载;存在只观察aside自身与直接父节点，重挂释旧target。

宿主body结构/root主题属性/设置对话框观察均走该总线;主题同步经定向观察同步派发，无rAF/promise队列。payload带`themeEpoch`/`themeSeq`:仅最新`themeSeq`失败安排250ms重试，且重发当前快照不与历史快照去重(防旧请求胜出使HUD停在旧主题);`{stale:true}`视为未应用。bootstrap自增单调`themeEpoch`由config下发(重载后新页epoch严格大于旧页)，主窗每次绑定/重载成功即按它重置基线/拒绝更旧(epoch, seq)并主动对齐HUD(旧页晚到事件不应用也不推高基线):复用HUD时重读主窗皮肤，带150ms超时与错误隔离(主窗销毁/卡住不影响focus与窗口操作队列，失败留当前主题)，读写间以`latestThemeChange`守卫;背景色仅收`#hex`与逗号式`rgb()/rgba()`，`setBackgroundColor`失败不阻断DOM主题镜像。

### 发布和验收

- Host UI热更从同一提交构建签名`renderer.js` `provider_enhance.js` `host/enhancement.js` `host/enhancement.css`，以`hostUi.version`与`minCoreVersion`标兼容。`internal/desktop/assets/bootstrap.js`随Go二进制发行;改契约先验旧bootstrap与新UI兼容范围，再定核心版与热更门槛。
- 核心内嵌资源同一源树构建，有效且兼容的热更`active`优先解析;核验升级按`host-ui`状态与载荷版本确认实际来源并验内嵌回退，仅发插件时工作流保留已有签名`hostUi`条目。
- `internal/desktop/assets/renderer.js`为受跟踪构建产物:生产构建前记录工作区状态、由源更新核对，防覆盖其他会话结果;前端改动另用隔离Kimi Code实机核验对应host surface与邻近流程。

在本目录执行 `npm run typecheck && npm test` 做类型检查与前端测试，提交前按根目录 `make check` 核对构建与嵌入产物。

套件根目录的 `测试文件夹/` 可随时整目录删除。正式代码、文档、构建、测试及恢复流程不得依赖其中已有的文件。长期保留的材料必须移出，程序按需自行创建目录。
