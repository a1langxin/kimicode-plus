# KimiCode+ 长会话优化版

基于 [wssz527/kimicode-plus v0.2.28](https://github.com/wssz527/kimicode-plus/tree/v0.2.28) 的个人 Fork · `0.2.28+local.2` · Windows x64

我用 Kimi Code 写代码时，经常在同一个对话里连续读文件、搜代码、看日志。工具返回的内容越来越多，后面的回复也越来越卡。有时聊天窗口还在，增强功能却消失了，需要手动重新接入。

我为此改了两处：**减少长对话中反复复制和保留的历史内容**，以及**让 Windows 在增强核心异常退出后自动重新启动它**。这两处改动都在 KimiCode+ 里，沿用 Kimi Code 官方客户端的安装文件。

[下载本仓库 ZIP](https://github.com/a1langxin/kimicode-plus/archive/refs/heads/main.zip) · [查看 Windows 成品](https://github.com/a1langxin/kimicode-plus/tree/main/发行) · [查看本版代码改动](https://github.com/a1langxin/kimicode-plus/commit/d345acab10fe961c61a42d37f588b123644e368d) · [原项目功能介绍](https://github.com/wssz527/kimicode-plus/blob/v0.2.28/README.md)

## 为什么长对话更容易卡

排查时，我发现一个很容易复现的现象：把每条历史工具结果从 **20,000 字节**增加到 **20,001 字节**，再给当前回复连续追加 128 段文字，原版增强核心额外保留的内存就从 **2.28 MiB** 增加到了 **162.20 MiB**。

为什么只多一个字节，差距却这么大？原版在文字超过 20,000 字节时会截取内容，再拼上提示。每收到一小段新回复，增强核心都可能把之前的长工具结果重新处理一遍。为了让多个窗口能补读更新，事件历史又会保留这些副本，直到旧事件被逐步淘汰。

这也解释了为什么只调低内存目标还不够：只要事件历史仍在引用这些副本，Go 就无法回收它们。

### 我改了什么

- **复用已经处理过的历史内容。** 已结束且没有变化的消息和工具结果只处理一次。编辑、删除或刷新会话时，重新计算受影响的内容。
- **按大小和条数限制事件历史。** 会话快照和其他事件各有约 32 MiB 的缓存预算。读取较慢的窗口错过旧快照后，可以重新取得当前会话的完整状态。这个限制只作用于内存中的更新记录，聊天界面里能看到的历史长度保持不变。
- **合并连续的小段回复。** 第一段立即显示，后续连续文字按约 40 毫秒的间隔合并更新。收到审批、工具状态、完成、取消或失败等事件时，先发出尚未显示的文字，保证顺序。

实现见 [会话增量处理](internal/desktop/session_stream.go)、[事件历史管理](internal/desktop/event_history.go) 和 [事件总线](internal/desktop/events.go)。

## 同一段对话的测试结果

在 Windows 11 x64、Go 1.26.0 下，我给两个版本各准备了 16 轮历史、32 条工具结果，再逐段送入相同的 128 次文本更新。下面是两轮测试的平均值，每条历史工具结果为 20,001 字节。

| 指标 | 原版 v0.2.28 | 长会话优化版 |
| --- | ---: | ---: |
| 垃圾回收后额外保留的堆内存 | 162.20 MiB | **0.64 MiB** |
| 累计编码的数据量 | 157.27 MiB | **2.46 MiB** |
| 发布会话快照的次数 | 128 次 | **2 次** |
| 测试总耗时 | 264.37 ms | **42.16 ms** |

这是增强核心的合成测试。内存一行只统计加载历史后，追加回复带来的额外占用。任务管理器显示的是整个进程的内存，实际桌面体验还受界面渲染、插件和模型响应速度影响。

合并更新也有取舍。上表的 128 段文字在短时间内连续到达，所以只发布了两次快照。如果最后一段文字之后没有立刻收到结束信号，它可能要等到下一次刷新才显示。换成每隔 95 毫秒输入一段，两个版本都逐段发布了全部 12 次更新。

## Windows 自动恢复

原版已经支持登录后自动接入。我在同一个 Windows 登录任务里加了定时检查，并把恢复和内存保护放进 **设置 → KimiCode+ → 状态与诊断**。

| 开关 | 开启后的行为 |
| --- | --- |
| 随 Kimi Code 启动自动接入 | 登录 Windows 后启动增强核心，打开 Kimi Code 时尝试接入。首次使用需要你同意。 |
| 增强核心异常退出后自动恢复 | 开启自动接入时默认一起开启。Windows 每分钟触发一次检查，核心已运行时不会再启动一份。可以单独关闭，保留登录自启。 |
| 内存保护 | 默认开启，给 Go 运行时设置 768 MiB 的软目标。手动启动也生效，实际占用可以高于这个值。 |

核心收到正常退出信号后，自动恢复会暂停到下次登录或手动启动。用任务管理器强制结束进程会触发恢复。想彻底停用后台接入，直接关掉第一个开关即可。

**恢复的对象是增强核心。** 如果进程还在运行但已经卡住，定时检查不会强制重启它。恢复后也不会重新发送消息或重做中断的工具调用。

## 在 Windows 上试用

1. 安装 Kimi Code 桌面端。若正在使用其他版本的 KimiCode+，先保存工作，关闭旧版的自动接入和额外配置的恢复任务，再退出客户端和旧核心。
2. [下载本仓库 ZIP](https://github.com/a1langxin/kimicode-plus/archive/refs/heads/main.zip) 并解压，打开仓库根目录下的 `发行` 文件夹，双击 `启动本地修改版.cmd`。开启自动接入后，请保留这个文件夹的位置。
3. 在「状态与诊断」确认增强核心版本为 `0.2.28+local.2`。只想试用长会话优化，到这里就可以了。需要自动恢复时，再勾选接入同意并开启自动接入。

本版是个人编译的 Windows x64 程序，可用 [SHA256SUMS](https://github.com/a1langxin/kimicode-plus/blob/main/发行/SHA256SUMS) 核对下载文件。安装上游核心更新可能覆盖这版改动。要切回原版，请先关闭本版自动接入并退出核心，再从 [原项目发布页](https://github.com/wssz527/kimicode-plus/releases) 获取对应版本。仓库里的 `启动原版.cmd` 需要另备原版程序目录。

### 验证范围

已在隔离环境中验证长会话更新、多个窗口补读，以及真实 Windows 核心进程异常退出后再次启动、正常停止后暂停恢复、并发触发只保留一个实例。前端 913 项测试和 22 项程序验收通过。

恢复测试用模拟触发代替真实的 Windows 计划任务调度。跨登录自动启动、日常客户端重新接入和连续多天使用时的内存表现，还需要进一步验证。

## 原项目与许可

感谢 [wssz527](https://github.com/wssz527) 开源 [KimiCode+](https://github.com/wssz527/kimicode-plus)。桌面接入、插件系统、额度看板、思考翻译等功能来自原项目。本版基于 [提交 5f3a281](https://github.com/wssz527/kimicode-plus/commit/5f3a2810a7f45497d0cf355edbfd056296d25c62)，沿用 [MIT 许可证](LICENSE)。

Monitor 适配自十叶的 [kimi-code-monitor](https://github.com/bfjnbvf/kimi-code-monitor)，思考翻译适配自 [kimi-cot-translate](https://github.com/wssz527/kimi-cot-translate)。详见 [Monitor 声明](plugins/monitor/NOTICE)、[思考翻译声明](plugins/kct/NOTICE.md) 与 [第三方许可](https://github.com/a1langxin/kimicode-plus/blob/main/发行/THIRD_PARTY_NOTICES.txt)。

KimiCode+ 是社区项目，与 Moonshot AI / Kimi 无隶属关系。Kimi、Kimi Code 及相关形象归各自权利人所有。
