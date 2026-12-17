package plugins

import (
	"context"
	"encoding/json"
	"net/http"
	"sort"
	"strings"
)

// command is one registered plugin command.
type command struct {
	Name    string `json:"name"`
	OwnerID string `json:"pluginId"`
	Owner   string `json:"pluginName"`
	Title   string `json:"title,omitempty"`
}

// registerCommand records a command owned by one plugin. Re-registering the same
// name by the same owner replaces it; a different owner cannot take a name that
// is already in use, which keeps one plugin from hijacking another's entry point.
func (m *Manager) registerCommand(id, name, title string) (command, error) {
	name = strings.TrimSpace(name)
	if !commandNameExpr.MatchString(name) {
		return command{}, apiError(http.StatusBadRequest, "PLUGIN_COMMAND_NAME", "命令名只允许字母、数字、点、下划线和连字符，并以字母开头")
	}
	title = strings.TrimSpace(title)
	if len(title) > 80 {
		return command{}, apiError(http.StatusBadRequest, "PLUGIN_COMMAND_NAME", "命令标题不超过 80 个字符")
	}
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.commands == nil {
		m.commands = map[string]command{}
	}
	if existing, ok := m.commands[name]; ok && existing.OwnerID != id {
		return command{}, apiError(http.StatusConflict, "PLUGIN_COMMAND_TAKEN", "命令 "+name+" 已被另一个插件注册")
	}
	owner := ""
	if item := m.entries[id]; item != nil {
		owner = item.manifest.Name
	}
	entry := command{Name: name, OwnerID: id, Owner: owner, Title: title}
	m.commands[name] = entry
	return entry, nil
}

func (m *Manager) unregisterCommand(id, name string) bool {
	name = strings.TrimSpace(name)
	m.mu.Lock()
	defer m.mu.Unlock()
	existing, ok := m.commands[name]
	if !ok || existing.OwnerID != id {
		return false
	}
	delete(m.commands, name)
	return true
}

// listCommands reports every visible command. The list is what one plugin uses to
// discover a capability another plugin published.
func (m *Manager) listCommands() []command {
	m.mu.Lock()
	defer m.mu.Unlock()
	out := make([]command, 0, len(m.commands))
	for _, entry := range m.commands {
		out = append(out, entry)
	}
	sort.Slice(out, func(i, j int) bool { return out[i].Name < out[j].Name })
	return out
}

// releaseCommands drops every command one plugin owned and cancels any
// in-flight long-poll calls (such as sessions.wait) owned by that plugin.
func (m *Manager) releaseCommands(id string) {
	m.mu.Lock()
	for name, entry := range m.commands {
		if entry.OwnerID == id {
			delete(m.commands, name)
		}
	}
	cancels := m.inflightCancels[id]
	delete(m.inflightCancels, id)
	m.mu.Unlock()
	for _, cancel := range cancels {
		cancel()
	}
}

func (m *Manager) registerDeclarativeCommandsLocked(item *entry) {
	if item == nil || item.manifest.Contributes == nil || len(item.manifest.Contributes.Commands) == 0 {
		return
	}
	if !item.grants.Has(CapCommands) {
		return
	}
	if m.commands == nil {
		m.commands = map[string]command{}
	}
	for _, cmd := range item.manifest.Contributes.Commands {
		name := strings.TrimSpace(cmd.ID)
		if name == "" || !commandNameExpr.MatchString(name) {
			continue
		}
		if existing, ok := m.commands[name]; ok && existing.OwnerID != item.manifest.ID {
			continue
		}
		m.commands[name] = command{
			Name:    name,
			OwnerID: item.manifest.ID,
			Owner:   item.manifest.Name,
			Title:   strings.TrimSpace(cmd.Title),
		}
	}
}

func (m *Manager) trackInflightCancel(id string, cancel context.CancelFunc) func() {
	m.mu.Lock()
	if m.inflightCancels == nil {
		m.inflightCancels = map[string]map[uint64]context.CancelFunc{}
	}
	if m.inflightCancels[id] == nil {
		m.inflightCancels[id] = map[uint64]context.CancelFunc{}
	}
	m.inflightSeq++
	seq := m.inflightSeq
	m.inflightCancels[id][seq] = cancel
	m.mu.Unlock()
	return func() {
		m.mu.Lock()
		if set := m.inflightCancels[id]; set != nil {
			delete(set, seq)
			if len(set) == 0 {
				delete(m.inflightCancels, id)
			}
		}
		m.mu.Unlock()
	}
}

// authorizeCommand resolves the owner of a command the caller wants to invoke.
// Execution happens in the renderer that hosts the owning plugin, but the owner,
// its running state and its grant are decided here, so a cross-plugin call obeys
// the same rules as any other privileged action. An unknown command is a hard
// error: the runtime must never fabricate a successful call.
func (m *Manager) authorizeCommand(id, name string) (any, error) {
	name = strings.TrimSpace(name)
	if !commandNameExpr.MatchString(name) {
		return nil, apiError(http.StatusBadRequest, "PLUGIN_COMMAND_NAME", "命令名无效")
	}
	m.mu.Lock()
	registered, ok := m.commands[name]
	var owner *entry
	var ownerState string
	if ok {
		owner = m.entries[registered.OwnerID]
		if owner != nil {
			ownerState = owner.state
		}
	}
	m.mu.Unlock()
	if !ok {
		return nil, apiError(http.StatusNotFound, "PLUGIN_COMMAND_UNKNOWN", "没有插件注册命令 "+name)
	}
	if owner == nil || ownerState != StateEnabled {
		return nil, apiError(http.StatusConflict, "PLUGIN_COMMAND_UNAVAILABLE", "命令所属插件未运行，无法调用 "+name)
	}
	if !owner.grants.Has(CapCommands) {
		return nil, apiError(http.StatusConflict, "PLUGIN_COMMAND_UNAVAILABLE", "命令所属插件没有 commands 能力")
	}
	return map[string]any{"command": registered.Name, "ownerId": registered.OwnerID, "owner": registered.Owner, "title": registered.Title}, nil
}

// commandsAction is the plugin-facing command registry surface.
func (m *Manager) commandsAction(ctx context.Context, id, action string, r *http.Request, params json.RawMessage) (any, error) {
	var input struct {
		Name    string          `json:"name"`
		Title   string          `json:"title"`
		Command string          `json:"command"`
		Args    json.RawMessage `json:"args"`
	}
	if err := decodeInto(ctx, r, params, &input); err != nil {
		return nil, err
	}
	switch action {
	case "commands.register":
		return m.registerCommand(id, input.Name, input.Title)
	case "commands.unregister":
		return map[string]any{"removed": m.unregisterCommand(id, input.Name)}, nil
	case "commands.list":
		return map[string]any{"items": m.listCommands()}, nil
	case "commands.invoke":
		if len(input.Args) > commandArgLimit {
			return nil, apiError(http.StatusRequestEntityTooLarge, "PLUGIN_COMMAND_ARGS", "命令参数超过 64 KiB")
		}
		if len(input.Args) > 0 && !json.Valid(input.Args) {
			return nil, apiError(http.StatusBadRequest, "PLUGIN_COMMAND_ARGS", "命令参数不是合法 JSON")
		}
		result, err := m.authorizeCommand(id, input.Command)
		if err != nil {
			return nil, err
		}
		_ = recordActivity(ctx, m.db, id, ActivityCommand, "插件调用命令："+input.Command, m.now())
		// The renderer that hosts the owner is the only place the command body
		// can run, so the authorized target travels with the call. The args are
		// forwarded verbatim and unparsed: the core has no idea what a command
		// expects and must not quietly reshape it.
		if len(input.Args) > 0 {
			result.(map[string]any)["args"] = json.RawMessage(input.Args)
		} else {
			result.(map[string]any)["args"] = nil
		}
		return result, nil
	}
	return nil, apiError(http.StatusBadRequest, "PLUGIN_ACTION_UNKNOWN", "未知的命令动作")
}
