# When a green check is misleading

[Back to the workshop](../README.md) · [Scanner](../web/checks.js) · [Contract tests](../test/contracts.test.js)

**Optional lab · 10 minutes after the first commit.** A platform team wants to block merges when a project lacks test instructions. Would you enable that policy with this scanner? Collect evidence before deciding.

## 1. Try to fool the check

Open **atlas-api → Test script → Try different inputs**. The table compares the original scan with a new scan of one edited file. Each preset replaces the entire file. Changing files or closing the window discards your draft.

| Change | Prediction | Why it matters |
|---|---|---|
| package.json → Blank script | Test script warns. After PF-12, Documented tests skips. | The file parses but has no command to document. |
| package.json → Invalid JSON | Manifest errors. Script checks disappear. Other findings survive. | A missing result can mean a failed prerequisite. |
| package-lock.json → Empty file, then Remove file | Pass, then Warning | Presence tells us nothing about lockfile integrity. |
| AGENTS.md → Keyword only | Architecture notes passes | The sentence denies that guidance exists. |
| README.md → Misleading instruction | After the reference fix, Documented tests passes | “Do not run npm test” contains the right words but gives the opposite advice. |

Expand **Selected check · JSON output**. Compare the edited row with the baseline from the terminal.

```sh
node src/cli.js --example atlas-api --json
node src/cli.js --example broken-app --json
node --test test/contracts.test.js
```

The second command intentionally exits 1. The CLI reads the original sample. Browser edits never reach it.

## 2. Trace the data

```text
Local folder → src/cli.js ──────┐
                               ├─ scan(files) → rows → terminal / JSON / report
Browser samples → web/app.js ──┘
                        └─ compare → scan(original) + scan(copy) → result table
```

The scanner takes a map of root filenames to text. It never opens files or runs package scripts. The CLI supplies file contents, while the browser supplies synthetic data. The local server serves an explicit list of static files. There is no repository upload endpoint.

Every row is an ordered array of four strings, for example:

```json
["Architecture notes","Warning","AGENTS.md","Explain where application code and tests live."]
```

The comparison joins rows by label, so labels must be unique and stable. A dash is a presentation convention for an absent row. **Skip** is a decision returned by a rule. Consumers should preserve that distinction.

The [contract tests](../test/contracts.test.js) run the CLI in a separate process and compare parsed JSON with direct scanner output. This catches serialization and exit-code regressions. Both paths share the same rule, so agreement alone cannot prove correctness. The ticket tests supply independent expectations.

## 3. Make the rollout decision

**Recommendation** — start with advisory reports. A keyword match can pass misleading instructions and miss valid alternatives such as a workspace-specific command. A warning exits 0. Invalid JSON produces an Error row and exits 1. A filesystem failure can exit 1 with only stderr. A CI wrapper must check the exit code, handle missing output and distinguish inspection failures from policy violations.

Before enforcing a rule, review a representative set of approved repositories with maintainers. Include different package managers, monorepos and projects without tests. Track incorrect warnings and missed gaps separately. Agree on acceptable error rates and who owns exceptions before blocking merges.

**Design exercise** — a second team wants localized labels. Ask Codex for a migration plan that introduces stable rule IDs without breaking existing JSON consumers. Require a compatibility test for the old output. Explain how you would roll back the change.

**Scope** — the CLI inspects trusted local paths only. It checks a few root filenames, limits text files to 1 MiB and ignores symlink entries. It does not resolve workspaces, validate package schemas or guarantee safety against a directory changing during inspection.
