# Build notes

Codex built the scanner, sample repositories, browser workshop, CLI, tests and guide. The initial design called for a TypeScript project with a separate UI stack. I chose plain JavaScript modules so Node and the browser run the same rule directly, with no package installation or compilation during class.

The starter deliberately checks for a test script without checking its documentation. The reference branch adds tests first, then changes one rule file. Review the two commits with `git log --no-merges --oneline origin/main..origin/solution` in a fresh clone.

The dashboard uses samples so reviewers can reproduce exactly the same scenarios without granting a website access to a repository. The CLI reads local files. The guide uses explicit learner checkpoints because the page cannot observe Codex conversations or Git commits.

## What I checked

I separated the starter regression suite (`npm test`) from the ticket check (`npm run verify`) so new developers can distinguish a working setup from an unfinished task. The ticket check covers four observable outcomes. It can miss an implementation that hardcodes those samples. The learner’s own tests should include at least one fresh input, and the reviewer should inspect the code.

An early version showed three failures to anyone who reached the final step with the starter unchanged. I replaced that list with an explanation and a route back to implementation. The demo shows expected behavior and the local app checks actual code. Only the learner can confirm the Git commit.

**Next improvement** Pilot this with five first-time users. Record time to first scan and where they first need help, then revise the most common sticking point before expanding the workshop.
