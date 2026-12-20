//go:build !windows

package desktop

func kapInstanceProcessMatches(int, int64) bool { return true }
