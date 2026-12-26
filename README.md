# KimiCode+ 修改版

**[下载 Windows x64 · 0.2.32+local.1](https://github.com/a1langxin/kimicode-plus/archive/refs/heads/main.zip)** · [安装与启动](#在-windows-上试用) · [和上游的区别](#和上游的区别) · [配套的 Kimi++ 增强插件](https://github.com/a1langxin/KimiPlus-Plugins#readme)

<img src="./assets/readme/hero.svg" width="100%" alt="KimiCode+ 修改版：智能端口避让与接入恢复、插件本地更新、长会话内存优化">

我用 Kimi Code 写代码时，经常在同一个对话里读文件、查日志，再派几个子代理分头处理。这个 Windows 修改版，就是我在 [KimiCode+](https://github.com/wssz527/kimicode-plus) 的基础上，为这些日常操作做的改进。

## 和上游的区别

桌面接入、插件系统、额度看板和思考翻译来自上游。本版从 [v0.2.28](https://github.com/wssz527/kimicode-plus/tree/v0.2.28) 分支，已合入 [v0.2.32 的 Windows 兼容更新](https://cnb.cool/wssz527/kimicode-plus/-/releases/tag/v0.2.32)。现在重点维护下面三项功能（Kimi Code 1.8 起已内置模型思考档位与子代理设置，原先的「子代理模型池」已弃用，见文末[说明](#附子代理模型池已弃用)）。

[01 端口避让与恢复](#01-智能端口避让与接入恢复)　/　[02 插件本地更新](#02-插件本地更新)　/　[03 长会话优化](#03-长会话内存优化)　/　[子代理模型池（已弃用）](#附子代理模型池已弃用)

## 01 智能端口避让与接入恢复

**ZCode 已经占用了 `9229` 端口，两个程序还能一起用吗？** 可以让 ZCode 继续运行。修改版会先尝试接入当前的 Kimi Code 窗口，再根据会话状态决定是否换端口。

在 **设置 → KimiCode+ → 状态与诊断** 勾选「我知道会改变当前界面」，开启「随 Kimi Code 启动自动接入」。下图展示「当前接入」面板的两种示例状态：左边在等任务结束，右边已换用空闲端口。

![接入状态示例：ZCode.exe 占用 9229 时保留忙碌窗口，空闲后通过动态端口接入](./assets/readme/attach.png)

- **正在工作时，保留窗口。** 有任务在跑、等待审批或回复、无法确认会话状态，或最后复核时有新的键鼠操作，核心会等约 30 秒再检查。原端口腾出来就直接接入。
- **冲突持续时，等空闲再重开。** 确认所有会话空闲，且客户端和端口占用程序仍是原来的进程后，核心会自动请求 Kimi Code 正常退出，再换用空闲端口打开，无需再次确认。可以在「当前接入」查看冲突程序和处理结果。

**增强核心意外退出也能恢复。** 开启自动接入时，默认一起开启「增强核心异常退出后自动恢复」。Windows 每分钟检查一次，发现核心退出就重新启动。中断的工具调用需要另行处理。用 `结束核心运行.cmd` 正常停止时，恢复会暂停到下次手动启动或登录 Windows。

## 02 插件本地更新

**插件修了问题，版本号还没变，怎么知道自己装的是哪一份？** 修改版会把已安装的插件和你电脑上的文件逐一比对。即使两边都是 `1.3.2`，只要内容不同，也会显示「同版本 · 内容有变化」。

<p align="center">
  <img src="./assets/readme/updates.png" width="588" alt="本地更新示例：同版本内容有变化、待关联与已是最新三种状态">
</p>

1. 先把新版插件下载到电脑。打开 **设置 → 插件 → KimiCode+**，点「检查更新」旁的小箭头，选择「本地更新」。
2. 看到「待关联」时，点「选择来源」，选中包含 `plugin.json` 的插件文件夹或对应 ZIP。以后把新版放到同一位置，点「重新检查」就能比较。
3. 找到「可更新」的插件，点「更新」。如果显示「核对并更新」，先确认来源和权限。更新后，原来启用的插件会重新启用，停用的保持停用。

按[配套插件的目录说明](https://github.com/a1langxin/KimiPlus-Plugins#放置目录)放好两个仓库后，修改版还能自动查找配套增强插件的本地来源。**核心版本**单独在设置页手动检查，安装上游核心可能覆盖本版定制。

## 03 长会话内存优化

我在同一个对话里连续读文件、搜代码、看日志时，发现历史工具结果越长，后面的回复越容易卡。排查后发现，每收到一小段新文字，增强核心都可能重新处理前面的大段工具结果，多个窗口的更新记录还会保留这些副本。

**现在，已经处理过的历史结果可以直接复用。** 第一段回复立即显示，后续密集到达的文字约每 40 毫秒合并刷新一次。遇到审批、完成或失败时，先显示剩下的文字。多窗口的更新记录有内存上限，读取较慢的窗口可以补读当前会话。

![早期模拟测试：上游 v0.2.28 与优化版相比，额外保留的堆内存约从 162 MiB 降到 0.64 MiB，会话快照从 128 次降到 2 次](./assets/readme/session.svg)

这组数据来自早期优化版与上游 v0.2.28 的模拟对照。**162 MiB 和 0.64 MiB 只统计加载历史后，追加回复并回收内存后额外留下的部分。** 任务管理器显示的是整个进程的占用。

<details>
<summary>测试条件、用量看板与内存保护</summary>

在 Windows 11 x64、Go 1.26.0 下，准备 16 轮历史、32 条各 20,001 字节的工具结果，再连续追加 128 段回复。两个版本各测两轮，取近似平均值。累计编码量从约 157 MiB 降到 2.5 MiB。把输入间隔拉长到 95 毫秒后，两版都逐段发布了全部 12 次更新。

用量看板和最近会话列表通过索引查找最新记录，长日志分批读取，处理完就释放这一批。「状态与诊断」里的「内存保护」默认开启，给 Go 运行时设置 768 MiB 的软目标，实际占用可以超过这个值。关闭该开关后，长会话优化仍然生效。

</details>

## 在 Windows 上试用

1. 安装 Kimi Code 桌面端。用过其他版本的 KimiCode+，请先关闭旧版自动接入和额外的恢复任务，保存工作，从托盘退出客户端和旧核心。
2. [下载 Windows x64 版及源码](https://github.com/a1langxin/kimicode-plus/archive/refs/heads/main.zip)，解压后双击 `发行/启动本地修改版.cmd`。在 **设置 → KimiCode+ → 状态与诊断** 核对版本。开启自动接入后，请保留发行目录的位置。
3. 在 **设置 → 智能体与会话** 使用 Kimi Code 官方自带的模型与子代理设置（1.8 起内置）；在 **设置 → 插件 → KimiCode+** 按需安装配套增强插件。

<details>
<summary>升级与切回上游</summary>

保存工作，从托盘退出 Kimi Code，再双击与「发行」同级的 `结束核心运行.cmd`。确认已退出后，在原位置更新。需要切回上游时，先关闭本版自动接入，再退出并安装[上游版](https://github.com/wssz527/kimicode-plus/releases)。

</details>

[Windows 使用说明](https://github.com/a1langxin/kimicode-plus/blob/main/发行/使用说明.txt) · [文件校验值](https://github.com/a1langxin/kimicode-plus/blob/main/发行/SHA256SUMS) · [安装配套插件](https://github.com/a1langxin/KimiPlus-Plugins#安装与启用)

## 附：子代理模型池（已弃用）

内置的「子代理与权限」里的「子代理模型池」功能**已不再推荐使用**。Kimi Code 1.8 起官方已内置子代理模型、思考档位与调用规则设置，直接在官方「设置 → 智能体与会话」里配置即可。配套增强插件里的「模型管理」同样因官方已内置模型能力配置而弃用。

本修改版保留该内置插件的代码与旧配置兼容（仅维护权限、回滚等基础兼容），不再作为特色功能推广；已开启的用户可以停用「子代理与权限」，改用官方设置。

## 来源与许可

感谢 [wssz527](https://github.com/wssz527) 开源 KimiCode+。本版从 [5f3a281](https://github.com/wssz527/kimicode-plus/commit/5f3a2810a7f45497d0cf355edbfd056296d25c62) 分支，沿用 [MIT 许可证](LICENSE)。Monitor 适配自十叶的 [kimi-code-monitor](https://github.com/bfjnbvf/kimi-code-monitor)，思考翻译适配自 [kimi-cot-translate](https://github.com/wssz527/kimi-cot-translate)。

[Monitor 声明](plugins/monitor/NOTICE) · [思考翻译声明](plugins/kct/NOTICE.md) · [第三方许可](https://github.com/a1langxin/kimicode-plus/blob/main/发行/THIRD_PARTY_NOTICES.txt)

本项目由社区独立维护，与 Moonshot AI / Kimi 无隶属关系。Kimi、Kimi Code 及相关形象归各自权利人所有。

<!-- 套件根目录的 `测试文件夹/` 可随时整目录删除。正式代码、文档、构建、测试及恢复流程不得依赖其中已有的文件。长期保留的材料必须移出，程序按需自行创建目录。 -->
