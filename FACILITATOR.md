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

**Reviewer shortcut** Use a separate clone of solution, run npm test, then npm start. Advance to Check ticket. The dashboard checks samples only. Inspect the actual test assertions and staged changes too.
