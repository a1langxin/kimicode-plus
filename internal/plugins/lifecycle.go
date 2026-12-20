package plugins

import (
	"context"
	"errors"
	"iter"
	"maps"
	"net/http"
	"time"
)

// StopReason describes why a plugin left the enabled state. Lifecycle hooks
// use it to distinguish a durable disable from a temporary pause.
type StopReason string

const (
	StopReasonDisable   StopReason = "disable"
	StopReasonFailure   StopReason = "failure"
	StopReasonUpdate    StopReason = "update"
	StopReasonSafeMode  StopReason = "safe_mode"
	StopReasonShutdown  StopReason = "shutdown"
	StopReasonUninstall StopReason = "uninstall"
)

// UseOnPluginStop registers a lifecycle hook that also receives the reason the
// plugin stopped. It runs after the plugin token and owned state have been
// revoked, and remains separate from UseStopPluginWork for background work.
func (m *Manager) UseOnPluginStop(fn func(ctx context.Context, id string, reason StopReason) error) {
	if fn == nil {
		return
	}
	m.mu.Lock()
	m.onPluginStop = fn
	m.mu.Unlock()
}

// UseOnPluginStart registers a callback that runs after a plugin enable state
// has been persisted. It is invoked for ordinary enables, successful updates
// and rollback re-enables.
func (m *Manager) UseOnPluginStart(fn func(ctx context.Context, id string)) {
	if fn == nil {
		return
	}
	m.mu.Lock()
	m.onPluginStart = fn
	m.mu.Unlock()
}

func (m *Manager) notifyPluginStart(ctx context.Context, id string, revision int64) {
	m.mu.Lock()
	fn := m.onPluginStart
	item := m.entries[id]
	active := !m.closed && !m.safe() && item != nil && item.state == StateEnabled && item.revision == revision
	m.mu.Unlock()
	if active && fn != nil {
		fn(ctx, id)
	}
}

// Include pending watch generations as well as established subscriptions.
func (m *Manager) watcherOwnersLocked() map[string]bool {
	owners := map[string]bool{}
	for _, ids := range []iter.Seq[string]{
		maps.Keys(m.sessionWatches), maps.Keys(m.sessionAgentWatches), maps.Keys(m.taskWatches),
		maps.Keys(m.sessionWatchGens), maps.Keys(m.sessionAgentWatchGens), maps.Keys(m.taskWatchGens),
	} {
		for id := range ids {
			owners[id] = true
		}
	}
	return owners
}

func (m *Manager) fail(ctx context.Context, id, state, message, kind string, now time.Time) {
	m.mu.Lock()
	item := m.entries[id]
	if item != nil {
		item.state = state
		item.enabled = false
		item.errText = message
		item.updated = now
		if state != StateBlocked || kind != ActivitySafeMode {
			item.safeModeBlocked = false
		}
	}
	delete(m.tokens, id)
	m.mu.Unlock()
	// A fault is a stop like any other: the token is gone, so everything the
	// running instance owned has to go with it. Leaving a view, a command, an
	// official subscription or a planner thread behind would keep working under
	// an identity the core already revoked — and the faulted plugin can never
	// come back to release them, because it is not running.
	m.releaseViews(id)
	m.releaseCommands(id)
	if err := m.releaseSessionWatches(ctx, id); err != nil {
		_ = recordActivity(ctx, m.db, id, kind, "插件已停止，但会话订阅未能全部释放："+err.Error(), now)
	}
	if err := m.releaseLeases(ctx, id); err != nil {
		_ = recordActivity(ctx, m.db, id, kind, "插件已停止，但存储租约未能全部释放："+err.Error(), now)
	}
	reason := StopReasonFailure
	if kind == ActivitySafeMode {
		reason = StopReasonSafeMode
	}
	if err := m.stopWorkWithReason(ctx, id, reason); err != nil {
		_ = recordActivity(ctx, m.db, id, kind, "插件已停止，但后台任务未能全部结束："+err.Error(), now)
	}
	m.purgeStagedAndRecord(ctx, id, kind, "插件已停止，但暂存附件未能清理：", now)
	// Cleanup runs before the record is written, and a cleanup error is only ever
	// an activity row: the faulted state and its reason are what the user reads,
	// so a failed release must not turn into a different outcome here.
	_ = setState(ctx, m.db, id, state, false, message, now)
	_ = recordActivity(ctx, m.db, id, kind, message, now)
	m.notifyChange()
}

func (m *Manager) stopWorkWithReason(ctx context.Context, id string, reason StopReason) error {
	m.mu.Lock()
	stop := m.stopPluginWork
	lifecycle := m.onPluginStop
	m.mu.Unlock()
	var err error
	if stop != nil {
		err = stop(ctx, id)
	}
	if lifecycle != nil {
		err = errors.Join(err, lifecycle(ctx, id, reason))
	}
	return err
}

// Disable stops a plugin and revokes its renderer token in the same step, so a
// renderer that keeps polling cannot act after the user turned it off.
func (m *Manager) Disable(ctx context.Context, id string) error {
	m.installMu.Lock()
	defer m.installMu.Unlock()
	return m.disable(ctx, id)
}

func (m *Manager) disable(ctx context.Context, id string) error {
	return m.disableInternal(ctx, id, StopReasonDisable)
}

func (m *Manager) disableInternal(ctx context.Context, id string, reason StopReason) error {
	m.mu.Lock()
	item, ok := m.entries[id]
	if !ok {
		m.mu.Unlock()
		// Reaching here while the page is open means the plugin was uninstalled
		// between the click and this call. The plain not-found code would tell the
		// user they never had it, so the message names the real situation while
		// keeping the status a client already handles.
		return apiError(http.StatusNotFound, "PLUGIN_NOT_FOUND", "插件已不存在，可能已被卸载")
	}
	item.state = StateDisabled
	item.enabled = false
	item.forced = false
	item.safeModeBlocked = false
	if !item.uninstallFailed {
		item.errText = ""
	}
	errText := item.errText
	item.updated = m.now()
	dir := item.dir
	delete(m.tokens, id)
	m.mu.Unlock()
	// Views, commands, session subscriptions, staged files and background work
	// belong to the running instance, not to the install, so they are dropped
	// with the token. A disabled plugin must not leave a view alive, a command
	// another plugin can still call, an official event stream held open, or
	// dropped bytes waiting for a TTL sweep that will never run again.
	m.releaseViews(id)
	m.releaseCommands(id)
	if err := m.releaseSessionWatches(ctx, id); err != nil {
		_ = recordActivity(ctx, m.db, id, ActivityDisable, "插件已停用，但会话订阅未能全部释放："+err.Error(), m.now())
	}
	if err := m.releaseLeases(ctx, id); err != nil {
		_ = recordActivity(ctx, m.db, id, ActivityDisable, "插件已停用，但存储租约未能全部释放："+err.Error(), m.now())
	}
	// Work the plugin started elsewhere (a planner thread still streaming or
	// waiting for approval) ends with it. The hook runs after the token is gone,
	// so a concurrent call cannot restart what is being stopped.
	if err := m.stopWorkWithReason(ctx, id, reason); err != nil {
		_ = recordActivity(ctx, m.db, id, ActivityDisable, "插件已停止，但后台任务未能全部结束："+err.Error(), m.now())
	}
	m.purgeStagedAndRecord(ctx, id, ActivityDisable, "插件已停用，但暂存附件未能清理：", m.now())
	if err := setState(ctx, m.db, id, StateDisabled, false, errText, m.now()); err != nil {
		return apiError(http.StatusInternalServerError, "PLUGIN_STATE_UNAVAILABLE", "无法保存插件状态")
	}
	var pendingErr error
	if reason == StopReasonDisable {
		pendingErr = m.finishExplicitDisable(ctx, id, item, dir)
	}
	if pendingErr != nil {
		m.notifyChange()
		return pendingErr
	}
	_ = recordActivity(ctx, m.db, id, ActivityDisable, "插件已停用", m.now())
	m.notifyChange()
	return nil
}

// EnforceSafeMode stops every plugin when safe mode is on. It is reversible: the
// installs stay, only the running state and tokens are dropped.
func (m *Manager) EnforceSafeMode() {
	if !m.safe() {
		return
	}
	ctx := context.Background()
	m.mu.Lock()
	changed := []string{}
	for id, item := range m.entries {
		if item.state == StateEnabled {
			item.state = StateBlocked
			item.errText = safeModeBlockedMessage
			item.enabled = false
			item.updated = m.now()
			item.safeModeBlocked = true
			changed = append(changed, id)
		}
		delete(m.tokens, id)
	}
	owners := m.watcherOwnersLocked()
	for id := range m.views {
		owners[id] = true
	}
	for _, entry := range m.commands {
		owners[entry.OwnerID] = true
	}
	// Staged bytes are not tracked per instance: a plugin that only ever staged
	// files holds no view, command or subscription to be found above, and every
	// installed plugin has to lose them when safe mode stops it.
	staged := make([]string, 0, len(m.entries))
	for id := range m.entries {
		staged = append(staged, id)
	}
	m.mu.Unlock()
	for id := range owners {
		m.releaseViews(id)
		m.releaseCommands(id)
		if err := m.releaseSessionWatches(ctx, id); err != nil {
			_ = recordActivity(ctx, m.db, id, ActivitySafeMode, "安全模式已停止插件，但会话订阅未能全部释放："+err.Error(), m.now())
		}
	}
	if err := m.releaseAllLeases(ctx); err != nil {
		for _, id := range changed {
			_ = recordActivity(ctx, m.db, id, ActivitySafeMode, "安全模式已停止插件，但存储租约未能全部释放："+err.Error(), m.now())
		}
	}
	// Only the plugins safe mode actually stopped lose their background work.
	// Work another plugin started is not this transition's to end, and a plugin
	// that was already disabled has nothing running. The planner marks its
	// threads stopped and keeps their history, so this is a stop, not a delete.
	for _, id := range changed {
		if err := m.stopWorkWithReason(ctx, id, StopReasonSafeMode); err != nil {
			_ = recordActivity(ctx, m.db, id, ActivitySafeMode, "安全模式已停止插件，但后台任务未能全部结束："+err.Error(), m.now())
		}
	}
	for _, id := range staged {
		m.purgeStagedAndRecord(ctx, id, ActivitySafeMode, "安全模式已停止插件，但暂存附件未能清理：", m.now())
	}
	for _, id := range changed {
		_ = setState(ctx, m.db, id, StateBlocked, false, safeModeBlockedMessage, m.now())
		_ = recordActivity(ctx, m.db, id, ActivitySafeMode, "安全模式已阻止插件运行。", m.now())
	}
	if len(changed) > 0 {
		m.notifyChange()
	}
}
