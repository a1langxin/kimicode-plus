import { useEffect, useId, useRef, useState } from "react";
import { applyLocalUpdate, bindLocalSource, checkLocalUpdates, type LocalPluginUpdate } from "../lib/localPluginUpdates";
import { errorMessage, useResource } from "../lib/useResource";
import { Icon } from "./Icon";
import { PluginGrantChoices, type CapabilityLabel } from "./PluginGrantChoices";
import { ActionButton, ErrorNotice, InfoNote } from "./ui";

interface LocalUpdateProps {
  disabled: boolean;
  pick?: (kind: "directory" | "zip") => Promise<string | undefined>;
  capabilityLabel: CapabilityLabel;
  onChange: () => Promise<void>;
}

interface MenuProps extends LocalUpdateProps {
  checking: boolean;
  onlineDisabled: boolean;
  count: number;
  checkOnline: () => void;
}

export function PluginUpdateMenu({ checking, onlineDisabled, count, checkOnline, ...local }: MenuProps) {
  const menuId = useId();
  const arrow = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const [showLocal, setShowLocal] = useState(false);
  return (
    <>
      <div className="plugin-update-split" role="group" aria-label="插件更新">
        <button type="button" className="plugins-tool-btn" onClick={checkOnline} disabled={onlineDisabled}
          title="在线检查 KimiCode+ 官方签名插件">
          <Icon name="refresh" size={13} />
          <span>{checking ? "检查中…" : "检查更新"}</span>
          {count > 0 ? <span className="plugin-update-dot" aria-label={`有 ${count} 个更新`} /> : null}
        </button>
        <button type="button" className="plugins-tool-btn" aria-label="更多更新方式" title="更多更新方式"
          disabled={local.disabled} ref={arrow} popoverTarget={menuId}>
          <Icon name="chevronDown" size={14} />
        </button>
        <div popover="auto" id={menuId} className="plugin-update-popover" ref={menu}
          onToggle={event => {
            if (event.currentTarget.matches(":popover-open")) event.currentTarget.querySelector("button")?.focus();
          }}
          onKeyDown={event => {
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              menu.current?.hidePopover();
              arrow.current?.focus();
            }
          }}>
          <button type="button" className="plugins-tool-btn" disabled={local.disabled} onClick={() => {
            menu.current?.hidePopover();
            setShowLocal(true);
          }}>
            <Icon name="download" size={14} />本地更新
          </button>
        </div>
      </div>
      {showLocal ? <LocalUpdateDialog {...local} onClose={() => {
        setShowLocal(false);
        arrow.current?.focus();
      }} /> : null}
    </>
  );
}

function updateStatus(row: LocalPluginUpdate) {
  if (row.problem) return row.problem;
  if (!row.root) return "首次使用，请选择插件文件夹";
  if (!row.changed) return "内容一致";
  return row.preview?.version === row.version ? "同版本 · 内容有变化" : "可更新";
}

function LocalUpdateDialog({ disabled, pick, capabilityLabel, onChange, onClose }: LocalUpdateProps & { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const list = useResource("plugins/updates/local", checkLocalUpdates);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [review, setReview] = useState<LocalPluginUpdate | null>(null);
  const [granted, setGranted] = useState<string[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const [selecting, setSelecting] = useState<string | null>(null);
  const [path, setPath] = useState("");
  const locked = disabled || !!busy || list.loading;
  const rows = list.error ? [] : list.data?.items ?? [];
  const changed = rows.filter(row => row.changed && !row.problem);
  const problems = rows.filter(row => row.problem);
  const unbound = rows.filter(row => !row.root && !row.problem);
  const current = rows.filter(row => row.root && !row.changed && !row.problem);
  const preview = review?.preview;
  const privileged = preview?.privilegedCapabilities ?? [];
  const needsConfirm = granted.some(name => privileged.includes(name));

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  function back() {
    if (busy) return;
    if (review) {
      setReview(null);
      setError("");
    } else {
      dialog.current?.close();
      onClose();
    }
  }

  async function bind(row: LocalPluginUpdate, kind?: "directory" | "zip") {
    if (locked) return;
    setBusy(row.id);
    setError("");
    setMessage("");
    try {
      const root = kind ? await pick?.(kind) : path.trim();
      if (!root) return;
      await bindLocalSource(row, root);
      setSelecting(null);
      setMessage(`已记住「${row.name}」的更新来源`);
      await list.reload();
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setBusy(null);
    }
  }

  async function update(row: LocalPluginUpdate) {
    if (locked) return;
    setError("");
    setMessage("");
    setSelecting(null);
    if (row.review && !review) {
      setReview(row);
      setGranted(row.granted ?? []);
      setConfirmed(false);
      return;
    }
    setBusy(row.id);
    try {
      const result = await applyLocalUpdate(row, row.review ? granted : undefined, needsConfirm && confirmed);
      setMessage(`「${result.name}」已更新，${result.enabled ? "已重新启用" : "保持停用"}`);
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setReview(null);
      try {
        await Promise.all([list.reload(), onChange()]);
      } catch (reason) {
        setError(errorMessage(reason));
      } finally {
        setBusy(null);
      }
    }
  }

  function group(title: string, items: LocalPluginUpdate[]) {
    if (!items.length) return null;
    return (
      <section className="local-update-group">
        <h4>{title} · {items.length}</h4>
        {items.map(row => (
          <div key={row.id} className="local-update-row" data-local-plugin={row.id}>
            <div className="local-update-line">
              <div>
                <strong>{row.name}</strong>
                <span className="local-update-version">{row.version}{row.preview && row.preview.version !== row.version ? ` → ${row.preview.version}` : ""}</span>
                <div className={row.problem ? "local-update-error" : ""}>{updateStatus(row)}</div>
              </div>
              <div className="local-update-actions">
                <button type="button" className="plugins-tool-btn" disabled={locked} onClick={() => {
                  setPath(row.root ?? "");
                  setSelecting(selecting === row.id ? null : row.id);
                  setError("");
                }} aria-expanded={selecting === row.id}>{row.root ? "更换来源" : "选择来源"}</button>
                {row.changed && !row.problem ? (
                  <button type="button" className="plugins-tool-btn is-primary" disabled={locked} onClick={() => void update(row)}>
                    {busy === row.id ? "处理中…" : row.review ? "核对并更新" : "更新"}
                  </button>
                ) : null}
              </div>
            </div>
            {selecting === row.id ? (
              <div className="local-update-source">
                <input className="input" aria-label="本地插件路径" placeholder="插件文件夹或 ZIP 路径" value={path} disabled={locked}
                  onChange={event => setPath(event.target.value)} />
                <div className="local-update-actions">
                  {pick ? <>
                    <ActionButton disabled={locked} onClick={() => void bind(row, "directory")}>选择文件夹</ActionButton>
                    <ActionButton disabled={locked} onClick={() => void bind(row, "zip")}>选择 ZIP</ActionButton>
                  </> : null}
                  <ActionButton disabled={locked || !path.trim()} onClick={() => void bind(row)}>使用此路径</ActionButton>
                </div>
              </div>
            ) : row.root ? <div className="local-update-path" title={row.root}>{row.root}</div> : null}
          </div>
        ))}
      </section>
    );
  }

  return (
    <dialog ref={dialog} aria-labelledby={titleId} className="plugin-modal-card plugin-local-dialog"
      onCancel={event => { event.preventDefault(); back(); }}>
      <div className="plugin-modal-head">
        <span className="plugin-modal-icon"><Icon name="download" size={17} /></span>
        <div className="plugin-modal-heading">
          <h3 id={titleId}>{review ? `更新「${review.name}」` : "本地更新"}</h3>
          <span className="plugin-modal-sub">{review ? review.id : "比较已安装插件和本地文件，版本号相同也会检查。"}</span>
        </div>
      </div>
      {error || list.error ? <ErrorNotice message={error || errorMessage(list.error)} /> : null}
      {message ? <div className="local-update-success" role="status">{message}</div> : null}
      {review && preview ? (
        <div className="local-update-body" key={review.id}>
          <p className="plugin-modal-desc">{review.version} → {preview.version} · 更新后{review.enabled ? "重新启用" : "保持停用"}</p>
          <p className="local-update-path">{review.root}</p>
          <InfoNote tone="warn">
            {review.bundled ? <p>更新后切换为本地版，内置版的私有数据和凭据会分开保管。</p> : null}
            <p>插件代码会在桌面界面运行。请核对来源，勾选你愿意授予的权限。</p>
          </InfoNote>
          {preview.capabilities.length > 0 ? (
            <div className="local-update-line">
              <span>已勾选 {granted.length} / {preview.capabilities.length} 项权限{granted.length < preview.capabilities.length ? "，未授权的功能将不可用。" : ""}</span>
              <ActionButton disabled={locked} onClick={() => {
                setGranted(granted.length === preview.capabilities.length ? [] : preview.capabilities);
                setConfirmed(false);
              }}>{granted.length === preview.capabilities.length ? "取消全选" : "全选权限"}</ActionButton>
            </div>
          ) : null}
          <PluginGrantChoices preview={preview} granted={granted} setGranted={setGranted}
            confirmed={confirmed} setConfirmed={setConfirmed} disabled={locked} capabilityLabel={capabilityLabel} />
        </div>
      ) : (
        <div className="local-update-body" key="list" aria-busy={list.loading}>
          {list.loading ? <p role="status">正在检查本地文件…</p> : null}
          {list.data?.warnings?.map(warning => <p key={warning} className="local-update-error">{warning}</p>)}
          {!list.loading && !list.error && !rows.length ? <p>还没有已安装的插件。请先通过「本地安装」添加。</p> : null}
          {group("可更新", changed)}
          {group("需要处理", problems)}
          {group("待关联", unbound)}
          {group("已是最新", current)}
        </div>
      )}
      <div className="plugin-modal-actions">
        {review ? <>
          <ActionButton variant="quiet" disabled={!!busy} onClick={back}>返回</ActionButton>
          <ActionButton variant="primary" busy={!!busy} disabled={locked || (needsConfirm && !confirmed)} onClick={() => void update(review)}>
            {preview?.capabilities.length ? `授予 ${granted.length} 项权限并更新` : "确认更新"}
          </ActionButton>
        </> : <>
          <ActionButton icon="refresh" disabled={locked} onClick={() => {
            setMessage("");
            setError("");
            setSelecting(null);
            void list.reload();
          }}>重新检查</ActionButton>
          <ActionButton variant="primary" disabled={!!busy} onClick={back}>完成</ActionButton>
        </>}
      </div>
    </dialog>
  );
}
