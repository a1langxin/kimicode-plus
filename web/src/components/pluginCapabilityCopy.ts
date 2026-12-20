export const CAPABILITY_LABELS: Record<string, { title: string; detail: string }> = {
  "metrics:read": { title: "读取缓存与用量指标", detail: "缓存命中、Token 速度、会话用量汇总；不含会话正文。" },
  "sessions:read": { title: "读取会话列表与内容", detail: "可看到你的会话标题和消息内容。" },
  "sessions:send": { title: "向会话发送消息", detail: "会以插件身份向指定会话发送消息，并写入活动记录。" },
  "config:read": { title: "读取 Kimi Code 配置", detail: "读取本机 Kimi Code 的配置项。" },
  "config:write": { title: "修改 Kimi Code 配置", detail: "可以直接改动本机 Kimi Code 配置，每次修改都会记录。" },
  "ui:sidebar": { title: "在侧栏显示内容", detail: "在官方侧栏底部挂载插件自己的界面。" },
  "ui:settings": { title: "在增强插件页提供设置", detail: "在增强插件详情里增加一个设置子页。" },
  "ui:thinking": { title: "装饰思考内容块", detail: "可以读取并改写思考块的显示。" },
  "ui:message": { title: "装饰消息块", detail: "可以读取并改写消息块的显示。" },
  "ui:entry": { title: "在会话信息中显示入口", detail: "在会话信息的「可打开」和右侧面板列表添加快捷入口。" },
  "ui:sidebar-nav": { title: "在左侧栏显示入口", detail: "在左侧栏「新建会话」下方添加导航入口。" },
  "ui:main-area": { title: "在主聊天区打开界面", detail: "在主聊天区打开增强插件专属分栏或整页界面。" },
  "ui:right-panel": { title: "在右侧面板打开标签页", detail: "在右侧面板打开增强插件标签页。" },
  "ui:layout": { title: "调整宿主布局", detail: "可为插件界面调整侧栏和面板布局。" },
  "sessions:approve": { title: "处理会话审批", detail: "可向等待审批的会话提交批准或拒绝决定。" },
  "sessions:abort": { title: "停止会话运行", detail: "可中断指定会话的当前运行。" },
  "sessions:history": { title: "读取会话历史与审批记录", detail: "可翻页读取消息和审批记录。" },
  attachments: { title: "选择和发送附件", detail: "可选择本地文件、暂存附件并将它们发送至会话。" },
  "browser:view": { title: "控制内置浏览器视图", detail: "可在自己的浏览器视图中打开网页、导航并读取页面内容。" },
  "planner:run": { title: "运行规划器", detail: "可创建和管理规划线程、发送提示词并处理其审批。" },
  handoff: { title: "向会话交接内容", detail: "可把内容提交给已有会话或创建新的会话。" },
  commands: { title: "注册和调用增强插件命令", detail: "可注册自己的命令并调用其他增强插件公开的命令。" },
  "models:read": { title: "读取可用模型列表", detail: "读取官方已配置的模型与推理强度选项。" },
  "schedule:manage": { title: "管理定时任务", detail: "创建、启停、立即运行和删除定时任务，查看运行记录与未读状态。" },
  "ui:floating": { title: "显示悬浮层界面", detail: "在窗口顶层悬浮层展示插件组件，停用后自动回收。" },
  "ui:settings-slot": { title: "挂载到官方设置分区", detail: "在官方设置对应分区添加插件配置区，结构变化时自动回落到 KimiCode+ 设置页。" },
  "ui:composer-toolbar": { title: "在输入框工具栏添加操作", detail: "在官方聊天输入框工具栏中显示插件快捷操作。" },
  "ui:provider-form": { title: "扩展模型供应商表单", detail: "在官方模型供应商配置表单中注入增强字段与操作。" },
  "recovery:manage": { title: "管理额度恢复与自动续跑", detail: "查看和监听额度恢复状态，并在条件满足时触发检查。" },
  "accounts:read": { title: "读取账号与额度状态", detail: "查看多账号列表、活跃状态与额度余量。" },
  "accounts:manage": { title: "切换账号与管理待切号队列", detail: "发起切号预检、切换账号或取消挂起的切号任务。" },
  "mcp:probe": { title: "检测 MCP 服务连通性", detail: "对已配置的 MCP 服务发起诊断与连通测试。" },
  "automation:manage": { title: "管理自动化策略", detail: "读取和调整空闲保活、续跑等自动化策略。" },
  "config:agent:write": { title: "修改智能体与子代理配置", detail: "调整子代理模型池、权限规则等智能体相关配置。" },
  "models:write": { title: "修改模型配置", detail: "更新供应商下的模型参数与能力配置。" },
  "extbridge:manage": { title: "管理浏览器扩展桥接", detail: "启停本机扩展代理端口、安装或卸载仅限 agent-gw.kimi.com 的本机证书，以及配置系统自动分流（PAC）。" },
  "storage:blob": { title: "使用增强插件二进制文件存储", detail: "在配额隔离目录内读写图片、音频等插件私有二进制资源。" },
  "ui:hud": { title: "打开置顶迷你监视条", detail: "打开悬浮置顶的迷你监视窗口展示会话态势与快捷审批。" },
  "workspace:read": { title: "只读检查 Git 工作树与文件冲突", detail: "只读查询当前仓库的 Git worktree 列表与跨会话改动文件重叠情况，不修改仓库。" },
  storage: { title: "读写插件本地数据", detail: "仅该插件可读写的隔离本地键值数据。" },
};

export function capabilityLabel(name: string): { title: string; detail: string } {
  if (name === "net:https") {
    return { title: "高风险 · 访问任意公网 HTTPS 服务", detail: "插件可经核心代理向公网 HTTPS 端点发送内容。配置自定义端点之前，请确认接收方可信。" };
  }
  if (name.startsWith("net:")) {
    const host = name.slice(4);
    if (host === "localhost" || host === "127.0.0.1" || host === "::1") {
      return { title: "高风险 · 访问本机服务", detail: `插件可经核心代理连接 ${host} 上的端口。配置端点之前，请确认对应服务可信。` };
    }
    return { title: `访问 ${host}`, detail: `经核心代理访问 ${host} 的网络请求；其他主机一律拒绝。` };
  }
  if (name.startsWith("credentials:")) {
    const ref = name.slice("credentials:".length);
    return { title: `使用凭据 ${ref}`, detail: "在出站请求中由核心注入凭据明文，增强插件本身拿不到明文。" };
  }
  return CAPABILITY_LABELS[name] ?? { title: name, detail: "未识别的能力，请核对增强插件清单。" };
}

