import { useState } from "react";
import type { PluginRecord } from "../api";
import { ActionButton, InfoNote } from "./ui";

interface Props {
  plugin: PluginRecord;
  missing: string[];
  disabled: boolean;
  onRepair: () => void;
}

export function AgentGrantRepair({ plugin, missing, disabled, onRepair }: Props) {
  const [confirming, setConfirming] = useState(false);
  if (plugin.id !== "kimicode-plus.agent-config" || plugin.version !== "1.0.5"
    || plugin.source !== "BUNDLED" || !plugin.defaultInstalled || !plugin.official || !plugin.compatible
    || missing.length !== 1 || missing[0] !== "models:write") return null;
  return (
    <InfoNote tone="warn">
      <p>固定子代理的思考强度需要「修改模型配置」权限。</p>
      {confirming ? (
        <>
          <p>将保留本地数据，重新安装当前核心内置的「子代理与权限」，并允许修改模型配置。{plugin.enabled ? "插件会重新启用。" : "插件会保持停用。"}未保存的编辑会丢失，请先记下当前选择。</p>
          <div className="inline-actions">
            <ActionButton disabled={disabled} onClick={() => setConfirming(false)}>取消</ActionButton>
            <ActionButton variant="primary" disabled={disabled} onClick={() => {
              setConfirming(false);
              onRepair();
            }}>确认授权并恢复内置版</ActionButton>
          </div>
        </>
      ) : (
        <ActionButton disabled={disabled} onClick={() => setConfirming(true)}>补齐权限</ActionButton>
      )}
    </InfoNote>
  );
}
