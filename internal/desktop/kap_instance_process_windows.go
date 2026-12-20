package desktop

import (
	"time"

	"golang.org/x/sys/windows"
)

func kapInstanceProcessMatches(pid int, heartbeat int64) bool {
	if pid <= 0 || uint64(pid) > uint64(^uint32(0)) || heartbeat <= 0 {
		return false
	}
	handle, err := windows.OpenProcess(windows.PROCESS_QUERY_LIMITED_INFORMATION, false, uint32(pid))
	if err != nil {
		return false
	}
	defer windows.CloseHandle(handle)
	var start, exit, kernel, user windows.Filetime
	if err := windows.GetProcessTimes(handle, &start, &exit, &kernel, &user); err != nil || exit != (windows.Filetime{}) {
		return false
	}
	started := time.Unix(0, start.Nanoseconds())
	if heartbeat >= 1_000_000_000_000 {
		return heartbeat >= started.UnixMilli()
	}
	return heartbeat >= started.Unix()
}
