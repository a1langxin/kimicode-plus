package desktop

import (
	"context"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
)

func (s *NativeService) createSession(ctx context.Context, input map[string]any) (NativeSession, error) {
	cwd := stringInput(input, "cwd")
	if cwd == "" {
		cwd = s.cwd
	}
	body := map[string]any{"metadata": map[string]any{"cwd": cwd}}
	if title := stringInput(input, "title"); title != "" {
		body["title"] = title
	}
	raw, err := s.kap.Request(ctx, http.MethodPost, "/sessions", body)
	if err != nil {
		return NativeSession{}, err
	}
	s.wakeAutomation()
	return mapNativeSession(raw)
}

const promptReplayWindow = 2 * time.Minute
const inlineImageLimit = 1 << 20

type promptKey struct {
	sessionID string
	messageID string
}

type promptReceipt struct {
	digest  [sha256.Size]byte
	done    chan struct{}
	expires time.Time
	err     error
}

func (s *NativeService) sendSessionPrompt(ctx context.Context, input map[string]any) (any, error) {
	id := stringInput(input, "id")
	result := map[string]any{"sessionId": id}
	value, keyed := input["clientMessageId"]
	if !keyed {
		_, err := s.sendPrompt(ctx, input)
		return result, err
	}
	messageID, valid := value.(string)
	if !valid || strings.TrimSpace(messageID) == "" || len(messageID) > 128 {
		return nil, errors.New("消息去重标识无效")
	}
	encoded, err := json.Marshal(input)
	if err != nil {
		return nil, err
	}
	key := promptKey{sessionID: id, messageID: messageID}
	digest := sha256.Sum256(encoded)
	entry := &promptReceipt{digest: digest, done: make(chan struct{})}
	now := time.Now()
	s.promptMu.Lock()
	for candidate, receipt := range s.prompts {
		if !receipt.expires.IsZero() && !receipt.expires.After(now) {
			delete(s.prompts, candidate)
		}
	}
	if existing := s.prompts[key]; existing != nil {
		s.promptMu.Unlock()
		if existing.digest != digest {
			return nil, errors.New("同一消息标识不能用于不同内容")
		}
		select {
		case <-existing.done:
			return result, existing.err
		case <-ctx.Done():
			return nil, ctx.Err()
		}
	}
	if len(s.prompts) >= 1024 {
		s.promptMu.Unlock()
		return nil, errors.New("近期消息过多，请稍后再试")
	}
	if s.prompts == nil {
		s.prompts = make(map[promptKey]*promptReceipt)
	}
	s.prompts[key] = entry
	s.promptMu.Unlock()

	_, err = s.sendPrompt(ctx, input)
	var transport *kapTransportError
	var native *NativeError
	uncertain := errors.As(err, &transport) && transport.sent || errors.As(err, &native) && native.Status >= 500
	s.promptMu.Lock()
	entry.err = err
	if err == nil || uncertain {
		entry.expires = time.Now().Add(promptReplayWindow)
	} else {
		delete(s.prompts, key)
	}
	close(entry.done)
	s.promptMu.Unlock()
	return result, err
}

func inlineImagePart(value map[string]any, remaining int) (map[string]any, int, error) {
	data := stringInput(value, "data")
	mediaType := stringInput(value, "mediaType")
	switch mediaType {
	case "image/png", "image/jpeg", "image/gif", "image/webp", "image/bmp":
	default:
		return nil, 0, errors.New("附件图片格式不受支持")
	}
	if data == "" || len(data) > base64.StdEncoding.EncodedLen(remaining) {
		return nil, 0, errors.New("剪贴板图片合计不能超过 1 MiB，请保存为文件后添加")
	}
	decoded, err := base64.StdEncoding.Strict().DecodeString(data)
	if err != nil || len(decoded) > remaining || http.DetectContentType(decoded) != mediaType {
		return nil, 0, errors.New("附件图片内容无效或超过大小限制")
	}
	name := stringInput(value, "name")
	if name == "" || len(name) > 255 || strings.ContainsAny(name, "/\\") {
		return nil, 0, errors.New("附件文件名无效")
	}
	part := map[string]any{"type": "image", "name": name, "source": map[string]string{"kind": "base64", "media_type": mediaType, "data": data}}
	return part, len(decoded), nil
}

func (s *NativeService) sendPrompt(ctx context.Context, input map[string]any) (any, error) {
	id, text := stringInput(input, "id"), stringInput(input, "text")
	attachments, _ := input["attachments"].([]any)
	if id == "" || text == "" && len(attachments) == 0 {
		return nil, errors.New("会话 ID 和消息内容不能为空")
	}
	if len(attachments) > 16 {
		return nil, errors.New("一次最多添加 16 个附件")
	}
	content := []any{}
	if text != "" {
		content = append(content, map[string]string{"type": "text", "text": text})
	}
	remaining := inlineImageLimit
	for _, value := range attachments {
		if image, ok := value.(map[string]any); ok {
			part, size, err := inlineImagePart(image, remaining)
			if err != nil {
				return nil, err
			}
			remaining -= size
			content = append(content, part)
			continue
		}
		path, ok := value.(string)
		if !ok || !filepath.IsAbs(path) {
			return nil, errors.New("附件必须是本机文件的绝对路径")
		}
		info, err := os.Stat(path)
		if err != nil || !info.Mode().IsRegular() {
			return nil, errors.New("附件文件已不存在或无法读取")
		}
		kind := "file"
		switch strings.ToLower(filepath.Ext(path)) {
		case ".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp":
			kind = "image"
		case ".mp4", ".webm", ".mov":
			kind = "video"
		}
		part := map[string]any{"type": kind, "name": info.Name()}
		if kind == "file" {
			part["path"] = path
		} else {
			part["source"] = map[string]string{"kind": "path", "path": path}
		}
		content = append(content, part)
	}
	mode := stringInput(input, "mode")
	if mode == "" {
		mode = "normal"
	}
	if mode != "normal" && mode != "plan" && mode != "tower" && mode != "inherit" {
		return nil, errors.New("发送模式无效")
	}
	body := map[string]any{"content": content}
	if permission := stringInput(input, "permissionMode"); permission != "" {
		if permission != "manual" && permission != "auto" && permission != "yolo" {
			return nil, errors.New("权限模式无效")
		}
		body["permission_mode"] = permission
	}
	if mode != "inherit" {
		body["plan_mode"] = mode == "plan"
		body["tower_mode"] = mode == "tower"
	}
	if model := stringInput(input, "model"); model != "" {
		body["model"] = model
	}
	if thinking := stringInput(input, "thinking"); thinking != "" {
		body["thinking"] = thinking
	}
	sentAt := time.Now().UTC()
	s.touchSession(id)
	raw, err := s.kap.Request(ctx, http.MethodPost, "/sessions/"+id+"/prompts", body)
	if err == nil {
		s.noteUserMessage(ctx, id, sentAt)
		// The turn/prompt identity the official answer carries lets the relay
		// bind its continuation to the exact turn instead of guessing from the
		// transcript; passing it through costs nothing and keeps backward
		// compatibility for callers that ignore it.
		if ids := passthroughTurnIdentifier(raw); ids != nil {
			return ids, nil
		}
	}
	return rawAsAny(raw), err
}

// passthroughTurnIdentifier normalizes relay identities on a freshly decoded
// response. Preserve legacy fields such as the scheduler's user_message_id.
func passthroughTurnIdentifier(raw json.RawMessage) map[string]any {
	if len(raw) == 0 || string(raw) == "null" {
		return nil
	}
	var decoded map[string]any
	if err := json.Unmarshal(raw, &decoded); err != nil || decoded == nil {
		return nil
	}
	for _, field := range []struct{ canonical, alias string }{
		{"turnId", "turn_id"},
		{"promptId", "prompt_id"},
		{"requestId", "request_id"},
	} {
		if text := stringInput(decoded, field.canonical, field.alias); text != "" {
			decoded[field.canonical] = text
		}
	}
	return decoded
}

func (s *NativeService) handoff(ctx context.Context, input map[string]any) (map[string]any, error) {
	id := stringInput(input, "targetId")
	switch stringInput(input, "mode") {
	case "":
		if id == "" {
			input["mode"] = "plan"
		} else {
			input["mode"] = "inherit"
		}
	case "inherit":
		if id == "" {
			return nil, errors.New("仅已有会话可以保留原模式")
		}
	case "normal", "plan", "tower":
	default:
		return nil, errors.New("交接模式无效")
	}
	// The new session's working directory, model and title are chosen by the
	// caller. They only apply when this handoff creates the session: handing off
	// into an existing conversation must not silently move it to another
	// directory or switch its model out from under the user. `model` is validated
	// here and applied through the prompt below, which is where the official
	// client reads it.
	cwd, _, title, err := s.handoffNewSession(ctx, input)
	if err != nil {
		return nil, err
	}
	created := false
	if id == "" {
		session, createErr := s.createSession(ctx, map[string]any{"title": title, "cwd": cwd})
		if createErr != nil {
			return nil, createErr
		}
		id = session.ID
		created = true
	}
	input["id"] = id
	// A model in the prompt body is only meaningful for a session this call just
	// created; an existing target keeps whatever model it already uses. It is
	// applied on the first turn because that is where the official client reads
	// it, and it is dropped for an existing session for the same reason.
	if !created {
		delete(input, "model")
	}
	sent := map[string]any{"sessionId": id, "created": created}
	if sendValue, sendErr := s.sendPrompt(ctx, input); sendErr != nil {
		return nil, sendErr
	} else if ids, ok := sendValue.(map[string]any); ok && len(ids) > 0 {
		// Forward the turn identity the prompt send extracted; handoff.commit
		// callers get the same binding without a second transcript read.
		for key, value := range ids {
			sent[key] = value
		}
	}
	return sent, nil
}

// handoffNewSession validates what a handoff may choose for a new session. The
// directory must be an existing directory, the model must be in the official
// catalog, and the title is bounded; an existing target ignores all three, so a
// bad value is only an error when it would actually be used.
func (s *NativeService) handoffNewSession(ctx context.Context, input map[string]any) (cwd, model, title string, err error) {
	if stringInput(input, "targetId") != "" {
		return "", "", "", nil
	}
	title = stringInput(input, "title")
	if len([]rune(title)) > 120 {
		return "", "", "", errors.New("交接标题不超过 120 个字符")
	}
	cwd = stringInput(input, "cwd")
	model = stringInput(input, "model")
	if cwd == "" {
		cwd = s.cwd
	} else {
		if !filepath.IsAbs(cwd) {
			return "", "", "", errors.New("交接目录必须是绝对路径")
		}
		info, statErr := os.Stat(cwd)
		if statErr != nil || !info.IsDir() {
			return "", "", "", errors.New("交接目录不存在或不是目录")
		}
		cwd = filepath.Clean(cwd)
	}
	if model != "" {
		catalog, catalogErr := s.kap.Models(ctx)
		if catalogErr != nil {
			return "", "", "", errors.New("无法核对模型列表，请稍后重试")
		}
		known := false
		for _, item := range catalog {
			if item.ID == model {
				known = true
				break
			}
		}
		if !known {
			return "", "", "", errors.New("交接模型不在可用模型列表中")
		}
	}
	if title == "" {
		title = "规划交接"
	}
	return cwd, model, title, nil
}
