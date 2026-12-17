import test from "node:test";
import assert from "node:assert/strict";
import { verify } from "../web/ticket.js";
import { examples } from "../web/examples.js";

const rule = (status) => ["Documented tests", status, "README.md", "Advice"];
function complete(files) {
  if (files === examples["broken-app"])
    return [["Manifest", "Error", "package.json", "Repair"]];
  if (files === examples["relay-worker"]) return [rule("Skip")];
  return [rule(files === examples["atlas-api"] ? "Warning" : "Pass")];
}
test("no rule is a starting point, not three failed examples", () => {
  assert.equal(verify(() => []).state, "missing");
});
test("a wrong result identifies the sample, expected and actual status", () => {
  const { state, results } = verify((files) =>
    files === examples["orbit-web"] ? [rule("Warning")] : complete(files),
  );
  assert.equal(state, "partial");
  assert.deepEqual(
    results.filter((r) => !r.ok),
    [{ name: "orbit-web", expected: "Pass", actual: "Warning", ok: false }],
  );
});
test("duplicate rows or a rule emitted after a parse failure cannot pass", () => {
  for (const key of ["atlas-api", "broken-app"]) {
    assert.equal(
      verify((files) =>
        files === examples[key]
          ? [...complete(files), rule("Warning")]
          : complete(files),
      ).state,
      "partial",
    );
  }
});
test("all four outcomes are needed to finish", () => {
  assert.equal(verify(complete).state, "ready");
  assert.equal(
    verify((files) => (files === examples["broken-app"] ? [] : complete(files)))
      .state,
    "partial",
  );
});
