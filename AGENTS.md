# Working agreements

- Follow the learner's current phase. For exploration or planning, do not edit. For a test-only request, stop after reporting the failing assertion.
- Architecture: web/checks.js is the shared pure scanner. web/examples.js supplies fictional inputs. src/cli.js owns filesystem access. web/app.js renders results.
- Use Node 22+ built-ins and browser APIs. Run npm test from the root. Smoke-test with node src/cli.js --example atlas-api.
- Keep evidence intact. Do not change samples, remove tests, fetch a solution or execute a scanned package's scripts.
- Explain changed files and remaining uncertainty. Leave commits to the learner.
