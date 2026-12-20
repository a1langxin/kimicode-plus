import { useEffect, useRef, type ReactNode } from "react";
import { Icon, type IconName } from "./Icon";

export function PluginModal({
  title,
  subtitle,
  icon = "plugins",
  tone = "default",
  wide = false,
  busy = false,
  onClose,
  onConfirm,
  confirmDisabled = false,
  dataAttr,
  children,
}: {
  title: string;
  subtitle?: string;
  icon?: IconName;
  tone?: "default" | "danger";
  busy?: boolean;
  wide?: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  confirmDisabled?: boolean;
  dataAttr?: Record<string, string>;
  children: ReactNode;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cardRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (!busy) {
          event.preventDefault();
          onClose();
        }
        return;
      }
      if (event.key === "Enter" && onConfirm && !busy && !confirmDisabled) {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName?.toUpperCase() ?? "";
        if (tag === "TEXTAREA" || tag === "BUTTON" || tag === "A") return;
        if (tag === "INPUT" && (target as HTMLInputElement).type === "checkbox") return;
        event.preventDefault();
        onConfirm();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, confirmDisabled, onClose, onConfirm]);

  return (
    <div
      className="plugin-modal-backdrop"
      role="presentation"
      onClick={event => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <div
        ref={cardRef}
        className={`plugin-modal-card${wide ? " is-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        {...dataAttr}
      >
        <div className="plugin-modal-head">
          <span className={`plugin-modal-icon ${tone === "danger" ? "is-danger" : ""}`} aria-hidden="true">
            <Icon name={icon} size={17} />
          </span>
          <div className="plugin-modal-heading">
            <h3>{title}</h3>
            {subtitle ? <span className="plugin-modal-sub">{subtitle}</span> : null}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
