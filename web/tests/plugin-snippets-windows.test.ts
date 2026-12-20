import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const snippets = await import(pathToFileURL(resolve("../plugins/snippets/renderer.js")).href);

test("Windows Chinese paths with spaces are fully redacted without swallowing surrounding Chinese prose", () => {
  const source = String.raw`输出在 C:\项目\工作 副本\说明.txt 和 C:\work space\说明.txt`;
  assert.deepEqual(snippets.redactLocalPaths(source), {
    text: "输出在 [PATH] 和 [PATH]",
    pathHits: 2,
  });
  for (const path of [
    String.raw`C:\项目\资料\年度 报告.docx`,
    String.raw`.\项目 工作\说明.txt`,
    String.raw`..\资料 备份\说明.txt`,
    String.raw`\\server\共享 文件夹\说明.txt`,
  ]) {
    assert.deepEqual(snippets.redactLocalPaths(`打开 ${path} 后继续检查`), {
      text: "打开 [PATH] 后继续检查",
      pathHits: 1,
    }, path);
  }
  for (const [source, expected] of [
    [String.raw`打开 C:\项目 检查/修复 日志`, "打开 [PATH] 检查/修复 日志"],
    [String.raw`打开 C:\项目\源码 读/写 说明`, "打开 [PATH] 读/写 说明"],
    [String.raw`修改 C:\项目 文档/说明 内容`, "修改 [PATH] 文档/说明 内容"],
    [String.raw`检查 C:\项目 中文/英文 混排`, "检查 [PATH] 中文/英文 混排"],
    [String.raw`打开 C:\项目 与说明`, "打开 [PATH] 与说明"],
    [String.raw`打开 C:\项目 并说明`, "打开 [PATH] 并说明"],
    [String.raw`C:\Users\Alice\dir name`, "[PATH]"],
    [String.raw`\\server\共享 文件夹`, "[PATH]"],
    ["/Users/me/My Documents", "[PATH]"],
    [String.raw`C:\Users\Alice\dir name 后继续检查`, "[PATH] 后继续检查"],
    [String.raw`\\server\共享 文件夹 并检查 src/app.js`, "[PATH] 并检查 src/app.js"],
    [String.raw`打开 C:\项目\工作 这个目录里的问题`, "打开 [PATH] 这个目录里的问题"],
    [String.raw`修改 C:\项目\工作 并检查 src/app.js`, "修改 [PATH] 并检查 src/app.js"],
    [String.raw`打开 C:\项目\工作 查看 文档/说明.txt`, "打开 [PATH] 查看 文档/说明.txt"],
    [String.raw`输出 C:\项目\说明.txt 并检查 文档/说明.txt`, "输出 [PATH] 并检查 文档/说明.txt"],
    [String.raw`输出 C:\项目\说明.txt 并检查 src/app.js`, "输出 [PATH] 并检查 src/app.js"],
    [String.raw`修改 /Users/alice/project 并检查 src/app.js`, "修改 [PATH] 并检查 src/app.js"],
  ]) {
    assert.deepEqual(snippets.redactLocalPaths(source), { text: expected, pathHits: 1 }, source);
  }
  assert.equal(snippets.redactLocalPaths("看下 /Users/alice/project 这个目录里的问题").text, "看下 [PATH] 这个目录里的问题");
});

test("recognizes decisive path evidence across spaces, preserving trailing result prose", () => {
  for (const [source, expected] of [
    [String.raw`打开 C:\项目\年度 检查记录.docx 后继续检查`, "打开 [PATH] 后继续检查"],
    [String.raw`打开 C:\项目\年度  检查记录.docx 后继续检查`, "打开 [PATH] 后继续检查"],
    [String.raw`打开 C:\项目\年度  检查记录\说明 后继续检查`, "打开 [PATH] 后继续检查"],
    [String.raw`打开 C:\项目\年度  季度 审计 工作 检查记录.docx 后继续检查`, "打开 [PATH] 后继续检查"],
    [String.raw`路径 C:\项目 修复成功`, "路径 [PATH] 修复成功"],
    [String.raw`打开 C:\项目\工作  tests passed`, "打开 [PATH]  tests passed"],
    ["/tmp/demo tests passed", "[PATH] tests passed"],
  ]) {
    assert.deepEqual(snippets.redactLocalPaths(source), { text: expected, pathHits: 1 }, source);
  }
});

test("multiword path structure takes priority inside a single candidate", () => {
  for (const path of [
    String.raw`C:\项目\年度 检查 报告\隐私.txt`,
    String.raw`C:\项目\年度  检查  报告\隐私.txt`,
    String.raw`C:\项目\年度 检查 报告.docx`,
    String.raw`C:\项目\2026.01 检查 报告\隐私.txt`,
    "/Users/me/年度 检查 报告/隐私.txt",
    String.raw`C:\Research and Development\notes.txt`,
  ]) {
    assert.deepEqual(snippets.redactLocalPaths(`打开 ${path} 后继续检查`), {
      text: "打开 [PATH] 后继续检查", pathHits: 1,
    }, path);
  }
  assert.deepEqual(snippets.redactLocalPaths(String.raw`从 C:\项目\年度 检查 报告\隐私.txt 到 D:\资料\二次  检查  报告.docx OK`), {
    text: "从 [PATH] 到 [PATH] OK", pathHits: 2,
  });
});

test("unconfirmed suffixes remain visible regardless of result wording", () => {
  for (const [source, expected] of [
    [String.raw`路径 C:\项目 全部通过。`, "路径 [PATH] 全部通过。"],
    [String.raw`路径 C:\项目 绿灯`, "路径 [PATH] 绿灯"],
    [String.raw`打开 C:\Users\Alice\repo OK`, "打开 [PATH] OK"],
    [String.raw`打开 C:\项目 并检查 report.txt`, "打开 [PATH] 并检查 report.txt"],
    ["/tmp/demo OK", "[PATH] OK"],
    ["/tmp/demo ready", "[PATH] ready"],
  ]) {
    assert.deepEqual(snippets.redactLocalPaths(source), { text: expected, pathHits: 1 }, source);
  }
  assert.deepEqual(snippets.redactLocalPaths(String.raw`C:\项目 OK D:\资料 ready`), {
    text: "[PATH] OK [PATH] ready", pathHits: 2,
  });
});

test("path evidence stops at outer delimiters and includes balanced filename parentheses", () => {
  for (const [path, wrapped] of [
    [String.raw`C:\Users\Alice\Annual Report.pdf`, "([PATH])"],
    [String.raw`C:\Users\Alice\Annual Report (Q4, Draft (Final)).pdf`, "([PATH])"],
    [String.raw`\\server\Shared (QA)\Annual Report.pdf`, "([PATH])"],
    ["/Users/alice/年度 报告（最终版）.pdf", "（[PATH]）"],
    ["/tmp/年度 检查 报告/阶段（测试）.pdf", "（[PATH]）"],
    [String.raw`C:\项目\备份 Report archive.7z`, "[[PATH]]"],
  ]) {
    const source = wrapped.replace("[PATH]", () => path);
    assert.deepEqual(snippets.redactLocalPaths(source), { text: wrapped, pathHits: 1 }, source);
  }
  const source = String.raw`(C:\项目 已完成) next.txt (D:\资料\年度 报告.pdf)`;
  assert.deepEqual(snippets.redactLocalPaths(source), {
    text: "([PATH] 已完成) next.txt ([PATH])", pathHits: 2,
  });
});

test("numeric timings do not confirm a spaced filename, while real extensions still do", () => {
  for (const suffix of ["测试失败 耗时 3.2 秒。", "tests passed in 1.2 seconds", "elapsed 3.2ms", "elapsed 1.2e-3 seconds", "version 1.2.3 ready"]) {
    const source = String.raw`C:\项目 ${suffix}`;
    assert.deepEqual(snippets.redactLocalPaths(source), { text: `[PATH] ${suffix}`, pathHits: 1 }, source);
  }
  assert.deepEqual(snippets.redactLocalPaths(String.raw`(C:\项目\计时 3.2 报告 3.2.pdf) 耗时 1.2 秒。`), {
    text: "([PATH]) 耗时 1.2 秒。", pathHits: 1,
  });
});

test("export preserves both sides of result and log boundaries", () => {
  const paths = [String.raw`C:\repo`, String.raw`C:\项目`, "/tmp/demo", String.raw`C:\Users\Alice\repo`, "/Users/alice/repo", String.raw`\\server\Shared`];
  const results = ["failed", "tests failed", "tests failed in 1.2 seconds", "失败", "测试失败", "测试失败 耗时 3.2 秒"];
  const separators = [[". ", ""], ["。", ""], [": ", ""], [":", ""], ["：", ""], ["; ", ""], ["；", ""], [" — ", ""], ["—", ""], ["——", ""], ["\n", ""], ["\r\n", ""], [' "', '"'], [" “", "”"]];
  const logNotes = ["See logs.txt", "详见 error.log"];
  for (const path of paths) {
    for (const result of results) {
      for (const [before, after] of separators) {
        for (const logNote of logNotes) {
          const suffix = `${result}${before}${logNote}${after}`;
          const input = `${path} ${suffix}`;
          const exported = snippets.redactContent(null, input);
          assert.equal(exported.text, `[PATH] ${suffix}`, JSON.stringify(input));
          assert.equal(exported.pathHits, 1, JSON.stringify(input));
        }
      }
    }
  }
});

test("export preserves path structure near result and log boundaries", () => {
  for (const path of [
    String.raw`C:\repo.v2\Annual  Report.v1.pdf`,
    String.raw`\\?\C:\repo.v2\Annual Report (release 3.2).pdf`,
    String.raw`\\server\Share.v2\Annual Report (QA：3.2).pdf`,
    String.raw`C:\repo.v2\Annual-Draft Report.(Final).pdf`,
    String.raw`C:\项目\客户—甲方\合同.docx`,
    String.raw`C:\项目\合同—甲方.docx`,
    String.raw`C:\项目\合同—甲方(终版).docx`,
    String.raw`C:\项目\客户—甲方(总部)\合同.docx`,
    String.raw`/home/me/client–name (final).pdf`,
    String.raw`/home/me/client–name/private.txt`,
    "/home/me/client–name.pdf",
    "file:///C:/repo.v2/Annual Report.v1.pdf",
    "/tmp/demo.v2/Annual Report.v1.pdf",
  ]) {
    for (const suffix of [" tests failed in 1.2 seconds. See logs.txt", " 测试失败：详见 error.log"]) {
      const input = `${path}${suffix}`;
      const { text, pathHits } = snippets.redactContent(null, input);
      assert.deepEqual({ text, pathHits }, { text: `[PATH]${suffix}`, pathHits: 1 }, JSON.stringify(input));
    }
  }
  const quoted = '"/tmp/demo.v2/Annual: Report.pdf"';
  const { text, pathHits } = snippets.redactContent(null, `${quoted} 测试失败：详见 error.log`);
  assert.deepEqual({ text, pathHits }, { text: '"[PATH]" 测试失败：详见 error.log', pathHits: 1 });
  const { text: twoPaths, pathHits: twoHits } = snippets.redactContent(null, String.raw`C:\repo tests failed. See C:\logs\Failed Run.log`);
  const dashResult = snippets.redactContent(null, String.raw`C:\repo tests failed—See logs.txt`);
  assert.deepEqual({ text: dashResult.text, pathHits: dashResult.pathHits }, {
    text: "[PATH] tests failed—See logs.txt", pathHits: 1,
  });
  assert.deepEqual({ text: twoPaths, pathHits: twoHits }, { text: "[PATH] tests failed. See [PATH]", pathHits: 2 });
});

test("continuous path coverage includes punctuation at each component position", () => {
  for (const [root, separator] of [["C:\\repo\\", "\\"], ["C:/repo/", "/"], ["/home/me/", "/"], ["\\\\server\\share\\", "\\"]]) {
    for (const [first, second] of [["客户", "甲方"], ["client", "name"]]) {
      for (const mark of ["—", "–", ":", "：", "…", "“", "”", "‘", "’", "「", "」", "『", "』", ".", "(QA)", "（终版）"]) {
        for (const name of [`${mark}${first}${second}`, `${first}${mark}${second}`, `${first}${second}${mark}`]) {
          for (const component of [`${name}${separator}private.txt`, `${name}.pdf`]) {
            const input = `(${root}${component}) failed—See logs.txt`;
            const { text, pathHits } = snippets.redactContent(null, input);
            assert.deepEqual({ text, pathHits }, { text: "([PATH]) failed—See logs.txt", pathHits: 1 }, input);
          }
        }
      }
    }
  }
});

test("a continuous path component can continue across bounded words and groups", () => {
  for (const path of [
    "/home/me/client–name (final)/private.txt",
    "/home/me/client–name draft.pdf",
    String.raw`C:\项目\客户—甲方  年度 (总部)\合同.docx`,
    String.raw`C:\项目\合同—甲方(最终 (复核))  年度 版.docx`,
  ]) {
    for (const suffix of ["", " failed—See logs.txt", " 测试失败：详见 error.log"]) {
      const { text, pathHits } = snippets.redactContent(null, `${path}${suffix}`);
      assert.deepEqual({ text, pathHits }, { text: `[PATH]${suffix}`, pathHits: 1 }, path);
    }
  }
  for (const [input, text] of [
    ["/home/me/repo failed—See logs.txt", "[PATH] failed—See logs.txt"],
    ["/home/me/base.pdf—See logs.txt", "[PATH]"],
    ["/home/me/base.pdf —See logs.txt", "[PATH] —See logs.txt"],
    ["/home/me/project–status. See logs.txt", "[PATH]. See logs.txt"],
    ["/home/me/project–status: See logs.txt", "[PATH]: See logs.txt"],
    ["/home/me/project–status… See logs.txt", "[PATH] See logs.txt"],
    ["/home/me/report draft.pdf：See logs.txt", "[PATH]：See logs.txt"],
    ["/home/me/report draft.pdf—See logs.txt", "[PATH]—See logs.txt"],
    [`/home/me/project–status ${"word ".repeat(100)}draft.pdf`, `[PATH] ${"word ".repeat(100)}draft.pdf`],
  ]) {
    assert.equal(snippets.redactContent(null, input).text, text, input);
  }
});

test("exports fully redact multiword components backed by a separator or file extension", () => {
  for (const input of [
    String.raw`C:\Users\Jane O’Connor\private.txt`,
    "/home/Jane O’Connor/private.txt",
    String.raw`C:\Users\Jane O’Connor.pdf`,
    String.raw`C:\Users\Dr. Smith\private.txt`,
    String.raw`C:\Users\John — Smith\private.txt`,
    String.raw`C:\Users\Jane A. Doe\private.txt`,
    String.raw`C:\Users\Jane Smith…Co\private.txt`,
    String.raw`C:\Users\Jane Smith：Jones\private.txt`,
    String.raw`C:\Users\Jane Smith—Jones (final).pdf`,
    String.raw`C:\Users\Jane Smith(draft.pdf`,
    String.raw`C:\Users\Jane tests failed results\private.txt`,
    "/home/Jane tests failed results/private.txt",
    String.raw`C:\项目\年度 检查 报告.docx`,
  ]) {
    const { text, pathHits } = snippets.redactContent(null, input);
    assert.deepEqual({ text, pathHits }, { text: "[PATH]", pathHits: 1 }, input);
  }
  for (const [root, sep] of [["C:\\Users\\", "\\"], ["D:\\projects\\", "\\"], ["/home/", "/"], ["/tmp/project/", "/"], ["//server/share/", "/"]]) {
    for (const [first, second] of [["Jane", "Connor"], ["客户", "甲方"]]) {
      for (const mark of ["—", "–", ".", ":", "：", "…", "’", "(QA)", "（终版）"]) {
        for (const component of [`${first} ${mark}${second}`, `${first}${mark} ${second}`, `${first} ${mark} ${second}`]) {
          for (const ending of [".pdf", `${sep}private.txt`]) {
            const input = `${root}${component}${ending} tests failed see logs.txt`;
            const { text, pathHits } = snippets.redactContent(null, input);
            assert.deepEqual({ text, pathHits }, { text: "[PATH] tests failed see logs.txt", pathHits: 1 }, input);
          }
        }
      }
    }
  }
});

test("explicit result and log instructions survive export without punctuation", () => {
  for (const root of [String.raw`C:\repo`, String.raw`C:\Users\Alice\repo`, "/tmp/demo", "/home/me/repo"]) {
    for (const prose of ["tests failed see logs.txt", "tests passed read run.log", "tests failed summary.txt", "测试失败 详见 error.log", "请查看 error.log", "see logs.txt"]) {
      const { text, pathHits } = snippets.redactContent(null, `${root} ${prose}`);
      assert.deepEqual({ text, pathHits }, { text: `[PATH] ${prose}`, pathHits: 1 }, `${root} ${prose}`);
    }
  }
});

test("Chinese explanations retain referenced filenames after an already confirmed path", () => {
  for (const path of [String.raw`C:\项目`, String.raw`C:\Users\Alice\repo`, "/home/me/项目"]) {
    for (const [before, after] of [
      ["在", "运行测试失败：错误信息已保存至 error.log。"],
      ["在", "无法启动服务：缺少 config.json。"],
      ["在", "运行 npm test 输出 result.txt。"],
      ["打开", "查看 README.md 后再执行测试。"],
      ["在", "执行 pnpm build 写入 build.log。"],
      ["在", "未能加载服务：找不到 settings.json。"],
      ["打开", "读取 api.md 之后继续检查。"],
    ]) {
      const input = `${before} ${path} ${after}`;
      const { text, pathHits } = snippets.redactContent(null, input);
      assert.deepEqual({ text, pathHits }, { text: `${before} [PATH] ${after}`, pathHits: 1 }, input);
    }
  }
  for (const path of [
    String.raw`C:\项目 年度 检查 报告.docx`,
    String.raw`C:\项目\年度 检查 报告.docx`,
    String.raw`C:\项目 运行 npm test 输出 result.txt\private.txt`,
    "C:/项目 运行 npm test 输出 result.txt/private.txt",
    String.raw`C:\项目\运行测试失败：错误信息已保存至 error.log`,
    String.raw`C:\项目\无法启动服务：缺少 config.json`,
    String.raw`C:\项目\运行 npm test 输出 result.txt`,
    String.raw`C:\项目\查看 README.md`,
  ]) {
    const { text, pathHits } = snippets.redactContent(null, `${path} 后再执行测试。`);
    assert.deepEqual({ text, pathHits }, { text: "[PATH] 后再执行测试。", pathHits: 1 }, path);
  }
  const input = String.raw`C:\项目 查看 README.md` + "\n然后执行测试。";
  const { text, pathHits } = snippets.redactContent(null, input);
  assert.deepEqual({ text, pathHits }, { text: "[PATH]\n然后执行测试。", pathHits: 1 }, input);
});

test("unmatched fullwidth openers preserve path evidence and mixed outer closers", () => {
  for (const [root, sep] of [["C:\\Clients\\Project", "\\"], ["D:/Clients/Project", "/"], ["/home/me/Project", "/"], ["\\\\server\\share\\Project", "\\"]]) {
    for (const label of ["Alpha", "客户"]) {
      for (const prefix of ["", "Team"]) {
        for (const [group, visible] of [
          [`（${label}`, ""],
          [`（${label}）`, ""],
          [`（${label} (QA)）`, ""],
          [`（${label})`, ")"],
        ]) {
          for (const tail of [".pdf", `${sep}private.txt`]) {
            const input = `${root} ${prefix}${group}${tail} tests failed see logs.txt`;
            const { text, pathHits } = snippets.redactContent(null, input);
            assert.deepEqual({ text, pathHits }, { text: `[PATH]${visible ? visible + tail : ""} tests failed see logs.txt`, pathHits: 1 }, input);
          }
        }
      }
    }
    for (const [suffix, visible] of [
      [`（Alpha) next${sep}private.txt`, `) next${sep}private.txt`],
      ["（Alpha.pdf)", ")"],
      ["（Alpha).pdf)", ").pdf)"],
      ["（Alpha) next.pdf", " （Alpha) next.pdf"],
      ["（Alpha draft", " （Alpha draft"],
      ["(Alpha）.pdf", " (Alpha）.pdf"],
    ]) {
      const input = `${root} ${suffix}`;
      assert.equal(snippets.redactContent(null, input).text, `[PATH]${visible}`, input);
    }
  }
});

test("baseline path evidence survives across words, punctuation and unmatched closers", () => {
  for (const [input, expected] of [
    [String.raw`C:\Clients\Project （Beta QA)\private.txt`, String.raw`[PATH])\private.txt`],
    ["/home/me/Project （Beta QA)/private.txt", "[PATH])/private.txt"],
    ["/home/me/Project Alpha).pdf", "[PATH]).pdf"],
    ["/home/me/Project (（Alpha).pdf", "[PATH]"],
    ["/home/me/Project Alpha[name].pdf", "[PATH][name].pdf"],
    [String.raw`C:\Clients\Project Dr. (Alpha\private.txt`, String.raw`[PATH]. (Alpha\private.txt`],
    ["/home/me/Project Alpha.file second third fourth/fifth.txt", "[PATH]"],
  ]) {
    for (const suffix of ["", " tests failed see logs.txt"]) {
      const { text, pathHits } = snippets.redactContent(null, input + suffix);
      assert.deepEqual({ text, pathHits }, { text: expected + suffix, pathHits: 1 }, input + suffix);
    }
  }
});

test("unfinished path groups cannot stall the deployed export redactor", () => {
  const bundle = pathToFileURL(resolve("../plugins/snippets/renderer.js")).href;
  execFileSync(process.execPath, ["--input-type=module", "-e", `
    import assert from "node:assert/strict";
    import { redactContent } from ${JSON.stringify(bundle)};
    const prefix = "/home/me/client–name";
    const longFullwidth = "（".repeat(20_000) + "draft.pdf";
    const cases = [
      ["(draft", "[PATH]"],
      ["（未闭合 (draft)", "[PATH] (draft)"],
      [" (draft", "[PATH] (draft"],
      ["(".repeat(20_000) + "draft", "[PATH]"],
      [longFullwidth, "[PATH]"],
      [" " + longFullwidth, "[PATH] " + longFullwidth],
      [" " + "（".repeat(180) + "draft.pdf", "[PATH]"],
      [" （Alpha)" + " word".repeat(20_000) + "/private.txt", "[PATH] （Alpha)" + " word".repeat(20_000) + "/private.txt"],
    ];
    for (const [i, [suffix, expected]] of cases.entries()) {
      const { text, pathHits } = redactContent(null, prefix + suffix);
      assert.ok(text === expected && pathHits === 1, "unexpected result for case " + i);
    }
  `], { encoding: "utf8", timeout: 2_000, windowsHide: true });
});

test("distant file-like words cannot draw a long paragraph into a path", () => {
  const words = "word ".repeat(20_000);
  const start = performance.now();
  for (const prose of [`${words}report.txt`, `${words}读取/写入 ${words}report.txt`, `${"a".repeat(249)}.pdf${"z".repeat(20_000)}`]) {
    assert.deepEqual(snippets.redactLocalPaths(String.raw`打开 C:\项目 ${prose}`), { text: `打开 [PATH] ${prose}`, pathHits: 1 });
  }
  assert.ok(performance.now() - start < 1_000, "path evidence scanning must stay bounded");
});

test("extended-length Windows path prefixes redact the complete local path", () => {
  for (const path of [
    String.raw`\\?\C:\Users\Alice\secret.txt`,
    String.raw`\\?\UNC\server\share\secret.txt`,
    String.raw`\\?\C:\Users\Alice\dir name`,
    String.raw`\\?\UNC\server\共享 文件夹\说明.txt`,
    String.raw`//?/C:/Users/Alice/secret.txt`,
    String.raw`//?/UNC/server/share/secret.txt`,
  ]) {
    assert.deepEqual(snippets.redactLocalPaths(`打开 ${path} 后继续检查`), {
      text: "打开 [PATH] 后继续检查",
      pathHits: 1,
    }, path);
  }
  assert.deepEqual(snippets.redactLocalPaths(String.raw`file://\\?\C:\Users\Alice\secret.txt`), {
    text: "[PATH]",
    pathHits: 1,
  });
});
