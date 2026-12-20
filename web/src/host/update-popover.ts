import { markSelfManaged } from './dom-observer.js';

export function appendUpdateAction(node: Element, text: string, className: string, onClick: () => void): HTMLButtonElement {
    const button = markSelfManaged(document.createElement('button'));
    button.type = 'button';
    button.className = className;
    button.textContent = text;
    button.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      onClick();
    });
    node.append(button);
    return button;
  }
export function appendReleaseNotes(container: Element, raw: string): void {
    const lines = String(raw || '').split(/\r?\n/);
    let list: HTMLUListElement | null = null;
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) {
        list = null;
        continue;
      }
      const bullet = /^[-*•]\s+(.+)$/.exec(line);
      if (bullet) {
        if (!list) {
          list = markSelfManaged(document.createElement('ul'));
          list.className = 'ekd-upd-list';
          container.append(list);
        }
        const li = markSelfManaged(document.createElement('li'));
        li.textContent = bullet[1] ?? '';
        list.append(li);
        continue;
      }
      list = null;
      const heading = /^#{1,4}\s+(.+)$/.exec(line);
      if (heading) {
        const h = markSelfManaged(document.createElement('h5'));
        h.className = 'ekd-upd-h';
        h.textContent = heading[1] ?? '';
        container.append(h);
        continue;
      }
      const p = markSelfManaged(document.createElement('p'));
      p.className = 'ekd-upd-p';
      p.textContent = line;
      container.append(p);
    }
  }
