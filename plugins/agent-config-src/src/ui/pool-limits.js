import { createNode, setButtonDisabled, TIMING } from "./shared.js";
import { parseTimeout, timeoutRange } from "../model/timeout.js";
import { validateNumberInput } from "../state/pool.js";

const STEPS_MIN = 1;
const STEPS_MAX = 5000;

export function renderPoolLimits({
  doc, kit, state, contentDisposers, render, updateDraft, saveLimit,
}) {
  function renderLimit(field) {
    const { key, title, description, ariaLabel, timing, min, max, unit } = field;
    const savedKey = `${key}Saved`;
    const textKey = `${key}Text`;
    const dirtyKey = `${key}Dirty`;
    const noticeKey = `${key}Notice`;
    const body = doc.createElement("div");
    const head = createNode(doc, "div", "ekdp-ac-card-head ekdp-p-row ekdp-p-wrap ekdp-p-between");
    const group = createNode(doc, "div", "ekdp-ac-card-title-group ekdp-p-wrap");
    const heading = createNode(doc, "h4", "ekdp-ac-card-title", title);
    const badge = kit.createBadge({ label: timing.label, tone: timing.tone });
    badge.title = timing.note;
    group.append(heading, badge);
    head.append(group);
    const purpose = createNode(doc, "p", "ekdp-ac-purpose", description);
    const issueEl = createNode(doc, "p", "ekdp-ac-issue");
    const currentIssue = () => key === "timeout" ? parseTimeout(state[textKey]).error : validateNumberInput(state[savedKey], state[textKey], min, max, unit);
    const canSave = () => !state.saving && state[dirtyKey] && !currentIssue();
    const save = kit.createButton({
      label: state.saving === key ? "保存中…" : "保存", variant: "primary", size: "sm",
      loading: state.saving === key, disabled: !canSave(), onClick: () => void saveLimit(field),
    });
    const input = kit.createInput({
      type: key === "timeout" ? "text" : "number", min, max, step: 1, value: state[textKey], placeholder: key === "timeout" ? "例如 1.5s" : `${min}–${max}`,
      disabled: Boolean(state.saving), ariaLabel,
      onInput(next) {
        state[textKey] = next;
        const timeout = parseTimeout(next);
        updateDraft(key, key === "timeout"
          ? Boolean(timeout.error) || timeout.value !== parseTimeout(state[savedKey]).value
          : next.trim() !== state[savedKey]);
        updateStatus();
        updateIssue();
        setButtonDisabled(discard, !state[dirtyKey] || Boolean(state.saving));
      },
    });
    function updateIssue() {
      const issue = currentIssue();
      issueEl.hidden = !issue;
      issueEl.textContent = issue || "";
      input.classList.toggle("ekdp-ac-invalid-input", Boolean(issue));
      if (issue) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
      setButtonDisabled(save, !canSave());
    }
    const discardDraft = () => {
      state[textKey] = state[savedKey] = state.remote?.[textKey] ?? "";
      updateDraft(key, false);
      render();
    };
    const onKeyDown = (event) => {
      if (event.key === "Enter" && canSave()) {
        event.preventDefault();
        void saveLimit(field);
      } else if (event.key === "Escape") {
        discardDraft();
      }
    };
    input.classList.add("ekdp-ac-number-input");
    input.addEventListener("keydown", onKeyDown);
    updateIssue();
    const wrap = createNode(doc, "span", "ekdp-ac-number-input-wrap");
    const unitLabel = createNode(doc, "span", "ekdp-ac-unit", unit);
    wrap.append(input, unitLabel);
    const row = createNode(doc, "div", "ekdp-ac-number-row ekdp-p-row ekdp-p-wrap");
    row.append(wrap, save);
    body.append(head, purpose, row, issueEl);
    const status = createNode(doc, "span", "ekdp-ac-status");
    status.setAttribute("role", "status");
    function updateStatus() {
      const notice = state[noticeKey];
      status.textContent = notice?.text ?? (state[dirtyKey] ? "未保存" : "");
      status.className = `ekdp-ac-status is-${notice?.tone ?? "neutral"}`;
    }
    updateStatus();
    const discard = kit.createButton({
      label: "放弃修改", variant: "ghost", size: "sm", disabled: !state[dirtyKey] || Boolean(state.saving),
      onClick: discardDraft,
    });
    row.append(discard);
    body.append(status);
    contentDisposers.push(() => discard.dispose?.());
    const card = kit.createCard({ body });
    card.classList.add("ekdp-ac-card");
    contentDisposers.push(() => input.removeEventListener("keydown", onKeyDown));
    for (const control of [badge, input, save, card]) contentDisposers.push(() => control.dispose?.());
    return card;
  }

  const numberGrid = createNode(doc, "div", "ekdp-ac-number-grid");
  numberGrid.append(
    renderLimit({
      key: "timeout", requestKey: "timeoutMs", title: "子代理超时", ariaLabel: "子代理超时",
      timing: TIMING.derive, unit: "秒", effect: "下次派生生效",
      description: `单个子代理最长运行时间。范围 ${timeoutRange}，留空清除限制。`,
    }),
    renderLimit({
      key: "steps", requestKey: "maxStepsPerTurn", title: "单轮最大步数", ariaLabel: "单轮最大步数",
      timing: TIMING.turn, min: STEPS_MIN, max: STEPS_MAX, unit: "步", effect: "下一轮生效",
      description: "单个回合中智能体最多执行的步骤数，用于防止长任务无限发散（范围 1–5000 步）。",
    }),
  );
  return numberGrid;
}
