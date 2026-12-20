package desktop

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"time"

	"enhancedkimi/internal/desktop/tomlcfg"
)

func agentConfigConflict() *NativeError {
	return &NativeError{
		Code:    "AGENT_CONFIG_CONFLICT",
		Message: "配置已被其他人修改，请刷新后重试",
		Status:  http.StatusConflict,
	}
}

func (s *NativeService) agentsPoolSet(ctx context.Context, input map[string]any) (any, error) {
	request, err := agentPoolSetPayload(input)
	if err != nil {
		return nil, &NativeError{Code: "AGENT_CONFIG_INVALID", Message: err.Error(), Status: http.StatusBadRequest}
	}
	unlock, err := s.acquireProviderModelsLock(ctx)
	if err != nil {
		return nil, err
	}
	defer unlock()

	s.invalidateOfficialConfigCache()
	before, err := s.readAgentPool(ctx)
	if err != nil {
		return nil, err
	}
	efforts := before.efforts
	logical, logicalDefault := efforts.logical(before.entries, before.defaultModel)
	live := before.revision()
	if request.Revision == "" || request.Revision != live {
		return nil, agentConfigConflict()
	}

	if err := request.validateDefault(logical); err != nil {
		return nil, &NativeError{Code: "AGENT_CONFIG_INVALID", Message: err.Error(), Status: http.StatusBadRequest}
	}

	patch, expectedEntries, expectedDefault, needsReset, err := buildAgentPoolPatch(request, before.secondary, logical, logicalDefault)
	if err != nil {
		return nil, &NativeError{Code: "AGENT_CONFIG_INVALID", Message: err.Error(), Status: http.StatusBadRequest}
	}
	if len(patch) == 0 && !request.ClearTimeout && !request.ClearMaxSteps {
		return nil, &NativeError{Code: "AGENT_CONFIG_INVALID", Message: "没有需要保存的改动", Status: http.StatusBadRequest}
	}

	var changes effortChanges
	var backup string
	_, editsPool := patch["secondary_model"]
	if editsPool {
		changes, err = efforts.changes(input, expectedEntries)
		if err != nil {
			return nil, &NativeError{Code: "AGENT_CONFIG_INVALID", Message: err.Error(), Status: http.StatusBadRequest}
		}
	} else {
		if _, present := input["fixedEfforts"]; present {
			return nil, &NativeError{Code: "AGENT_CONFIG_INVALID", Message: "请同时提交模型池", Status: http.StatusBadRequest}
		}
		expectedEntries, expectedDefault = before.entries, before.defaultModel
	}
	manageEfforts := changes.migrate || changes.clearCommon || len(changes.levels) > 0
	needsReset = needsReset || manageEfforts
	hasExistingSecondary := len(before.secondary) > 0 && string(before.secondary) != "null"
	needsTOMLReplace := needsReset || (request.ClearPool && hasExistingSecondary) || (request.ClearTimeout && before.rawTimeout.present) || (request.ClearMaxSteps && before.rawSteps.present)

	expectedTimeoutMs := before.timeoutMs
	if request.ClearTimeout {
		expectedTimeoutMs = 0
	} else if request.HasTimeout {
		expectedTimeoutMs = request.TargetTimeoutMs
	}
	expectedSteps := before.steps
	if request.ClearMaxSteps {
		expectedSteps = 0
	} else if request.HasMaxStepsPerTurn {
		expectedSteps = request.MaxStepsPerTurn
	}

	readBack := func(ctx context.Context) (agentPoolState, error) {
		s.invalidateOfficialConfigCache()
		return s.readAgentPool(ctx)
	}
	var after agentPoolState
	var configWriteWarning error

	if needsTOMLReplace {
		// KAP POST /config calls config.set (deepMerge) where null returns the
		// existing value and object patches keep removed keys and original key order.
		// Deleting, reordering, or clearing [secondary_model] therefore writes the
		// pool and any requested subagent/loop_control runtime fields together in a
		// single atomic <KIMI_CODE_HOME>/config.toml replacement (eliminating any
		// two-phase POST commit window), waits for KAP's file watcher reload, and
		// atomically rolls back if reload fails or is cancelled.
		homeRoot, openErr := tomlcfg.OpenSafeKimiHomeRoot(s.kap.Home())
		if openErr != nil {
			return nil, &NativeError{Code: "AGENT_CONFIG_UNAVAILABLE", Message: openErr.Error(), Status: http.StatusConflict}
		}
		defer homeRoot.Close()

		originalTOML, readErr := tomlcfg.ReadSafeConfigTOML(homeRoot)
		if readErr != nil {
			return nil, &NativeError{
				Code:    "AGENT_CONFIG_CONFLICT",
				Message: fmt.Sprintf("无法读取官方配置文件以替换模型池：%v", readErr),
				Status:  http.StatusConflict,
			}
		}
		origDoc, parseErr := parseTOMLDocument(string(originalTOML))
		if parseErr != nil {
			return nil, &NativeError{
				Code:    "AGENT_CONFIG_INVALID",
				Message: fmt.Sprintf("官方 config.toml 语法无效，已拒绝覆盖：%v", parseErr),
				Status:  http.StatusBadRequest,
			}
		}

		if manageEfforts && !before.sameDiskPool(origDoc) {
			return nil, agentConfigConflict()
		}
		runtimePatches, rollbackRuntimePatches := request.runtimePatches(originalTOML, origDoc)
		rewrittenTOML, rewriteErr := rewriteAgentPoolConfigTOMLWithRuntime(originalTOML, request.ClearPool, expectedEntries, expectedDefault, runtimePatches)
		if rewriteErr == nil && manageEfforts {
			rewrittenTOML, rewriteErr = changes.rewrite(rewrittenTOML, efforts, origDoc)
			if _, conflict := rewriteErr.(*NativeError); conflict {
				return nil, rewriteErr
			}
		}
		if rewriteErr != nil {
			return nil, &NativeError{Code: "AGENT_CONFIG_INVALID", Message: rewriteErr.Error(), Status: http.StatusBadRequest}
		}

		var postReplace *tomlcfg.PostReplaceError
		restoreTOML := func() error {
			if postReplace != nil && !postReplace.OriginalVerified {
				return errors.New("被替换的版本尚未核实，已停止回滚")
			}
			rbCtx, rbCancel := context.WithTimeout(context.WithoutCancel(ctx), agentPoolReloadTimeout)
			defer rbCancel()

			var writeErr error
			var rollbackWarning error
			for attempt := 0; attempt < 5; attempt++ {
				currentDisk, curReadErr := tomlcfg.ReadSafeConfigTOML(homeRoot)
				if curReadErr != nil {
					return fmt.Errorf("回滚前读取配置文件失败：%w", curReadErr)
				}
				var targetTOML []byte
				if bytes.Equal(currentDisk, rewrittenTOML) {
					targetTOML = originalTOML
				} else if !manageEfforts && sameManagedTOMLState(currentDisk, rewrittenTOML, runtimePatches) {
					merged, mergeErr := rewriteAgentPoolConfigTOMLWithRuntime(currentDisk, !hasExistingSecondary, before.entries, before.defaultModel, rollbackRuntimePatches)
					if mergeErr != nil {
						return fmt.Errorf("合并恢复原配置失败：%w", mergeErr)
					}
					targetTOML = merged
				} else {
					return errors.New("配置文件中的受管节已被并发修改，跳过覆盖以保护其他改动")
				}

				writeErr = tomlcfg.WriteSafeConfigTOMLAtomicIfUnchanged(homeRoot, currentDisk, targetTOML)
				if writeErr == nil {
					break
				}
				if committed, ok := writeErr.(*tomlcfg.PostReplaceError); ok {
					rollbackWarning = committed
					writeErr = nil
					break
				}
				if !errors.Is(writeErr, tomlcfg.ErrConfigTOMLChangedConcurrently) {
					return fmt.Errorf("原子写回原配置失败：%w", writeErr)
				}
			}
			if writeErr != nil {
				return fmt.Errorf("原子写回原配置因持续并发修改失败：%w", writeErr)
			}
			s.invalidateOfficialConfigCache()

			rbDeadline := time.Now().Add(agentPoolReloadTimeout)
			var lastVerifyErr error
			for {
				restored, verifyErr := readBack(rbCtx)
				if verifyErr != nil {
					lastVerifyErr = verifyErr
				} else {
					poolOK := sameAgentEntries(before.entries, restored.entries) && before.defaultModel == restored.defaultModel
					timeoutOK := !(request.HasTimeout || request.ClearTimeout) || before.rawTimeout.sameValue(restored.rawTimeout)
					stepsOK := !(request.HasMaxStepsPerTurn || request.ClearMaxSteps) || before.rawSteps.sameValue(restored.rawSteps)
					if manageEfforts {
						poolOK = poolOK && restored.efforts.revision("") == efforts.revision("")
					}
					if poolOK && timeoutOK && stepsOK {
						if rollbackWarning != nil {
							configWriteWarning = errors.Join(configWriteWarning, rollbackWarning)
						}
						return nil
					}
					if !poolOK {
						lastVerifyErr = errors.New("宿主尚未重载回原始模型池状态")
					} else if !timeoutOK {
						lastVerifyErr = errors.New("宿主尚未恢复原始子代理超时参数")
					} else {
						lastVerifyErr = errors.New("宿主尚未恢复原始单轮最大步数参数")
					}
				}
				if !time.Now().Before(rbDeadline) {
					break
				}
				wait := agentPoolReloadInterval
				if remaining := time.Until(rbDeadline); remaining < wait {
					wait = remaining
				}
				timer := time.NewTimer(wait)
				select {
				case <-rbCtx.Done():
					timer.Stop()
					if lastVerifyErr == nil {
						lastVerifyErr = rbCtx.Err()
					}
					return errors.Join(fmt.Errorf("核验配置文件恢复结果超时：%w", lastVerifyErr), rollbackWarning)
				case <-timer.C:
				}
			}
			if lastVerifyErr == nil {
				lastVerifyErr = errors.New("宿主未重载回原始配置状态")
			}
			return errors.Join(fmt.Errorf("核验配置文件恢复结果失败：%w", lastVerifyErr), rollbackWarning)
		}

		if changes.migrate {
			backup, err = backupAgentPoolMigration(homeRoot, originalTOML)
			if err != nil {
				return nil, fmt.Errorf("无法备份，已取消迁移：%w", err)
			}
		}
		writeErr := tomlcfg.WriteSafeConfigTOMLAtomicIfUnchanged(homeRoot, originalTOML, rewrittenTOML)
		postReplace, _ = writeErr.(*tomlcfg.PostReplaceError)
		if postReplace != nil {
			configWriteWarning = postReplace
		} else if writeErr != nil {
			if errors.Is(writeErr, tomlcfg.ErrConfigTOMLChangedConcurrently) {
				s.invalidateOfficialConfigCache()
				conflict := agentConfigConflict()
				if writeErr != tomlcfg.ErrConfigTOMLChangedConcurrently {
					conflict.Message += "：" + writeErr.Error()
				}
				return nil, conflict
			}
			return nil, fmt.Errorf("原子写入官方配置文件失败：%w", writeErr)
		}

		deadline := time.Now().Add(agentPoolReloadTimeout)
		allReloaded := false
		var lastReadErr error
		for {
			current, rbErr := readBack(ctx)
			if rbErr != nil {
				lastReadErr = rbErr
			} else {
				after = current
				poolMatched := sameAgentEntries(expectedEntries, after.entries) && expectedDefault == after.defaultModel
				if manageEfforts {
					poolMatched = poolMatched && changes.matches(efforts, after.efforts)
				}
				timeoutMatched := true
				if request.ClearTimeout {
					timeoutMatched = !after.rawTimeout.present && after.timeoutMs == 0
				} else if request.HasTimeout {
					timeoutMatched = after.rawTimeout.present && after.rawTimeout.value == int64(request.TargetTimeoutMs) && expectedTimeoutMs == after.timeoutMs
				}
				stepsMatched := true
				if request.ClearMaxSteps {
					stepsMatched = !after.rawSteps.present && after.steps == 0
				} else if request.HasMaxStepsPerTurn {
					stepsMatched = after.rawSteps.present && after.rawSteps.value == int64(request.MaxStepsPerTurn) && expectedSteps == after.steps
				}
				if poolMatched && timeoutMatched && stepsMatched {
					allReloaded = true
					break
				}
			}
			if !time.Now().Before(deadline) {
				break
			}
			wait := agentPoolReloadInterval
			if remaining := time.Until(deadline); remaining < wait {
				wait = remaining
			}
			timer := time.NewTimer(wait)
			select {
			case <-ctx.Done():
				timer.Stop()
				if rbErr := restoreTOML(); rbErr != nil {
					return nil, errors.Join(fmt.Errorf("等待配置重载已取消（%w），恢复原配置：%w", ctx.Err(), rbErr), configWriteWarning)
				}
				return nil, errors.Join(ctx.Err(), configWriteWarning)
			case <-timer.C:
			}
		}
		if !allReloaded {
			if rbErr := restoreTOML(); rbErr != nil {
				return nil, errors.Join(fmt.Errorf("配置变更未在宿主生效（最后错误：%v），恢复原配置：%w", lastReadErr, rbErr), configWriteWarning)
			}
			conflict := agentConfigConflict()
			conflict.Message = "模型池与运行参数配置未能在宿主重载生效（可能受环境变量覆盖或并发修改），已恢复原配置文件，请刷新后重试"
			if configWriteWarning != nil {
				conflict.Message += "：" + configWriteWarning.Error()
			}
			return nil, conflict
		}
	} else {
		postPatch := map[string]json.RawMessage{}
		for key, value := range patch {
			if key == "secondary_model" && request.ClearPool && !hasExistingSecondary {
				continue
			}
			postPatch[key] = value
		}
		if len(postPatch) > 0 {
			if _, postErr := s.kap.Request(ctx, http.MethodPost, "/config", postPatch); postErr != nil {
				return nil, postErr
			}
		}
		var rbErr error
		after, rbErr = readBack(ctx)
		if rbErr != nil {
			return nil, fmt.Errorf("已提交，无法读回核对：%w", rbErr)
		}
		matched := sameAgentEntries(expectedEntries, after.entries) &&
			expectedDefault == after.defaultModel &&
			expectedTimeoutMs == after.timeoutMs &&
			expectedSteps == after.steps
		if !matched {
			return nil, &NativeError{
				Code:    "AGENT_CONFIG_CONFLICT",
				Message: "配置已提交，但读回结果与预期不一致（可能与官方设置并发修改或合并未生效），请刷新后重试",
				Status:  http.StatusConflict,
			}
		}
	}

	result := agentPoolSetResult{agentPoolSnapshot: after.snapshot(), ReadbackMatched: true, MigrationBackup: backup}
	if warning, ok := configWriteWarning.(*tomlcfg.PostReplaceError); ok {
		result.ConfigWriteBackup = warning.Backup
		result.ConfigWriteWarning = "backup-unverified"
		if warning.OriginalVerified {
			result.ConfigWriteWarning = "backup-cleanup"
		}
	}
	if changes.migrate {
		for _, id := range after.efforts.Hidden {
			if efforts.Legacy[id] != "" {
				result.LegacyRetained++
			}
		}
	}
	return result, nil
}
