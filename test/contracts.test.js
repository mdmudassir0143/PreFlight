import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { scan } from "../web/checks.js";
import { examples } from "../web/examples.js";
import { compare } from "../web/experiment.js";

for (const [name, files] of Object.entries(examples)) {
  test(
    name +
      " CLI JSON matches the shared scanner and returns the expected exit code",
    () => {
      const { status, stdout, stderr } = spawnSync(
        process.execPath,
        ["src/cli.js", "--example", name, "--json"],
        { encoding: "utf8" },
      );
      assert.equal(status, name === "broken-app" ? 1 : 0, stderr);
      const rows = JSON.parse(stdout);
      assert.deepEqual(rows, scan(files));
      assert.equal(
        new Set(rows.map(([label]) => label)).size,
        rows.length,
        "labels must be unique for comparison",
      );
      for (const row of rows) {
        assert.equal(row.length, 4);
        assert.ok(row.every((field) => typeof field === "string"));
        assert.ok(["Warning", "Pass", "Skip", "Error"].includes(row[1]));
      }
    },
  );
}
test("invalid JSON suppresses script checks without mutating the original input", () => {
  const files = Object.freeze({ ...examples["atlas-api"] });
  const results = compare(files, "package.json", "{");
  const result = (label) => results.find((r) => r.label === label);
  assert.equal(result("Manifest").after, "Error");
  assert.equal(result("Test script").after, "—");
  assert.equal(result("Architecture notes").after, "Warning");
  assert.deepEqual(scan(files), scan(examples["atlas-api"]));
});
test("lockfile presence distinguishes an empty file from an absent one", () => {
  const status = (draft) =>
    compare(examples["atlas-api"], "package-lock.json", draft).find(
      (r) => r.label === "Dependency lock",
    ).after;
  assert.equal(status(""), "Pass");
  assert.equal(status(undefined), "Warning");
});
