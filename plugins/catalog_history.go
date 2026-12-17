package plugins

// v0214HistoricDigests records the directory digests the v0.2.14 release
// distributed (commit 3e14029). Upgrades from that build must keep accepting the
// already-installed copies, or every v2 plugin silently drops to v1 grants
// before its first online update lands.
var v0214HistoricDigests = map[string][]string{
	"kimicode-plus.kct":       {"3c33388443bf0c3cc38a64c15b16c08a0cbbf31ab138314c90a89c90f93e3f96"},
	"kimicode-plus.monitor":   {"70e185c64e601eae27fd8c1b884e56a31ba9a0f0badb1579639f40f182b5e75b"},
	"kimicode-plus.planner":   {"51a0e0a6733a77d6cb0fee1bb7b178ade5851c9e9ac72c2b164738abaa8e4056"},
	"kimicode-plus.scheduler": {"382c33716c42fb036d8dd096c5a54de5510eda75810c6d05899bf7d0bc073c19"},
}

// v0215HistoricDigests pins every v0.2.15 release digest to its plugin version.
var v0215HistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.accounts":     {"1.1.0", "1131df902e18e31bfea060729499db82104bc3dc1b36c4c650605c20459acdab"},
	"kimicode-plus.agent-config": {"1.0.0", "04ac40982c88c1d634e6cd6ad740700fb12e74a9dffebcd091912641355d0ec9"},
	"kimicode-plus.cache-guard":  {"1.0.0", "d2345faa72f0475944ef411db0528221479f5da6a29df62bac312b77e149fad8"},
	"kimicode-plus.cockpit":      {"1.0.0", "4394e8295f930bb5cf8a816b1800607143d083f06994f8fab5c79dedae55a174"},
	"kimicode-plus.diagnostics":  {"1.0.0", "c3d110b3e0c693db21bd129c7beb5b3759c088717bb186a1626e73d5c0c00cdf"},
	"kimicode-plus.guard":        {"1.0.0", "703319bcd3d4d8598e111a2ed74829b1b6a7baaede131d8946c68fdf82d6eb83"},
	"kimicode-plus.kct":          {"1.0.10", "83943144cc7a396ff0dde05ca0606e5412cfa47a97eaf2645fe000538d506e04"},
	"kimicode-plus.ledger":       {"1.0.0", "a5df32a91f6fb6491fbba252809e5ceff411cbe89fd5a8ff83d254ba9b264241"},
	"kimicode-plus.model-config": {"1.0.0", "9a2f5b900d892d9cbb26c40b6b3f0c24a55ef143859f3a2344c321639a6bf8d3"},
	"kimicode-plus.monitor":      {"1.1.4", "9ac347ab422b613699b30e1b21d8dc8cecb0bd172bffca7294b645b0c08c68eb"},
	"kimicode-plus.notifier":     {"1.1.0", "8af635eab586528cd8f48e6f6bcf262457ce4a5a6e14f32b6b2e37c3517763ba"},
	"kimicode-plus.pass":         {"1.0.0", "6bb627b21c7cf80d8a3252ffb85f67fb0a830351b231bfa3bb461b48960a1ccb"},
	"kimicode-plus.pet":          {"1.0.0", "491c453bc11b247a57ebcf9f135597743a27827766f78836e757eac30135962d"},
	"kimicode-plus.planner":      {"1.0.9", "7783530f28606c40e50f222b2082e6f904ce688c4bb2a9e8824f002a5c07c0b1"},
	"kimicode-plus.profiles":     {"1.0.0", "7af1eb3adee9922a4f4b18c95f48957a7ad89d7fdc8be9674e3f3c06b194249a"},
	"kimicode-plus.relay":        {"1.0.0", "171d2f32b2f0cc312fcd3235afb31b019ad62ac1b9907cf93374795dc9b2eddd"},
	"kimicode-plus.scheduler":    {"1.1.2", "669d3d37293b5ccbe6085a6b287d63aaa81f285a0cafa88205c6f6d4dd0da4ab"},
	"kimicode-plus.snippets":     {"1.0.0", "9e639b669bb017acfc45cbc123badbaea5a7ba82dc0b7a52e36cf128208755b8"},
	"kimicode-plus.tweaks":       {"1.0.0", "873d8bc0098b265716b77ade6e081e8f9d6dc20fe868cefe6dbe8e23ffd6c77e"},
	"kimicode-plus.worktree":     {"1.0.0", "163922680d9b6ece6e2a53693611cbb600a511109c857fbc23e606af08dee0c6"},
}

// v0216HistoricDigests pins plugin builds shipped in v0.2.16 before independent updates.
var v0216HistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.agent-config": {"1.0.1", "601e1a679482f507db80175c81486399d898b920c922c651edf4367f20dd8346"},
	"kimicode-plus.cache-guard":  {"1.0.1", "1badeb23af1f5315a43295db14191d5d3e6ebbdb4107a275202dd5c8f88c678e"},
	"kimicode-plus.cockpit":      {"1.0.1", "80add791f3a19082eda91931670dfc5dd968d866dc4ec2cfeb52c9ea888466a2"},
	"kimicode-plus.diagnostics":  {"1.0.1", "3511c62623f8b3e1d3b184e30a38c08cdee01820758955049f641d9fd005363e"},
	"kimicode-plus.guard":        {"1.0.1", "7e5a49ea03d6473df2795d554ee8cb48c3d3e14d12171fa7adf3206cb212d53b"},
	"kimicode-plus.ledger":       {"1.0.1", "b7813cb572a88d9772a1563d9813629239bb902759d71684cb0b966dccf0a403"},
	"kimicode-plus.model-config": {"1.0.1", "39e7e727a55a7b26a523a341e19f0549933d500bf3b8acfe8a8d28284e9cc4bb"},
	"kimicode-plus.notifier":     {"1.1.1", "5bb2a7a3b798be91b55022a1395f2d4bc93dd65c7b7ea9dba87c3d5197f66313"},
	"kimicode-plus.pass":         {"1.0.1", "afc759953b4ee5dd98f60fc3472e903b368bf408f0d54ea049202b71b57b2933"},
	"kimicode-plus.pet":          {"1.0.1", "183f4afe2a6ff48426413f873c595ed108ce88312ac2ad211dd3b137c2195933"},
	"kimicode-plus.planner":      {"1.0.10", "4a805ab91e97187cc6c14c90f1247650c2bd5416a5614c488ec30b3076e6436b"},
	"kimicode-plus.profiles":     {"1.0.1", "fee5b0b03f5f59199778125e25e6364ce3c8c64750d7640d7f9b5c1433329505"},
	"kimicode-plus.relay":        {"1.0.1", "96d7efcf485f3e98279aacb1e79cc6c77c026a4fe73470176153ed03f0bca150"},
	"kimicode-plus.snippets":     {"1.0.1", "7b469dae5cb87262d34383130d2c39a12b6a9c5fd860b034c98acf5ac6c94639"},
}

var v0216UpdateHistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.cockpit": {"1.0.2", "7e1d754f86cd02f51802830f9880deec7059f6d1552a160dd1d29d525ee4f8a6"},
	"kimicode-plus.guard":   {"1.0.2", "bc196c08e0e93e1bef200662f92f80b037de747fea9efc69364b426e023ad23c"},
}

var v0218HistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.cockpit": {"1.0.3", "0af67dca3704921c393024dd1d51508a414080fe8408106afb4f5d348eeb87ff"},
	"kimicode-plus.guard":   {"1.0.3", "dfa19b7dbbe0e05f2530e0f0a4e72b45a40e5469008931a553dbfa761b5cfc22"},
	"kimicode-plus.ledger":  {"1.0.2", "f26584a4efd5226c1b9c71a1efe1741766bfaa8af6c7b0e9ac0c89f3a0debf3e"},
	"kimicode-plus.pet":     {"1.0.2", "ae7e68387efb210d189a8cc9c616ab575ed8ceba0d6fedabda545ede2773d097"},
	"kimicode-plus.tweaks":  {"1.0.1", "0a356aae64358e91fc2550f63f199ab4c62f884a96e6326114b70d2320c6a2c7"},
}

var v0219UpdateHistoricDigests = map[string][]struct{ version, digest string }{
	"kimicode-plus.cockpit": {
		{"1.0.6", "54ff16dfb5796ce1c3a8ab6215b2e7915e42e42478eb1f46cf082a523d5a2306"},
	},
	"kimicode-plus.monitor": {
		{"1.1.6", "5997c0e6c149b78aab75e1d55ec500abae08a989801bb0318385b3264972833c"},
	},
	"kimicode-plus.pet": {
		{"1.0.3", "bc3c91dae4d230a4a03925e7490a352fa53a3dfed0a7f120a0edbec38a698a2c"},
		{"1.0.4", "6003776ede577cfa70a91af527ba7135cfe34c7615db8bb1a93b835144a1b33c"},
	},
	"kimicode-plus.relay": {
		{"1.0.3", "5d8dd181dc4d31cfa3888d6a68983157beffadd4d59e54549b281efcc92f2c97"},
	},
	"kimicode-plus.tweaks": {
		{"1.0.3", "bcf13bca7680d6632c349222950655df90d6c5fe81ca67fbd43703275648899e"},
		{"2.0.0", "480ba457d474dcbf429feddfc2f091420f69b21f778a29d805734a7763ccb3ac"},
		{"2.0.1", "7a474fe802c593c4beb8cc5cd6f32c5566cbaa20b3c38ddb08a05b7166246963"},
	},
}

var v0220Wave1AHistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.cockpit":  {"1.0.4", "e3ede7f37204f371e0468a5c29c4ea277b6165fbe7c6a7333e7a9c2e75b8af50"},
	"kimicode-plus.guard":    {"1.0.4", "dd4cefad94260a8625f87741d1b24946ab703797dd5d4d07471b9b3e0b3ead30"},
	"kimicode-plus.ledger":   {"1.0.3", "7c02ce623aabbe86bd9495aa261bbb481025f640b1165bd3e4bea5e0931f7fbe"},
	"kimicode-plus.relay":    {"1.0.2", "8a40452cda64470bb691d17d1b229d5e8df2ddef6541f798b2c61bd5684e8e78"},
	"kimicode-plus.snippets": {"1.0.2", "baf7fdd6168a97ecd36b29298dbcc2ee95b2b1c86f2e0734952d62a569fba5ef"},
}

var v0220Wave1BHistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.accounts":     {"1.1.1", "f8f422518d0a254de7769423fd186506cf4696b81d39f62e2d01bbfccaf5d32e"},
	"kimicode-plus.agent-config": {"1.0.2", "e0635655ad4b3d11eb83197a8af6b84e5bf3efa1d819be926cd68a289db75e4f"},
	"kimicode-plus.cache-guard":  {"1.0.2", "d1eb443b1ff46ba371dd5682fabca371898b80f2d435dcc3573967011a6529dc"},
	"kimicode-plus.model-config": {"1.0.2", "754fcb8288f50ae583df29462311c1f1a6c0009657ef48181f3f89a0e1af2dcb"},
	"kimicode-plus.planner":      {"1.0.11", "de9b3b2a523cc2683c3ec4091112479f2bfce72e3ff271b62e8755d0803d041e"},
	"kimicode-plus.profiles":     {"1.0.2", "8684f172096fa70ab65e8551f4f16fd099969e87a455f5ff1988fda36d5d7a35"},
}

var v0220Wave2To4HistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.cockpit":     {"1.0.5", "34548783703acd4aaeb4ef7d836df815ea1d41e1bfc2294fed00b9bb0c1ddd1b"},
	"kimicode-plus.diagnostics": {"1.0.2", "c1a6b7132c4100bad6d4de54986eb436126ad75f45d907e503998b9593b69484"},
	"kimicode-plus.kct":         {"1.0.11", "74899409f9094f6d1391bc702373d06c10042c0c5d528be58618e3bbbf994180"},
	"kimicode-plus.monitor":     {"1.1.5", "e19f58467d22e42034ad562ff74bba2417e917c668ab640a996d4cbedec504ac"},
	"kimicode-plus.notifier":    {"1.1.2", "bd216015d4aebe128cc8adbf2d47b1cb2b70ee0d4458fce154a247dd2647c01d"},
	"kimicode-plus.pass":        {"1.0.2", "312f2cad273dda5270eadcd7f76db6c0dd5bb3ac5ecc542f038fba49988b7bd3"},
	"kimicode-plus.pet":         {"1.0.5", "705be00109e8c03f560962ac9d156812b38a34969a58cf777bffcaa0fd209d93"},
	"kimicode-plus.scheduler":   {"1.1.3", "3935696a636f08bdab0c66daf714ab37fcc26c784de5612ee193087ca4b1370d"},
	"kimicode-plus.tweaks":      {"1.0.2", "fa74dbbbc184166a40b1407e89e7dd875eebdfd2ac2ff621ba24a46cd7bd9705"},
	"kimicode-plus.worktree":    {"1.0.1", "688cb95221d8f466aa61a0ac34a642b2e36ecec0e047c0e1bfcd524bdfd15d73"},
}

// v0222UpdateHistoricDigests pins plugin builds superseded by the v0.2.23-era
// official plugin updates. Tweaks 2.0.3 (M8 final tip 37adc69) and Monitor
// 1.1.8 (M9 merged at 0673757) both move the sidebar tidy layer onto the host
// shared buses and require the matching core release.
var v0222UpdateHistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.monitor": {"1.1.7", "19a7bdec12f2867ea750aa72b51e2f1dcd84ecffbee8c59622633816f97814d8"},
	"kimicode-plus.tweaks":  {"2.0.2", "1fe33e5d5c5a34ce1ed72a1561ecdcad9cbc139bab667b3d9f2bf791234033c8"},
}

var v0223UpdateHistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.tweaks": {"2.0.3", "647e99abe554bab220e3dfaf5fc46de1a7ac90edeb79a532fc3018002ace6409"},
}

var v0224UpdateHistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.accounts":    {"1.1.2", "8a05626d621a01960011a99647ed6fedc6d56896d335eea16683c4e1fa91ece9"},
	"kimicode-plus.cache-guard": {"1.0.3", "f61179f84e5ce0f4df692552b2ff6fae764ee9ed7ef130a43d76f1733187d64a"},
	"kimicode-plus.cockpit":     {"1.0.7", "cf86bc3047fec956cd0c8355acae4c732219944adcd1bedc0fe604928c3a9dee"},
	"kimicode-plus.monitor":     {"1.1.8", "2be6f07ea12556ac48856b1023aa2ddf3744d905727ae3224c3fc860faa06ebc"},
	"kimicode-plus.notifier":    {"1.1.3", "d20a6102b14b0228ce584dedcdb25a22bc6b446a697a5b4ba65052e5bc53cf50"},
	"kimicode-plus.pass":        {"1.0.3", "82538c8b3f7edc54b0c474e64a2de2bb2921dfb4217d704a31bb5ebcad3a8899"},
	"kimicode-plus.planner":     {"1.0.12", "137e5a893a2b5fadc747d26350bc97b0eae302d71e3ff754c85c99717d5005cf"},
	"kimicode-plus.relay":       {"1.0.4", "46dcc70e15854796fcbfcb314f7d659218e225c2ae949592603436e04df9bee1"},
}

var v0225UpdateHistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.accounts":    {"1.1.3", "b60491a4ff115118aa8d61a0904f007d19b98137fad23442abbe4317497bcd0d"},
	"kimicode-plus.cache-guard": {"1.0.4", "790bda70de4a8332d05227b6636ead35ae8d0753a8dcc67989441bd50637bc36"},
}

var v0226UpdateHistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.cache-guard": {"1.0.5", "dd4d0dca7aeee97bd45f78f2de640bf24185aaa9a40bc61a7251c57e44f07ee2"},
}

var v0227UpdateHistoricDigests = map[string]struct{ version, digest string }{
	"kimicode-plus.cockpit": {"1.0.8", "809cd5a8c2fa82bf5cf25536261531ea85dcfa60ead5ca94810f26880f85f224"},
	"kimicode-plus.tweaks":  {"2.0.4", "e5a9c2d39566c6852ff2f934671b2d3159aa9128fd0734b52c7adab4d3b3c74c"},
}

// OfficialDigestSets returns the build-time allowlist of official plugin
// content, as plugin id → {historic version → digests, current version →
// digest}. A historic digest only blesses an install whose manifest still
// claims the version that shipped it, so the manager can pin digests to
// versions without re-deriving them here.
func OfficialDigestSets() (map[string]map[string][]string, error) {
	out := make(map[string]map[string][]string, len(officialCatalog))
	for _, item := range officialCatalog {
		id := item.ID
		versions := map[string][]string{item.Version: {CurrentOfficialDigests[id]}}
		if previous, ok := v0216HistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if previous, ok := v0218HistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		for _, previous := range v0219UpdateHistoricDigests[id] {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if previous, ok := v0220Wave1AHistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if previous, ok := v0220Wave1BHistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if previous, ok := v0220Wave2To4HistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if previous, ok := v0222UpdateHistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if previous, ok := v0223UpdateHistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if previous, ok := v0224UpdateHistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if previous, ok := v0225UpdateHistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if previous, ok := v0226UpdateHistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if id == "kimicode-plus.agent-config" {
			versions["1.0.5"] = []string{"1dcdabb406b8e272c8a76a9ff4e64cec5156a34f454809a8a6a24eb4c435494a"}
			versions["1.0.3"] = []string{"177f464aa1eadf10d9c58d86a5e5e978e153579946d7d4082bf2af43aeb08266"}
			versions["1.0.4"] = []string{
				"9f396f78d5b3027507d16521f2b249bc7a4237ebc71f46722bd5f964a2124a21",
				"7de3592332b422aca18fdab7ef8d67aff99d7b8b024406c01d8c869eba2bfe79",
			}
		}
		if previous, ok := v0227UpdateHistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if previous, ok := v0216UpdateHistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if previous, ok := v0215HistoricDigests[id]; ok {
			versions[previous.version] = append(versions[previous.version], previous.digest)
		}
		if version, ok := officialV0214Versions[id]; ok {
			versions[version] = append(versions[version], v0214HistoricDigests[id]...)
		}
		out[id] = versions
	}
	return out, nil
}

// officialV0214Versions pins the version each historic digest shipped as.
var officialV0214Versions = map[string]string{
	"kimicode-plus.kct":       "1.0.9",
	"kimicode-plus.monitor":   "1.1.3",
	"kimicode-plus.planner":   "1.0.8",
	"kimicode-plus.scheduler": "1.1.1",
}
