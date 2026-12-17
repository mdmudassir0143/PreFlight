# Run the room

Before class, clone main into a clean folder. Confirm Node 22+, Git author setup, approved Codex sign-in and localhost access. Have a second clone ready for demonstration. Share the starter URL only. Pair a driver with a reviewer and swap at minute 25.

**Opening** “Which command would you run on your first day here? Atlas says it has tests. Show me where it tells you how.” Give people a minute to inspect the files before introducing the agent.

**At minute 15** ask someone to trace a row. **At 25** collect one counterexample from each pair. **At 40** ask for a red assertion. **At 52** have everyone reload locally and demonstrate the four examples. **At 60** ask what they would independently verify tomorrow.

| Signal | Intervention |
|---|---|
| Restricted network | Provide an approved offline copy with Git history. Use the CLI if localhost is blocked. No packages need downloading. |
| Agent unavailable | Pair with an authorized driver. If all access fails, rehearse the prompts and manually review the reference diff. Schedule a hands-on retry and count this as incomplete. |
| Agent changed fixtures | Inspect git status and diffs together. Ask for a narrow reversal of its own edits. Preserve other work. |
| Behind at minute 40 | Start with the Atlas warning and Orbit pass. Pair for missing cases before declaring success. |
| Finished early | Compare two proposed boundaries for npm test. Add a negative case and defend the trade-off. |

## Reviewer shortcut

In a clean checkout of `main`, run `npm test` (green), then `npm run verify` (PF-12 open, exit 1). The first command tests existing behavior. The second checks the feature the learner will add.

For a separate reference checkout, stop any server on port 4173 first.

```sh
git clone --branch solution https://github.com/mdmudassir0143/PreFlight.git PreFlight-reference
cd PreFlight-reference
npm test
npm run verify
npm start
```

Select the sixth segment above the prompt, then **Check my work**. The samples should match. Leave the confirmation unchecked during a walkthrough unless you actually made the commit.

**Exit check** Ask the learner to show a failing assertion from before the fix, the same test passing afterward, and one input that still fools the rule. A green dashboard alone doesn’t demonstrate those skills.
