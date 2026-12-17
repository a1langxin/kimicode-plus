package desktop

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"regexp"
	"strings"
	"time"

	"enhancedkimi/internal/credentials"
	"enhancedkimi/internal/platform"
	"enhancedkimi/internal/security"
)

type storedKimiAccountSecret struct {
	RawCredential json.RawMessage `json:"rawCredential"`
	OAuthKey      string          `json:"oauthKey,omitempty"`
	OAuthHost     string          `json:"oauthHost,omitempty"`
	BaseURL       string          `json:"baseUrl,omitempty"`
}

type rawOAuthTokenFields struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	ExpiresAt    int64  `json:"expires_at"`
	ExpiresIn    int64  `json:"expires_in"`
	TokenType    string `json:"token_type"`
	Scope        string `json:"scope"`
}

func (s *NativeService) UseVault(vault *credentials.Vault) {
	s.mu.Lock()
	s.vault = vault
	if vault == nil {
		s.accountVault = nil
	} else {
		s.accountVault = vault.KimiAccountStore()
	}
	s.mu.Unlock()
	if vault != nil {
		vault.UseOnReset(s.resetAccountMetadata)
	}
}

func (s *NativeService) currentVault() *credentials.Vault {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.vault
}

func (s *NativeService) currentAccountVault() *credentials.KimiAccountVault {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.accountVault
}

var accountVaultRefPattern = regexp.MustCompile(`^[a-zA-Z0-9][a-zA-Z0-9._/-]{0,199}$`)

func accountVaultRefForVersion(id, credentialVersion string) string {
	trimmedID := strings.TrimSpace(id)
	ver := strings.TrimSpace(credentialVersion)
	ref := credentials.KimiAccountRefPrefix + trimmedID
	if ver != "" {
		ref += "/" + ver
	}
	if len(ref) > 200 || !accountVaultRefPattern.MatchString(ref) {
		return credentials.KimiAccountRefPrefix + trimmedID
	}
	return ref
}

func accountVaultRef(id string) string {
	return accountVaultRefForVersion(id, "")
}

func nextCredentialVersion() string {
	return "cv_" + security.Random()[:16]
}

func tokenFieldsDigest(fields rawOAuthTokenFields) string {
	sum := sha256.Sum256([]byte(strings.TrimSpace(fields.AccessToken) + "\x00" + strings.TrimSpace(fields.RefreshToken)))
	return hex.EncodeToString(sum[:])
}

func sanitizeOAuthKey(key string) string {
	trimmed := strings.TrimSpace(key)
	trimmed = strings.TrimPrefix(trimmed, "oauth/")
	trimmed = strings.TrimSuffix(trimmed, ".json")
	if trimmed == "" || trimmed == "." || trimmed == ".." || strings.ContainsAny(trimmed, `/\`) {
		return defaultManagedOAuthKey
	}
	base := strings.TrimSuffix(filepath.Base(trimmed), ".json")
	if base == "" || base == "." || base == ".." || strings.HasPrefix(base, ".") {
		return defaultManagedOAuthKey
	}
	return base
}

func (s *NativeService) kimiCredentialPath(oauthKey string) (string, error) {
	if s.kap == nil || strings.TrimSpace(s.kap.Home()) == "" {
		return "", errors.New("未配置 Kimi Code 数据目录")
	}
	key := sanitizeOAuthKey(oauthKey)
	return filepath.Join(s.kap.Home(), "credentials", key+".json"), nil
}

func (s *NativeService) kimiOAuthLockDir(oauthKey string) string {
	if s.kap == nil || strings.TrimSpace(s.kap.Home()) == "" {
		return ""
	}
	key := sanitizeOAuthKey(oauthKey)
	return filepath.Join(s.kap.Home(), "oauth", key+".lock")
}

func (s *NativeService) waitForOAuthRefreshLock(ctx context.Context, oauthKey string) {
	lockDir := s.kimiOAuthLockDir(oauthKey)
	if lockDir == "" {
		return
	}
	deadline := time.Now().Add(3 * time.Second)
	for time.Now().Before(deadline) {
		info, err := os.Stat(lockDir)
		if err != nil {
			return
		}
		if time.Since(info.ModTime()) > 5*time.Second {
			return
		}
		select {
		case <-ctx.Done():
			return
		case <-time.After(100 * time.Millisecond):
		}
	}
}

func writeFileAtomic0600(target string, data []byte) error {
	dir := filepath.Dir(target)
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return err
	}
	var suffix [8]byte
	if _, err := rand.Read(suffix[:]); err != nil {
		return err
	}
	tmp := fmt.Sprintf("%s.tmp.%d.%s", target, os.Getpid(), hex.EncodeToString(suffix[:]))
	f, err := os.OpenFile(tmp, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0o600)
	if err != nil {
		return err
	}
	writeErr := func() error {
		if _, err := f.Write(data); err != nil {
			return err
		}
		if err := f.Sync(); err != nil {
			return err
		}
		return f.Close()
	}()
	if writeErr != nil {
		_ = f.Close()
		_ = os.Remove(tmp)
		return writeErr
	}
	_ = os.Chmod(tmp, 0o600)
	if err := platform.RetryFileOperation(func() error { return os.Rename(tmp, target) }); err != nil {
		_ = os.Remove(tmp)
		return err
	}
	return nil
}

func writeAccountSwitchBackup(path string, data []byte) error {
	if err := os.MkdirAll(filepath.Dir(path), 0o700); err != nil {
		return err
	}
	file, err := os.OpenFile(path, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o600)
	if err != nil {
		return err
	}
	_, writeErr := file.Write(data)
	if err := errors.Join(writeErr, file.Sync(), file.Close()); err != nil {
		return errors.Join(err, os.Remove(path))
	}
	return nil
}

func (s *NativeService) writeCredentialFile(target string, data []byte) error {
	if s.writeAccountFileHook != nil {
		return s.writeAccountFileHook(target, data)
	}
	return writeFileAtomic0600(target, data)
}

func parseRawTokenFields(raw []byte) (rawOAuthTokenFields, error) {
	var fields rawOAuthTokenFields
	if len(raw) == 0 {
		return fields, errors.New("凭据文件为空")
	}
	if err := json.Unmarshal(raw, &fields); err != nil {
		return fields, errors.New("凭据文件格式无效")
	}
	return fields, nil
}

func tokenIsRevokedOrEmpty(fields rawOAuthTokenFields) bool {
	return strings.TrimSpace(fields.AccessToken) == "" || strings.TrimSpace(fields.RefreshToken) == ""
}

func (s *NativeService) getAccountSecretBytes(ctx context.Context, vault *credentials.KimiAccountVault, row accountRow) ([]byte, error) {
	rawSecret, err := vault.Get(ctx, accountVaultRefForVersion(row.ID, row.CredentialVersion))
	if errors.Is(err, credentials.ErrNotFound) && row.CredentialVersion != "" {
		rawSecret, err = vault.Get(ctx, accountVaultRef(row.ID))
	}
	return rawSecret, err
}
