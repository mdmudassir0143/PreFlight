import { test } from "node:test";
import assert from "node:assert/strict";
import { scan } from "../web/checks.js";

function finding(readme, script = "node --test") {
  const files = {
    "package.json": JSON.stringify({ scripts: { test: script } }),
  };
  if (readme !== undefined) files["README.md"] = readme;
  return scan(files).find(([label]) => label === "Documented tests");
}

for (const text of [
  "Run `npm test`.",
  "npm run test.",
  "npm\ttest -- --watch",
]) {
  test("accept " + text, () => assert.equal(finding(text)?.[1], "Pass"));
}

for (const text of [
  undefined,
  "We write tests",
  "pnpm test",
  "npm testing",
  "npm test:ci",
  "npm test-unit",
  "npm\ntest",
]) {
  test("warn for " + String(text), () => {
    const row = finding(text);
    assert.equal(row?.[1], "Warning");
    assert.equal(row[2], "README.md");
    assert.match(row[3], /npm test/);
  });
}

test("skip unusable test scripts", () => {
  for (const script of [" ", null, 42])
    assert.equal(finding("npm test", script)?.[1], "Skip");
  assert.equal(Object.fromEntries(scan({}))["Documented tests"], "Skip");
});
test("avoid advice when manifest cannot be parsed", () => {
  const rows = scan({ "package.json": "{" });
  assert.equal(Object.fromEntries(rows).Manifest, "Error");
  assert.ok(!rows.some((row) => row[0] === "Documented tests"));
});
