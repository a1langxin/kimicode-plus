package desktop

import (
	"bytes"
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"time"
)

func isRejectedAccountCredential(status int) bool {
	return status == http.StatusUnauthorized || status == http.StatusForbidden
}

func switchCredentialConflict() error {
	return &NativeError{Code: "ACCOUNT_CREDENTIAL_CONFLICT", Status: http.StatusConflict, Message: "切换期间凭据已被其他操作修改，无法确认归属"}
}

func (s *NativeService) readSwitchCredentialIdentity(ctx context.Context, key string, checkProvider func() error) (*AccountProfile, []byte, int, string, error) {
	if err := checkProvider(); err != nil {
		return nil, nil, 0, "", err
	}
	before, err := s.readOAuthCredential(ctx, key)
	if err != nil {
		return nil, nil, 0, "", err
	}
	// Userinfo can refresh the file itself. Confirm the new bytes with a second stable read.
	for range 2 {
		profile, status, msg := s.readOfficialUserInfo(ctx)
		if err := checkProvider(); err != nil {
			return nil, nil, 0, "", err
		}
		after, err := s.readOAuthCredential(ctx, key)
		if err != nil {
			if errors.Is(err, os.ErrNotExist) {
				err = switchCredentialConflict()
			}
			return nil, nil, 0, "", err
		}
		if bytes.Equal(before, after) {
			return profile, after, status, msg, nil
		}
		if isRejectedAccountCredential(status) {
			return nil, nil, 0, "", switchCredentialConflict()
		}
		before = after
	}
	return nil, nil, 0, "", switchCredentialConflict()
}

func (tx *accountSwitchTransaction) verifyTargetCredential(ctx context.Context) error {
	checkProvider := func() error { return tx.checkAppliedProvider(ctx) }
	profile, data, status, msg, err := tx.service.readSwitchCredentialIdentity(ctx, tx.destination.oauthKey, checkProvider)
	if err != nil {
		return fmt.Errorf("切换后核验凭据失败：%w", err)
	}
	if tx.tryExistingCredential && (profile == nil || profile.UserID != tx.target.row.UserID) {
		if !bytes.Equal(data, tx.original) || profile == nil && !isRejectedAccountCredential(status) {
			return switchCredentialConflict()
		}
		if err := tx.writeTargetCredential(ctx); err != nil {
			return err
		}
		profile, data, status, msg, err = tx.service.readSwitchCredentialIdentity(ctx, tx.destination.oauthKey, checkProvider)
		if err != nil {
			return fmt.Errorf("切换后核验凭据失败：%w", err)
		}
	}
	if profile == nil {
		if isRejectedAccountCredential(status) && bytes.Equal(data, tx.target.secret.RawCredential) {
			return &NativeError{Code: "ACCOUNT_RELOGIN_REQUIRED", Message: "目标账号令牌已失效，请重新登录目标账号"}
		}
		return fmt.Errorf("切换后凭据身份校验失败（%s）", firstNonEmpty(msg, "无法读取用户信息"))
	}
	if profile.UserID != tx.target.row.UserID {
		return fmt.Errorf("切换后凭据身份不匹配（返回 %s，期望 %s）", profile.UserID, tx.target.row.UserID)
	}
	if fields, err := parseRawTokenFields(data); err != nil || tokenIsRevokedOrEmpty(fields) {
		return errors.New("切换后目标账号凭据无效")
	}
	tx.verifiedCredential, tx.verifiedProfile = data, profile
	return nil
}

func (tx *accountSwitchTransaction) recheckVerifiedCredential(ctx context.Context) error {
	if err := tx.checkAppliedProvider(ctx); err != nil {
		return err
	}
	current, err := tx.service.readOAuthCredential(ctx, tx.destination.oauthKey)
	if err != nil {
		return fmt.Errorf("提交前复核目标凭据失败：%w", err)
	}
	if !bytes.Equal(current, tx.verifiedCredential) {
		return switchCredentialConflict()
	}
	return nil
}

func (tx *accountSwitchTransaction) restoreCredential() (bool, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	release, err := tx.service.acquireOAuthRefreshLock(ctx, tx.destination.oauthKey)
	if err != nil {
		return false, fmt.Errorf("恢复凭据文件失败：无法获取刷新锁：%w", err)
	}
	defer release()
	data, readErr := os.ReadFile(tx.credentialPath)
	if readErr != nil && !errors.Is(readErr, os.ErrNotExist) {
		return false, fmt.Errorf("恢复凭据文件失败：无法复核当前内容：%w", readErr)
	}
	if (readErr == nil) == tx.hadOriginal && bytes.Equal(data, tx.original) {
		return false, nil
	}
	verified := readErr == nil && tx.verifiedProfile != nil && bytes.Equal(data, tx.verifiedCredential)
	written := readErr == nil && tx.credentialWriteAttempted && bytes.Equal(data, tx.target.secret.RawCredential)
	if !verified && !written {
		return false, fmt.Errorf("恢复凭据文件失败：%w", switchCredentialConflict())
	}
	refreshed := verified && !written
	if !tx.credentialWriteAttempted || tx.keysDiffer && refreshed {
		return refreshed, nil
	}
	if tx.hadOriginal {
		err = writeFileAtomic0600(tx.credentialPath, tx.original)
	} else {
		err = os.Remove(tx.credentialPath)
	}
	if err != nil {
		return refreshed, fmt.Errorf("恢复凭据文件失败：%w", err)
	}
	actual, err := os.ReadFile(tx.credentialPath)
	if tx.hadOriginal && err == nil && bytes.Equal(actual, tx.original) || !tx.hadOriginal && errors.Is(err, os.ErrNotExist) {
		return refreshed, nil
	}
	return refreshed, errors.New("恢复凭据文件失败：回读与原凭据状态不符")
}
