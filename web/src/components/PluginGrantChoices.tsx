import type { PluginPreview, PluginPlatformLimitation } from "../api";
import { Badge, InfoNote } from "./ui";

export type CapabilityLabel = (name: string) => { title: string; detail: string };

export function CapabilityPlatformNotes({ name, limitations }: { name: string; limitations?: PluginPlatformLimitation[] }) {
  return limitations?.filter(item => item.capability === name).map(item => (
    <span className="capability-detail" key={item.feature}>
      <Badge tone="warn">需重新打开 Kimi Code</Badge> {item.message}
    </span>
  ));
}

export function CapabilityTitle({ title, high }: { title: string; high: boolean }) {
  return (
    <span className="plugin-capability-title">
      <strong>{title}</strong>
      {high ? <Badge tone="warn">高权限</Badge> : null}
    </span>
  );
}

interface GrantChoicesProps {
  preview: PluginPreview;
  granted: string[];
  setGranted: (value: string[]) => void;
  confirmed: boolean;
  setConfirmed: (value: boolean) => void;
  disabled: boolean;
  capabilityLabel: CapabilityLabel;
}

export function PluginGrantChoices({ preview, granted, setGranted, confirmed, setConfirmed, disabled, capabilityLabel }: GrantChoicesProps) {
  const privileged = preview.privilegedCapabilities ?? [];
  return (
    <>
      <ul className="capability-list">
        {preview.capabilities.map(name => {
          const label = capabilityLabel(name);
          const high = privileged.includes(name);
          return (
            <li key={name}>
              <label className="capability-choice">
                <input type="checkbox" checked={granted.includes(name)} disabled={disabled}
                  onChange={event => {
                    setGranted(event.target.checked ? [...granted, name] : granted.filter(item => item !== name));
                    if (high) setConfirmed(false);
                  }} />
                <span>
                  <CapabilityTitle title={label.title} high={high} />
                  <span className="capability-detail">{label.detail}</span>
                  <CapabilityPlatformNotes name={name} limitations={preview.platformLimitations} />
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      {granted.some(name => privileged.includes(name)) ? (
        <InfoNote tone="warn">
          <p><strong>授予高权限前请确认来源</strong></p>
          <p>高权限允许增强插件直接操作你勾选的宿主功能。请确认你信任插件来源和代码。</p>
          <label className="capability-choice">
            <input type="checkbox" checked={confirmed} disabled={disabled}
              onChange={event => setConfirmed(event.target.checked)} />
            <span>我信任该插件来源，确认授予上述高权限能力</span>
          </label>
        </InfoNote>
      ) : null}
    </>
  );
}
