import assert from "node:assert/strict";
import { test } from "node:test";
import { findChatHeaderTail } from "../src/plugin-runtime/contracts.js";
import { FakeDocument } from "./helpers/fake-dom.js";

test("findChatHeaderTail prefers the chat header and falls back to a loose .ch-tail", () => {
  const loose = new FakeDocument();
  const side = loose.createElement("div");
  side.className = "side";
  const strayTail = loose.createElement("div");
  strayTail.className = "ch-tail";
  side.append(strayTail);
  loose.body.append(side);
  assert.equal(findChatHeaderTail(loose as unknown as Document), strayTail, "querySelector fallback covers a loose .ch-tail");

  const headed = new FakeDocument();
  const header = headed.createElement("header");
  header.className = "chat-header";
  const tail = headed.createElement("div");
  tail.className = "ch-tail";
  header.append(tail);
  headed.body.append(header);
  assert.equal(findChatHeaderTail(headed as unknown as Document), tail, "header.chat-header .ch-tail wins");

  const chat = new FakeDocument();
  const chatRoot = chat.createElement("div");
  chatRoot.className = "chat";
  const chatTail = chat.createElement("div");
  chatTail.className = "ch-tail";
  chatRoot.append(chatTail);
  chat.body.append(chatRoot);
  assert.equal(findChatHeaderTail(chat as unknown as Document), chatTail, ".ch .ch-tail covers hosts without a chat header");

  const empty = new FakeDocument();
  const unrelated = empty.createElement("div");
  unrelated.className = "side-footer";
  empty.body.append(unrelated);
  assert.equal(findChatHeaderTail(empty as unknown as Document), null);

  // Kimi Code 1.7.0 macOS: header.chat-header has no .ch-tail while sidebar has .ch > .ch-tail.
  const desktop17 = new FakeDocument();
  const side17 = desktop17.createElement("aside");
  side17.className = "side macos-desktop history-nav";
  const sideCh = desktop17.createElement("div");
  sideCh.className = "ch";
  const sideTail = desktop17.createElement("div");
  sideTail.className = "ch-tail";
  sideCh.append(sideTail);
  side17.append(sideCh);
  const chatHeader17 = desktop17.createElement("header");
  chatHeader17.className = "chat-header macos-desktop";
  const spacer17 = desktop17.createElement("div");
  spacer17.className = "ch-spacer";
  chatHeader17.append(spacer17);
  desktop17.body.append(side17, chatHeader17);
  assert.equal(findChatHeaderTail(desktop17 as unknown as Document), chatHeader17, "visible header.chat-header wins over sidebar .ch .ch-tail");

  // Hidden chat-header falls back to Windows custom-titlebar-safe or macOS sidebar .ch-tail.
  chatHeader17.hidden = true;
  assert.equal(findChatHeaderTail(desktop17 as unknown as Document), sideTail, "hidden chat-header falls back to sidebar .ch .ch-tail");

  const winTitlebar = desktop17.createElement("div");
  winTitlebar.className = "custom-titlebar";
  const winSafe = desktop17.createElement("div");
  winSafe.className = "custom-titlebar-safe";
  winTitlebar.append(winSafe);
  desktop17.body.append(winTitlebar);
  assert.equal(findChatHeaderTail(desktop17 as unknown as Document), winSafe, "hidden chat-header prefers .custom-titlebar .custom-titlebar-safe when present");

  // Windows empty welcome page: no chat-header and no sidebar .ch.
  const winEmpty = new FakeDocument();
  const tb = winEmpty.createElement("div");
  tb.className = "custom-titlebar";
  const tbSafe = winEmpty.createElement("div");
  tbSafe.className = "custom-titlebar-safe";
  tb.append(tbSafe);
  winEmpty.body.append(tb);
  assert.equal(findChatHeaderTail(winEmpty as unknown as Document), tbSafe, "Windows welcome screen mounts in .custom-titlebar-safe");
});
