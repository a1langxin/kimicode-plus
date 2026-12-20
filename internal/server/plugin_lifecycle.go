package server

import (
	"context"
	"errors"

	"enhancedkimi/internal/plugins"
)

func wirePluginLifecycle(app *App) {
	app.pluginManager.UseStopPluginWork(func(ctx context.Context, id string) error {
		if app.planner == nil {
			return nil
		}
		_, err := app.planner.StopPluginThreads(ctx, id)
		return err
	})
	app.pluginManager.UseOnPluginStop(func(ctx context.Context, id string, reason plugins.StopReason) error {
		var errs []error
		if app.native != nil &&
			app.pluginManager.PluginGrantedCapability(id, plugins.CapExtBridgeManage) &&
			!app.pluginManager.HasEnabledCapability(plugins.CapExtBridgeManage) {
			switch reason {
			case plugins.StopReasonUninstall:
			case plugins.StopReasonFailure:
				errs = append(errs, app.native.ExtBridgeFault(ctx))
			case plugins.StopReasonDisable:
				errs = append(errs, app.native.ExtBridgeStopForPlugin(ctx, false))
			default:
				app.native.ExtBridgePauseForSafeMode(ctx)
			}
		}
		if app.scheduler != nil && reason != plugins.StopReasonUninstall {
			errs = append(errs, app.scheduler.StopPlugin(ctx, id))
		}
		return errors.Join(errs...)
	})
	app.pluginManager.UseOnPluginStart(func(ctx context.Context, id string) {
		if app.native == nil || (app.Settings != nil && app.Settings.Safe()) ||
			!app.pluginManager.PluginHasCapability(id, plugins.CapExtBridgeManage) {
			return
		}
		app.native.ExtBridgeSyncOnStartup(ctx, true)
	})
	if app.native != nil && (app.Settings == nil || !app.Settings.Safe()) &&
		app.pluginManager.HasEnabledCapability(plugins.CapExtBridgeManage) {
		app.native.ExtBridgeSyncOnStartup(context.Background(), true)
	}
	app.pluginManager.UseOnUninstall(func(ctx context.Context, id string, deleteData bool) error {
		var errs []error
		if app.native != nil &&
			app.pluginManager.PluginGrantedCapability(id, plugins.CapExtBridgeManage) &&
			!app.pluginManager.HasEnabledCapability(plugins.CapExtBridgeManage) {
			if err := app.native.ExtBridgeStopForPlugin(ctx, deleteData); err != nil {
				errs = append(errs, err)
			}
		}
		if app.scheduler != nil {
			if deleteData {
				errs = append(errs, app.scheduler.DeletePluginData(ctx, id))
			} else {
				errs = append(errs, app.scheduler.StopPlugin(ctx, id))
			}
		}
		return errors.Join(errs...)
	})
}
