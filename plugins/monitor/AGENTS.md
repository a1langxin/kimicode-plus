# Monitor 发布包

| 项目 | 当前值 |
| --- | --- |
| 标识和版本 | `kimicode-plus.monitor` · `Monitor`（状态监控）· `1.1.11` |
| 最低核心 | `0.2.30`，独立热更新依赖带 `ctx.assets` 的宿主 |
| 发行 | 四个默认内嵌官方插件之一，支持独立签名热更新 |
| API 和执行模式 | `apiVersion: 1`，默认 `inline` |
| 运行时文件 | `plugin.json`、`LICENSE`、`NOTICE`、`renderer.js`、`settings.js`、`assets/rive/` 中的脚本、WASM 和模型 |

`renderer.js` 导出 `activate`，`settings.js` 导出 `renderSettings`。入口、`NOTICE` 和三份 Rive 资产均由[构建源树](../monitor-src/AGENTS.md)生成。从源码根执行 `node plugins/monitor-src/build/bundle.mjs`，再用 `--check` 核对字节。目录、历史摘要、内嵌和归档范围按[插件改版的五项同步](../AGENTS.md#插件改版的五项同步)更新。

侧栏挂载 Monitor 圆角卡片，显示当前会话用量、账号额度和各统计窗口的重置时刻。查询失败保留旧数，成功的空余额响应清空已删除的账户。设置与侧栏共用插件存储。宠物可见时才读取 Rive，停用会清理渲染并取消未完成的读取。缺少资源接口的旧宿主仍可显示面板；独立安装的版本要求由核心执行。共享侧栏整理总线、时间基准和独立测试见[构建源树](../monitor-src/AGENTS.md)。固定插件标识供旧独立版迁移门禁识别。

套件根目录的 `测试文件夹/` 可随时整目录删除。正式代码、文档、构建、测试及恢复流程不得依赖其中已有的文件。长期保留的材料必须移出，程序按需自行创建目录。
