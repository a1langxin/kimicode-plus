package desktop

import (
	"context"
	"errors"
	"time"

	"enhancedkimi/internal/storage"
)

type AccountPendingSwitch struct {
	TargetID       string   `json:"targetId"`
	TargetLabel    string   `json:"targetLabel"`
	BusySessionIDs []string `json:"busySessionIds"`
	QueuedAt       string   `json:"queuedAt"`
}

type pendingSwitchState struct {
	info        AccountPendingSwitch
	seq         uint64
	expectedPID int
	cancel      context.CancelFunc
}

var errAccountSwitchSuperseded = errors.New("账号切换请求已取消或已被新的切换取代")

func (s *NativeService) queuePendingAccountSwitch(target accountRow, busyIDs []string, expectedPID int) AccountPendingSwitch {
	s.cancelPendingSwitchLocked()
	watchCtx, cancel := context.WithCancel(s.ctx)
	info := AccountPendingSwitch{
		TargetID:       target.ID,
		TargetLabel:    firstNonEmpty(target.Label, target.Nickname, target.UserID),
		BusySessionIDs: busyIDs,
		QueuedAt:       storage.SortableTime(time.Now().UTC()),
	}
	s.accountMu.Lock()
	s.switchSeq++
	seq := s.switchSeq
	s.pendingSwitch = &pendingSwitchState{info: info, seq: seq, expectedPID: expectedPID, cancel: cancel}
	s.accountMu.Unlock()
	s.bus.Publish("accounts", map[string]any{"type": "account.switch_queued", "pendingSwitch": info})

	s.wg.Add(1)
	go func() {
		defer s.wg.Done()
		ticker := time.NewTicker(1500 * time.Millisecond)
		defer ticker.Stop()
		for {
			select {
			case <-watchCtx.Done():
				return
			case <-ticker.C:
				checkCtx, checkCancel := context.WithTimeout(watchCtx, 15*time.Second)
				busy, _, err := s.findBusySessions(checkCtx)
				if err != nil {
					checkCancel()
					continue
				}
				if len(busy) > 0 {
					ids := make([]string, 0, len(busy))
					for _, b := range busy {
						ids = append(ids, b.ID)
					}
					s.updatePendingSwitchBusy(seq, ids)
					checkCancel()
					continue
				}
				checkCancel()
				execCtx, execCancel := context.WithTimeout(watchCtx, 20*time.Second)
				result, switchErr := s.executeAccountSwitch(execCtx, target.ID, false, false, expectedPID, seq)
				execCancel()
				if switchErr != nil {
					if errors.Is(switchErr, errAccountSwitchSuperseded) {
						return
					}
					var native *NativeError
					if errors.As(switchErr, &native) && native.Code == "ACCOUNT_SWITCH_BUSY" {
						// A session became busy again between the idle poll and the
						// switch itself. The pending slot is still owned by this
						// watcher, so keep waiting instead of dropping the switch.
						s.bus.Publish("accounts", map[string]any{
							"type":      "account.switch_waiting",
							"accountId": target.ID,
							"error":     switchErr.Error(),
						})
						continue
					}
					s.cancelPendingSwitchIfSeq(seq)
					s.bus.Publish("accounts", map[string]any{
						"type":      "account.switch_failed",
						"accountId": target.ID,
						"error":     switchErr.Error(),
					})
					return
				}
				if result.Switched {
					return
				}
			}
		}
	}()
	return info
}

func (s *NativeService) cancelPendingSwitchLocked() {
	s.accountMu.Lock()
	defer s.accountMu.Unlock()
	if s.pendingSwitch != nil {
		s.pendingSwitch.cancel()
		s.pendingSwitch = nil
	}
}

// queuedSwitchMatches reports whether seq still names the live pending switch for
// targetID and the watcher has not been cancelled. Callers must hold accountMu.
func (s *NativeService) queuedSwitchMatchesLocked(ctx context.Context, seq uint64, targetID string) bool {
	return seq != 0 && s.pendingSwitch != nil && s.pendingSwitch.seq == seq &&
		s.pendingSwitch.info.TargetID == targetID && ctx.Err() == nil
}

// validateQueuedSwitch is the read-only entry check for a queued switch. It must
// not consume the pending slot: a run that ends in ACCOUNT_SWITCH_BUSY has to
// leave the slot and its watch context intact so the watcher can retry.
func (s *NativeService) validateQueuedSwitch(ctx context.Context, seq uint64, targetID string) error {
	if seq == 0 {
		return nil
	}
	s.accountMu.Lock()
	defer s.accountMu.Unlock()
	if !s.queuedSwitchMatchesLocked(ctx, seq, targetID) {
		return errAccountSwitchSuperseded
	}
	return nil
}

// consumeQueuedSwitch takes ownership of a queued switch after the busy check has
// passed. It clears the slot atomically and returns that request's cancel func,
// which the caller defers so the watch context ends with the switch itself.
func (s *NativeService) consumeQueuedSwitch(ctx context.Context, seq uint64, targetID string) (context.CancelFunc, error) {
	if seq == 0 {
		return nil, nil
	}
	s.accountMu.Lock()
	defer s.accountMu.Unlock()
	if !s.queuedSwitchMatchesLocked(ctx, seq, targetID) {
		if s.pendingSwitch != nil && s.pendingSwitch.seq == seq && s.pendingSwitch.info.TargetID == targetID {
			s.pendingSwitch.cancel()
			s.pendingSwitch = nil
		}
		return nil, errAccountSwitchSuperseded
	}
	cancel := s.pendingSwitch.cancel
	s.pendingSwitch = nil
	return cancel, nil
}

// updatePendingSwitchBusy refreshes the reported busy sessions of the queued
// switch identified by seq. Matching on seq keeps a stale watcher from writing
// into a newer request for the same account.
func (s *NativeService) updatePendingSwitchBusy(seq uint64, ids []string) {
	s.accountMu.Lock()
	defer s.accountMu.Unlock()
	if s.pendingSwitch != nil && s.pendingSwitch.seq == seq {
		s.pendingSwitch.info.BusySessionIDs = ids
	}
}

// cancelPendingSwitchIfSeq cancels the pending switch only when it is still the
// request that owns seq, so an old watcher cannot cancel a newer request for the
// same target.
func (s *NativeService) cancelPendingSwitchIfSeq(seq uint64) {
	s.accountMu.Lock()
	defer s.accountMu.Unlock()
	if s.pendingSwitch != nil && s.pendingSwitch.seq == seq {
		s.pendingSwitch.cancel()
		s.pendingSwitch = nil
	}
}

func (s *NativeService) cancelPendingSwitchIfTarget(targetID string) {
	s.accountMu.Lock()
	defer s.accountMu.Unlock()
	if s.pendingSwitch != nil && (targetID == "" || s.pendingSwitch.info.TargetID == targetID) {
		s.pendingSwitch.cancel()
		s.pendingSwitch = nil
	}
}

func (s *NativeService) accountsCancelPending() map[string]any {
	s.cancelPendingSwitchLocked()
	s.bus.Publish("accounts", map[string]any{"type": "account.switch_cancelled"})
	return map[string]any{"cancelled": true}
}
