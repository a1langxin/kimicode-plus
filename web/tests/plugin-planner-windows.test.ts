import assert from "node:assert/strict";
import test from "node:test";
import { button, control, host, PanelDocument, planner, settled } from "./plugin-planner-fixture.js";

test("session picker labels Windows, POSIX, trailing-slash and root working directories", async () => {
  const h = host();
  const doc = new PanelDocument();
  h.values.set("planner.source", "web");
  let requests = 0;
  Object.assign(h.ctx, {
    core: {
      async request(action: string) {
        assert.equal(action, "sessions.list");
        requests += 1;
        return {
          items: [
            { id: "cn", title: "中文空格", cwd: "C:\\Users\\张三\\我的 项目\\仓库" },
            { id: "mixed", title: "混合分隔", cwd: "D:/work/my repo/" },
            { id: "posix", title: "Unix 路径", cwd: "/tmp/p/" },
            { id: "empty", title: "无目录", cwd: "" },
            { id: "drive", title: "盘符根", cwd: "C:\\" },
            { id: "unc", title: "共享目录", cwd: "\\\\server\\share\\repo\\" },
            { id: "root", title: "根目录", cwd: "/" },
          ],
        };
      },
    },
  });
  await planner.activate(h.ctx);
  try {
    const { root } = h.mount(doc);
    control(root, 'button[aria-label="更多"]').click();
    await settled();
    button(root, "把会话摘要填入网页").click();
    await settled();
    assert.equal(requests, 1);
    const picker = control(root, '[data-ekd-picker="session"] .ekd-list');
    assert.deepEqual(picker.querySelectorAll("small").map(label => label.textContent), [
      "仓库", "my repo", "p", "", "C:", "repo", "/",
    ]);
  } finally { h.dispose(); }
});
