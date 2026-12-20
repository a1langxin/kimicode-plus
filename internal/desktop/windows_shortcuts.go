package desktop

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"

	"enhancedkimi/internal/platform"
)

const windowsShortcutManifestName = "manifest.json"

// WindowsShortcutInfo describes an existing .lnk shortcut discovered on Windows.
type WindowsShortcutInfo struct {
	Path             string `json:"path"`
	TargetPath       string `json:"targetPath"`
	Arguments        string `json:"arguments"`
	WorkingDirectory string `json:"workingDirectory"`
	IconLocation     string `json:"iconLocation"`
	Location         string `json:"location"` // "start_menu" | "desktop"
	Elevated         bool   `json:"elevated,omitempty"`
}

// WindowsShortcutBackup records one backed-up original Kimi Code .lnk shortcut.
type WindowsShortcutBackup struct {
	OriginalPath    string `json:"originalPath"`
	BackupPath      string `json:"backupPath"`
	SHA256          string `json:"sha256"`
	OriginalTarget  string `json:"originalTarget"`
	OriginalArgs    string `json:"originalArgs"`
	OriginalWorkDir string `json:"originalWorkDir"`
	OriginalIcon    string `json:"originalIcon"`
	Location        string `json:"location"`
}

// WindowsShortcutManifest tracks the fixed launcher and every backed-up shortcut
// so one-click restore can put every Start Menu / Desktop shortcut back verbatim.
type WindowsShortcutManifest struct {
	Version        int                     `json:"version"`
	Enabled        bool                    `json:"enabled"`
	LauncherScript string                  `json:"launcherScript"`
	Executable     string                  `json:"executable"`
	KimiExecutable string                  `json:"kimiExecutable"`
	KimiHome       string                  `json:"kimiHome,omitempty"`
	DebugPort      int                     `json:"debugPort,omitempty"`
	UpdatedAt      string                  `json:"updatedAt"`
	Entries        []WindowsShortcutBackup `json:"entries"`
}

// WindowsShortcutBackend abstracts reading and retargeting Windows .lnk files.
// On Windows this delegates to WScript.Shell via PowerShell; tests inject a fake.
type WindowsShortcutBackend interface {
	ListKimiShortcuts(kimiExecutable string) ([]WindowsShortcutInfo, error)
	RetargetShortcut(lnkPath, targetPath, arguments, workingDir, iconLocation string) error
}

type WindowsShortcutStateBackend interface {
	// ShortcutStillManaged reports whether the shortcut still points at the
	// launcher shim under this data directory. Comparing the full script path
	// prevents one data directory from restoring or retaking another's shortcut.
	ShortcutStillManaged(lnkPath, scriptPath string) (bool, error)
}

func windowsShortcutBackupDir(dataDir string) string {
	return filepath.Join(dataDir, "shortcut-backups")
}

func windowsShortcutManifestPath(dataDir string) string {
	return filepath.Join(windowsShortcutBackupDir(dataDir), windowsShortcutManifestName)
}

// ReadWindowsShortcutManifest loads the saved shortcut backup manifest, if any.
func ReadWindowsShortcutManifest(dataDir string) (*WindowsShortcutManifest, error) {
	if strings.TrimSpace(dataDir) == "" {
		return nil, nil
	}
	raw, err := os.ReadFile(windowsShortcutManifestPath(dataDir))
	if err != nil {
		if errors.Is(err, os.ErrNotExist) {
			return nil, nil
		}
		return nil, err
	}
	var manifest WindowsShortcutManifest
	if err := json.Unmarshal(raw, &manifest); err != nil {
		return nil, err
	}
	return &manifest, nil
}

func sha256Hex(data []byte) string {
	sum := sha256.Sum256(data)
	return hex.EncodeToString(sum[:])
}

// InstallWindowsLauncherAndShortcuts writes the fixed-path launcher shim,
// backs up every discovered Start Menu / Desktop Kimi Code .lnk shortcut with
// SHA-256 verification before mutating anything, and retargets them to launch
// Kimi Code through the enhanced launcher. If retargeting fails partway through,
// attempted shortcuts are restored to their state before this installation.
func InstallWindowsLauncherAndShortcuts(
	cfg WindowsLauncherConfig,
	backend WindowsShortcutBackend,
) (LaunchAgentState, *WindowsShortcutManifest, error) {
	if strings.TrimSpace(cfg.DataDir) == "" {
		return LaunchAgentState{}, nil, errors.New("缺少增强数据目录，无法安装 Windows 启动器")
	}
	if strings.TrimSpace(cfg.Executable) == "" {
		return LaunchAgentState{}, nil, errors.New("缺少增强核心可执行文件路径，无法安装 Windows 启动器")
	}
	if !cfg.AllowDailyInstance {
		return LaunchAgentState{}, nil, ErrConsentRequired
	}
	if backend == nil {
		return LaunchAgentState{}, nil, errors.New("当前平台不支持修改 Windows 快捷方式")
	}
	launcherDir, scriptPath, configPath, _ := WindowsLauncherPaths(cfg.DataDir)
	if err := os.MkdirAll(launcherDir, 0o700); err != nil {
		return LaunchAgentState{}, nil, fmt.Errorf("无法创建启动器目录：%w", err)
	}
	script, err := RenderWindowsLauncherVBS(cfg.Executable, cfg.DataDir, cfg.KimiHome, cfg.DebugPort)
	if err != nil {
		return LaunchAgentState{}, nil, err
	}
	encodedScript, err := EncodeWindowsVBScript(script)
	if err != nil {
		return LaunchAgentState{}, nil, err
	}
	if err := platform.AtomicPrivateFile(scriptPath, encodedScript); err != nil {
		return LaunchAgentState{}, nil, fmt.Errorf("无法写入 Windows 启动器脚本：%w", err)
	}
	cfg.UpdatedAt = time.Now().UTC().Format(time.RFC3339)
	cfgBytes, err := json.MarshalIndent(cfg, "", "  ")
	if err != nil {
		return LaunchAgentState{}, nil, err
	}
	if err := platform.AtomicPrivateFile(configPath, append(cfgBytes, '\n')); err != nil {
		return LaunchAgentState{}, nil, fmt.Errorf("无法写入 Windows 启动器配置：%w", err)
	}

	shortcuts, err := backend.ListKimiShortcuts(cfg.KimiExecutable)
	if err != nil {
		return LaunchAgentState{Path: scriptPath}, nil, fmt.Errorf("无法扫描 Kimi Code 快捷方式：%w", err)
	}

	backupDir := windowsShortcutBackupDir(cfg.DataDir)
	if err := os.MkdirAll(backupDir, 0o700); err != nil {
		return LaunchAgentState{Path: scriptPath}, nil, fmt.Errorf("无法创建快捷方式备份目录：%w", err)
	}

	existingManifest, _ := ReadWindowsShortcutManifest(cfg.DataDir)
	preexistingActive := existingManifest != nil && existingManifest.Enabled
	existingByPath := map[string]WindowsShortcutBackup{}
	if existingManifest != nil {
		for _, entry := range existingManifest.Entries {
			existingByPath[strings.ToLower(cleanWindowsPath(entry.OriginalPath))] = entry
		}
	}

	wscriptArgs := fmt.Sprintf(`//B //Nologo "%s"`, scriptPath)
	entries := make([]WindowsShortcutBackup, 0, len(shortcuts))
	for _, sc := range shortcuts {
		raw, err := os.ReadFile(sc.Path)
		if err != nil {
			return LaunchAgentState{Path: scriptPath}, nil, fmt.Errorf("备份快捷方式 %s 失败：%w", sc.Path, err)
		}
		managed := windowsShortcutManagedBytes(raw, scriptPath)
		if stateBackend, ok := backend.(WindowsShortcutStateBackend); ok {
			stateManaged, stateErr := stateBackend.ShortcutStillManaged(sc.Path, scriptPath)
			if stateErr != nil {
				return LaunchAgentState{Path: scriptPath}, nil, fmt.Errorf("无法确认快捷方式 %s 是否仍由本启动器接管：%w", sc.Path, stateErr)
			}
			managed = managed || stateManaged
		}
		if managed {
			preexistingActive = true
			prev := existingByPath[strings.ToLower(cleanWindowsPath(sc.Path))]
			if prevRaw, readErr := os.ReadFile(prev.BackupPath); readErr == nil && sha256Hex(prevRaw) == prev.SHA256 {
				// A user may have re-enabled "Run as administrator" on a
				// shortcut after takeover; the live lnk bytes decide.
				if windowsShortcutElevatedBytes(raw) || sc.Elevated {
					return LaunchAgentState{Path: scriptPath}, nil, fmt.Errorf("快捷方式 %s 被设置为以管理员身份运行；请先取消提权后再接管，避免增强核心权限被静默提升", sc.Path)
				}
				entries = append(entries, prev)
				continue
			}
			return LaunchAgentState{Path: scriptPath}, nil, fmt.Errorf("快捷方式 %s 已被某个增强数据目录的启动器接管，而本目录没有它的原始备份；请先在原数据目录执行 attach --uninstall，或手动恢复该快捷方式后再接管，拒绝覆盖", sc.Path)
		}
		if windowsShortcutHasLauncherShim(raw) {
			return LaunchAgentState{Path: scriptPath}, nil, fmt.Errorf("快捷方式 %s 已被其他增强数据目录的启动器接管，拒绝跨目录覆盖；请先在原数据目录执行 attach --uninstall，或手动恢复该快捷方式后再接管", sc.Path)
		}
		key := strings.ToLower(cleanWindowsPath(sc.Path))
		if prev, ok := existingByPath[key]; ok {
			// Preserve the original unmodified backup on re-install.
			if prevRaw, readErr := os.ReadFile(prev.BackupPath); readErr == nil && sha256Hex(prevRaw) == prev.SHA256 {
				if windowsShortcutElevatedBytes(raw) || sc.Elevated {
					return LaunchAgentState{Path: scriptPath}, nil, fmt.Errorf("快捷方式 %s 被设置为以管理员身份运行；请先取消提权后再接管，避免增强核心权限被静默提升", sc.Path)
				}
				entries = append(entries, prev)
				continue
			}
		}
		if windowsShortcutElevatedBytes(raw) || sc.Elevated {
			return LaunchAgentState{Path: scriptPath}, nil, fmt.Errorf("快捷方式 %s 被设置为以管理员身份运行；请先取消提权后再接管，避免增强核心权限被静默提升", sc.Path)
		}
		digest := sha256Hex(raw)
		backupName := fmt.Sprintf("%s-%s", digest[:12], filepath.Base(sc.Path))
		backupPath := filepath.Join(backupDir, backupName)
		if err := platform.AtomicPrivateFile(backupPath, raw); err != nil {
			return LaunchAgentState{Path: scriptPath}, nil, fmt.Errorf("写入快捷方式备份失败：%w", err)
		}
		entries = append(entries, WindowsShortcutBackup{
			OriginalPath:    sc.Path,
			BackupPath:      backupPath,
			SHA256:          digest,
			OriginalTarget:  sc.TargetPath,
			OriginalArgs:    sc.Arguments,
			OriginalWorkDir: sc.WorkingDirectory,
			OriginalIcon:    sc.IconLocation,
			Location:        sc.Location,
		})
	}

	manifest := &WindowsShortcutManifest{
		Version:        1,
		Enabled:        true,
		LauncherScript: scriptPath,
		Executable:     cfg.Executable,
		KimiExecutable: cfg.KimiExecutable,
		KimiHome:       cfg.KimiHome,
		DebugPort:      cfg.DebugPort,
		UpdatedAt:      time.Now().UTC().Format(time.RFC3339),
		Entries:        entries,
	}
	if err := windowsShortcutWriteManifest(cfg.DataDir, manifest); err != nil {
		return LaunchAgentState{Path: scriptPath}, nil, fmt.Errorf("写入快捷方式备份清单失败：%w", err)
	}

	// Retarget each shortcut to wscript.exe invoking the fixed-path .vbs shim,
	// preserving Kimi Code's original icon. Roll back any modified shortcuts on error.
	// The wscript lookup happens after every cheap validation: it is the last
	// dependency the retarget step needs.
	wscriptTarget, err := windowsScriptHostPath()
	if err != nil {
		return failWindowsShortcutInstall(cfg.DataDir, scriptPath, manifest, err, nil, preexistingActive)
	}
	attempted := make([]windowsShortcutRollbackTarget, 0, len(entries))
	for _, entry := range entries {
		priorRaw, readErr := os.ReadFile(entry.OriginalPath)
		if readErr != nil {
			return failWindowsShortcutInstall(
				cfg.DataDir,
				scriptPath,
				manifest,
				fmt.Errorf("读取快捷方式 %s 安装前内容失败：%w", entry.OriginalPath, readErr),
				attempted,
				preexistingActive,
			)
		}
		if windowsShortcutManagedBytes(priorRaw, scriptPath) {
			preexistingActive = true
		}
		attempted = append(attempted, windowsShortcutRollbackTarget{backup: entry, priorRaw: priorRaw})
		icon := entry.OriginalIcon
		if strings.TrimSpace(icon) == "" && strings.TrimSpace(entry.OriginalTarget) != "" {
			icon = entry.OriginalTarget + ",0"
		}
		workDir := entry.OriginalWorkDir
		if strings.TrimSpace(workDir) == "" && strings.TrimSpace(entry.OriginalTarget) != "" {
			workDir = filepath.Dir(entry.OriginalTarget)
		}
		if err := backend.RetargetShortcut(entry.OriginalPath, wscriptTarget, wscriptArgs, workDir, icon); err != nil {
			return failWindowsShortcutInstall(
				cfg.DataDir,
				scriptPath,
				manifest,
				fmt.Errorf("更新快捷方式 %s 失败：%w", entry.OriginalPath, err),
				attempted,
				preexistingActive,
			)
		}
	}

	return LaunchAgentState{
		Enabled:       true,
		Path:          scriptPath,
		ShortcutCount: len(entries),
		BackupDir:     backupDir,
	}, manifest, nil
}

func writeFileDirect(path string, data []byte) error {
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return err
	}
	return platform.AtomicPrivateFile(path, data)
}

// Test seams for shortcut persistence and rollback failure paths.
var (
	windowsShortcutWriteFile     = writeFileDirect
	windowsShortcutWriteManifest = writeWindowsShortcutManifest
	windowsShortcutRemoveScript  = removeWindowsShortcutScript
)

func writeWindowsShortcutManifest(dataDir string, manifest *WindowsShortcutManifest) error {
	encoded, err := json.MarshalIndent(manifest, "", "  ")
	if err != nil {
		return err
	}
	return platform.AtomicPrivateFile(windowsShortcutManifestPath(dataDir), append(encoded, '\n'))
}

func removeWindowsShortcutScript(path string) error {
	return platform.RetryFileOperation(func() error {
		if err := os.Remove(path); err != nil && !errors.Is(err, os.ErrNotExist) {
			return err
		}
		return nil
	})
}

// RestoreWindowsShortcuts restores every backed-up Start Menu / Desktop .lnk
// shortcut verbatim after verifying each backup's SHA-256 digest.
func RestoreWindowsShortcuts(dataDir string) (LaunchAgentState, int, error) {
	return restoreWindowsShortcuts(dataDir, nil)
}

func restoreWindowsShortcuts(dataDir string, backend WindowsShortcutBackend) (LaunchAgentState, int, error) {
	if strings.TrimSpace(dataDir) == "" {
		return LaunchAgentState{}, 0, errors.New("缺少增强数据目录，无法恢复快捷方式")
	}
	_, scriptPath, _, _ := WindowsLauncherPaths(dataDir)
	manifest, err := ReadWindowsShortcutManifest(dataDir)
	if err != nil {
		return LaunchAgentState{Path: scriptPath}, 0, fmt.Errorf("无法读取快捷方式备份清单：%w", err)
	}
	if manifest == nil {
		if err := windowsShortcutRemoveScript(scriptPath); err != nil {
			return LaunchAgentState{Path: scriptPath, Error: err.Error()}, 0, fmt.Errorf("清除 Windows 启动器脚本失败：%w", err)
		}
		return LaunchAgentState{Enabled: false, Path: scriptPath}, 0, nil
	}
	restored := 0
	for _, entry := range manifest.Entries {
		raw, err := os.ReadFile(entry.BackupPath)
		if err != nil {
			return LaunchAgentState{Path: scriptPath, Error: err.Error()}, restored, fmt.Errorf("无法读取快捷方式备份 %s：%w", entry.BackupPath, err)
		}
		if strings.TrimSpace(entry.SHA256) == "" || sha256Hex(raw) != entry.SHA256 {
			return LaunchAgentState{Path: scriptPath}, restored, fmt.Errorf("快捷方式备份校验和缺失或不匹配，拒绝覆盖 %s", entry.OriginalPath)
		}
		current, curErr := os.ReadFile(entry.OriginalPath)
		if curErr != nil && !errors.Is(curErr, os.ErrNotExist) {
			return LaunchAgentState{Path: scriptPath, Error: curErr.Error()}, restored, fmt.Errorf("无法读取当前快捷方式 %s：%w", entry.OriginalPath, curErr)
		}
		if curErr == nil {
			if stateBackend, ok := backend.(WindowsShortcutStateBackend); ok {
				managed, stateErr := stateBackend.ShortcutStillManaged(entry.OriginalPath, scriptPath)
				if stateErr != nil {
					return LaunchAgentState{Path: scriptPath, Error: stateErr.Error()}, restored, fmt.Errorf("无法确认快捷方式 %s 是否仍由本数据目录启动器接管：%w", entry.OriginalPath, stateErr)
				}
				if !managed {
					continue
				}
			} else if !windowsShortcutManagedBytes(current, scriptPath) {
				// 无可用后端时的安全缺省：只认指向本数据目录启动脚本的入口。
				// 其他目录接管或外部改写的快捷方式跳过；缺失文件仍按恢复
				// 已校验原始备份处理。
				continue
			}
		}
		// 优先写回已通过 SHA-256 校验的原始备份字节：字段重写会丢失
		// RunAsUser 位与未知扩展数据块，不是逐字恢复。
		if err := windowsShortcutWriteFile(entry.OriginalPath, raw); err != nil {
			return LaunchAgentState{Path: scriptPath}, restored, fmt.Errorf("恢复快捷方式 %s 失败：%w", entry.OriginalPath, err)
		}
		restored++
	}
	manifest.Enabled = false
	manifest.UpdatedAt = time.Now().UTC().Format(time.RFC3339)
	if err := windowsShortcutWriteManifest(dataDir, manifest); err != nil {
		return LaunchAgentState{
			Enabled:       true,
			Path:          scriptPath,
			Error:         err.Error(),
			ShortcutCount: restored,
			BackupDir:     windowsShortcutBackupDir(dataDir),
		}, restored, fmt.Errorf("快捷方式已恢复，但更新快捷方式备份清单失败：%w", err)
	}
	state := LaunchAgentState{
		Enabled:       false,
		Path:          scriptPath,
		ShortcutCount: restored,
		BackupDir:     windowsShortcutBackupDir(dataDir),
	}
	if err := windowsShortcutRemoveScript(scriptPath); err != nil {
		state.Error = err.Error()
		return state, restored, fmt.Errorf("更新快捷方式清单后清除启动脚本失败：%w", err)
	}
	return state, restored, nil
}

// WindowsLauncherStatus reports whether the Windows fixed-path launcher and
// shortcut takeover are currently active.
func WindowsLauncherStatus(dataDir string) LaunchAgentState {
	if strings.TrimSpace(dataDir) == "" {
		return LaunchAgentState{}
	}
	_, scriptPath, _, _ := WindowsLauncherPaths(dataDir)
	manifest, err := ReadWindowsShortcutManifest(dataDir)
	if err != nil {
		return LaunchAgentState{Path: scriptPath, Error: err.Error()}
	}
	_, scriptErr := os.Stat(scriptPath)
	scriptExists := scriptErr == nil
	if manifest == nil {
		return LaunchAgentState{Enabled: false, Path: scriptPath}
	}
	state := LaunchAgentState{
		Enabled:       manifest.Enabled && scriptExists,
		Path:          scriptPath,
		ShortcutCount: len(manifest.Entries),
		BackupDir:     windowsShortcutBackupDir(dataDir),
	}
	if manifest.Enabled && !scriptExists {
		state.Enabled = false
		state.NeedsMigration = true
		state.Note = "检测到旧版快捷方式接管记录，但启动脚本缺失；可恢复原快捷方式后重新安装"
	}
	return state
}
