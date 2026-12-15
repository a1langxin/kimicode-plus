//go:build !windows

package desktop

func ResidentTaskAllowed(AttachConfig, string) bool                 { return false }
func PauseResident(AttachConfig) error                              { return nil }
func StartResidentOptions(AttachConfig) error                       { return nil }
func residentStatus(AttachConfig, *LaunchAgentState) map[string]any { return nil }
func changeResidentOption(AttachConfig, map[string]any) (map[string]any, error) {
	return nil, ErrUnsupportedPlatform
}
