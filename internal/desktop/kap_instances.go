package desktop

import (
	"encoding/json"
	"errors"
	"io"
	"net"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strconv"
	"strings"
)

func kapOriginMismatchError() error {
	return &NativeError{
		Code:    "KAP_ORIGIN_MISMATCH",
		Message: "当前窗口连接的官方服务实例与增强核心不一致，已中止保存",
		Status:  http.StatusConflict,
	}
}

func canonicalLoopbackOrigin(raw string) (string, error) {
	trimmed := strings.TrimSpace(raw)
	if trimmed == "" {
		return "", errors.New("缺少官方服务来源地址")
	}
	if strings.ContainsAny(trimmed, "?#") {
		return "", errors.New("官方服务来源地址无效")
	}
	parsed, err := url.Parse(trimmed)
	if err != nil {
		return "", errors.New("官方服务来源地址无效")
	}
	scheme := strings.ToLower(parsed.Scheme)
	if scheme != "http" && scheme != "https" {
		return "", errors.New("官方服务来源地址协议无效")
	}
	if parsed.Opaque != "" || parsed.User != nil {
		return "", errors.New("官方服务来源地址无效")
	}
	if (parsed.Path != "" && parsed.Path != "/") || (parsed.RawPath != "" && parsed.RawPath != "/") {
		return "", errors.New("官方服务来源地址不能包含路径")
	}
	if parsed.RawQuery != "" || parsed.ForceQuery || parsed.Fragment != "" || parsed.RawFragment != "" {
		return "", errors.New("官方服务来源地址无效")
	}
	host, portStr, err := net.SplitHostPort(parsed.Host)
	if err != nil || host == "" || portStr == "" {
		return "", errors.New("官方服务来源地址缺少有效端口")
	}
	port, err := strconv.Atoi(portStr)
	if err != nil || port < 1 || port > 65535 || strconv.Itoa(port) != portStr {
		return "", errors.New("官方服务来源地址端口无效")
	}
	var canonicalHost string
	if strings.EqualFold(host, "localhost") {
		canonicalHost = "localhost"
	} else {
		ip := net.ParseIP(host)
		if ip == nil || !ip.IsLoopback() {
			return "", errors.New("官方服务来源地址必须是本机回环地址")
		}
		canonicalHost = ip.String()
	}
	return scheme + "://" + net.JoinHostPort(canonicalHost, strconv.Itoa(port)), nil
}

type kapInstance struct {
	Port        int    `json:"port"`
	Host        string `json:"host"`
	PID         int    `json:"pid"`
	HeartbeatAt int64  `json:"heartbeat_at"`
	origin      string
}

func readKAPInstances(home string) ([]kapInstance, error) {
	if home == "" || !filepath.IsAbs(home) {
		return nil, errors.New("必须指定独立的 KIMI_CODE_HOME 绝对路径")
	}
	dir := filepath.Join(home, "server", "instances")
	entries, err := os.ReadDir(dir)
	if err != nil {
		return nil, errors.New("未找到官方服务实例，请确认隔离客户端已启动")
	}
	var instances []kapInstance
	for _, entry := range entries {
		if entry.IsDir() || entry.Type()&os.ModeSymlink != 0 || filepath.Ext(entry.Name()) != ".json" {
			continue
		}
		f, err := os.Open(filepath.Join(dir, entry.Name()))
		if err != nil {
			continue
		}
		const maxInstanceBytes = 65536
		data, err := io.ReadAll(io.LimitReader(f, maxInstanceBytes+1))
		_ = f.Close()
		var item kapInstance
		if err != nil || len(data) > maxInstanceBytes || json.Unmarshal(data, &item) != nil || item.Port < 1 || item.Port > 65535 || item.PID < 0 {
			continue
		}
		host := firstNonEmpty(strings.TrimSpace(item.Host), "127.0.0.1")
		item.origin, err = canonicalLoopbackOrigin("http://" + net.JoinHostPort(host, strconv.Itoa(item.Port)))
		if err != nil || (item.PID > 0 && !kapInstanceProcessMatches(item.PID, item.HeartbeatAt)) {
			continue
		}
		instances = append(instances, item)
	}
	return instances, nil
}

func readKAPToken(home string) (string, error) {
	secret, err := os.ReadFile(filepath.Join(home, "server.token"))
	if err != nil {
		return "", errors.New("官方服务访问凭据不可用，请重新打开隔离客户端")
	}
	token := strings.TrimSpace(string(secret))
	if token == "" || len(token) > 4096 {
		return "", errors.New("官方服务访问凭据格式无效")
	}
	return token, nil
}

func readKAPEndpoint(home string, expectedPID int) (string, string, error) {
	instances, err := readKAPInstances(home)
	if err != nil {
		return "", "", err
	}
	var best kapInstance
	for _, item := range instances {
		if strings.HasPrefix(item.origin, "http://localhost:") {
			continue
		}
		if (expectedPID == 0 || item.PID == expectedPID) && (best.origin == "" || item.HeartbeatAt > best.HeartbeatAt) {
			best = item
		}
	}
	if best.origin == "" {
		return "", "", errors.New("未找到匹配的官方本机服务实例")
	}
	token, err := readKAPToken(home)
	return best.origin, token, err
}

func readKAPEndpointForOrigin(home, expectedOrigin string) (string, string, error) {
	expected, err := canonicalLoopbackOrigin(expectedOrigin)
	if err != nil {
		return "", "", err
	}
	instances, err := readKAPInstances(home)
	if err != nil {
		return "", "", err
	}
	for _, item := range instances {
		if item.origin == expected {
			token, err := readKAPToken(home)
			return item.origin, token, err
		}
	}
	return "", "", kapOriginMismatchError()
}
