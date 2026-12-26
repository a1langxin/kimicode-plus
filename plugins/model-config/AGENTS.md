# 模型能力配置交接

版本与最低核心见 [plugin.json](plugin.json)。这是四个默认内嵌的官方插件之一，可独立签名热更新。`plugin.json`、`LICENSE`、`renderer.js` 为运行时文件，renderer 与 settings 共用同一自包含入口。

## 编辑边界

只维护本目录的清单、发布说明、生成入口、独立源树和专属回归用例。涉及核心、宿主或官方目录的修改交给对应所有者。[插件改版的五项同步](../AGENTS.md#插件改版的五项同步)。

| 源码路径 | 职责 |
| --- | --- |
| `../model-config-src/src/model/` | 模型归一化、草稿差异、精确 Token 换算 |
| `../model-config-src/src/services/` | 供应商读写与目录建议、官方表列和身份识别 |
| `../model-config-src/src/state/` | 单调序号、模型键互斥、事件合并、共享的有界读回缓存 |
| `../model-config-src/src/ui/` | 公用编辑组件、键控总览、表格工具条与抽屉 |
| `../model-config-src/src/styles/` | 宿主主题与 Shadow DOM 样式生命周期 |
| `../model-config-src/src/entry/renderer.js` | 插件挂载、打开命令、清理与兼容导出 |

## 接口和兼容

- 能力见 `plugin.json`。`models:read` 授权 `models.list` 和 `providers.{modelSuggestion,catalogStatus,catalogRefresh,resolveModelPreview,discoverModels}`，`models:write` 授权 `providers.{updateModel,updateModels}`。命令 `kimicode-plus.model-config.open`。
- 未保存行的建议留在表单草稿。勾选导入只填官方表格；[宿主表单桥](../../web/src/host/provider-form/index.js)验证来源后把能力合入新建 POST 或经 `providers.saveOfficialForm` 提交已有供应商 PUT。新建 POST 收到 HTTP 成功及明确的 `code: 0` 后才消费草稿；成功后通知模型界面刷新，失败保留草稿供重试，关闭表单清理未提交草稿。批量预览按核心每批 500 项的上限请求；目录单源刷新失败时保留缓存及其他来源的更新，并在工具条标明失败源。
- 不写插件存储。总览和供应商槽位按运行时 `core` 共享快照，监听 `ekdp-mc:models-updated`、`ekd:config-saved`、`ekd:official-config-changed`。输出上限只在核心省略字段时用共享缓存，缓存最多 256 个模型。
- 核对官方表时同时检查列语义、行结构、供应商 ID 和核心中的模型键。无法确认时提供安全总览。回写原生上下文前再次核对当前表和行，保留用户正在改的原生输入。按 `models.slashKey` 保留旧核心斜杠模型写入与提示。

## 本地验证

```sh
node plugins/model-config-src/build/bundle.mjs
node plugins/model-config-src/build/bundle.mjs --check
(cd web && npm run build:renderer && npm run typecheck && npm run test:build && node --test .test-build/web/tests/plugin-model-config*.test.js .test-build/web/tests/provider-enhance.test.js .test-build/web/tests/provider-form-save.test.js)
go test ./internal/desktop -run 'Test(UpdateProviderModel|ModelSuggestion|ProviderDiscoverModels|ProviderCatalogActions|ProviderResolveModelPreview|ModelsListAndProviderWrite|SaveOfficialProviderForm)' -count=1
go test ./plugins -run '^TestOfficialCatalogMatchesCurrentPluginPackages$' -count=1
```

套件根目录的 `测试文件夹/` 可随时整目录删除。正式代码、文档、构建、测试及恢复流程不得依赖其中已有的文件。长期保留的材料必须移出，程序按需自行创建目录。
