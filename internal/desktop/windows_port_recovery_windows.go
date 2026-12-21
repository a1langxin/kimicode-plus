package desktop

import (
	"context"
	"encoding/binary"
	"errors"
	"os"
	"strings"
	"syscall"
	"time"
	"unsafe"

	"golang.org/x/sys/windows"
)

var getExtendedTCPTable = windows.NewLazySystemDLL("iphlpapi.dll").NewProc("GetExtendedTcpTable")
var getLastInputInfo = windows.NewLazySystemDLL("user32.dll").NewProc("GetLastInputInfo")

func windowsLastInputTick() (uint32, error) {
	var input struct{ size, tick uint32 }
	input.size = uint32(unsafe.Sizeof(input))
	if ok, _, err := getLastInputInfo.Call(uintptr(unsafe.Pointer(&input))); ok == 0 {
		return 0, err
	}
	return input.tick, nil
}

func inspectorListenerPID(table []byte, port int) (int, error) {
	// MIB_TCPROW_OWNER_PID: six DWORDs; only addresses and ports use network byte order.
	const rowSize = 24
	if len(table) < 4 || uint64(binary.LittleEndian.Uint32(table)) > uint64((len(table)-4)/rowSize) {
		return 0, errors.New("无法核实端口监听记录")
	}
	pid := 0
	for i := range int(binary.LittleEndian.Uint32(table)) {
		row := table[4+i*rowSize:]
		addr := binary.BigEndian.Uint32(row[4:])
		if int(binary.BigEndian.Uint16(row[8:])) != port || (addr != 0x7f000001 && addr != 0) {
			continue
		}
		owner := int(binary.LittleEndian.Uint32(row[20:]))
		if owner <= 0 || pid != 0 && pid != owner {
			return 0, errors.New("端口监听进程不唯一")
		}
		pid = owner
	}
	return pid, nil
}

func windowsInspectorPID(ctx context.Context, port int) (int, error) {
	const tcpTableOwnerPIDListener = 3
	size := uint32(4096)
	for range 3 {
		if err := ctx.Err(); err != nil {
			return 0, err
		}
		buf := make([]byte, size)
		status, _, _ := getExtendedTCPTable.Call(uintptr(unsafe.Pointer(&buf[0])), uintptr(unsafe.Pointer(&size)), 0, windows.AF_INET, tcpTableOwnerPIDListener, 0)
		switch syscall.Errno(status) {
		case 0:
			return inspectorListenerPID(buf, port)
		case windows.ERROR_INSUFFICIENT_BUFFER:
			continue
		default:
			return 0, syscall.Errno(status)
		}
	}
	return 0, windows.ERROR_INSUFFICIENT_BUFFER
}

func windowsInspectorOccupied(ctx context.Context) bool {
	pid, err := windowsInspectorPID(ctx, InspectorPort)
	return err == nil && pid > 0 || !windowsInspectorClosed(InspectorPort)
}

func windowsInspectorOwner(ctx context.Context, port int) (windowsAttachTarget, string, error) {
	pid, err := windowsInspectorPID(ctx, port)
	if err != nil {
		return windowsAttachTarget{}, "", err
	}
	if pid <= 0 {
		return windowsAttachTarget{}, "", errors.New("未找到当前端口监听进程")
	}
	handle, err := windows.OpenProcess(windows.PROCESS_QUERY_LIMITED_INFORMATION, false, uint32(pid))
	if err != nil {
		return windowsAttachTarget{}, "", err
	}
	probe := windowsNativeProcessProbe{pid: pid, handle: handle}
	defer probe.close()
	info, err := probe.limitedIdentity("")
	if err != nil {
		return windowsAttachTarget{}, "", err
	}
	name := windowsPathBase(info.Executable)
	if strings.EqualFold(name, WindowsKimiExecutableName) {
		return windowsAttachTarget{}, name, errors.New("端口由 Kimi Code 使用")
	}
	return windowsAttachTarget{PID: pid, Started: info.Started}, name, nil
}

func (s *NativeService) recoverWindowsPort(ctx context.Context, cfg AttachConfig, proc WindowsProcessInfo) time.Duration {
	return s.resolvePortConflict(ctx, cfg, proc, windowsPortRecoveryOps{
		owner:     windowsInspectorOwner,
		lastInput: windowsLastInputTick,
		idle:      confirmReopenIdle,
		validate: func(ctx context.Context, proc WindowsProcessInfo) error {
			if err := validateLiveWindowsHost(ctx, AttachOptions{DataDir: cfg.DataDir}, proc); err != nil {
				return err
			}
			if cfg.Profile != "" || !registeredFor(cfg) || s.isSafe() || s.ctx.Err() != nil || s.attachConfig() != cfg {
				return errors.New("自动接入条件已变化")
			}
			pid, err := readCoreRuntimePID(cfg.DataDir)
			if err != nil || pid != os.Getpid() {
				return errors.New("无法核实当前核心")
			}
			state := ReadAttachState(cfg.DataDir)
			if windowsCurrentAttachStateForDir(cfg.DataDir, proc, state, false, pid) != "failed" {
				return errors.New("接入状态已变化")
			}
			return nil
		},
		quit: quitWindowsApplication,
		launch: func(ctx context.Context, cfg AttachConfig, proc WindowsProcessInfo) (*WindowsLaunchResult, error) {
			return launchAfterWindowsExit(ctx, cfg, proc, launchWindowsRecovery)
		},
	})
}
