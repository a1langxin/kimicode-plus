package plugins

import (
	"encoding/json"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"slices"
	"sort"
	"strings"

	"enhancedkimi/internal/pluginpackage"
)

// OfficialCatalogEntry is the offline guidance metadata for one official plugin.
// It carries no module bytes: the core presents it before any online check so the
// page can offer on-demand first installs, and the signed catalog fills in the
// verifiable archive metadata after a successful check.
type OfficialCatalogEntry struct {
	ID               string   `json:"id"`
	Name             string   `json:"name"`
	Description      string   `json:"description,omitempty"`
	Version          string   `json:"version"`
	APIVersion       int      `json:"apiVersion,omitempty"`
	MinCoreVersion   string   `json:"minCoreVersion,omitempty"`
	HostVersions     []string `json:"hostVersions,omitempty"`
	Capabilities     []string `json:"capabilities,omitempty"`
	Category         string   `json:"category,omitempty"`
	EntryHint        string   `json:"entryHint,omitempty"`
	DefaultInstalled bool     `json:"defaultInstalled,omitempty"`
	Recommended      bool     `json:"recommended,omitempty"`
}

// OfficialCatalog returns the lightweight built-in guidance for every official
// plugin. The list is compiled in, so it is available offline and before the
// first signed-catalog check; it never carries archives or digests, which only
// the signed catalog can vouch for.
func OfficialCatalog() []OfficialCatalogEntry {
	out := slices.Clone(officialCatalog)
	for i := range out {
		out[i].Capabilities = slices.Clone(out[i].Capabilities)
		out[i].HostVersions = slices.Clone(out[i].HostVersions)
	}
	return out
}

// CheckOfficialIDSet verifies a loaded plugin set matches the official catalog
// exactly: every official plugin must be present, and nothing outside the
// catalog may sneak into a signed release. Packaging runs this before signing so
// an unregistered development plugin in the repository directory fails the build
// instead of silently shipping inside plugins-manifest.json.
func CheckOfficialIDSet(loaded map[string]map[string][]byte) error {
	official := map[string]bool{}
	for _, item := range officialCatalog {
		if item.ID == "" || official[item.ID] || CurrentOfficialDigests[item.ID] == "" {
			return fmt.Errorf("invalid or duplicate official catalog entry %q", item.ID)
		}
		official[item.ID] = true
	}
	var missing, extra []string
	for id := range official {
		if _, ok := loaded[id]; !ok {
			missing = append(missing, id)
		}
	}
	for id := range loaded {
		if !official[id] {
			extra = append(extra, id)
		}
	}
	sort.Strings(missing)
	sort.Strings(extra)
	if len(missing) > 0 {
		return fmt.Errorf("missing official plugins: %s", strings.Join(missing, ", "))
	}
	if len(extra) > 0 {
		return fmt.Errorf("unregistered plugins not present in the official catalog: %s", strings.Join(extra, ", "))
	}
	return nil
}

// CurrentOfficialDigests holds the canonical content digest of each official plugin.
var CurrentOfficialDigests = map[string]string{
	"kimicode-plus.accounts":     "fffa18baa81dc36a5936dbcc4a5eae419a711aabfca8fc16972b021694ca98ff",
	"kimicode-plus.agent-config": "53d50ee843a8682df5f231f4ecce07d01d8351eb0b4c0dc45d4496e90698230c",
	"kimicode-plus.browser-ext":  "7a2e215b86763d583577ac5c6e97e0277fbee905bf67110858e2b3b6aa64daea",
	"kimicode-plus.cache-guard":  "98b7bdcfe5135c39878fc1373b6fa877b30fe35753765654c6ce10e300596cb0",
	"kimicode-plus.cockpit":      "4a038b5e711917d80736542755160a8b11e980871ce4a63f82d122d38099605f",
	"kimicode-plus.diagnostics":  "00778e5726d56a3eabcbaf1032e29c07ea0ad6090e109829c11938a0a1ed1838",
	"kimicode-plus.guard":        "4f15328c8443c781bd26987400718f253482d7dc2085c1a7c6977680224b199a",
	"kimicode-plus.kct":          "d82e37ff1a16f8be38a6bc94f488dbdd162ddc433ec3cb247670e6a616f6d611",
	"kimicode-plus.ledger":       "a9fb2c38edb8645530a0921174592000c8ef59cb55cb939d028586fe7fad3c8d",
	"kimicode-plus.model-config": "d3f2451d48a3f7f1b50aa7ba0e38685609f6b5533c11e05eb632a80a52bec1e4",
	"kimicode-plus.monitor":      "45fad3f627a8b7bbc95ccce7a864149b8e153a0580d6da5a86dd621c1de16f9b",
	"kimicode-plus.notifier":     "ce7bedd27f1490e8d0daa3c1d38a3cbeb01545be76c69bd80816580fce9d17a4",
	"kimicode-plus.pass":         "9b17bb89f96f687e0cff8ffbdf05e08faec6db6d536e100c606742b7a10f4436",
	"kimicode-plus.pet":          "f634327a697aa3cb2bac1a3dfeb7b8fa65b1f3edb3eb90b2f094c7c337f650e9",
	"kimicode-plus.planner":      "e246fb71aba21d4b4a6de8543c6371721df938fac9893a191b114d221bac08de",
	"kimicode-plus.profiles":     "c638462a226fb72628e1fc5921c040c39b32944dbb180f20248d886dbc4d2e79",
	"kimicode-plus.relay":        "033aa6aa05b6795b28a596d7f66744299720dfe77250152ce460e8b2df25e3cd",
	"kimicode-plus.scheduler":    "4463eac53aa5579f67cd45c0cb1d4089331ca903f2fb45e4b4ee21190ae31868",
	"kimicode-plus.snippets":     "493a1d5ddc35e3deab455b56d6dd923fd149e4d93012a2cf588f55dcb19f716b",
	"kimicode-plus.tweaks":       "ad84e18d3c16ab0c7965c39e75fef44b23414ed1358a2eb323ff7f44feb0886b",
	"kimicode-plus.worktree":     "dc057608bd9c633127012ad19e3cfdcec6f41fbe1e9625c942040c62f709f0a1",
}

// OfficialDigests keeps the single-digest contract the original manager options
// used: the digest each official plugin currently ships. Historic digests stay
// in OfficialDigestSets, which is what the manager consults.
func OfficialDigests() (map[string]string, error) {
	out := make(map[string]string, len(CurrentOfficialDigests))
	for id, digest := range CurrentOfficialDigests {
		out[id] = digest
	}
	return out, nil
}

// skippedPluginDir excludes the hello template, the shared build
// implementation, standalone source trees and dot directories from packaged
// releases.
func skippedPluginDir(name string) bool {
	return strings.HasPrefix(name, ".") || name == "example-hello" || name == "build" || strings.HasSuffix(name, "-src")
}

// LoadDiskPlugins scans dir for official plugin directories (a directory that
// contains a plugin.json). The template, the shared build implementation and
// the build-source directories are skipped.
// Every entry in a plugin directory must be a regular file or directory.
func LoadDiskPlugins(dir string) (map[string]map[string][]byte, error) {
	return loadDiskPlugins(dir, nil)
}

func LoadDiskPluginsWithNotes(dir string) (map[string]map[string][]byte, map[string]string, error) {
	notes := map[string]string{}
	files, err := loadDiskPlugins(dir, notes)
	return files, notes, err
}

func loadDiskPlugins(dir string, notes map[string]string) (map[string]map[string][]byte, error) {
	cleaned := filepath.Clean(dir)
	dirInfo, err := os.Lstat(cleaned)
	if err != nil {
		return nil, err
	}
	if dirInfo.Mode()&os.ModeSymlink != 0 {
		return nil, fmt.Errorf("plugins directory %s must not be a symlink", dir)
	}
	if !dirInfo.IsDir() {
		return nil, fmt.Errorf("plugins directory %s is not a directory", dir)
	}
	dirRoot, err := os.OpenRoot(cleaned)
	if err != nil {
		return nil, err
	}
	defer dirRoot.Close()

	topFile, err := dirRoot.Open(".")
	if err != nil {
		return nil, err
	}
	topStat, err := topFile.Stat()
	if err != nil {
		_ = topFile.Close()
		return nil, err
	}
	if !topStat.IsDir() || !os.SameFile(dirInfo, topStat) {
		_ = topFile.Close()
		return nil, fmt.Errorf("plugins directory %s changed while opening", dir)
	}
	entries, err := topFile.ReadDir(-1)
	_ = topFile.Close()
	if err != nil {
		return nil, err
	}
	sort.Slice(entries, func(i, j int) bool { return entries[i].Name() < entries[j].Name() })

	out := map[string]map[string][]byte{}
	for _, entry := range entries {
		name := entry.Name()
		if skippedPluginDir(name) {
			continue
		}
		info, err := dirRoot.Lstat(name)
		if err != nil {
			return nil, err
		}
		if info.Mode()&os.ModeSymlink != 0 {
			return nil, fmt.Errorf("plugin directory %s must not be a symlink", name)
		}
		if !info.IsDir() {
			continue
		}
		pkgRoot, err := dirRoot.OpenRoot(name)
		if err != nil {
			return nil, err
		}
		var releaseNotes string
		var notesOut *string
		if notes != nil {
			notesOut = &releaseNotes
		}
		files, err := readPlainPluginTree(pkgRoot, name, info, notesOut)
		_ = pkgRoot.Close()
		if err != nil {
			return nil, err
		}
		raw, hasManifest := files["plugin.json"]
		if !hasManifest {
			continue
		}
		var header struct {
			ID string `json:"id"`
		}
		if err := json.Unmarshal(raw, &header); err != nil {
			return nil, fmt.Errorf("plugin %s has an unreadable manifest: %w", name, err)
		}
		if header.ID == "" {
			return nil, fmt.Errorf("plugin %s has no id", name)
		}
		if _, duplicate := out[header.ID]; duplicate {
			return nil, fmt.Errorf("plugin id %s appears twice under %s", header.ID, dir)
		}
		out[header.ID] = files
		if notes != nil {
			notes[header.ID] = releaseNotes
		}
	}
	return out, nil
}

// readPlainPluginTree validates and reads a plugin directory in a single pass
// under confined per-directory os.Root handles, verifying each opened directory
// and file against Lstat via os.SameFile and addressing every child strictly by
// its direct name inside its pinned parent os.Root so no parent-path swap or
// check-then-read TOCTOU window can succeed.
func readPlainPluginTree(root *os.Root, label string, expectedRootInfo os.FileInfo, releaseNotes *string) (map[string][]byte, error) {
	files := map[string][]byte{}
	var walkRoot func(relDir string, dirRoot *os.Root, expectedInfo os.FileInfo) error
	walkRoot = func(relDir string, dirRoot *os.Root, expectedInfo os.FileInfo) error {
		d, err := dirRoot.Open(".")
		if err != nil {
			return fmt.Errorf("plugin %s is unreadable: %w", label, err)
		}
		dStat, err := d.Stat()
		if err != nil {
			_ = d.Close()
			return fmt.Errorf("plugin %s is unreadable: %w", label, err)
		}
		if !dStat.IsDir() || (expectedInfo != nil && !os.SameFile(expectedInfo, dStat)) {
			_ = d.Close()
			return fmt.Errorf("plugin %s: directory %s changed while opening", label, relDir)
		}
		children, err := d.ReadDir(-1)
		_ = d.Close()
		if err != nil {
			return fmt.Errorf("plugin %s is unreadable: %w", label, err)
		}
		sort.Slice(children, func(i, j int) bool { return children[i].Name() < children[j].Name() })
		for _, child := range children {
			name := child.Name()
			relPath := name
			if relDir != "." {
				relPath = relDir + "/" + name
			}
			linfo, err := dirRoot.Lstat(name)
			if err != nil {
				return fmt.Errorf("plugin %s: entry %s: %w", label, relPath, err)
			}
			lmode := linfo.Mode()
			if lmode&os.ModeSymlink != 0 {
				return fmt.Errorf("plugin %s contains a symlink at %s; packaging only accepts plain files and directories", label, relPath)
			}
			if !lmode.IsDir() && !lmode.IsRegular() {
				return fmt.Errorf("plugin %s contains a non-regular file at %s (mode %s); packaging only accepts plain files and directories", label, relPath, lmode)
			}
			if lmode.IsDir() {
				subRoot, err := dirRoot.OpenRoot(name)
				if err != nil {
					return fmt.Errorf("plugin %s: open dir %s: %w", label, relPath, err)
				}
				walkErr := walkRoot(relPath, subRoot, linfo)
				_ = subRoot.Close()
				if walkErr != nil {
					return walkErr
				}
				continue
			}
			isNotes := releaseNotes != nil && relPath == "RELEASE_NOTES.md"
			if !isNotes && !pluginpackage.IsRuntimeFile(relPath) {
				continue
			}
			f, err := dirRoot.Open(name)
			if err != nil {
				return fmt.Errorf("plugin %s: open %s: %w", label, relPath, err)
			}
			fInfo, err := f.Stat()
			if err != nil {
				_ = f.Close()
				return fmt.Errorf("plugin %s: stat %s: %w", label, relPath, err)
			}
			if !os.SameFile(linfo, fInfo) {
				_ = f.Close()
				return fmt.Errorf("plugin %s: entry %s changed while opening", label, relPath)
			}
			if !fInfo.Mode().IsRegular() {
				_ = f.Close()
				return fmt.Errorf("plugin %s contains a non-regular file at %s (mode %s); packaging only accepts plain files and directories", label, relPath, fInfo.Mode())
			}
			data, err := io.ReadAll(f)
			_ = f.Close()
			if err != nil {
				return fmt.Errorf("plugin %s: read %s: %w", label, relPath, err)
			}
			if isNotes {
				*releaseNotes = strings.TrimSpace(string(data))
			} else {
				files[relPath] = data
			}
		}
		return nil
	}
	if err := walkRoot(".", root, expectedRootInfo); err != nil {
		return nil, err
	}
	return files, nil
}
