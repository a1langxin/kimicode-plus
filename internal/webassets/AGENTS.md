# L0 静态资源与更新校验原语

`webassets` 只承载核心内嵌静态资源和无控制面依赖的纯校验原语。不得 import `desktop`、`plugins`、`server` 或其它上层包；`desktop` 与 `internal/plugins` 共同消费本包，避免二者直接互相依赖。

## 内嵌 Host UI 版本

- 四文件内嵌 Host UI 的版本以 [package.go](package.go) 的 `EmbeddedHostUIVersion` 为准，独立于 `server.Version`。`0.2.33` 移除顶栏全部更新与新功能胶囊及前端顶栏更新拉取，核心与插件更新均在设置页手动触发。同版热更包让位于本地内嵌载荷；Host UI 版本语法拒绝 `+` 构建元数据。
- 内嵌文件为 `internal/desktop/assets/renderer.js`、`internal/desktop/assets/provider_enhance.js`，以及由 `web/dist-host` 复制到 `dist/host/` 的 `enhancement.js`、`enhancement.css`。
- 任一内嵌文件变化时同步递增该常量，并在发布核对中确认 `hostUi.version` 高于常量、`hostUi.minCoreVersion` 不低于 `MinHostUICoreVersion`（Host UI 依赖共享 DOM/sidebar 宿主总线）才允许外部热更；`release-plugins.yml` 通过 `EKD_HOST_UI_VERSION`/`EKD_HOST_UI_MIN_CORE` 分别运行 `TestHostUIReleaseVersionGate` 与 `TestHostUIReleaseMinCoreGate` 执行这两个门禁。不得用核心版本代替 UI 版本。

## 共享纯原语

- `VerifySignedPluginManifest` / `VerifyHostUIEntry`：冻结 `kimicode-plus.plugins-manifest.v1` 格式、`kimicode-plus-plugins-manifest-v1\n` 签名域、原始 manifest 字节和 Ed25519 信任键校验；`ManifestSigningMessage` 是签名与验证共用的唯一消息构造，禁止在消费方重拼字节。
- `CompareCoreSemver` / `IsValidCoreVersion` / `IsValidHostUIVersion`：统一核心与 Host UI 的 SemVer 2.0 比较、预发布顺序和严格版本语法。
- `ContentDigest` / `SHA256`：统一按相对路径、长度和字节计算目录摘要；调用方负责自己的运行时文件过滤。
- `HostUIFiles` 定义唯一的四文件列表；`ValidateHostUIEntry` / `ExtractHostUIArchive` 校验元数据、归档大小、路径、符号链接、重复项、必需文件和整包摘要。通用载荷解析限制为 32 MiB 压缩、32 MiB 解压、16 MiB/项；签名插件目录通道对 `hostUi` 条目仍限制为 24 MiB。

```sh
go test ./internal/webassets ./internal/plugins ./internal/desktop -count=1
```

套件根目录的 `测试文件夹/` 可随时整目录删除。正式代码、文档、构建、测试及恢复流程不得依赖其中已有的文件。长期保留的材料必须移出，程序按需自行创建目录。
