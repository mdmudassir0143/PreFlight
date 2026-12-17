# From first commit to independent use

**Four-week pilot · one 60-minute session per week.** One platform engineer facilitates. Team leads choose low-risk tickets and assign reviewers. Before kickoff, confirm approved Codex access, data boundaries and a sandbox clone. Record a baseline from a recent comparable task for each volunteer, including elapsed time to passing tests and review rounds.

| Week | Practice | Evidence and proposed target |
|---|---|---|
| **1 · First commit** | 10 min setup and first prompt, 30 min exploration and tests, 20 min implementation and review. Complete PF-12 with synthetic data. | 90% produce a passing commit within the hour and explain one rejected input. Log time to first scan and setup blockers. |
| **2 · Repository context** | 10 min demo, 35 min paired work, 15 min teach-back. Scan one approved checkout locally. Verify one finding manually and improve setup or agent guidance. | 80% have a teammate reproduce a verification command from their revised instructions. Record false positives separately. |
| **3 · Review a real change** | 10 min scope a low-risk ticket, 35 min reproduce and fix, 15 min peer review. Require a regression test, a minimal diff and normal CI. | 75% submit a reviewable patch. Reviewers check evidence, scope and author understanding. Compare rework with baseline. |
| **4 · Independent repeat** | 35 min independent second task, 15 min peer demo, 10 min retrospective. Publish a team playbook with examples and escalation contacts. | 70% complete a second verified task without facilitator intervention and explain one agent suggestion they questioned. |

**Measurement.** Use the original enrolled cohort as denominator, report counts alongside percentages and record absences. Collect only aggregate timings, outcomes and blocker categories. Keep prompts, customer data and source out of the tracker. Ask the same 1–5 confidence question before and after the pilot (“Can I verify an agent-generated patch independently?”).

**Decision.** Expand if week-four independence meets target, median review rounds have not increased and there are no unresolved data-handling incidents. Otherwise repeat the weakest exercise with fixes. Pause immediately for a data concern and follow the client's incident process. Check repeat use two weeks later. Small pilot comparisons are directional.
