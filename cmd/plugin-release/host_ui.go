package main

import (
	"crypto/ed25519"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"

	"enhancedkimi/internal/plugins"
	"enhancedkimi/internal/webassets"
)

type hostUIPackage struct {
	version       string
	minCore       string
	archiveName   string
	archiveBytes  []byte
	archiveSHA256 string
	contentDigest string
	hostVersions  []string
	publishedAt   string
	releaseNotes  string
}

// Use the installed client's exact allowlist, bounds and content digest checks
// for both new and preserved Host UI bundles.
func verifiedHostUIArchive(dir string, entry *plugins.OfficialHostUIEntry) ([]byte, error) {
	data, err := readBoundedFile(filepath.Join(dir, entry.Archive), webassets.MaxHostUIArchiveBytes)
	if err != nil {
		return nil, fmt.Errorf("read host UI archive %s: %w", entry.Archive, err)
	}
	if int64(len(data)) != entry.ArchiveBytes || webassets.SHA256(data) != entry.ArchiveSHA256 {
		return nil, fmt.Errorf("host UI archive %s size or sha256 mismatch", entry.Archive)
	}
	if _, err := webassets.ExtractHostUIArchive(data, entry.ContentDigest); err != nil {
		return nil, fmt.Errorf("host UI archive %s failed strict client unpack check: %w", entry.Archive, err)
	}
	return data, nil
}

func loadHostUIPackage(dir, version, minCore, notes, publishedAt string) (*hostUIPackage, error) {
	dir = strings.TrimRight(dir, "/")
	if version == "" {
		return nil, errors.New("--host-ui-version is required with --host-ui-dir")
	}
	if !plugins.IsValidHostUIVersion(version) {
		return nil, fmt.Errorf("invalid --host-ui-version %q", version)
	}
	minCore = strings.TrimSpace(minCore)
	if minCore == "" {
		return nil, errors.New("--host-ui-min-core is required with --host-ui-dir")
	}
	if !plugins.IsValidCoreVersion(minCore) {
		return nil, fmt.Errorf("invalid --host-ui-min-core %q", minCore)
	}
	info, err := os.Stat(dir)
	if err != nil || !info.IsDir() {
		return nil, fmt.Errorf("--host-ui-dir %q is not a readable directory", dir)
	}
	requiredHostUIFiles := webassets.HostUIFiles()
	files := make(map[string][]byte, len(requiredHostUIFiles))
	var total int64
	for _, name := range requiredHostUIFiles {
		file := filepath.Join(dir, filepath.FromSlash(name))
		info, err := os.Lstat(file)
		if err != nil || !info.Mode().IsRegular() || info.Size() == 0 || info.Size() > webassets.MaxHostUIFileBytes {
			return nil, fmt.Errorf("host UI file %s is missing, empty, non-regular or too large", name)
		}
		data, readErr := readBoundedFile(file, webassets.MaxHostUIFileBytes)
		if readErr != nil || len(data) == 0 {
			return nil, fmt.Errorf("host UI package is missing, empty or unreadable: %s", name)
		}
		total += int64(len(data))
		if total > webassets.MaxHostUIExtractedBytes {
			return nil, errors.New("host UI exceeds extracted size limit")
		}
		files[name] = data
	}
	archive, err := buildDeterministicPluginZip(files)
	if err != nil {
		return nil, fmt.Errorf("zip host UI package: %w", err)
	}
	if int64(len(archive)) > webassets.MaxHostUIArchiveBytes {
		return nil, fmt.Errorf("host UI archive exceeds %d byte limit", webassets.MaxHostUIArchiveBytes)
	}
	sum := sha256.Sum256(archive)
	return &hostUIPackage{
		version:       version,
		minCore:       minCore,
		archiveName:   fmt.Sprintf("host-ui-%s.zip", version),
		archiveBytes:  archive,
		archiveSHA256: hex.EncodeToString(sum[:]),
		contentDigest: plugins.ContentDigest(files),
		hostVersions:  []string{"1.*"},
		publishedAt:   publishedAt,
		releaseNotes:  notes,
	}, nil
}

// loadPreservedHostUIPackage verifies an existing signed plugins-manifest.json
// and carries forward its validated hostUi entry and sibling zip archive so
// plugin-only releases never drop an already-published host-ui bundle.
func loadPreservedHostUIPackage(manifestPath string, keys map[string]ed25519.PublicKey) (*hostUIPackage, error) {
	raw, err := os.ReadFile(manifestPath)
	if err != nil {
		return nil, fmt.Errorf("read --preserve-host-ui-from %q: %w", manifestPath, err)
	}
	catalog, err := plugins.VerifySignedPluginManifest(raw, keys)
	if err != nil {
		return nil, fmt.Errorf("verify --preserve-host-ui-from %q: %w", manifestPath, err)
	}
	if catalog.HostUI == nil {
		return nil, nil
	}
	entry := catalog.HostUI
	archiveBytes, err := verifiedHostUIArchive(filepath.Dir(manifestPath), entry)
	if err != nil {
		return nil, fmt.Errorf("preserved host UI: %w", err)
	}
	return &hostUIPackage{
		version:       entry.Version,
		minCore:       entry.MinCoreVersion,
		archiveName:   entry.Archive,
		archiveBytes:  archiveBytes,
		archiveSHA256: entry.ArchiveSHA256,
		contentDigest: entry.ContentDigest,
		hostVersions:  append([]string(nil), entry.HostVersions...),
		publishedAt:   entry.PublishedAt,
		releaseNotes:  entry.ReleaseNotes,
	}, nil
}

// legacyV0214ManifestKeys freezes the exact plugin.json top-level fields that
// v0.2.14 accepts under json.Decoder.DisallowUnknownFields().
var legacyV0214ManifestKeys = map[string]bool{
	"id":             true,
	"name":           true,
	"version":        true,
	"apiVersion":     true,
	"description":    true,
	"author":         true,
	"license":        true,
	"hostVersions":   true,
	"entry":          true,
	"capabilities":   true,
	"minCoreVersion": true,
	"upstream":       true,
}

var legacyV0214EntryKeys = map[string]bool{
	"renderer": true,
	"settings": true,
}

var legacyV0214UpstreamKeys = map[string]bool{
	"repo":    true,
	"commit":  true,
	"license": true,
}

func readBoundedFile(path string, limit int64) ([]byte, error) {
	file, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer file.Close()
	data, err := io.ReadAll(io.LimitReader(file, limit+1))
	if err != nil {
		return nil, err
	}
	if int64(len(data)) > limit {
		return nil, fmt.Errorf("file exceeds %d byte limit", limit)
	}
	return data, nil
}
