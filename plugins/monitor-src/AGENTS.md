# Monitor 构建源树

Monitor 是默认内嵌官方插件，发布契约见 [Monitor 发布包](../monitor/AGENTS.md)。改变运行时文件时，按[插件改版的五项同步](../AGENTS.md#插件改版的五项同步)更新嵌入、目录和实际文件摘要。

| 位置 | 职责 |
| --- | --- |
| `src/main.js`、`src/settings.js` | 侧栏和设置入口，管理挂载、订阅及释放 |
| `src/datasource.js`、`src/model/history.js` | 核心用量、额度、会话事件和历史桶；请求取消、暂停恢复和内容去重 |
| `src/rive-loader.js` | 宠物画布可见时读取脚本、WASM 和模型，失败重试，停用取消并释放引用 |
| `src/host.js`、`src/services/globals.js` | 插件私有的浏览器和存储适配、外链及属性恢复 |
| `src/state/widget-config.js` | 渲染端与设置端共用存储键、字段合并、CAS 和变更通知 |
| `src/ui/`、`src/styles/` | 键盘菜单、宿主共享整理总线及作用域样式 |

历史小时桶优先采用核心给出的 `timeBasis`。旧上游 `24h` 响应中无标记的小时是 UTC，本地 `0.2.28+local.8` 的同类响应是本地日历；带明确偏移的小时按时间点转换。日桶保留核心日历字段。核心动作仍为 `cache.summary`、`cache.history`、`cache.turns` 和 `quota.balances`；会话活动按所属会话隔离。账号切换作废在途快照和会话缓存，页面可见性与模块需求控制查询。保留 `kimi-statusbar.`、`kcm.` 的持久化白名单及旧日用量迁移。

插件通过 `ctx.assets.readText` / `readDataURL` 读取自己的 `assets/rive/` 文件。每次激活建立新的读取生命周期；旧宿主缺少资源接口时保留统计面板。上游宠物的空闲、可见性、失焦、尺寸及绘制门控仍由适配补丁维护。侧栏整理仍走宿主共享总线，资源加载不改变总线所有权。

## 构建与补丁

`vendor/` 是锁定的上游 v3.8.1。桌面适配优先放 `src/`，接触上游内部状态时改 `patches/`，同时更新 `vendor.lock` 的相应补丁摘要。构建器在临时副本按文件名应用补丁。

| 补丁 | 作用 |
| --- | --- |
| `0001-pet-lifecycle.patch` | 懒加载私有 Rive 实例、处理运行时错误和重试，统一宠物渲染门控 |
| `0002-render-updates.patch` | 帧合并、绘制暂停、外部账户读数和链接 |
| `0003-widget-config-and-menu.patch` | 配置和 Mini 钩子、键盘菜单、编辑模式清理 |
| `0004-bridge-session-and-refresh.patch` | 会话快照及账号隔离、权威历史、重放去重与桥生命周期 |
| `0005-rive-low-power.patch` | WebGL 上下文使用 `low-power` |
| `0006-widget-tidy-removal.patch` | 迁移侧栏整理到宿主共享总线 |
| `0007-compositor-css.patch` | 移除旧整理样式；宠物球与指示元素使用相对位移并去合成滤镜 |
| `0008-render-dirty.patch` | 绘制暂停期间合并脏标记，恢复可见时补绘 |

从源码根用已安装的 `web/` esbuild 生成。入口在 `monitor-src/build/bundle.mjs`，实现是 `plugins/build/monitor.mjs`。发布目录下的入口、`NOTICE`、`assets/rive/rive.js`、`assets/rive/rive.wasm` 和模型均参与 `--check` 的字节比较。`scripts/sync-monitor-upstream.mjs` 只在同步写回时重算补丁摘要；补丁漂移进入报告。Unified diff 的空上下文行保留其前导空格。

```sh
node plugins/monitor-src/build/bundle.mjs
node plugins/monitor-src/build/bundle.mjs --check
node scripts/sync-monitor-upstream.mjs --ref v3.8.1 --check-only
py -3 scripts/test_sync_monitor_upstream.py
```

从 `web/` 执行 `npm run test:build`。运行 `monitor-{plugin,bundle,lazy-audit,history}.test.js`、`plugin-monitor-v2.test.js` 和 `plugin-runtime-lifecycle-audit.test.js`（在 `.test-build/web/tests/`）。跨日回归 `monitor-history` 分别使用 `TZ=UTC` 与 `TZ=Asia/Shanghai`，旧的 `monitor-plugin` 时间夹具使用 UTC。

套件根目录的 `测试文件夹/` 可随时整目录删除。正式代码、文档、构建、测试及恢复流程不得依赖其中已有的文件。长期保留的材料必须移出，程序按需自行创建目录。
