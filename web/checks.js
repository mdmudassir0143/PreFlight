// Each rule returns [label, status, evidence, next step].
export function scan(files) {
  const rows = [];
  const readme = files["README.md"] || "";
  const agents = files["AGENTS.md"] || "";
  function check(label, ok, source, advice) {
    rows.push([
      label,
      ok ? "Pass" : "Warning",
      source,
      ok ? "Found the expected signal." : advice,
    ]);
  }
  check(
    "Project overview",
    readme.trim(),
    "README.md",
    "Describe what this project does.",
  );
  check(
    "Setup instructions",
    /\bnpm (?:ci|install|start)\b/.test(readme),
    "README.md",
    "Include the first command a new contributor should run.",
  );
  check(
    "Dependency lock",
    "package-lock.json" in files,
    "package-lock.json",
    "Commit a lockfile if the project uses npm dependencies.",
  );
  check(
    "Agent guidance",
    agents.trim(),
    "AGENTS.md",
    "Record local conventions for the agent.",
  );
  check(
    "Architecture notes",
    /\b(?:architecture|structure)\b/i.test(agents),
    "AGENTS.md",
    "Explain where application code and tests live.",
  );

  let pkg = {};
  try {
    if ("package.json" in files) pkg = JSON.parse(files["package.json"]);
  } catch {
    rows.push([
      "Manifest",
      "Error",
      "package.json",
      "Invalid JSON. Repair the manifest and scan again.",
    ]);
    return rows;
  }
  const script = pkg?.scripts?.test;
  const hasTest = typeof script === "string" && script.trim().length > 0;
  check(
    "Test script",
    hasTest,
    "package.json",
    "Define a test script that runs the project checks.",
  );
  // Match a standalone command on one line, allowing Markdown delimiters.
  const command =
    /(?:^|[\s`"'(>])npm[ \t]+(?:run[ \t]+)?test(?=$|[\s`"'),;!?]|\.(?=\s|$))/;
  if (hasTest) {
    check(
      "Documented tests",
      command.test(readme),
      "README.md",
      "Add `npm test` to README.md so contributors can verify changes.",
    );
  } else {
    rows.push([
      "Documented tests",
      "Skip",
      "package.json",
      "No test script to document.",
    ]);
  }
  return rows;
}
