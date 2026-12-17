import { examples } from "./examples.js";

// The starter test suite is green. This separate acceptance check goes green
// only after the learner implements the missing rule.
export const targets = {
  "atlas-api": "Warning",
  "orbit-web": "Pass",
  "relay-worker": "Skip",
  "broken-app": "Manifest error only",
};

export function verify(scan) {
  let found = false;
  const results = Object.entries(targets).map(([name, expected]) => {
    const rows = scan(examples[name]);
    const matches = rows.filter(([label]) => label === "Documented tests");
    if (matches.length) found = true;
    const errors = rows.filter(([, status]) => status === "Error");
    let actual =
      matches.length > 1 ? "Duplicate rows" : (matches[0]?.[1] ?? "Missing");
    if (name === "broken-app") {
      if (matches.length) actual = "Unexpected row";
      else if (errors.length === 1 && errors[0][0] === "Manifest")
        actual = expected;
    } else if (errors.length) actual = "Unexpected error";
    return { name, expected, actual, ok: actual === expected };
  });
  return {
    results,
    state: results.every((r) => r.ok) ? "ready" : found ? "partial" : "missing",
  };
}
