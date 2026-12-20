package chat

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"sort"
	"strings"
	"time"
	"unicode/utf8"

	"enhancedkimi/internal/provider"
	"enhancedkimi/internal/security"
)

func (p *PlannerService) send(ctx context.Context, state *plannerState, text, sourceSessionID string) (PlannerThread, error) {
	text = strings.TrimSpace(text)
	if text == "" || len(text) > 32000 {
		return PlannerThread{}, errors.New("消息为空或超过 32000 字节")
	}
	state.mu.Lock()
	workspace := state.thread.Workspace
	state.mu.Unlock()
	if workspace == "" {
		var err error
		workspace, err = p.resolveWorkspace(ctx, sourceSessionID)
		if err != nil {
			return PlannerThread{}, err
		}
	} else if _, err := plannerPath(workspace, ".", false); err != nil {
		return PlannerThread{}, errors.New("当前规划工作区不可用，消息尚未发送")
	}
	state.mu.Lock()
	if state.cancel != nil || state.thread.Status == "running" || state.thread.Status == "quota" {
		state.mu.Unlock()
		return PlannerThread{}, errors.New("请先停止当前生成或解除额度等待")
	}
	if err := validatePlannerModel(state.thread.Model); err != nil {
		state.mu.Unlock()
		return PlannerThread{}, err
	}
	if state.thread.Workspace != "" && state.thread.Workspace != workspace {
		state.mu.Unlock()
		return PlannerThread{}, errors.New("规划工作区已确定，请核对当前线程后再发送")
	}
	next := state.thread
	if next.Title == "未命名规划" {
		title := strings.Split(text, "\n")[0]
		if utf8.RuneCountInString(title) > 48 {
			title = string([]rune(title)[:48]) + "…"
		}
		next.Title = title
	}
	next.Messages = append(next.Messages, newPlannerMessage("user", text))
	next.Workspace = workspace
	return p.start(state, next)
}

func (p *PlannerService) resolveWorkspace(ctx context.Context, sourceSessionID string) (string, error) {
	workspace := p.cwd
	if p.workspace != nil && sourceSessionID != "" {
		resolved, err := p.workspace(ctx, sourceSessionID)
		if err != nil || resolved == "" {
			return "", errors.New("无法确认当前官方会话的工作区")
		}
		workspace = resolved
	}
	if _, err := plannerPath(workspace, ".", false); err != nil {
		return "", errors.New("当前规划工作区不可用")
	}
	return workspace, nil
}

func (p *PlannerService) retry(state *plannerState, revision uint64) (PlannerThread, error) {
	state.mu.Lock()
	if state.cancel != nil || !(state.thread.CanContinue || state.thread.Status == "quota" || state.thread.Status == "error") {
		state.mu.Unlock()
		return PlannerThread{}, errors.New("规划线程没有待继续的请求")
	}
	if revision == 0 || state.thread.Revision != revision {
		state.mu.Unlock()
		return PlannerThread{}, errors.New("规划线程已有新活动，旧恢复候选已失效")
	}
	return p.start(state, state.thread)
}

func (p *PlannerService) start(state *plannerState, next PlannerThread) (PlannerThread, error) {
	defer state.mu.Unlock()
	if state.deleted {
		return PlannerThread{}, errors.New("规划线程不存在")
	}
	next.Status = "running"
	next.CanContinue = false
	next.Messages = settlePlannerHistory(next.Messages, false)
	next.Error = ""
	next.Approval = nil
	if err := p.save(context.Background(), &next); err != nil {
		return PlannerThread{}, err
	}
	state.thread = next
	state.approve = nil
	ctx, cancel := context.WithCancel(p.ctx)
	state.cancel = cancel
	done := make(chan struct{})
	state.done = done
	state.stopped = false
	thread := p.publishLocked(state)
	p.wg.Add(1)
	go p.run(ctx, state, done)
	return thread, nil
}

func (p *PlannerService) stop(ctx context.Context, state *plannerState) (PlannerThread, error) {
	state.mu.Lock()
	if state.thread.Status == "quota" && state.cancel == nil {
		next := state.thread
		next.Status = "idle"
		next.CanContinue = true
		next.Error = "已解除额度等待；原请求不会自动重发，可手动继续规划。"
		if err := p.save(ctx, &next); err != nil {
			state.mu.Unlock()
			return PlannerThread{}, err
		}
		state.thread = next
		thread := p.publishLocked(state)
		state.mu.Unlock()
		return thread, nil
	}
	cancel, done := state.cancel, state.done
	if cancel == nil {
		thread := plannerSnapshot(state)
		state.mu.Unlock()
		return thread, nil
	}
	state.stopped = true
	cancel()
	state.mu.Unlock()
	select {
	case <-done:
	case <-ctx.Done():
		return PlannerThread{}, ctx.Err()
	case <-time.After(5 * time.Second):
		return PlannerThread{}, errors.New("停止请求已发送，正在等待供应商连接关闭")
	}
	return p.snapshot(state), nil
}

// StopPluginThreads stops the threads one plugin created and left running or
// waiting for approval. Built-in threads (empty owner) and other plugins' threads
// are untouched, and history is kept: the thread is marked stopped with a reason
// rather than deleted, the same shape a core restart leaves behind.
func (p *PlannerService) StopPluginThreads(ctx context.Context, owner string) (int, error) {
	owner = strings.TrimSpace(owner)
	if owner == "" {
		return 0, nil
	}
	p.mu.Lock()
	states := make([]*plannerState, 0, len(p.states))
	for _, state := range p.states {
		states = append(states, state)
	}
	p.mu.Unlock()

	stopped := 0
	for _, state := range states {
		changed, err := p.stopPluginThread(ctx, state, owner)
		if err != nil {
			return stopped, err
		}
		if changed {
			stopped++
		}
	}

	// Threads that are not loaded in memory still carry the owner: a restart
	// leaves them idle, so only an in-flight one needs the stopped marker.
	rows, err := p.db.QueryContext(ctx, `SELECT id, data FROM planner_threads`)
	if err != nil {
		return stopped, err
	}
	pending := []PlannerThread{}
	for rows.Next() {
		var id, raw string
		var thread PlannerThread
		if rows.Scan(&id, &raw) == nil && json.Unmarshal([]byte(raw), &thread) == nil && thread.PluginOwner == owner && (thread.Status == "running" || thread.Approval != nil) {
			pending = append(pending, thread)
		}
	}
	rows.Close()
	if err := rows.Err(); err != nil {
		return stopped, err
	}
	for _, thread := range pending {
		state, err := p.state(ctx, thread.ID)
		if err != nil {
			return stopped, err
		}
		changed, err := p.stopPluginThread(ctx, state, owner)
		if err != nil {
			return stopped, err
		}
		if changed {
			stopped++
		}
	}
	return stopped, nil
}

func (p *PlannerService) stopPluginThread(ctx context.Context, state *plannerState, owner string) (bool, error) {
	state.mu.Lock()
	defer state.mu.Unlock()
	next := state.thread
	active := state.cancel != nil || next.Approval != nil || next.Status == "running" || next.Status == "quota"
	if state.deleted || next.PluginOwner != owner || !active {
		return false, nil
	}
	next.Status = "stopped"
	next.CanContinue = true
	next.Messages = settlePlannerHistory(next.Messages, true)
	next.Error = "插件已停止，正在进行的规划被中止；历史保留。"
	next.Approval = nil
	if state.cancel != nil {
		state.cancel()
	}
	state.cancel, state.done, state.approve = nil, nil, nil
	ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	if err := p.save(ctx, &next); err != nil {
		return false, err
	}
	state.thread = next
	p.publishLocked(state)
	return true, nil
}

func (p *PlannerService) delete(ctx context.Context, state *plannerState) (map[string]any, error) {
	state.mu.Lock()
	defer state.mu.Unlock()
	if state.cancel != nil || state.thread.Status == "running" || state.thread.Status == "quota" {
		return nil, errors.New("请先停止当前生成或解除额度等待")
	}
	id := state.thread.ID
	if _, err := p.db.ExecContext(ctx, `DELETE FROM planner_threads WHERE id=?`, id); err != nil {
		return nil, err
	}
	state.deleted = true
	p.mu.Lock()
	delete(p.states, id)
	p.mu.Unlock()
	return map[string]any{"deleted": true}, nil
}

const plannerToolStepLimit = 16

var errPlannerToolLimit = fmt.Errorf("规划工具已达到单次任务的 %d 步上限，可继续生成", plannerToolStepLimit)
var errPlannerEmpty = errors.New("模型没有返回文本或工具调用，可重试生成")

func (p *PlannerService) run(ctx context.Context, state *plannerState, done chan struct{}) {
	defer p.wg.Done()
	defer close(done)
	var runErr error
	var truncated bool
	for step := 0; step <= plannerToolStepLimit; step++ {
		var more bool
		more, truncated, runErr = p.runPlannerStep(ctx, state, step < plannerToolStepLimit)
		if !more || truncated || runErr != nil {
			break
		}
	}
	state.mu.Lock()
	defer state.mu.Unlock()
	if state.done != done {
		return
	}
	stopped := state.stopped || errors.Is(ctx.Err(), context.Canceled) || errors.Is(runErr, context.Canceled)
	state.cancel()
	state.cancel, state.done, state.approve = nil, nil, nil
	state.thread.Approval = nil
	state.thread.Status = "idle"
	state.thread.Error = ""
	state.thread.CanContinue = stopped || truncated || runErr != nil
	state.thread.Messages = settlePlannerHistory(state.thread.Messages, stopped || runErr != nil)
	switch {
	case stopped:
		state.thread.Error = "已停止，已保留部分回复；原请求不会自动重发。"
	case truncated:
		state.thread.Status = "truncated"
		state.thread.Error = "回复达到模型输出上限，已保留内容。可从截断处继续。"
	case runErr != nil:
		state.thread.Status = "error"
		state.thread.Error = plannerError(runErr)
		var status *provider.StatusError
		if errors.As(runErr, &status) && status.Status == http.StatusTooManyRequests {
			state.thread.Status = "quota"
			state.thread.Error = "供应商限流或额度不足；已开启额度恢复时会按设置检测，否则可解除等待后手动继续。"
		}
	}
	if err := p.save(context.Background(), &state.thread); err != nil && state.thread.Status != "quota" {
		state.thread.Status = "error"
		state.thread.Error = "规划结果无法写入本地，请检查数据目录"
	}
	p.publishLocked(state)
}

func (p *PlannerService) runPlannerStep(ctx context.Context, state *plannerState, allowTools bool) (more, truncated bool, err error) {
	state.mu.Lock()
	thread := state.thread
	thread.Messages = append([]Message(nil), thread.Messages...)
	state.mu.Unlock()
	workspace := thread.Workspace
	if workspace == "" {
		workspace = p.cwd
	}
	request, err := p.requestMessages(ctx, workspace, thread.Messages, thread.Options)
	if err != nil {
		return false, false, err
	}
	index := len(thread.Messages)
	if err = p.update(ctx, state, func(thread *PlannerThread) {
		thread.Messages = append(thread.Messages, newPlannerMessage("assistant", ""))
	}); err != nil {
		return false, false, err
	}
	calls := map[int]*provider.ToolCall{}
	var nativeContext *provider.PlannerContext
	lastFlush := time.Now()
	var answer, reasoning strings.Builder
	accepting := true
	err = p.generator.Stream(ctx, thread.Model, request, plannerToolDefinitions(thread.Options), thread.ID, func(event provider.StreamEvent) error {
		state.mu.Lock()
		defer state.mu.Unlock()
		if !accepting {
			return context.Canceled
		}
		if err := ctx.Err(); err != nil {
			return err
		}
		collectToolCalls(calls, event.ToolCalls)
		if event.PlannerContext != nil {
			nativeContext = event.PlannerContext
		}
		truncated = truncated || event.Finish == "length"
		if event.Text == "" && event.Reasoning == "" {
			return nil
		}
		message := &state.thread.Messages[index]
		answer.WriteString(event.Text)
		reasoning.WriteString(event.Reasoning)
		message.Text = answer.String()
		message.Reasoning = reasoning.String()
		if time.Since(lastFlush) < 120*time.Millisecond {
			return nil
		}
		if err := p.save(ctx, &state.thread); err != nil {
			return err
		}
		lastFlush = time.Now()
		p.publishLocked(state)
		return nil
	})
	state.mu.Lock()
	accepting = false
	state.mu.Unlock()
	if ctxErr := ctx.Err(); ctxErr != nil {
		return false, false, ctxErr
	}
	if err != nil {
		return false, false, err
	}
	if truncated {
		err = p.update(ctx, state, func(thread *PlannerThread) { thread.Messages[index].Truncated = true })
		return false, true, err
	}
	if len(calls) == 0 {
		if strings.TrimSpace(answer.String()) == "" {
			return false, false, errPlannerEmpty
		}
		return false, false, nil
	}
	if !allowTools {
		return false, false, errPlannerToolLimit
	}
	order := make([]int, 0, len(calls))
	for i := range calls {
		order = append(order, i)
	}
	sort.Ints(order)
	toolCalls := make([]provider.ToolCall, 0, len(order))
	ids := map[string]bool{}
	for _, i := range order {
		call := calls[i]
		if call.ID == "" || ids[call.ID] {
			call.ID = security.Random()[:16]
		}
		ids[call.ID] = true
		toolCalls = append(toolCalls, *call)
	}
	if err = p.update(ctx, state, func(thread *PlannerThread) {
		thread.Messages[index].ToolCalls = toolCalls
		thread.Messages[index].PlannerContext = nativeContext
	}); err != nil {
		return false, false, err
	}
	for _, call := range toolCalls {
		if err = ctx.Err(); err != nil {
			return false, false, err
		}
		result, toolErr := p.executeTool(ctx, workspace, state, call, thread.Options)
		if result != "" || toolErr == nil {
			err = p.update(ctx, state, func(thread *PlannerThread) {
				thread.Messages = append(thread.Messages, plannerToolMessage(call, result))
			})
			if err != nil {
				return false, false, err
			}
		}
		if toolErr != nil {
			return false, false, toolErr
		}
	}
	return true, false, nil
}
