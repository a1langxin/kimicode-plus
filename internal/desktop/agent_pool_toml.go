package desktop

import (
	"errors"
	"os"
	"time"
)

var (
	agentPoolReloadTimeout  = 2500 * time.Millisecond
	agentPoolReloadInterval = 40 * time.Millisecond
)

func backupAgentPoolMigration(root *os.Root, original []byte) (string, error) {
	name := "config.toml.agent-pool-" + time.Now().Format("20060102-150405.000000000") + ".bak"
	f, err := root.OpenFile(name, os.O_CREATE|os.O_EXCL|os.O_WRONLY, 0600)
	if err != nil {
		return "", err
	}
	if _, err = f.Write(original); err == nil {
		err = f.Sync()
	}
	if err = errors.Join(err, f.Close()); err != nil {
		return "", errors.Join(err, root.Remove(name))
	}
	return name, nil
}
