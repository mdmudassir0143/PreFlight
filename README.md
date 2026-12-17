# Preflight  ·  Day One

**Your first hour with Codex.** Ship a small change to a repository scanner that you can take back to your team.

[Start the workshop](#start) · [Ticket PF-12](#ticket-pf-12) · [CLI](#cli) · [Four-week program](PROGRAM.md) · [Facilitator notes](FACILITATOR.md)

![Preflight showing five of six checks passing for Atlas alongside the first workshop prompt](docs/dashboard.png)

> **Maya, platform lead** “Atlas has a test suite. Three new hires asked me how to run it this week. Our scanner says the test script exists. Can you make it tell us whether the README explains how to run it?”

## Start

Bring Git, Node.js 22+ with npm, and an approved, signed-in [Codex environment](https://developers.openai.com/codex/). A coding agent can inspect files, propose edits and run commands in your workspace. You decide what to accept. Use only these fictional examples during class.

```sh
git clone https://github.com/mdmudassir0143/PreFlight.git
cd PreFlight
npm start
```

Open **[127.0.0.1:4173](http://127.0.0.1:4173)**. Leave that terminal running. No install, API key or database is needed for Preflight. Codex uses its own account and network settings. In a second terminal inside the clone, run the following.

```sh
git switch -c workshop/pf-12
npm test
node src/cli.js --example atlas-api
```

Expect **5 passing tests** and **5 of 6 findings passing**. The tests describe scanner behavior. The findings describe Atlas. You're on the starter branch if there's no “Documented tests” row.

## Ticket PF-12

Add one finding named **Documented tests**. Keep the existing **Test script** finding. A person reading your warning should know which file to edit and what to add.

| Input | Expected new finding |
|---|---|
| Nonblank test script and README containing `npm test` or `npm run test` | Pass |
| Test script but no README or no matching command | Warning |
| No usable test script, even if README mentions a command | Skip |
| Invalid package JSON | Keep the existing Manifest error, omit the new row |

For this exercise accept lowercase commands on one line with spaces or tabs between words. Allow backticks, sentence endings and flags after the command. Reject lookalikes such as `pnpm test`, `npm test:ci`, `npm testing` and `npm test-unit`. We only check for text. A command in a “do not run” sentence can still match. Never execute a scanned project's scripts.

## The first hour

### 01 Meet the team · 0–5 min

Complete [Start](#start). Open **View source files** on Atlas. Compare the test script with “We write tests.” Could a new hire copy a command from that sentence?

Open the cloned folder in Codex, start a new conversation and paste the prompt below. Keep the same conversation for the rest of the hour. If asked for permission, review the command and directory first.

> Read README.md and summarize ticket PF-12. Explain the baseline report for atlas-api. Don’t edit files.

**Checkpoint** The agent identifies a gap in the scanner. Editing the Atlas README would hide the problem.

### 02 Trace a finding · 5–15 min

Expand **Test script**. Switch to Orbit, then Relay. Use the same prompt here or copy it from the Day One panel.

> Trace Test script from sample files through the scanner to both interfaces. Name the smallest edit surface. No edits.

Check the answer against [examples](web/examples.js), [shared rules](web/checks.js), [CLI](src/cli.js) and [dashboard](web/app.js). Find the row with four fields. Explain to a partner why one rule can update both interfaces.

### 03 Challenge the plan · 15–25 min

> Plan PF-12 using the acceptance table. Explain why matching just “tests” or “npm test:ci” would mislead us. Wait for review.

Predict the result for a README saying “We have no tests.” Ask the agent to revise any plan that executes scripts, adds dependencies or edits the fixtures. Agree on how to handle a missing manifest before continuing.

### 04 Make it fail first · 25–40 min

> Add PF-12 tests only, in test/documented.test.js. Use node:test and strict assertions. Cover the table and lookalikes. Run npm test and show the intended failure. Stop before implementation.

Run `npm test` yourself. Look for an absent finding where you expected Warning. A syntax error proves nothing about the rule. If everything passes, check whether the new test actually ran and whether the agent already edited the implementation.

### 05 Implement and verify · 40–52 min

> Implement the smallest change to web/checks.js for PF-12. Run npm test and compare all four CLI examples. Explain any remaining limitations.

Refresh **your local dashboard**. Turn off “Issues only” and compare the new row against these predictions. Use **Check ticket** in the last panel for a second check. The hosted demo cannot see local edits.

| Example | Expected outcome |
|---|---|
| atlas-api | Warning with a command to document |
| orbit-web | Pass |
| relay-worker | Skip |
| broken-app | Manifest error and CLI exit code 1 |

Try `node src/cli.js --example atlas-api --json`. If the two views disagree, check the example name, save files and reload. If a test still fails, give Codex the exact failure and ask for a diagnosis before another edit.

### 06 Own your commit · 52–60 min

> Review the diff against PF-12. Flag unrelated edits and give one possible false positive. Do not edit or commit.

Inspect the new test file too. Git diff alone misses untracked files.

```sh
git status --short
git diff
npm test
git add web/checks.js test/documented.test.js
git diff --cached
git commit -m "Report missing npm test instructions in README"
```

**Done** when you can explain one rejected match, show the four outcomes and identify one limitation. Stop the server with Ctrl+C. Compare with the [reference change](https://github.com/mdmudassir0143/PreFlight/compare/main...solution) after committing. A different implementation can meet the same contract.

## CLI

```sh
node src/cli.js .
node src/cli.js ../another-approved-project --json
node src/cli.js --example orbit-web
```

Output rows contain label, status, evidence file and advice. Warnings and skips exit 0. Inspection failures and malformed JSON exit 1. The CLI checks root-level README.md, AGENTS.md and package.json up to 1 MiB each and checks package-lock.json presence. It skips symlink entries. It does no recursive discovery, network calls or script execution. Use trusted, approved paths. The dashboard uses only embedded samples and stores the workshop step in browser storage.

Presence checks can miss alternative conventions. A passing report cannot establish code quality, security or agent performance.

## Stuck?

- **Port busy** — stop the other server or run `PORT=4174 npm start` (PowerShell uses `$env:PORT=4174; npm start`). Use the printed URL.
- **Wrong baseline** — check `node -v`, `git status` and your directory. Use a fresh clone if you need a reset.
- **Agent unavailable** — pair with an approved participant or use the [facilitator fallback](FACILITATOR.md). The app and tests work offline.
- **Finished early** — write a failing example for a misleading negative sentence. Discuss whether you would narrow the rule or clarify its wording.

[Back to start](#start) · [How this was built](BUILD.md) · [Adoption plan](PROGRAM.md)
