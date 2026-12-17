import { scan } from "../web/checks.js";
import { verify } from "../web/ticket.js";
const { results, state } = verify(scan);
if (state === "missing") {
  console.log(
    "PF-12 is still open. The starter has no Documented tests check. Add it in web/checks.js during step 5.",
  );
} else {
  for (const { name, expected, actual, ok } of results)
    console.log(
      name,
      ok ? "✓ " + actual : "expected " + expected + ", got " + actual,
    );
  if (state === "ready")
    console.log(
      "All four examples match. Run npm test and review the diff before committing.",
    );
}
if (state !== "ready") process.exitCode = 1;
