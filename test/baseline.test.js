import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { scan } from "../web/checks.js";
import { examples } from "../web/examples.js";

test("Atlas has a test script and lacks architecture guidance", () => {
  const rows = Object.fromEntries(scan(examples["atlas-api"]));
  assert.equal(rows["Test script"], "Pass");
  assert.equal(rows["Architecture notes"], "Warning");
});
test("Orbit passes all checks", () => {
  assert.ok(scan(examples["orbit-web"]).every((row) => row[1] === "Pass"));
});
test("invalid JSON produces an actionable error", () => {
  assert.ok(
    scan(examples["broken-app"]).some(
      (row) => row[1] === "Error" && row[2] === "package.json",
    ),
  );
});
test("a directory without metadata is supported", () => {
  assert.equal(Object.fromEntries(scan({}))["Test script"], "Warning");
});
test("CLI reads this checkout and produces JSON", () => {
  const rows = JSON.parse(
    execFileSync(process.execPath, ["src/cli.js", ".", "--json"]),
  );
  assert.equal(Object.fromEntries(rows)["Test script"], "Pass");
});
