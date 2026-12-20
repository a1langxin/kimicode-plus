const SECRET_MASK = "[REDACTED]";
const PATH_MASK = "[PATH]";
const roots = "Users|Volumes|private|home|var|opt|etc|srv|mnt|media|tmp|workspace|root|data|app|Library|Applications|proc|run";
const protocols = "https?|postgres(?:ql)?|mysql|rediss?|mongodb(?:\\+srv)?|amqps?|mssql|ftps?|sftp";
const starts = new RegExp(String.raw`(?<![\p{L}\p{N}_./\\~@-])(?:[a-z][a-z\d+.-]*://|\\\\\?\\(?=[^\\/\s])|//\?/(?=[^/\s])|/(?:${roots})(?=/|\s|$|[\x22'\x60),;:])|[a-z]:[\\/]|\\\\(?=[^\\\s])|//(?=[^/\s]+/)|~[\w.-]*/|\.\.?[\\/]|(?:[\w-]+\.)+(?:localhost|local|lan|internal|corp)\b(?![\w-]|\.[\w-])|localhost\b|(?:\d{1,3}\.){3}\d{1,3}\b|\[(?:[a-f\d]*:){2,}[a-f\d:.]+\]|(?:[a-f\d]{0,4}:){2,}[a-f\d:.]+)`, "giu");
const isUrlStart = /^[a-z][a-z\d+.-]*:\/\//i;
const isIp4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;

function isInternalIpv4(host) {
  if (!isIp4.test(host)) return false;
  const [a, b, c, d] = host.split(".").map(Number);
  return [a, b, c, d].every(n => n <= 255) && (
    a === 0
    || a === 10
    || a === 127
    || (a === 100 && b >= 64 && b <= 127)
    || (a === 192 && b === 168)
    || (a === 172 && b >= 16 && b <= 31)
    || (a === 169 && b === 254)
  );
}

function isInternalIpv6(bare) {
  if (/^(?:::1$|::$|f[cd][0-9a-f]{2}:|fe[89ab][0-9a-f]:)/.test(bare)) return true;
  const mappedDotted = bare.match(/^::ffff:((?:\d{1,3}\.){3}\d{1,3})$/);
  if (mappedDotted) return isInternalIpv4(mappedDotted[1]);
  const mappedHex = bare.match(/^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (mappedHex) {
    const hi = parseInt(mappedHex[1], 16);
    const lo = parseInt(mappedHex[2], 16);
    return isInternalIpv4(`${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`);
  }
  return false;
}

function isInternalHost(input) {
  const host = input.toLowerCase().replace(/\.$/, "");
  if (host === "localhost" || /\.(?:localhost|local|lan|internal|corp)$/.test(host)) return true;
  if (host.startsWith("[") && host.endsWith("]")) return isInternalIpv6(host.slice(1, -1));
  if (host.includes(":")) return isInternalIpv6(host);
  return isInternalIpv4(host);
}

const NATURAL_STOPWORDS = /^(?:and|or|to|for|in|on|with|from|then|is|are|was|were|be|been|as|at|by|of|the|a|an|that|this|these|those|not|but|if|when|while|after|before|into|onto|about|run|check|see|inspect|open|edit|read|write|now|here|there|please|should|must|can|will)$/i;
const CJK_CHAR = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
const CJK_STOPWORDS = /^(?:这|那|并|后|和|与|及|或|再|中|里|内|到|在|把|将|给|向|从|对|为|是|有|无|都|也|还|就|才|只|已|未|不|没|的|时)$/u;
const CJK_ACTIONS = "检查|查看|修改|打开|读取|写入|输出|执行|运行|处理|保存|删除|继续|说明";
const CJK_CLAUSE_PREFIX = new RegExp(
  `^(?:这个|这些|这里|这种|这条|这份|这次|这边|那个|那些|那里|那样|并且|`
  + `并(?:${CJK_ACTIONS}|将|把|在|对|向|从|做|完成|验证|确认|保留|清理|忽略|跳过|禁止|加入|添加|返回|标记|替换|合并|拆分)|`
  + `(?:和|与|及|或)(?:${CJK_ACTIONS}|文档|文件|目录|其他|相关|原有|已有|对应|配置|参数|代码|内容|日志|路径|这个|那个|的)|`
  + `或者|以及|然后|接着|同时|另外|此外|最后|首先|目前|之后|后面|以后|后来|因为|为了|由于|如果|那么|不过|但是|然而|虽然|即使|只要|只有|除非|后(?:续|继续|面|来|处理|检查|查看|修改|打开|读取|输出|执行|会|将|再|的))`,
  "u",
);
const CJK_PROSE_PREFIX = new RegExp(
  `^(?:查看|检查|修改|打开|读取|写入|输出|执行|运行|处理|保存|删除|继续|确认|验证|启动|停止|复制|移动|安装|卸载|压缩|解压|重命名|创建|完成|生成|显示|发现|看到|获取|得到|导致|造成|引起|出现|使用|采用|调用|允许|禁用|保留|清理|忽略|跳过|禁止|返回|`
  + `中的|里有|里的|里面|目录|用于|用来|是否|可以|不能|不会|没有|已经|正在|将会|需要|应该|包含|包括|`
  + `有(?:错误|问题|异常|变化|修改|更新|说明|如下|以下|一个|一些|几个|待|可能|需要|必要|帮助|关)|`
  + `无(?:法|需|内容|错误|问题|异常|变化|说明|论)|`
  + `是(?:否|的|一个|一种|因为|为了|指|对|由|用于|需要|正常|错误|什么)|`
  + `不(?:能|会|要|是|再|支持|允许|需要|包含|存在|影响|改变|建议|正确|一致|完整|可用)|`
  + `再(?:${CJK_ACTIONS}|看|试|做)|的)`,
  "u",
);

function isProseWord(word) {
  return NATURAL_STOPWORDS.test(word) || CJK_STOPWORDS.test(word) || CJK_PROSE_PREFIX.test(word);
}

const MAX_PATH_COMPONENT = 255;
const groupEnd = /[\r\n\t"'`<>|】》]/u;
const squareBracket = /[\[\]]/u;
const pathDelimiters = /[,;!?，。；！？、）]/u;
const pathLineEnd = new RegExp(`${groupEnd.source}|${pathDelimiters.source}`, "u");
const clauseJoin = /[:：…—–]/u;
const logDirective = /^(?:(?:please +)?(?:see|check|inspect|read|view|refer +to) +(?:the +)?(?:logs?|output|errors?|[\w.-]+\.(?:log|txt))(?=$|[ .:：,，;；)）])|(?:详见|参见|请(?:先|再)?(?:查看|检查|查阅|阅读|打开|参考))(?=$|[ :：]|日志|报告))/iu;
const resultClause = /^(?:(?:tests?|checks?|build|compilation|validation|verification)(?: +(?:has|have))? +(?:failed|passed|succeeded|completed|timed +out)|(?:测试|单元测试|集成测试|回归测试|检查|构建|验证|编译)(?:已|全部)?(?:失败|成功|通过|完成|超时))(?=$|[ :：,，;；!?！？。…—–]|\.(?= |$))/iu;
const chineseCause = /^(?:(?:无法|未能|不能)\p{Script=Han}+|\p{Script=Han}+(?:失败|出错|异常))[:：] *(?:错误|异常|缺少|缺失|找不到|未找到|未配置|不存在|原因|日志|详情)/u;
const commandOutput = new RegExp(`^(?:${CJK_ACTIONS}) +[\\w][\\w.-]*(?: +\\S+)* +(?:输出|写入|保存(?:到|至)?|生成|重定向(?:到|至)?)$`, "u");
const chineseAction = new RegExp(`^(?:${CJK_ACTIONS})$`, "u");
const followupAction = new RegExp(`^ +(?:后(?:再|继续)|之后|然后|接着|随后)(?:再|继续)?(?:${CJK_ACTIONS})`, "u");
const pathSeparators = /[/\\]/u;
const pathParentheses = { "(": ")", "（": "）" };
const argumentStart = /^(?:--[\w-]|&&|\{|[\w.-]+ *=)/u;
const numericValue = /^[+-]?(?:\d+(?:\.\d+)+|\.\d+)(?:e[+-]?\d+|[\p{L}%µ°][\p{L}\d-]*)?$/iu;
const fileSuffix = /\.[\w-]{1,20}$/u;
const extendedPathPrefix = /^(?:\\\\\?\\|\/\/\?\/)/u;
const homeOrSharePrefix = /^(?:[a-z]:[\\/]Users[\\/][^\\/]+[\\/]|\/(?:Users|home)\/[^/]+\/|(?:\\\\|\/\/|UNC\\)[^\\/]+[\\/])$/iu;
const bareDirectoryName = /^(?:[a-z]{3,} [a-z]{3,}|[A-Z][a-z]+ [A-Z][a-z]+|\p{Script=Han}{2,} \p{Script=Han}{2,})$/u;

function hasFileSuffix(word) {
  const name = word.replace(/[.:]+$/u, "");
  return fileSuffix.test(name) && !numericValue.test(name);
}

function isChineseFileReference(before, file, after) {
  const lead = before.trimEnd();
  return chineseCause.test(lead) || commandOutput.test(lead)
    || (/^[\w.-]+$/u.test(file) && chineseAction.test(lead) && followupAction.test(after));
}

function skipPathSpaces(source, offset, limit) {
  while (offset < limit && source[offset] === " ") offset++;
  return offset;
}

function baselineSpaceEvidence(source, segmentStart, end, limit) {
  const componentEnd = Math.min(limit, segmentStart + MAX_PATH_COMPONENT);
  const rest = source.slice(end + 1, Math.min(limit, componentEnd + 1));
  if (/^\s*(?:--[\w-]|&&|\|\||[\x22'\x60]|\[|\{|[\w.-]+\s*[:=])/.test(rest)) return false;
  const line = rest.split(pathLineEnd, 1)[0];
  const first = /^[^\s/\\]+/u.exec(line)?.[0];
  if (!first || CJK_CHAR.test(line[0]) || NATURAL_STOPWORDS.test(first)) return false;
  if (fileSuffix.test(source.slice(segmentStart, end))) return /^[^\s/\\]+(?:[ \t]+[^\s/\\]+){0,2}[/\\]/u.test(line);
  if (CJK_CHAR.test(first)) return false;
  if (/^[^\s/\\]+[/\\]/u.test(line)) return true;
  const file = /^[^\s/\\]+\.[\w-]{1,12}(?=$|[\s.,:;)])/u.exec(line)?.[0];
  if (file && end + 1 + file.length <= componentEnd) return true;
  const second = /^[^\s/\\]+[ \t]+([^\s/\\]+)[/\\]/u.exec(line)?.[1];
  return Boolean(second && !NATURAL_STOPWORDS.test(second) && !CJK_CHAR.test(second));
}

function pathGroupEnd(source, start, limit) {
  const closing = [pathParentheses[source[start]]];
  const scanLimit = Math.min(limit, start + MAX_PATH_COMPONENT);
  for (let offset = start + 1; offset < scanLimit; offset++) {
    const char = source[offset];
    if (char === closing[closing.length - 1]) {
      closing.pop();
      if (!closing.length) return offset + 1;
    } else if (pathParentheses[char]) {
      closing.push(pathParentheses[char]);
    } else if (char === ")" || char === "）" || groupEnd.test(char) || squareBracket.test(char) || pathSeparators.test(char)) {
      break;
    }
  }
  return start;
}

function scanPathWord(source, start, limit, depth, mode) {
  let end = start;
  let outerClose;
  while (end < limit) {
    const char = source[end];
    if (char === " " || pathSeparators.test(char) || pathLineEnd.test(char) || squareBracket.test(char)) break;
    if (mode === "speculative" && clauseJoin.test(char) && logDirective.test(source.slice(end + 1, limit).trimStart())) break;
    if (mode !== "baseline" && pathParentheses[char]) {
      const next = pathGroupEnd(source, end, limit);
      if (next > end) {
        end = next;
        continue;
      }
    }
    if (char === "(") {
      if (mode === "speculative" && end === start && !depth) break;
      if (mode === "baseline" && source[end - 1] === " "
        && !/^\([^()\r\n]+\)(?:[/\\]|\.[\w-])/u.test(source.slice(end, Math.min(limit, end + MAX_PATH_COMPONENT + 2)))) break;
      depth++;
    } else if (char === ")") {
      if (depth) depth--;
      else if (mode === "speculative") outerClose ??= end;
      else break;
    }
    end++;
  }
  return { end, depth, outerClose };
}

function hasSlashPathEvidence(source, slash, depth, limit) {
  const scanLimit = Math.min(limit, slash + MAX_PATH_COMPONENT + 2);
  for (let offset = slash + 1; offset < scanLimit;) {
    const word = scanPathWord(source, offset, scanLimit, depth);
    if (word.end === offset || (word.end === scanLimit && scanLimit < limit)) return false;
    if (source[word.end] === "\\") return true;
    if (source[word.end] !== "/") return hasFileSuffix(source.slice(offset, word.end));
    offset = word.end + 1;
    depth = word.depth;
  }
  return false;
}

function pathContinuation(source, start, segmentStart, end, depth, limit) {
  const segment = source.slice(segmentStart, end);
  const afterFile = !segment.endsWith(".") && hasFileSuffix(segment);
  const componentEnd = Math.min(limit, segmentStart + MAX_PATH_COMPONENT);
  const scanLimit = Math.min(limit, componentEnd + 1);
  let span = { end, depth };
  let firstWord;
  let words = 0;
  let hasCjk = false;
  let hasProse = false;
  let clauseBoundary = false;
  let outerClose;
  const proseStart = skipPathSpaces(source, end, scanLimit);
  const result = resultClause.test(source.slice(proseStart, scanLimit));
  while (span.end < scanLimit && source[span.end] === " ") {
    const wordStart = skipPathSpaces(source, span.end, scanLimit);
    const rest = source.slice(wordStart, scanLimit);
    if (!rest || argumentStart.test(rest)) break;
    if (logDirective.test(rest)) {
      clauseBoundary = true;
      break;
    }
    const candidate = scanPathWord(source, wordStart, scanLimit, span.depth, "speculative");
    if (candidate.end === wordStart || candidate.end > componentEnd) break;
    const word = source.slice(wordStart, candidate.end);
    const next = source[candidate.end];
    const file = outerClose === undefined && !result && !afterFile
      && (candidate.outerClose === undefined ? hasFileSuffix(word) : word.split(")").some(hasFileSuffix));
    outerClose ??= candidate.outerClose;
    const confirmed = outerClose === undefined ? candidate : { end: outerClose, depth: 0 };
    if (next === "\\") return confirmed;
    if (file) {
      if (next !== "/" && isChineseFileReference(source.slice(proseStart, wordStart), word, source.slice(candidate.end, scanLimit))) return null;
      return confirmed;
    }
    if (CJK_CLAUSE_PREFIX.test(word)) {
      clauseBoundary = true;
      break;
    }
    hasCjk ||= CJK_CHAR.test(word);
    hasProse ||= isProseWord(word);
    if (next === "/") {
      if ((result || source[segmentStart - 1] !== "/") && hasProse) return null;
      if (!hasCjk || (!afterFile && hasSlashPathEvidence(source, candidate.end, candidate.depth, limit))) return confirmed;
      return null;
    }
    if (++words === 1) firstWord = word;
    span = candidate;
  }
  if (afterFile || result || hasProse || words !== 1 || !bareDirectoryName.test(`${segment} ${firstWord}`)) return null;
  if (!clauseBoundary && skipPathSpaces(source, span.end, scanLimit) !== source.length) return null;
  const prefix = source.slice(start, segmentStart);
  if (start !== 0 && source[start - 1] !== "\n" && !extendedPathPrefix.test(prefix)) return null;
  return homeOrSharePrefix.test(prefix.replace(extendedPathPrefix, "")) ? span : null;
}

function urlEnd(source, offset) {
  let value = /^[^\s"'`<>|，。；！？、）】》]*/u.exec(source.slice(offset))[0];
  value = value.replace(/[.,;，。；！？、）】》]+$/u, "");
  for (const [open, close] of [["(", ")"], ["[", "]"], ["{", "}"]]) {
    while (value.endsWith(close) && value.split(close).length > value.split(open).length) value = value.slice(0, -1);
  }
  return offset + value.length;
}

function scanLocalPath(source, start, offset, limit, mode) {
  let end = offset;
  let segmentStart = offset;
  let depth = 0;
  while (end < limit) {
    const char = source[end];
    if (pathSeparators.test(char)) {
      segmentStart = ++end;
      continue;
    }
    if (char === " ") {
      if (mode === "baseline") {
        if (source[end - 1] !== "\\" && !baselineSpaceEvidence(source, segmentStart, end, limit)) break;
        end++;
        continue;
      }
      if (source[end - 1] === "\\") {
        end = skipPathSpaces(source, end, limit);
        continue;
      }
    }
    const span = char === " "
      ? pathContinuation(source, start, segmentStart, end, depth, limit)
      : scanPathWord(source, end, limit, depth, mode);
    if (!span || span.end === end) break;
    ({ end, depth } = span);
    if (char === " " && source[end] !== " " && !pathSeparators.test(source[end])) break;
  }
  return end;
}

function localPathEnd(source, offset, start, nextCandidate) {
  const quote = source[start - 1];
  if (quote === '"' || quote === "'" || quote === "`") {
    let i = offset;
    while (i < source.length && source[i] !== "\r" && source[i] !== "\n") {
      if (source[i] === "\\" && quote !== "`" && i + 1 < source.length) {
        i += 2;
        continue;
      }
      if (source[i] === quote) return i;
      i += 1;
    }
  }
  let pathStart = extendedPathPrefix.test(source.slice(offset, offset + 4)) ? offset + 4 : offset;
  pathStart += /^\/?[a-z]:[\\/]/iu.exec(source.slice(pathStart, pathStart + 4))?.[0].length ?? 0;
  const limit = nextCandidate > start && /\s/.test(source[nextCandidate - 1]) ? nextCandidate : source.length;
  const baseline = scanLocalPath(source, start, pathStart, limit, "baseline");
  const enhanced = scanLocalPath(source, start, pathStart, limit, "enhanced");
  return start + source.slice(start, Math.max(baseline, enhanced)).trimEnd().replace(/[.,:]+$/, "").length;
}

export function redactLocalPaths(input) {
  const source = String(input ?? "");
  const matches = [...source.matchAll(starts)];
  let cursor = 0;
  let pathHits = 0;
  const result = [];
  function replace(start, end) {
    if (end <= start) return;
    result.push(source.slice(cursor, start), PATH_MASK);
    cursor = end;
    pathHits++;
  }
  for (let i = 0; i < matches.length; i++) {
    const { 0: token, index: start } = matches[i];
    if (start < cursor) continue;
    const offset = start + token.length;
    if (isUrlStart.test(token)) {
      if (token.toLowerCase() === "file://") {
        replace(start, localPathEnd(source, offset, start, matches[i + 1]?.index));
        continue;
      }
      const end = urlEnd(source, offset);
      const authority = source.slice(offset, end).split(/[/?#]/, 1)[0];
      const address = authority.slice(authority.lastIndexOf("@") + 1);
      const host = address.match(/^\[[^\]]+\]|^[^:]+/)?.[0] || "";
      if (isInternalHost(host)) replace(start, end);
      else {
        result.push(source.slice(cursor, end));
        cursor = end;
      }
      continue;
    }
    if (isInternalHost(token)) {
      replace(start, urlEnd(source, offset));
      continue;
    }
    if (isIp4.test(token) || /^[\w.-]+$/.test(token) || token.includes(":") && !/^[a-z]:[\\/]$/i.test(token)) continue;
    replace(start, localPathEnd(source, offset, start, matches[i + 1]?.index));
  }
  return { text: result.join("") + source.slice(cursor), pathHits };
}

const userInfo = new RegExp(String.raw`\b(${protocols}):\/\/([^\s/:'"<>@?#]*):([^\s/@?#'"<>]+)@`, "gi");
const token = /(?<![\w-])(?:glpat-[\w-]{8,}|GOCSPX-[\w-]{8,}|pypi-[\w-]{8,}|dckr_pat_[\w-]{8,}|SG\.[\w-]{8,}\.[\w-]{8,}|(?:AKIA|ASIA)[0-9A-Z]{16}|xox[baprs]-[\w-]{10,}|gh[pousr]_[\w-]{12,}|github_pat_[\w-]{16,}|sk-[\w-]{8,}|npm_[\w-]{12,}|AIza[\w-]{30,}|hf_[\w-]{20,}|ya29\.[\w-]{20,})(?![\w-])/g;
const credentialName = /(?:^|[_.-])(?:tokens?|keys?|secrets?|passwords?|passwds?|pwd|pass|auth|authorization|cookies?|credentials?|api_?keys?|api_?secrets?|private_?keys?|access_?keys?|connection_?strings?|webhooks?|bearer|dsn|session_?ids?|sig|signature|sign|x-ekd-bridge)(?:$|[_.-])/i;
const tokenStatistics = /^(?:max(?:input|output)?|input|output|total|prompt|completion|cache(?:read|write|creation)|reasoning|context|thinking|budget)tokens$|^token(?:count|usage|limit)$/i;
const assignment = /(?<![?&#/\w$-])(?:(--[a-z][\w-]*)["']?(?:[ \t]*=[ \t]*|[ \t]+)|([a-z_$][\w$.-]*)["']?[ \t]*[:=][ \t]*)("(?:\\.|[^"\\\r\n])*"|'(?:\\.|[^'\\\r\n])*'|\[REDACTED\]|["'][^\r\n]*|[^\s,;"'`<>}\]]+(?:[ \t]+(?![\w.-]+\s*[:=]|--|&&|\|\|)[^\s,;"'`<>}\]]+)*)/gi;

export function redactExtraSecrets(input) {
  let secretHits = 0;
  const mask = () => {
    secretHits++;
    return SECRET_MASK;
  };
  const text = String(input ?? "")
    .replace(/-----BEGIN [A-Z0-9 ]*PRIVATE KEY(?: BLOCK)?-----[\s\S]*?(?:-----END [A-Z0-9 ]*PRIVATE KEY(?: BLOCK)?-----|$)/g, mask)
    .replace(userInfo, (_, scheme) => `${scheme}://${mask()}@`)
    .replace(/\beyJ[A-Za-z0-9_-]*\.eyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+/g, mask)
    .replace(/((?<![/\w.-])(?:set-cookie|cookie)["']?[ \t]*[:=][ \t]*)([^\r\n]+)/gi,
      (full, prefix, value) => value.trim() === SECRET_MASK ? full : prefix + mask())
    .replace(/((?:authorization|proxy-authorization)["']?[ \t]*[:=][ \t]*)(?:Bearer|Basic)[ \t]+(\[REDACTED\]|[A-Za-z0-9._~+/=-]+)/gi,
      (full, prefix, value) => value === SECRET_MASK ? prefix + SECRET_MASK : prefix + mask())
    .replace(assignment, (full, flag, key, value) => {
      const name = (flag || key).replace(/^--/, "").replace(/([a-z0-9])([A-Z])/g, "$1_$2");
      const quoted = value[0] === '"' || value[0] === "'";
      const closed = quoted && value.length > 1 && value.endsWith(value[0]);
      const bareValue = closed ? value.slice(1, -1) : value;
      if (!credentialName.test(name) || tokenStatistics.test(name.replace(/[_.-]/g, "")) || bareValue === SECRET_MASK) return full;
      if (!flag && !quoted && /^(?:pass|key)$/i.test(name) && /\s/.test(bareValue)) return full;
      const head = full.slice(0, -value.length);
      return head + (closed ? value[0] + mask() + value[0] : mask());
    })
    .replace(token, mask)
    .replace(/(\/bot)\d+:[A-Za-z0-9_-]+/gi, (_, prefix) => prefix + mask())
    .replace(/(\b(?:Bearer|Basic)[ \t]+)[A-Za-z0-9._~+/=-]+/gi, (_, prefix) => prefix + mask())
    .replace(/([?&#](?:access_token|api_key|apikey|token|secret|password|passwd|pwd|key|auth|sig|signature|sign|credential|pair)=)(\[REDACTED\]|[^&\s#"'<>]+)/gi,
      (full, prefix, value) => value === SECRET_MASK ? full : prefix + mask());
  return { text, secretHits };
}

function redactWithHost(redactor, input) {
  try {
    if (typeof redactor?.text !== "function") return { text: input, secretHits: 0, hostAvailable: false };
    const text = redactor.text(input);
    if (typeof text !== "string") return { text: input, secretHits: 0, hostAvailable: false };
    if (text === input) return { text, secretHits: 0, hostAvailable: true };
    // The host only returns a string. Match each output replacement to its source span.
    let sourceOffset = 0;
    let outputOffset = 0;
    let secretHits = 0;
    text.replace(/(?:\[REDACTED\])+/g, (placeholders, offset) => {
      const unchanged = text.slice(outputOffset, offset);
      const aligned = input.indexOf(unchanged, sourceOffset);
      const start = aligned < 0 ? sourceOffset : aligned + unchanged.length;
      outputOffset = offset + placeholders.length;
      const next = text.indexOf(SECRET_MASK, outputOffset);
      const anchor = text.slice(outputOffset, next < 0 ? text.length : next);
      const end = anchor ? input.indexOf(anchor, start) : input.length;
      const matched = end < 0 && input.startsWith(placeholders, start) ? placeholders : input.slice(start, end < 0 ? input.length : end);
      const existing = matched.match(/^(?:\[REDACTED\])+|(?:\[REDACTED\])+$/g)?.join("") || "";
      const retained = matched === placeholders ? placeholders.length : Math.min(existing.length, placeholders.length - SECRET_MASK.length);
      secretHits += (placeholders.length - retained) / SECRET_MASK.length;
      sourceOffset = end < 0 ? start : end;
      return placeholders;
    });
    return { text, secretHits, hostAvailable: true };
  } catch {
    return { text: input, secretHits: 0, hostAvailable: false };
  }
}

export function redactContent(redactor, input, redactPaths = true) {
  const raw = String(input ?? "");
  const host = redactWithHost(redactor, raw);
  const local = redactExtraSecrets(host.text);
  const paths = redactPaths ? redactLocalPaths(local.text) : { text: local.text, pathHits: 0 };
  return { ...paths, secretHits: host.secretHits + local.secretHits, hostAvailable: host.hostAvailable };
}

export function privacyStatus({ secretHits = 0, pathHits = 0, hostAvailable = true } = {}) {
  const hits = secretHits || pathHits
    ? `已按规则遮盖 ${secretHits} 处疑似凭据 / ${pathHits} 处路径，导出前仍请人工复核`
    : "未匹配到已知密钥/路径模式（导出前请人工复核）";
  return hostAvailable ? hits : `仅完成本地基础规则脱敏，建议人工复核。${hits}`;
}
