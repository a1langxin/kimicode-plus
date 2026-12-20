# 注入式前端与插件宿主

本目录生产入口只有下表三条。修改前先从入口沿 imports 找到目标，提高 UI 或插件的能力需要与 [核心所有者](../internal/AGENTS.md) 交接。独立工作台已退役，不再保留 `dev`、`build`、`preview` 脚本或 `web/dist` 产物。

| 构建命令（在 `web/`） | 入口 | 产物与消费者 |
| --- | --- | --- |
| `npm run build:renderer` | `vite.renderer.config.ts` → `src/host/index.ts` 与 `src/host/provider-form/index.js` | `../internal/desktop/assets/renderer.js`、`provider_enhance.js`。Go 内嵌，bootstrap 同作用域装载；两条入口各自生成无顶层 import/export 的单文件 |
| `npm run build:host` | `vite.host.config.ts` → `src/host-entry.tsx` 的 `mountSurface` 及运行时导出 | `dist-host/enhancement.js`、`dist-host/enhancement.css`。`../scripts/embed_webassets.sh` 拷贝到 `../internal/webassets/dist/host/` 并生成核心状态根页 |
| `npm run build:sdk` | `tsconfig.sdk.json` → `src/plugin-sdk/index.ts`、`src/plugin-sdk/redact.ts` | `dist-sdk/index.d.ts`、`dist-sdk/{data-types,redact}.d.ts`，仅声明输出。运行时实现由生产 Host UI 提供 |

宿主 UI 从 `src/host/` 和 `src/host-entry.tsx` 追踪，设置与会话面板见 `src/components/`。`src/plugin-runtime/` 管理插件运行时，`src/plugin-sdk/` 定义公开契约。

### 插件启动与释放

[runtime.ts](src/plugin-runtime/runtime.ts) 管理启停，`runtime-types.ts` 定义宿主契约。[plugin-context.ts](src/plugin-runtime/plugin-context.ts) 组装接口，配置变更时清配置、模型与池缓存。停用取消实例请求，清理订阅，迟到的任务订阅按原实例释放。`activation-state.ts` 管理实例、首挂等待和超时。`sandbox-module.ts` 管理沙箱面板、命令和设置，`sandbox.ts` 处理跨帧通信。

[bridge.ts](src/plugin-runtime/bridge.ts) 校验动作权限并转发请求。[session-api.ts](src/plugin-runtime/session-api.ts) 管理会话、工具、MCP、规划、交接和任务订阅。订阅按实例计数，旧实例清理晚到的回包。[data-api.ts](src/plugin-runtime/data-api.ts) 管理附件、网络和存储，[browser-api.ts](src/plugin-runtime/browser-api.ts) 管理网页视图和导航。见 `tests/runtime-watches.test.ts`。

`ctx.assets` 经 [asset-api.ts](src/plugin-runtime/asset-api.ts) 按插件版本读 `assets/`，停用取消。见 `tests/plugin-runtime-lifecycle-audit.test.ts`。

[commands.ts](src/plugin-runtime/commands.ts) 管理命令占位、交接与执行。同名重登记按句柄释放，见 `tests/runtime-commands.test.ts`。[event-pump.ts](src/plugin-runtime/event-pump.ts) 校验订阅权限，按每批最多 32 个作用域轮询。[runtime-reports.ts](src/plugin-runtime/runtime-reports.ts) 区分通道故障与插件错误，限主窗确认更新和上报致命故障。

[mount-lifecycle.ts](src/plugin-runtime/mount-lifecycle.ts) 跟踪首挂、异步渲染和晚到的清理回调。[surface-mounts.ts](src/plugin-runtime/surface-mounts.ts) 管理挂载与释放，主区和右栏重绘时保留宿主容器。[settings-mount.ts](src/plugin-runtime/settings-mount.ts) 管理设置权限与挂载，自动表单先于自定义内容。见 `tests/runtime-{panels,settings}.test.ts`。

[ui-host.ts](src/plugin-runtime/ui-host.ts) 共享主题监听、浮层顺序和样式，各界面独立释放控件。[theme.ts](src/plugin-runtime/theme.ts) 读取颜色和备用值，[theme-watch.ts](src/plugin-runtime/theme-watch.ts) 监听变更。[window-api.ts](src/plugin-runtime/window-api.ts) 管理目录选择、设置、小窗和布局。[navigation.ts](src/plugin-runtime/navigation.ts) 管理菜单和侧栏，点击触发加载，释放时保留同名新入口。见 `tests/runtime-window.test.ts`。

`src/host/plugin-host.ts` 对清单、令牌和入口资源短暂不可用退避重试。切换实例按登记句柄释放，右栏容器短暂消失时保留选择。见 `tests/plugin-stage2.test.ts`、`tests/runtime-sharing.test.ts` 和 `tests/native-host.test.ts`。

### 退役边界与回归位置

独立工作台的 `App`、`AppShell`、`PairingScreen`、`main`、`pages/`、旧路由与宿主单例均已删除。`PageError` 位于现役 `components/Surfaces.tsx`，由 `PluginSettings` 使用。旧管理窗口、模型/凭据页、任务桥页面及 workspace/browser/chat/usage 导入分支不再进入生产图。

仍有效的旧回归已接到真实实现：

- 模型目录、模型池、数字校验与权限读回：`plugins/agent-config-src/`，由 `tests/models.test.ts`、`settings-readback.test.ts`、`dangerous-guard.test.ts`、`management-window.test.ts` 和 `host-ux.test.ts` 覆盖。
- 缓存指标、策略合并、策略写入的读取门控/串行/编辑保护与图表：`plugins/cache-guard-src/`，由 `tests/cache-settings.test.ts` 和 `tests/plugin-cache-guard-v2.test.ts` 覆盖。
- 账号额度、忙碌会话切号与原生菜单：`plugins/accounts-src/` 及发行包，由 `tests/accounts.test.ts` 覆盖。
- 退役文件、旧 npm 脚本与生产插件挂载点：`tests/removed-pages.test.ts`、`tests/settings-hierarchy.test.ts`。

[插件标签](src/host/official-settings-plugins.ts)重选返回目录，恢复焦点并释放 `PluginSettingsPanel`。`PluginUpdateMenu.tsx` 主按钮查签名目录，箭头查本地；用 `L1 plugin-runtime` 验证。标题栏按钮在 `.ch-spacer` 后挂载，欢迎页用平台标题栏，见 [标题栏测试](tests/dom-contracts-titlebar.test.ts)。

生产样式以 `host-entry.tsx` 导入链为准，包括 `src/styles/{plugin-local-updates,plugin-browser-ext,workbench}.css`。UIKit 另用 `?raw` 导出 `src/plugin-runtime/ui/kit.css`。嵌入时复制 `web/public/`，含图标、字体和许可证。

### 宿主共享 DOM 能力

`installNativeRenderer` 在插件激活前安装两个全局能力。宿主自身（body 结构观察、root 主题属性观察、设置对话框观察、`plugin-runtime/theme-watch.ts` 的主题监听）已全部通过总线消费，不再自建观察器；官方插件已接入同一总线——Tweaks 全量消费 `ekdp.dom-observer.v1`（无本地 MutationObserver 降级）并以 `tweaks` owner 消费 `ekdp.sidebar-tidy.v1`，不再自建侧栏整理样式；Monitor 以 `monitor` owner 按需消费 `ekdp.sidebar-tidy.v1`。服务缺失时显式诊断且注册可重试，两条总线均需 0.2.23+ 核心：

- `globalThis[Symbol.for('ekdp.dom-observer.v1')]`：`observe({ target, childList?, subtree?, attributes?, attributeFilter? }, callback)` 返回幂等 dispose。相同 target/options 共享底层 `MutationObserver`，回调接收原生 records。托管判定为「节点自身或任一祖先带 `data-ekdp-managed`」：目标位于托管子树内的记录整体按自写规则静默（宿主写入与嵌套其中的插件节点变更同样过滤，杜绝 ensure 回环）；目标在托管子树外时，纯 managed 新增静默，managed 节点被外部移除照常投递（守护方可感知重建）。无轮询、无空回调，插件卸载必须释放订阅。宿主创建并挂入页面的元素一律经 `markSelfManaged` 打标（`web/tests/host-dom-guards.test.ts` 有源码扫描守卫）。
- `globalThis[Symbol.for('ekdp.sidebar-tidy.v1')]`：`sync(owner, enabled)` 同步注册 owner 并返回幂等 dispose。宿主集中维护安全测量、共享 CSS、`ksb-sidebar-tidy` 和 `data-ekdp-sidebar-tidy-owners`；最后一个 owner 释放时恢复进入服务前的 class/attr。侧栏缺失时只以 body childList（非 subtree）定向等待挂载，侧栏存在时只观察 aside 自身与直接父节点并在重挂时释放旧 target；Tweaks 注册 `tweaks` owner、Monitor 以 `monitor` owner 按需消费，均经 `sync(owner, enabled)` 注册并在关闭或卸载时释放。

宿主 body 结构观察、root 主题属性观察和设置对话框观察均通过该总线；主题同步从定向观察同步派发，不依赖 rAF、无 promise 队列。payload 携带 `themeEpoch`/`themeSeq`：仅最新 `themeSeq` 的失败会安排 250ms 重试，且重试无条件重发当前快照（不与任何历史快照去重，否则较早请求胜出而最新失败时 HUD 会停在旧主题）；`{stale:true}` 视为未应用。bootstrap 在主窗口每次绑定成功时按 config 下发的单调 `themeEpoch`（bootstrap 自增分配，重载后的新页面 epoch 严格大于旧页面，旧页晚到事件既不会被应用也不会推高基线）重置基线并拒绝更旧的 (epoch, seq)；复用 HUD 读取主窗带 150ms 超时与错误隔离（主窗销毁或卡住不影响 focus 与窗口操作队列，失败保留当前主题），读与写之间以 `latestThemeChange` 守卫；背景色仅接受 `#hex` 与逗号式 `rgb()/rgba()` 且 `setBackgroundColor` 失败不阻断 DOM 主题镜像。bootstrap 在主窗口绑定/重载后主动对齐 HUD，复用 HUD 时重新读取主窗口皮肤。

### 发布和验收

- Host UI 热更工作流从同一提交构建并签名 `renderer.js`、`provider_enhance.js`、`host/enhancement.js`、`host/enhancement.css`，用 `hostUi.version` 与 `minCoreVersion` 表达兼容。`internal/desktop/assets/bootstrap.js` 随 Go 二进制发行。更改其契约时先验证老 bootstrap 与新 UI 的兼容范围，再选择对应核心版本与热更门槛。
- 核心内嵌资源从同一源树构建。有效且兼容的热更 `active` 会被优先解析，核验升级时按 `host-ui` 状态和载荷版本确认实际来源，并验证内嵌回退。仅发插件时已有签名 `hostUi` 条目由工作流保留。
- `internal/desktop/assets/renderer.js` 是受跟踪构建产物。运行生产构建前记录工作区状态，从源更新并核对产物，避免覆盖其他会话的生成结果。前端改动同时用隔离 Kimi Code 实机核验对应 host surface 和邻近流程。

```sh
(cd web && npm run typecheck && npm test && npm run build:renderer && npm run build:host && npm run build:sdk)
sh scripts/embed_webassets.sh
```
