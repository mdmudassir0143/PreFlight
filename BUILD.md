# Build notes

Codex built the scanner, sample repositories, browser workshop, CLI, tests and guide. The initial design called for a TypeScript project with a separate UI stack. I chose plain JavaScript modules so Node and the browser run the same rule directly, with no package installation or compilation during class.

The starter deliberately checks for a test script without checking its documentation. The reference branch adds tests first, then changes one rule file. Review the two commits with `git log --oneline origin/main..origin/solution` in a fresh clone.

The dashboard uses samples so reviewers can reproduce exactly the same scenarios without granting a website access to a repository. The CLI reads local files. The guide uses explicit learner checkpoints because the page cannot observe Codex conversations or Git commits.

**Next improvement** Pilot this with five first-time users. Record time to first scan and where they first need help, then revise the most common sticking point before expanding the workshop.
