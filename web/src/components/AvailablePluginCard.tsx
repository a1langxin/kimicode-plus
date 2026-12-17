import type { PluginUpdateStatus } from "../api";
import { describeOfficialCatalogItem, type CatalogCardItem } from "../lib/pluginCatalog";
import { Icon } from "./Icon";

interface AvailablePluginCardProps {
  card: Extract<CatalogCardItem, { kind: "available-plugin" | "restorable-plugin" }>;
  updateState?: PluginUpdateStatus["state"];
  busy: boolean;
  disabled: boolean;
  onRestore: (id: string) => void;
  onInstall: (id: string) => void;
}

export function AvailablePluginCard({ card, updateState, busy, disabled, onRestore, onInstall }: AvailablePluginCardProps) {
  const { id, meta } = card;
  const online = card.kind === "available-plugin" ? describeOfficialCatalogItem(card.update, updateState) : null;
  const label = online?.actionLabel ?? "恢复内置版";
  const hint = online ? `入口：${meta.entryHint}` : "来自当前修改版核心 · 恢复后可启用";
  return (
    <li
      className="plugin-card"
      data-ekd-plugin-card={id}
      data-ekd-catalog-plugin={id}
      data-ekd-card-state="available"
      data-ekd-catalog-installable={online?.blocked ? "false" : "true"}
    >
      <div className="plugin-card-top">
        <div className="plugin-card-title-wrap">
          <span className="plugin-card-icon" aria-hidden="true">
            <Icon name={meta.icon} size={15} />
          </span>
          <strong className="plugin-card-name" title={meta.displayName}>{meta.displayName}</strong>
        </div>
        <div className="plugin-card-control">
          <button
            type="button"
            className="plugin-card-action"
            disabled={disabled || online?.blocked}
            aria-label={`${label}：${meta.displayName}`}
            title={online?.blockedReason ?? `${label}：${meta.displayName}`}
            onClick={() => online ? onInstall(id) : onRestore(id)}
          >
            {busy ? (online ? "安装中…" : "恢复中…") : label}
          </button>
        </div>
      </div>
      <p className="plugin-card-desc" title={meta.shortDescription}>{meta.shortDescription}</p>
      <div className="plugin-card-foot">
        <span className="plugin-card-entry" title={hint}>{hint}</span>
      </div>
    </li>
  );
}
