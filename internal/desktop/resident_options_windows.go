//go:build windows

package desktop

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"runtime/debug"
	"strings"

	"enhancedkimi/internal/platform"
	"golang.org/x/sys/windows"
)

// The existing windows-auto-attach file remains the sole login authorization.
// Never serialize AttachConfig: it also carries transient pairing data.
type residentRegistration struct {
	Version int    `json:"version"`
	Core    string `json:"core"`
	Home    string `json:"home"`
	Profile string `json:"profile"`
	Mode    string `json:"mode"`
}

func registrationFor(c AttachConfig, mode string) residentRegistration {
	return residentRegistration{3, c.Executable, c.KimiHome, c.Profile, mode}
}

func readRegistration(dir string) (residentRegistration, bool) {
	var r residentRegistration
	if dir == "" {
		return r, false
	}
	b, err := os.ReadFile(windowsAutoAttachMarker(dir))
	if err != nil || json.Unmarshal(b, &r) != nil || r.Version != 3 || (r.Mode != "login" && r.Mode != "recover") || !filepath.IsAbs(r.Core) || r.Home == "" {
		return residentRegistration{}, false
	}
	return r, true
}

func (r residentRegistration) matches(c AttachConfig) bool {
	return strings.EqualFold(r.Core, c.Executable) && strings.EqualFold(r.Home, c.KimiHome) && strings.EqualFold(r.Profile, c.Profile)
}

func registeredFor(c AttachConfig) bool {
	r, ok := readRegistration(c.DataDir)
	return ok && r.matches(c)
}

func residentScriptBytes(c AttachConfig, mode string) ([]byte, error) {
	dir, err := filepath.Abs(c.DataDir)
	if err != nil {
		return nil, err
	}
	args := []string{c.Executable, "--resident", "--resident-task", mode, "--data-dir", dir, "--kimi-home", c.KimiHome}
	if c.Profile != "" {
		args = append(args, "--host-profile", c.Profile)
	}
	return EncodeWindowsVBScript(renderWindowsVBScript(args, true))
}

func registeredScriptMatches(c AttachConfig, mode string) bool {
	actual, err := os.ReadFile(windowsResidentScript(c.DataDir))
	if err != nil {
		return false
	}
	expected, err := residentScriptBytes(c, mode)
	return err == nil && bytes.Equal(actual, expected)
}

// A console stop pauses retries only for this Windows logon. A fresh logon
// receives a different logon SID, even when the session number is reused.
func logonID() (string, error) {
	groups, err := windows.GetCurrentProcessToken().GetTokenGroups()
	if err != nil {
		return "", err
	}
	for _, group := range groups.AllGroups() {
		if group.Attributes&windows.SE_GROUP_LOGON_ID == windows.SE_GROUP_LOGON_ID {
			if id := group.Sid.String(); id != "" {
				return id, nil
			}
		}
	}
	return "", errors.New("无法识别 Windows 登录会话")
}

func pausePath(dir string) string { return filepath.Join(dir, "windows-resident-paused") }

func PauseResident(c AttachConfig) error {
	if !registeredFor(c) {
		return nil
	}
	id, err := logonID()
	if err != nil {
		return err
	}
	return platform.AtomicPrivateFile(pausePath(c.DataDir), []byte(id))
}

func ResidentTaskAllowed(c AttachConfig, mode string) bool {
	r, ok := readRegistration(c.DataDir)
	if !ok || !r.matches(c) || mode != r.Mode {
		return false
	}
	paused, err := os.ReadFile(pausePath(c.DataDir))
	if errors.Is(err, os.ErrNotExist) {
		return true
	}
	if err != nil {
		return false
	}
	id, err := logonID()
	return err == nil && id != string(paused)
}

func removeIfPresent(path string) error {
	err := os.Remove(path)
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	return err
}

const softTarget = 768 << 20

var inheritedMemoryLimit = debug.SetMemoryLimit(-1)

func memoryOffPath(dir string) string { return filepath.Join(dir, "windows-memory-protection-off") }
func memoryProtection(dir string) bool {
	_, err := os.Stat(memoryOffPath(dir))
	return errors.Is(err, os.ErrNotExist)
}
func applyMemoryProtection(on bool) {
	limit := inheritedMemoryLimit
	if on {
		limit = min(limit, softTarget)
	}
	debug.SetMemoryLimit(limit)
}

// Called only by the owning core, never by a competing scheduled check.
func StartResidentOptions(c AttachConfig) error {
	applyMemoryProtection(memoryProtection(c.DataDir))
	if registeredFor(c) {
		return removeIfPresent(pausePath(c.DataDir))
	}
	return nil
}

func residentStatus(c AttachConfig, agent *LaunchAgentState) map[string]any {
	r, ok := readRegistration(c.DataDir)
	ready := ok && r.matches(c) && registeredScriptMatches(c, r.Mode)
	if agent.Enabled && !ready {
		agent.NeedsMigration = true
	}
	return map[string]any{"configured": ready, "recovery": ready && r.Mode == "recover", "memory": memoryProtection(c.DataDir), "daily": c.Profile == ""}
}

// A settings-only request can never register an inactive profile, promote an
// isolated profile to daily or transfer an existing task to another binary.
func changeResidentOption(c AttachConfig, input map[string]any) (map[string]any, error) {
	on, ok := input["enabled"].(bool)
	if !ok || c.DataDir == "" || len(input) != 2 {
		return nil, errors.New("后台选项参数无效")
	}
	switch input["residentOption"] {
	case "memory":
		path := memoryOffPath(c.DataDir)
		var err error
		if on {
			err = removeIfPresent(path)
		} else {
			err = platform.AtomicPrivateFile(path, []byte("off\n"))
		}
		if err != nil || memoryProtection(c.DataDir) != on {
			return nil, errors.Join(errors.New("无法保存内存保护设置"), err)
		}
		applyMemoryProtection(on)
	case "recovery":
		r, ok := readRegistration(c.DataDir)
		if !ok || !r.matches(c) || !registeredScriptMatches(c, r.Mode) {
			return nil, errors.New("自动接入已关闭或来自其他版本，请刷新并重新开启自动接入")
		}
		mode := "login"
		if on {
			mode = "recover"
		}
		if r.Mode != mode {
			if _, err := configureResident(c, mode, r.Mode); err != nil {
				return nil, err
			}
		}
	default:
		return nil, errors.New("未知后台选项")
	}
	state := autoAttachStatusPlatform(c.DataDir)
	options := residentStatus(c, &state)
	return map[string]any{"agent": state, "windowsResident": options}, nil
}

func installWindowsResident(c AttachConfig) (LaunchAgentState, error) {
	if windowsAutoAttachEnabled(c.DataDir) {
		if r, ok := readRegistration(c.DataDir); ok && r.matches(c) && registeredScriptMatches(c, r.Mode) {
			return autoAttachStatusPlatform(c.DataDir), nil
		}
		return LaunchAgentState{}, errors.New("请先关闭旧版自动接入，再用本地修改版开启")
	}
	return configureResident(c, "recover", "")
}

func configureResident(c AttachConfig, mode, previous string) (LaunchAgentState, error) {
	if c.DataDir == "" || c.KimiHome == "" || !filepath.IsAbs(c.Executable) {
		return LaunchAgentState{}, errors.New("后台接入缺少增强核心或 Kimi Code 数据目录")
	}
	dir, err := filepath.Abs(c.DataDir)
	if err != nil {
		return LaunchAgentState{}, err
	}
	c.DataDir = dir
	marker, script := windowsAutoAttachMarker(dir), windowsResidentScript(dir)
	prior, err := os.ReadFile(script)
	existed := err == nil
	if err != nil && !errors.Is(err, os.ErrNotExist) {
		return LaunchAgentState{}, err
	}
	if previous == "" && existed {
		return LaunchAgentState{}, errors.New("检测到残留的后台接入脚本，请先核对旧版接入状态")
	}
	restore := func() error {
		if existed {
			return platform.AtomicPrivateFile(script, prior)
		}
		return removeIfPresent(script)
	}
	data, err := residentScriptBytes(c, mode)
	if err != nil {
		return LaunchAgentState{}, err
	}
	encoded, err := json.Marshal(registrationFor(c, mode))
	if err != nil {
		return LaunchAgentState{}, err
	}
	if err = platform.AtomicPrivateFile(script, data); err != nil {
		return LaunchAgentState{}, err
	}
	if !registeredScriptMatches(c, mode) {
		return LaunchAgentState{}, errors.Join(errors.New("启动脚本回读失败"), restore())
	}
	if err = windowsResidentTask(c, mode, previous); err != nil {
		return LaunchAgentState{}, errors.Join(fmt.Errorf("无法设置 KimiCode+ 登录任务，请检查任务计划程序和旧版接入状态：%w", err), restore())
	}
	if err = platform.AtomicPrivateFile(marker, encoded); err != nil {
		return LaunchAgentState{}, errors.Join(err, restore(), windowsResidentTask(c, previous, mode))
	}
	return LaunchAgentState{Enabled: true, Path: marker}, nil
}
