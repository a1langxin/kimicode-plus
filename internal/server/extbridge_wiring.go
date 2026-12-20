package server

import (
	"net/http"
	"path/filepath"

	"enhancedkimi/internal/config"
	"enhancedkimi/internal/desktop"
	"enhancedkimi/internal/plugins"
)

func attachExtBridge(nativeService *desktop.NativeService, native NativeOptions) {
	if native.DataDir != "" {
		nativeService.AttachExtBridge(filepath.Join(native.DataDir, "extbridge"))
	}
}

func applySafeModeTransition(app *App, cfg *config.Store, wasSafe bool, r *http.Request) {
	if cfg.Safe() && app.pluginSafe != nil {
		app.pluginSafe()
	}
	if app.native == nil {
		return
	}
	if cfg.Safe() {
		app.native.ExtBridgePauseForSafeMode(r.Context())
	} else if wasSafe {
		pluginAllowed := app.pluginManager != nil &&
			app.pluginManager.HasCapabilityAfterSafeMode(plugins.CapExtBridgeManage)
		app.native.ExtBridgeResumeFromSafeMode(r.Context(), pluginAllowed)
	}
}
