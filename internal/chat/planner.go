package chat

import (
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"sync"
	"time"

	"enhancedkimi/internal/desktop"
	"enhancedkimi/internal/provider"
	"enhancedkimi/internal/security"
	"enhancedkimi/internal/storage"
)

type PlannerOptions struct {
	Context  bool `json:"context"`
	Skills   bool `json:"skills"`
	Tools    bool `json:"tools"`
	ReadOnly bool `json:"readOnly"`
}

type PlannerApproval struct {
	ID     string `json:"id"`
	Title  string `json:"title"`
	Detail string `json:"detail"`
}

type PlannerThread struct {
	ID          string           `json:"id"`
	Title       string           `json:"title"`
	Model       string           `json:"model"`
	Options     PlannerOptions   `json:"options"`
	Preset      string           `json:"preset,omitempty"`
	Messages    []Message        `json:"messages"`
	Status      string           `json:"status"`
	Revision    uint64           `json:"revision"`
	Error       string           `json:"error,omitempty"`
	CanContinue bool             `json:"canContinue,omitempty"`
	Approval    *PlannerApproval `json:"approval,omitempty"`
	Workspace   string           `json:"workspace,omitempty"`
	// PluginOwner names the plugin that created this thread. It is empty for the
	// built-in planner, whose threads outlive any plugin. Stopping a plugin stops
	// only the threads it owns.
	PluginOwner string `json:"pluginOwner,omitempty"`
}

func (t PlannerThread) EventByteSize() int {
	total := 512 + len(t.ID) + len(t.Title) + len(t.Model) + len(t.Status) + len(t.Error) + len(t.Workspace) + len(t.PluginOwner) + len(t.Preset)
	for i := range t.Messages {
		m := &t.Messages[i]
		total += 256 + len(m.ID) + len(m.Role) + len(m.Text) + len(m.Tool) + len(m.Reasoning) + len(m.ToolCallID) + len(m.At)
		for j := range m.ToolCalls {
			tc := &m.ToolCalls[j]
			total += 128 + len(tc.ID) + len(tc.Type) + len(tc.Function.Name) + len(tc.Function.Arguments)
		}
	}
	if t.Approval != nil {
		total += 128 + len(t.Approval.ID) + len(t.Approval.Title) + len(t.Approval.Detail)
	}
	return total
}

type PlannerGenerator interface {
	Stream(context.Context, string, []provider.Message, []map[string]any, string, func(provider.StreamEvent) error) error
}

type plannerState struct {
	mu      sync.Mutex
	thread  PlannerThread
	cancel  context.CancelFunc
	done    chan struct{}
	stopped bool
	deleted bool
	approve chan bool
}

type PlannerService struct {
	db        *sql.DB
	generator PlannerGenerator
	cwd       string
	workspace func(context.Context, string) (string, error)
	bus       *desktop.EventBus
	ctx       context.Context
	cancel    context.CancelFunc
	wg        sync.WaitGroup
	mu        sync.Mutex
	states    map[string]*plannerState
}

func NewPlanner(db *sql.DB, generator PlannerGenerator, cwd string, bus *desktop.EventBus) (*PlannerService, error) {
	if generator == nil {
		return nil, errors.New("规划模型尚未配置")
	}
	if err := storage.Migrate(db, "native_planner", []string{
		`CREATE TABLE planner_threads(id TEXT PRIMARY KEY,data TEXT NOT NULL,updated_at TEXT NOT NULL)`,
	}); err != nil {
		return nil, err
	}
	ctx, cancel := context.WithCancel(context.Background())
	service := &PlannerService{db: db, generator: generator, cwd: cwd, bus: bus, ctx: ctx, cancel: cancel, states: map[string]*plannerState{}}
	rows, err := db.Query(`SELECT id,data FROM planner_threads`)
	if err != nil {
		cancel()
		return nil, err
	}
	interrupted := []PlannerThread{}
	for rows.Next() {
		var id, raw string
		var thread PlannerThread
		if rows.Scan(&id, &raw) == nil && json.Unmarshal([]byte(raw), &thread) == nil && (thread.Status == "running" || thread.Approval != nil) {
			interrupted = append(interrupted, thread)
		}
	}
	rows.Close()
	if err = rows.Err(); err != nil {
		cancel()
		return nil, err
	}
	for _, thread := range interrupted {
		thread.Status = "error"
		thread.Error = "增强核心在生成期间退出，已保留回复。请核对后手动继续；原请求不会自动重发。"
		thread.CanContinue = true
		thread.Messages = settlePlannerHistory(thread.Messages, true)
		thread.Approval = nil
		if err = service.save(ctx, &thread); err != nil {
			cancel()
			return nil, err
		}
	}
	return service, nil
}

func (p *PlannerService) UseWorkspace(resolve func(context.Context, string) (string, error)) {
	p.workspace = resolve
}

func (p *PlannerService) Close() {
	p.cancel()
	p.wg.Wait()
}

func (p *PlannerService) PlannerThreads(ctx context.Context) (any, error) {
	rows, err := p.db.QueryContext(ctx, `SELECT data FROM planner_threads ORDER BY updated_at DESC LIMIT 200`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	threads := []PlannerThread{}
	for rows.Next() {
		var raw string
		var thread PlannerThread
		if err = rows.Scan(&raw); err != nil {
			return nil, err
		}
		if err = json.Unmarshal([]byte(raw), &thread); err != nil {
			return nil, errors.New("规划线程数据无法读取")
		}
		thread.Messages = plannerPublicMessages(thread.Messages)
		threads = append(threads, thread)
	}
	return threads, rows.Err()
}

func (p *PlannerService) PlannerModels(ctx context.Context) (any, error) {
	rows, err := p.db.QueryContext(ctx, `SELECT model_id,display_name,provider_id FROM registry_models ORDER BY model_id,provider_id`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	models := []map[string]string{}
	for rows.Next() {
		var id, name, providerID string
		if err = rows.Scan(&id, &name, &providerID); err != nil {
			return nil, err
		}
		if name == "" {
			name = id
		}
		models = append(models, map[string]string{"id": id, "name": name, "providerId": providerID})
	}
	return models, rows.Err()
}

func (p *PlannerService) PlannerAction(ctx context.Context, action string, payload json.RawMessage) (any, error) {
	var input struct {
		ID              string         `json:"id"`
		Title           string         `json:"title"`
		Text            string         `json:"text"`
		Model           string         `json:"model"`
		Options         PlannerOptions `json:"options"`
		Preset          string         `json:"preset"`
		Allow           bool           `json:"allow"`
		Approval        string         `json:"approvalId"`
		SourceSessionID string         `json:"sourceSessionId"`
		Revision        uint64         `json:"revision"`
		PluginOwner     string         `json:"pluginOwner"`
	}
	if len(payload) > 0 {
		if err := json.Unmarshal(payload, &input); err != nil {
			return nil, errors.New("规划动作参数无效")
		}
	}
	if action == "planner.create" {
		return p.create(ctx, input.Title, input.Model, input.PluginOwner, input.SourceSessionID, input.Preset, input.Options)
	}
	if !idPattern.MatchString(input.ID) {
		return nil, errors.New("规划线程 ID 无效")
	}
	state, err := p.state(ctx, input.ID)
	if err != nil {
		return nil, err
	}
	// A plugin may only change the threads it created. Reads stay open — a
	// plugin that lists threads must still see what it can act on — but every
	// action that rewrites one is refused unless the thread carries the caller's
	// own owner. A built-in caller sends no owner and keeps its older reach.
	if plannerChangesThread(action) {
		if err := ownedByCaller(state, input.PluginOwner); err != nil {
			return nil, err
		}
	}
	switch action {
	case "planner.get":
		return p.snapshot(state), nil
	case "planner.configure":
		return p.configure(state, input.Model, input.Preset, input.Options)
	case "planner.rename":
		return p.rename(state, input.Title)
	case "planner.send":
		return p.send(ctx, state, input.Text, input.SourceSessionID)
	case "planner.retry":
		return p.retry(state, input.Revision)
	case "planner.stop":
		return p.stop(ctx, state)
	case "planner.approve":
		return p.approveTool(state, input.Approval, input.Allow)
	case "planner.delete":
		return p.delete(ctx, state)
	default:
		return nil, fmt.Errorf("未知规划动作：%s", action)
	}
}

// plannerChangesThread separates the actions that rewrite a thread from the ones
// that only report it. `planner.threads` and `planner.models` do not name a
// thread at all and never reach here.
func plannerChangesThread(action string) bool {
	switch action {
	case "planner.configure", "planner.rename", "planner.send", "planner.retry", "planner.stop", "planner.approve", "planner.delete":
		return true
	}
	return false
}

// ownedByCaller refuses a change to a thread another plugin created. A caller
// with no owner is the built-in UI, which has always addressed every thread, so
// an empty owner keeps that reach.
func ownedByCaller(state *plannerState, owner string) error {
	owner = strings.TrimSpace(owner)
	if owner == "" {
		return nil
	}
	state.mu.Lock()
	threadOwner := state.thread.PluginOwner
	state.mu.Unlock()
	if threadOwner != owner {
		return errors.New("规划线程不属于该插件")
	}
	return nil
}

func normalizePlannerOptions(options PlannerOptions) PlannerOptions {
	if !options.Tools {
		options.ReadOnly = true
	}
	return options
}

func normalizePlannerPreset(preset string) string {
	switch preset {
	case "pure", "review", "full", "custom":
		return preset
	default:
		return ""
	}
}

func validatePlannerModel(model string) error {
	model = strings.TrimSpace(model)
	if model == "" || len(model) > 200 || strings.ContainsAny(model, "\x00\r\n") {
		return errors.New("请选择本地供应商目录中的规划模型")
	}
	return nil
}

func (p *PlannerService) create(ctx context.Context, title, model, owner, sourceSessionID, preset string, options PlannerOptions) (PlannerThread, error) {
	if err := validatePlannerModel(model); err != nil {
		return PlannerThread{}, err
	}
	title = strings.TrimSpace(title)
	if title == "" {
		title = "未命名规划"
	}
	if len(title) > 200 {
		return PlannerThread{}, errors.New("规划标题不能超过 200 字节")
	}
	thread := PlannerThread{ID: security.Random()[:24], Title: title, Model: strings.TrimSpace(model), Options: normalizePlannerOptions(options), Preset: normalizePlannerPreset(preset), Messages: []Message{}, Status: "idle", PluginOwner: strings.TrimSpace(owner)}
	if sourceSessionID != "" {
		workspace, err := p.resolveWorkspace(ctx, sourceSessionID)
		if err != nil {
			return PlannerThread{}, err
		}
		thread.Workspace = workspace
	}
	if err := p.save(ctx, &thread); err != nil {
		return PlannerThread{}, err
	}
	return thread, nil
}

func (p *PlannerService) state(ctx context.Context, id string) (*plannerState, error) {
	p.mu.Lock()
	defer p.mu.Unlock()
	if state := p.states[id]; state != nil {
		return state, nil
	}
	var raw string
	if err := p.db.QueryRowContext(ctx, `SELECT data FROM planner_threads WHERE id=?`, id).Scan(&raw); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, errors.New("规划线程不存在")
		}
		return nil, err
	}
	var thread PlannerThread
	if err := json.Unmarshal([]byte(raw), &thread); err != nil {
		return nil, errors.New("规划线程数据无法读取")
	}
	state := &plannerState{thread: thread}
	p.states[id] = state
	return state, nil
}

func (p *PlannerService) snapshot(state *plannerState) PlannerThread {
	state.mu.Lock()
	defer state.mu.Unlock()
	return plannerSnapshot(state)
}

func plannerSnapshot(state *plannerState) PlannerThread {
	thread := state.thread
	thread.Messages = plannerPublicMessages(thread.Messages)
	if state.thread.Approval != nil {
		approval := *state.thread.Approval
		thread.Approval = &approval
	}
	return thread
}

// Publish in revision order while holding state.mu so a late snapshot cannot replace a newer one.
func (p *PlannerService) publishLocked(state *plannerState) PlannerThread {
	thread := plannerSnapshot(state)
	p.bus.PublishSnapshot("planner:"+thread.ID, thread)
	return thread
}

func plannerPublicMessages(messages []Message) []Message {
	public := make([]Message, len(messages))
	copy(public, messages)
	for i := range public {
		public[i].PlannerContext = nil
	}
	return public
}

func (p *PlannerService) save(ctx context.Context, thread *PlannerThread) error {
	next := *thread
	next.Revision++
	data, err := json.Marshal(next)
	if err != nil {
		return err
	}
	_, err = p.db.ExecContext(ctx, `INSERT INTO planner_threads(id,data,updated_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,updated_at=excluded.updated_at`, thread.ID, string(data), time.Now().UTC().Format(time.RFC3339Nano))
	if err == nil {
		thread.Revision = next.Revision
	}
	return err
}

func (p *PlannerService) update(ctx context.Context, state *plannerState, mutate func(*PlannerThread)) error {
	state.mu.Lock()
	defer state.mu.Unlock()
	if err := ctx.Err(); err != nil {
		return err
	}
	if state.deleted {
		return errors.New("规划线程不存在")
	}
	next := state.thread
	next.Messages = append([]Message{}, next.Messages...)
	mutate(&next)
	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	if err := p.save(ctx, &next); err != nil {
		return err
	}
	state.thread = next
	p.publishLocked(state)
	return nil
}

func (p *PlannerService) rename(state *plannerState, title string) (PlannerThread, error) {
	title = strings.TrimSpace(title)
	if title == "" || len(title) > 200 {
		return PlannerThread{}, errors.New("规划标题必须为 1–200 字节")
	}
	err := p.update(context.Background(), state, func(thread *PlannerThread) { thread.Title = title })
	return p.snapshot(state), err
}

func (p *PlannerService) configure(state *plannerState, model, preset string, options PlannerOptions) (PlannerThread, error) {
	if err := validatePlannerModel(model); err != nil {
		return PlannerThread{}, err
	}
	state.mu.Lock()
	defer state.mu.Unlock()
	if state.cancel != nil || state.thread.Status == "running" || state.thread.Status == "quota" {
		return PlannerThread{}, errors.New("请先停止当前生成或解除额度等待")
	}
	if state.deleted {
		return PlannerThread{}, errors.New("规划线程不存在")
	}
	next := state.thread
	next.Model = strings.TrimSpace(model)
	next.Options = normalizePlannerOptions(options)
	next.Preset = normalizePlannerPreset(preset)
	if err := p.save(context.Background(), &next); err != nil {
		return PlannerThread{}, err
	}
	state.thread = next
	return p.publishLocked(state), nil
}
