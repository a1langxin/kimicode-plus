package plugins

import (
	"net/url"
	"strings"

	"enhancedkimi/internal/redact"
)

// mcpSensitiveQueryKeys are URL query parameters whose values must never reach a
// plugin: an MCP server URL routinely carries an access token or a signed
// request, and the plugin only needs the shape of the URL, not the secret.
var mcpSensitiveQueryKeys = map[string]bool{
	"token": true, "key": true, "apikey": true, "api_key": true,
	"secret": true, "password": true, "passwd": true, "auth": true,
	"access_token": true, "sig": true, "sign": true, "signature": true,
	"bearer": true, "session": true, "cookie": true,
}

// mcpSensitiveArgFlags are command-line flags whose following value is a secret
// or an address of one (--header values, env assignments, bearer tokens).
var mcpSensitiveArgFlags = map[string]bool{
	"--token": true, "--api-key": true, "--apikey": true, "--secret": true,
	"--password": true, "--passwd": true, "--auth": true, "--authorization": true,
	"--header": true, "-h": true, "--bearer": true, "-e": true, "--env": true,
	"--env-file": true, "-t": true, "-p": true, "--key": true, "--pass": true,
}

const mcpRedactedPlaceholder = "[REDACTED]"

// mcpRedactURL strips userinfo, masks sensitive query values and token-like
// path segments from one URL. Anything unparseable is fully redacted rather
// than passed through.
func mcpRedactURL(raw string) string {
	raw = strings.TrimSpace(raw)
	if raw == "" {
		return raw
	}
	parsed, err := url.Parse(redact.Text(raw))
	if err != nil || parsed.Scheme == "" && parsed.Host == "" && parsed.Path == "" {
		return mcpRedactedPlaceholder
	}
	if parsed.User != nil {
		parsed.User = url.User(mcpRedactedPlaceholder)
	}
	query := parsed.Query()
	changed := false
	for key, values := range query {
		if !mcpSensitiveQueryKeys[strings.ToLower(key)] {
			continue
		}
		for i := range values {
			values[i] = mcpRedactedPlaceholder
		}
		query[key] = values
		changed = true
	}
	if changed {
		parsed.RawQuery = query.Encode()
	}
	// Bot-style tokens in the path: /bot123456:AAHxxx/ or a long opaque segment.
	if parsed.Path != "" {
		segs := strings.Split(parsed.Path, "/")
		for i, seg := range segs {
			if seg == "" {
				continue
			}
			if (strings.HasPrefix(strings.ToLower(seg), "bot") && strings.Contains(seg, ":")) || looksLikeLongSecretSegment(seg) {
				segs[i] = mcpRedactedPlaceholder
			}
		}
		parsed.Path = strings.Join(segs, "/")
	}
	return parsed.String()
}

// looksLikeLongSecretSegment reports whether a path segment has the entropy
// shape of a credential: long, mixed, and not an ordinary path word.
func looksLikeLongSecretSegment(seg string) bool {
	if len(seg) < 24 {
		return false
	}
	classes := 0
	for _, r := range seg {
		switch {
		case r >= '0' && r <= '9':
			classes |= 1
		case r >= 'a' && r <= 'z':
			classes |= 2
		case r >= 'A' && r <= 'Z':
			classes |= 4
		default:
			classes |= 8
		}
	}
	return classes >= 3
}

// mcpSensitiveKeyLike reports whether a KEY=VALUE or header name looks like it
// carries a credential.
func mcpSensitiveKeyLike(key string) bool {
	upper := strings.ToUpper(strings.TrimSpace(key))
	for _, part := range strings.FieldsFunc(upper, func(r rune) bool { return r == '_' || r == '-' || r == '.' || r == ' ' }) {
		switch part {
		case "KEY", "TOKEN", "SECRET", "PASS", "PASSWORD", "AUTH", "COOKIE", "CRED", "CREDENTIAL", "CREDENTIALS", "BEARER":
			return true
		}
	}
	return false
}

// mcpRedactArgs masks secret values inside a command argument list: the value
// after a sensitive flag, KEY=VALUE pairs with a sensitive key, URLs with
// credentials and anything redact.Text already flags. Flag names that merely
// contain a sensitive word (--*-token, --*-key, --*-secret) are recognized as
// well, so a tool's own long flags are covered without listing every variant.
func mcpRedactArgs(args []string) []string {
	out := make([]string, len(args))
	holdValue := false
	for i, arg := range args {
		if holdValue {
			// The flag itself declared this position sensitive, so the value is
			// masked unconditionally: an opaque token redact.Text does not
			// recognize would otherwise survive verbatim.
			out[i] = mcpRedactedPlaceholder
			holdValue = false
			continue
		}
		out[i] = mcpRedactArgValue(arg)
		trimmed := strings.TrimSpace(arg)
		flag := strings.ToLower(trimmed)
		// `--flag=value` form is redacted inline; bare `--flag` holds the next value.
		if strings.Contains(flag, "=") {
			if name, _, ok := strings.Cut(trimmed, "="); ok && mcpSensitiveArgFlagLike(name) {
				out[i] = name + "=" + mcpRedactedPlaceholder
			}
			continue
		}
		if mcpSensitiveArgFlagLike(trimmed) {
			holdValue = true
			continue
		}
	}
	return out
}

// mcpSensitiveArgFlagLike reports whether a flag name is a known secret flag or
// merely ends in one (--x-token, --client-key, --password-file).
func mcpSensitiveArgFlagLike(flag string) bool {
	normalized := strings.ToLower(strings.TrimSpace(flag))
	normalized = strings.TrimLeft(normalized, "-")
	if normalized == "" {
		return false
	}
	if mcpSensitiveArgFlags[strings.ToLower(flag)] {
		return true
	}
	for _, part := range strings.FieldsFunc(normalized, func(r rune) bool { return r == '-' || r == '.' || r == ' ' }) {
		switch part {
		case "token", "key", "secret", "password", "passwd", "auth", "authorization", "bearer", "cookie", "credential", "credentials":
			return true
		}
	}
	return false
}

func mcpRedactArgValue(value string) string {
	trimmed := strings.TrimSpace(value)
	if strings.Contains(trimmed, "://") {
		return mcpRedactURL(value)
	}
	if key, _, ok := strings.Cut(trimmed, "="); ok && mcpSensitiveKeyLike(key) {
		return key + "=" + mcpRedactedPlaceholder
	}
	return redact.Text(value)
}

// redactEmbeddedCredentials scrubs one free-form string: URLs with userinfo or
// sensitive query parameters, bot-style path tokens and sensitive KEY=VALUE
// fragments, then the generic redaction pass.
func redactEmbeddedCredentials(text string) string {
	if text == "" {
		return text
	}
	for _, candidate := range strings.Fields(text) {
		if !strings.Contains(candidate, "://") {
			continue
		}
		if cleaned := mcpRedactURL(candidate); cleaned != candidate {
			text = strings.ReplaceAll(text, candidate, cleaned)
		}
	}
	if notifierBotPathTokenRe.MatchString(text) {
		text = notifierBotPathTokenRe.ReplaceAllString(text, "/bot"+mcpRedactedPlaceholder)
	}
	// Sensitive KEY=VALUE fragments anywhere in the text, quoted or bare.
	for _, pair := range mcpSensitiveKVPairs(text) {
		text = strings.ReplaceAll(text, pair, keyOfPair(pair)+"="+mcpRedactedPlaceholder)
	}
	return redact.Text(text)
}

// mcpSensitiveKVPairs returns the KEY=VALUE substrings inside text whose key
// looks like a credential (MY_API_TOKEN=..., "api_key": "..." style included
// through the quoting tolerance of the scanner).
func mcpSensitiveKVPairs(text string) []string {
	var out []string
	for _, candidate := range strings.Fields(text) {
		trimmed := strings.Trim(candidate, `"'`)
		key, value, ok := strings.Cut(trimmed, "=")
		if !ok || key == "" || value == "" {
			continue
		}
		if mcpSensitiveKeyLike(key) {
			out = append(out, candidate)
		}
	}
	return out
}

func keyOfPair(pair string) string {
	trimmed := strings.Trim(pair, `"'`)
	key, _, _ := strings.Cut(trimmed, "=")
	return strings.Trim(key, `"'`)
}

// mcpRedactCommand splits one command string into words, masks each through the
// argument redactor (sensitive flags, KEY=VALUE, URLs) and rejoins it, so a
// command line that carries its own credentials is stripped like an argv.
func mcpRedactCommand(text string) string {
	if strings.TrimSpace(text) == "" {
		return text
	}
	words := strings.Fields(text)
	redone := mcpRedactArgs(words)
	return strings.Join(redone, " ")
}
