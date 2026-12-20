// Non-target flags whose separate argument value is operational noise rather
// than a target selector (e.g. timeouts, build flags, output paths, headers).
// Target-defining flags (--directory, --cwd, --prefix, -p/--package, -run, -k…)
// and boolean flags (-v, -race, -x, --verbose…) keep the following token so
// distinct targets are never folded together.
const NON_TARGET_VALUE_FLAG_NAMES = new Set([
  "-o", "--output", "--output-file", "--outfile",
  "-ldflags", "-gcflags", "-asmflags", "-timeout", "--timeout",
  "--test-output", "-e", "--env", "--env-file", "-h", "--header",
]);

function isNonTargetValueFlag(tok) {
  if (!/^(?:-{1,2})[a-zA-Z][\w-]*$/.test(tok)) return false;
  return NON_TARGET_VALUE_FLAG_NAMES.has(tok) || NON_TARGET_VALUE_FLAG_NAMES.has(tok.toLowerCase());
}

export function isWindowsPathContext(value) {
  const text = String(value ?? "").trim();
  return /^[A-Za-z]:[\\/]/.test(text) || /^\\\\[^\\/\s]+[\\/]/.test(text);
}

export function looksLikeWindowsCommand(command) {
  const text = String(command ?? "");
  return /(?:^|[\s"'=(])(?:[A-Za-z]:[\\/]|\\\\[^\\/\s]+[\\/]|\.{1,2}\\)/.test(text)
    || /(?:^|[;&|]\s*)(?:cd|pushd)(?:\.exe|\.cmd|\.bat)?\s+\/d(?:\s|$)/i.test(text);
}

function hasClosingSingleQuote(source, start) {
  for (let i = start; i < source.length; i += 1) {
    if (source[i] !== "'") continue;
    if (source[i + 1] === "'") {
      i += 1;
      continue;
    }
    return true;
  }
  return false;
}

function opensWindowsSingleQuote(source, index) {
  const previous = index > 0 ? source[index - 1] : "";
  return (!previous || /[\s;&|()=]/.test(previous)) && hasClosingSingleQuote(source, index + 1);
}

function splitShellSegments(command, { windows = false } = {}) {
  const segments = [];
  let current = "";
  let quote = "";
  const flush = () => {
    const segment = current.trim();
    if (segment) segments.push(segment);
    current = "";
  };
  for (let i = 0; i < command.length; i += 1) {
    const ch = command[i];
    const next = command[i + 1];
    if (quote) {
      if (windows && ch === "`" && next !== undefined) {
        current += ch + next;
        i += 1;
        continue;
      }
      if (windows && quote === "'" && ch === "'" && next === "'") {
        current += ch + next;
        i += 1;
        continue;
      }
      current += ch;
      if (ch === quote) quote = "";
      continue;
    }
    if (windows && ch === "`" && next !== undefined) {
      current += ch + next;
      i += 1;
      continue;
    }
    if (ch === "\"" || (ch === "'" && (!windows || opensWindowsSingleQuote(command, i)))) {
      quote = ch;
      current += ch;
      continue;
    }
    if ((ch === "&" && next === "&") || (ch === "|" && next === "|")) {
      flush();
      i += 1;
      continue;
    }
    if (ch === ";" || ch === "\n" || ch === "\r") {
      if (ch === "\r" && next === "\n") i += 1;
      flush();
      continue;
    }
    current += ch;
  }
  flush();
  return segments;
}

function shellWords(segment, { windows = false } = {}) {
  const words = [];
  let current = "";
  let quote = "";
  let active = false;
  const flush = () => {
    if (!active) return;
    words.push(current);
    current = "";
    active = false;
  };
  for (let i = 0; i < segment.length; i += 1) {
    const ch = segment[i];
    const next = segment[i + 1];
    if (quote) {
      if (windows && ch === "`" && next !== undefined) {
        current += next;
        active = true;
        i += 1;
        continue;
      }
      if (windows && quote === "'" && ch === "'" && next === "'") {
        current += "'";
        active = true;
        i += 1;
        continue;
      }
      if (ch === quote) {
        quote = "";
      } else {
        current += ch;
        active = true;
      }
      continue;
    }
    if (windows && ch === "`" && next !== undefined) {
      current += next;
      active = true;
      i += 1;
      continue;
    }
    if (ch === "\"" || (ch === "'" && (!windows || opensWindowsSingleQuote(segment, i)))) {
      quote = ch;
      active = true;
      continue;
    }
    if (/\s/.test(ch)) {
      flush();
      continue;
    }
    if (ch === "\\" && next !== undefined && /[\s"'`;&|]/.test(next)) {
      current += next;
      active = true;
      i += 1;
      continue;
    }
    current += ch;
    active = true;
  }
  flush();
  return words;
}

function directoryChangeTarget(words) {
  const command = String(words[0] || "").toLowerCase();
  if (command !== "cd" && command !== "pushd") return "";
  let index = 1;
  while (index < words.length && (words[index].toLowerCase() === "/d" || words[index] === "--")) {
    index += 1;
  }
  if (index !== words.length - 1) return "";
  return words[index] || "";
}

export function commandTargetSignature(command, { windows = false } = {}) {
  const segments = splitShellSegments(String(command ?? ""), { windows });
  if (!segments.length) return "";
  const parts = [];
  let leadCwd = "";
  for (const seg of segments) {
    const words = shellWords(seg, { windows });
    if (!words.length) continue;
    const directory = directoryChangeTarget(words);
    if (directory) {
      leadCwd = directory;
      continue;
    }
    const flagLike = /^-{1,2}[a-zA-Z][\w-]*(?:=.*)?$/;
    const flagValueRe = /^[a-z_][\w.:-]*=/i;
    const kept = [];
    for (let i = 0; i < words.length && kept.length < 16; i += 1) {
      const tok = words[i];
      if (flagLike.test(tok)) {
        const eq = tok.indexOf("=");
        if (eq > 0) {
          const flagName = tok.slice(0, eq);
          const flagVal = tok.slice(eq + 1);
          if (isNonTargetValueFlag(flagName)) {
            kept.push(flagName.toLowerCase());
          } else {
            kept.push(`${flagName.toLowerCase()}=${flagVal}`);
          }
          continue;
        }
        kept.push(tok);
        const next = words[i + 1];
        if (isNonTargetValueFlag(tok)
          && next !== undefined
          && !flagLike.test(next)
          && !flagValueRe.test(next)) {
          i += 1;
        }
        continue;
      }
      if (/^-/i.test(tok)) continue;
      kept.push(i === 0 ? tok.toLowerCase() : tok);
    }
    if (kept.length > 0) parts.push(kept.join(" "));
  }
  if (leadCwd) parts.unshift(`@cwd:${leadCwd}`);
  return parts.join(" && ");
}
