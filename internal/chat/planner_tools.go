package chat

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"strings"

	"enhancedkimi/internal/provider"
	"enhancedkimi/internal/security"
)

func plannerToolDefinitions(options PlannerOptions) []map[string]any {
	if !options.Tools {
		return nil
	}
	definitions := []map[string]any{
		plannerTool("git_status", "只读查看当前工作区的 Git 暂存、未暂存和未跟踪文件状态", map[string]any{"type": "object", "properties": map[string]any{}, "additionalProperties": false}),
		plannerTool("list_files", "列出工作区内某个目录的文件和子目录", map[string]any{"type": "object", "properties": map[string]any{"path": map[string]any{"type": "string", "description": "相对工作区的目录，默认 ."}}, "additionalProperties": false}),
		plannerTool("read_file", "读取工作区内的文本文件，最大 64 KiB", map[string]any{"type": "object", "properties": map[string]any{"path": map[string]any{"type": "string"}}, "required": []string{"path"}, "additionalProperties": false}),
		plannerTool("search_files", "按正则表达式搜索工作区文本，返回文件、行号和内容", map[string]any{"type": "object", "properties": map[string]any{"pattern": map[string]any{"type": "string"}, "path": map[string]any{"type": "string"}}, "required": []string{"pattern"}, "additionalProperties": false}),
	}
	if !options.ReadOnly {
		definitions = append(definitions, plannerTool("write_file", "在工作区写入文本文件；每次调用都需要用户明确批准", map[string]any{"type": "object", "properties": map[string]any{"path": map[string]any{"type": "string"}, "content": map[string]any{"type": "string"}}, "required": []string{"path", "content"}, "additionalProperties": false}))
	}
	return definitions
}

func plannerTool(name, description string, parameters map[string]any) map[string]any {
	return map[string]any{"type": "function", "function": map[string]any{"name": name, "description": description, "parameters": parameters}}
}

func (p *PlannerService) executeTool(ctx context.Context, root string, state *plannerState, call provider.ToolCall, options PlannerOptions) (string, error) {
	var input struct {
		Path    string `json:"path"`
		Pattern string `json:"pattern"`
		Content string `json:"content"`
	}
	arguments := strings.TrimSpace(call.Function.Arguments)
	if arguments == "" {
		arguments = "{}"
	}
	if len(arguments) > 512<<10 || json.Unmarshal([]byte(arguments), &input) != nil {
		return "工具参数不是有效的 JSON 对象，请修正后重试。", nil
	}
	if !options.Tools {
		return "当前规划未开放工具，调用已被拒绝。", nil
	}
	if call.Function.Name != "write_file" {
		result, err := plannerReadOnlyTool(ctx, root, call.Function.Name, input.Path, input.Pattern)
		if err != nil {
			return "工具未执行：" + err.Error(), nil
		}
		return result, ctx.Err()
	}
	if options.ReadOnly {
		return "当前规划预设是只读模式，写入已被拒绝。", nil
	}
	if len(input.Content) > 256<<10 {
		return "写入内容超过 256 KiB，未执行。", nil
	}
	if _, err := plannerPath(root, input.Path, true); err != nil {
		return "写入已拒绝：" + err.Error(), nil
	}
	approval := &PlannerApproval{ID: security.Random()[:24], Title: "write_file · " + input.Path, Detail: boundedPlannerText(arguments, 8000)}
	decision := make(chan bool, 1)
	state.mu.Lock()
	if state.cancel == nil || state.stopped || ctx.Err() != nil {
		state.mu.Unlock()
		return "", context.Canceled
	}
	state.approve = decision
	state.thread.Approval = approval
	if err := p.save(ctx, &state.thread); err != nil {
		state.mu.Unlock()
		return "", err
	}
	p.publishLocked(state)
	state.mu.Unlock()
	allowed := false
	select {
	case allowed = <-decision:
	case <-ctx.Done():
		return "", ctx.Err()
	}
	state.mu.Lock()
	defer state.mu.Unlock()
	if err := ctx.Err(); err != nil {
		return "工具调用已取消，未执行。", err
	}
	state.approve = nil
	state.thread.Approval = nil
	if !allowed {
		return "用户拒绝了这次写入，未执行。", nil
	}
	// Re-validate and then write through an os.Root: the kernel-level root
	// constraint is the actual guarantee, so a symlink created between the check
	// and the write still cannot escape the workspace. Nothing below races a
	// concurrent attacker; it only removes the check-then-use gap.
	if err := plannerWriteWithinRoot(root, input.Path, []byte(input.Content)); err != nil {
		return "写入失败：" + err.Error(), nil
	}
	return fmt.Sprintf("已按用户批准写入 %s（%d 字节）。", input.Path, len(input.Content)), ctx.Err()
}

func (p *PlannerService) approveTool(state *plannerState, approvalID string, allow bool) (PlannerThread, error) {
	state.mu.Lock()
	approval := state.thread.Approval
	decision := state.approve
	if state.stopped || approval == nil || decision == nil || approvalID != "" && approval.ID != approvalID {
		state.mu.Unlock()
		return PlannerThread{}, errors.New("没有匹配的待审批工具，请刷新规划线程")
	}
	state.thread.Approval = nil
	if err := p.save(context.Background(), &state.thread); err != nil {
		state.thread.Approval = approval
		state.mu.Unlock()
		return PlannerThread{}, err
	}
	thread := p.publishLocked(state)
	state.mu.Unlock()
	decision <- allow
	return thread, nil
}
