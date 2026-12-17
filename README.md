# Preflight

**Your first hour with Codex.** Preflight checks a project’s setup instructions. You’ll add a warning when the README leaves out how to run tests, prove the change works and review your first patch.

[Try the demo](https://mdmudassir0143.github.io/PreFlight/) · [Start locally](#start) · [Your ticket](#ticket-pf-12) · [CLI](#cli) · [Four-week program](PROGRAM.md) · [Facilitator notes](FACILITATOR.md)

## Start

The demo lets you explore four sample projects. **Do the exercise in your local copy** so the dashboard picks up your edits.

You’ll need Git, Node.js 22 or newer with npm, and an approved, signed-in [Codex app or editor integration](https://developers.openai.com/codex/). Check with `git --version` and `node -v`. Preflight has no packages to install.

**1. Start the dashboard.** In a terminal, run the following commands.

```sh
git clone https://github.com/mdmudassir0143/PreFlight.git
cd PreFlight
git switch -c workshop/pf-12
npm start
```

Open [the local dashboard](http://127.0.0.1:4173/#workshop) and leave this terminal running. **Preflight** is the project you’ll edit. **atlas-api** is a sample project it checks.

**2. Check your starting point.** Open a second terminal in the same `PreFlight` folder. Run these commands separately.

```sh
npm test
node src/cli.js --example atlas-api
```

- **15 tests pass** in Preflight. These verify the scanner itself.
- **5 passed · 1 issue** appears for Atlas. The existing warning is about architecture notes. Leave it alone. Your task is to catch a different problem the scanner misses today.

**3. Open the PreFlight folder in Codex.** Select the folder containing this README and package.json. If your client offers a choice, work locally so the dashboard can see your changes. Start a new conversation. A coding agent can read files, suggest edits and run commands. Review each requested action and its working directory. Keep the same conversation throughout the exercise.

**Optional baseline check** — run `npm run verify`. It should say “PF-12 is still open” and exit 1. That’s expected. The existing tests check what already works. This separate command checks the new feature you’re about to build.

![Atlas report and the first Codex prompt](docs/dashboard.png)

## Ticket PF-12

A new teammate opens the Atlas README and sees “We write tests.” The tests exist, but how do they run them?

PF-12 is the short name for this task. Change the scanner in `web/checks.js`. Leave the sample files unchanged. Add one finding named **Documented tests**. Keep the existing **Test script** finding. A person reading your warning should know which file to edit and what to add.

| Input | Expected new finding |
|---|---|
| Nonblank test script and README containing `npm test` or `npm run test` | Pass |
| Test script but no README or no matching command | Warning |
| No usable test script, even if README mentions a command | Skip |
| Invalid package JSON | Keep the existing Manifest error, omit the new row |

For this exercise accept lowercase commands on one line with spaces or tabs between words. Allow backticks, sentence endings and flags after the command. Reject lookalikes such as `pnpm test`, `npm test:ci`, `npm testing` and `npm test-unit`. We only check for text. A command in a “do not run” sentence can still match. Never execute a scanned project's scripts.

## The first hour

The first ten minutes include setup. Follow the six steps here or in the dashboard. **Copy prompt** puts the text on your clipboard. Paste it in Codex and send it. **Next step** only changes the instructions. Advance when you’ve checked the result.

### 01 Find the missing command · 0–10 min

Select **View Atlas files**. Find `scripts.test` in the sample package.json and compare it with the sample README. Ask Codex why the scanner misses the gap.

> Read ticket PF-12 in README.md. Why does atlas-api pass the Test script check when its README never says how to run tests? Don’t change any files.

**Checkpoint** The agent identifies a gap in the scanner. Editing the Atlas README would hide the problem.

### 02 Follow one check · 10–15 min

Select **All** and expand **Test script** for atlas-api. Compare the explanation with the command-line report you ran earlier.

> Trace Test script from the Atlas sample to the CLI and dashboard. Which file controls both results? Don’t edit anything yet.

Check the answer against [examples](web/examples.js), [shared rules](web/checks.js), [CLI](src/cli.js) and [dashboard](web/app.js). Find the four parts of a result — label, status, file and advice. Can you explain why a single edit can update both views?

### 03 Decide what counts · 15–25 min

> Plan PF-12 using the table in README.md. Explain how you’ll handle a missing README and avoid matching npm test:ci. Wait for my review before editing.

Predict the result for a README saying “We have no tests.” Ask the agent to revise any plan that executes scripts, adds dependencies or edits the sample files. Agree on how to handle a missing package.json before continuing.

### 04 Write a failing test · 25–40 min

> Add tests only in test/documented.test.js using node:test and strict assertions. Cover the PF-12 table and lookalikes. Run npm test and explain the failures. Stop before changing the scanner.

Run `npm test` yourself. Look for an absent finding where you expected Warning. A syntax error proves nothing about the rule. If everything passes, check whether the new test actually ran and whether the agent already edited the implementation.

### 05 Try the change · 40–52 min

> Implement PF-12 in web/checks.js. Run npm test and compare all four CLI examples with the README. Explain one case the rule could get wrong.

Refresh **your local dashboard**. Select **All** and compare the new row against these predictions. Run `npm run verify` again. This time it should exit 0. The hosted demo cannot see local edits.

| Example | Expected outcome |
|---|---|
| atlas-api | Two warnings. The new one tells you to document the test command. The original architecture warning remains. |
| orbit-web | Pass |
| relay-worker | Skip |
| broken-app | Manifest error and CLI exit code 1 |

Try `node src/cli.js --example atlas-api --json`. If the two views disagree, check the example name, save files and reload. If a test still fails, give Codex the exact failure and ask for a diagnosis before another edit.

### 06 Review your work · 52–60 min

> Review the changes, including test/documented.test.js, against PF-12. Point out unrelated edits and one possible false positive. Don’t edit or commit.

Select **Check my work** on the local dashboard. It runs the same four examples as `npm run verify`. If a result differs, return to step 5, fix the rule, save and refresh. On the public demo, **See the outcome** shows the expected results without grading your work.

**All four examples match?** The browser can’t see your terminal or Git history. In your second terminal, review the changes and run the full test suite. Open `test/documented.test.js` yourself because `git diff` omits new untracked files.

```sh
git status --short
git diff
npm test
```

If the tests pass, stage just the two files and inspect exactly what Git will record.

```sh
git add web/checks.js test/documented.test.js
git diff --cached
```

Once you can explain every change, make your local commit.

```sh
git commit -m "Report missing npm test instructions in README"
```

Check `git log -1 --oneline` for your commit. Tick the confirmation on the dashboard and select **Finish workshop**. This records no data outside the page. Stop the server in the first terminal with Ctrl+C.

**Before you close the laptop**, explain why the scanner should accept `npm test` and reject `npm test:ci`. What could still fool it? Compare your work with the [reference change](https://github.com/mdmudassir0143/PreFlight/compare/main...solution) only after you’ve answered. A different implementation can meet the same contract.

**Tomorrow**, pick a small issue in an approved project. Ask the agent to explain the behavior before editing, write one test that reproduces the gap and review the smallest fix you can defend.

## CLI

The command-line interface (CLI) can also check a local npm project. Run it from the PreFlight folder. Replace the example path with a project you have permission to inspect.

```sh
node src/cli.js .
node src/cli.js ../another-approved-project --json
node src/cli.js --example orbit-web
```

Output rows contain label, status, evidence file and advice. Warnings and skips exit 0. Inspection failures and malformed JSON exit 1. The CLI checks root-level README.md, AGENTS.md and package.json up to 1 MiB each and checks package-lock.json presence. It skips symlink entries. It does no recursive discovery, network calls or script execution. Use trusted, approved paths. The dashboard uses only embedded samples and stores the workshop step in browser storage.

Presence checks can miss alternative conventions. A passing report cannot establish code quality, security or agent performance.

## Stuck?

- **No new row after editing** — save `web/checks.js` and reload the local page. If `npm run verify` passes but the page still shows the starter, check which folder is running `npm start`.
- **Codex made the fix too early** — ask it to show the diff and separate its rule edit from the tests. Keep your own changes. Run the tests against the original rule before reapplying its patch.
- **Git asks for your identity** — follow your team’s Git setup instructions. Keep your staged work and finish the commit once your identity is configured.

- **Port busy** — stop the other server or run `PORT=4174 npm start` (PowerShell uses `$env:PORT=4174; npm start`). Use the printed URL.
- **Wrong baseline** — check `node -v`, `git status` and your directory. Use a fresh clone if you need a reset.
- **Agent unavailable** — pair with an approved participant or use the [facilitator fallback](FACILITATOR.md). The app and tests work offline.
- **Finished early?** Open **Test script → Try different inputs**. Change a sample file and compare the results. The [optional engineering lab](docs/ENGINEERING.md) explores whether these checks belong in CI.

[Back to start](#start) · [How this was built](BUILD.md) · [Adoption plan](PROGRAM.md)
