package desktop

import (
	"strings"
	"testing"
)

func TestAgentsPoolRewriteWithRuntimeExactText(t *testing.T) {
	for _, tc := range []struct {
		name           string
		input          string
		want           string
		entries        []agentPoolEntry
		defaultModel   string
		runtimePatches []tomlIntFieldPatch
		crlf, clear    bool
	}{
		{
			name: "crlf-models-and-runtime-replacements",
			crlf: true,
			input: `default_model = "main/primary"

[secondary_model]
default_effort = "high"
default_model = "prov/a"

[secondary_model.models]
"prov/a" = "Alpha"
"prov/b" = "Beta"

[subagent]
# sub note
timeoutMs = 60000
other = "x"

[other]
x = 1
`,
			entries:      []agentPoolEntry{{Key: "prov/b", Desc: "Beta"}, {Key: "prov/a", Desc: "Alpha"}},
			defaultModel: "prov/b",
			runtimePatches: []tomlIntFieldPatch{
				{Section: "subagent", Canonical: "timeout_ms", Aliases: []string{"timeout_ms", "timeoutMs"}, Op: tomlIntFieldSet, Value: 120000},
			},
			want: `default_model = "main/primary"

[secondary_model]
default_effort = "high"
default_model = "prov/b"

[secondary_model.models]
"prov/b" = "Beta"
"prov/a" = "Alpha"

[subagent]
# sub note
other = "x"
timeout_ms = 120000

[other]
x = 1
`,
		},
		{
			name: "multiline-root-dotted-key",
			input: `secondary_model.extra = [1,
2]
secondary_model.model = 'old'
[other]
keep = 2`,
			want: `[secondary_model]
extra = [1,
2]

[other]
keep = 2
`,
		},
		{
			name:         "root-inline-table-with-nested-values",
			input:        "secondary_model = { model='old', notes='a,b', x=[{ v=1 }] }\n[after]\na=1\n",
			entries:      []agentPoolEntry{{Key: "foo/bar", Desc: "Text"}},
			defaultModel: "foo/bar",
			want: `[secondary_model]
notes='a,b'
x=[{ v=1 }]
default_model = "foo/bar"

[secondary_model.models]
"foo/bar" = "Text"

[after]
a=1
`,
		},
		{
			name:  "clear-pool-keeps-comments-and-subtable",
			clear: true,
			input: `[secondary_model]
# keep note
default_effort = "high"
default_model = "prov/a"

[secondary_model.models]
"prov/a" = "Alpha"

[secondary_model.extra]
keep = "yes"
`,
			want: `[secondary_model]
# keep note
default_effort = "high"

[secondary_model.extra]
keep = "yes"
`,
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			original, want := tc.input, tc.want
			if tc.crlf {
				original = strings.ReplaceAll(original, "\n", "\r\n")
				want = strings.ReplaceAll(want, "\n", "\r\n")
			}
			got, err := rewriteAgentPoolConfigTOMLWithRuntime([]byte(original), tc.clear, tc.entries, tc.defaultModel, tc.runtimePatches)
			if err != nil {
				t.Fatalf("rewriteAgentPoolConfigTOMLWithRuntime failed: %v", err)
			}
			if string(got) != want {
				t.Fatalf("rewritten text mismatch\ngot:\n%s\nwant:\n%s", got, want)
			}
		})
	}
}

func TestAgentsPoolRewriteRejectsUnpreservableText(t *testing.T) {
	patch := tomlIntFieldPatch{Section: "subagent", Canonical: "timeout_ms", Op: tomlIntFieldSet, Value: 3000}
	for _, tc := range []struct{ input, message string }{
		{"notes = [1, 2", "config.toml 存在未闭合的多行字符串或括号结构"},
		{"# comment\r\nnotes = [1,\r\n2\r\n", "config.toml 存在未闭合的多行字符串或括号结构"},
		{"subagent = 'custom'\n", "无法无损解析根级 subagent 赋值，请先检查 config.toml"},
	} {
		got, err := rewriteAgentPoolConfigTOMLWithRuntime([]byte(tc.input), true, nil, "", []tomlIntFieldPatch{patch})
		if got != nil || err == nil || err.Error() != tc.message {
			t.Fatalf("input %q produced %q, %v, want nil and %q", tc.input, got, err, tc.message)
		}
	}
}

func TestAgentsPoolApplyTOMLIntFieldPatchExactText(t *testing.T) {
	aliases := []string{"timeout_ms", "timeoutMs"}
	restore := func(keepEmpty bool, entries ...tomlIntEntry) tomlIntFieldPatch {
		return tomlIntFieldPatch{
			Section: "subagent", Canonical: "timeout_ms", Aliases: aliases,
			Op: tomlIntFieldRestore, KeepEmptySection: keepEmpty, RestoreEntries: entries,
		}
	}
	set := tomlIntFieldPatch{Section: "subagent", Canonical: "timeout_ms", Aliases: aliases, Op: tomlIntFieldSet, Value: 120000}
	for _, tc := range []struct {
		name, input string
		patch       tomlIntFieldPatch
		want        string
	}{
		{
			name: "set-replaces-alias-keeps-comments-and-other-keys",
			input: `[subagent]
# keep
timeoutMs = 90000
other = "x"

[o]
v = 1
`,
			patch: set,
			want: `[subagent]
# keep
other = "x"
timeout_ms = 120000

[o]
v = 1
`,
		},
		{
			name:  "restore-keeps-original-empty-table",
			input: "[subagent]\n",
			patch: restore(true),
			want:  "[subagent]\n",
		},
		{
			name:  "restore-removes-empty-table",
			input: "[subagent]\ntimeout_ms = 120000\n",
			patch: restore(false),
			want:  "",
		},
		{
			name:  "restore-preserves-comment-without-header",
			input: "[subagent]\n# stay here\ntimeout_ms = 100\n[other]\na = 1\n",
			patch: restore(false),
			want:  "# stay here\n\n[other]\na = 1\n",
		},
		{
			name:  "restore-absent-section-keeps-trailing-newlines",
			input: "[other]\na = 1\n\n\n",
			patch: restore(false),
			want:  "[other]\na = 1\n\n\n",
		},
		{
			name: "restore-keeps-alias-order-and-comments",
			input: `[subagent]
# rollback note
timeout_ms = 120000
extra = true

[o]
v = 1
`,
			patch: restore(false, tomlIntEntry{Key: "timeoutMs", Value: 90000}, tomlIntEntry{Key: "timeout_ms", Value: 60000}),
			want: `[subagent]
# rollback note
extra = true
timeoutMs = 90000
timeout_ms = 60000

[o]
v = 1
`,
		},
	} {
		t.Run(tc.name, func(t *testing.T) {
			got, err := applyTOMLIntFieldPatch(tc.input, tc.patch)
			if err != nil {
				t.Fatalf("applyTOMLIntFieldPatch failed: %v", err)
			}
			if got != tc.want {
				t.Fatalf("patched text mismatch\ngot:\n%s\nwant:\n%s", got, tc.want)
			}
		})
	}
}
