package server

import (
	"context"
	"encoding/json"
	"os"
	"runtime"
	"strings"
	"testing"
	"time"
)

func TestWindowsBridgeFilePickerOptions(t *testing.T) {
	picker, err := parseWindowsPickerOptions(false, json.RawMessage(`{"title":"选择 ZIP 插件包","defaultPath":"C:\\Users\\测试","single":true,"filters":[{"name":"ZIP 插件包","extensions":["zip"]}]}`))
	if err != nil || picker.Title != "选择 ZIP 插件包" || picker.DefaultPath != `C:\Users\测试` || !picker.Single || picker.Directory || picker.Filter != "ZIP 插件包|*.zip" {
		t.Fatalf("picker: %+v (%v)", picker, err)
	}
	folder, err := parseWindowsPickerOptions(true, json.RawMessage(`{}`))
	if err != nil || !folder.Directory || folder.Title != "选择项目文件夹" {
		t.Fatalf("picker: %+v (%v)", folder, err)
	}
	if _, err := parseWindowsPickerOptions(false, json.RawMessage(`{"filters":[{"name":"ZIP","extensions":["zip;*.exe"]}]}`)); err == nil {
		t.Fatal("accepted an invalid extension")
	}
}

func TestWindowsPickerRejectsNoninteractiveDesktop(t *testing.T) {
	if runtime.GOOS != "windows" || os.Getenv("EKD_TEST_NONINTERACTIVE_DESKTOP") != "1" {
		t.Skip("requires the Windows OpenSSH session")
	}
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	_, code, err := showWindowsPicker(ctx, windowsPickerOptions{})
	if code != "HOST_DIALOG_UNAVAILABLE" || err == nil || !strings.Contains(err.Error(), "交互桌面") {
		t.Fatalf("noninteractive picker: %s (%v)", code, err)
	}
}
