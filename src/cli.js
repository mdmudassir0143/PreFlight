import { lstatSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { scan } from "../web/checks.js";
import { examples } from "../web/examples.js";

function inspect(root) {
  if (!lstatSync(root).isDirectory()) throw Error("Expected a directory");
  const files = {};
  for (const name of [
    "README.md",
    "AGENTS.md",
    "package.json",
    "package-lock.json",
  ]) {
    const path = join(root, name);
    const stat = lstatSync(path, { throwIfNoEntry: false });
    if (!stat?.isFile()) continue;
    if (stat.size > 1_048_576 && name !== "package-lock.json")
      throw Error(name + " exceeds 1 MiB");
    files[name] =
      name === "package-lock.json" ? "" : readFileSync(path, "utf8");
  }
  return files;
}

const args = process.argv.slice(2);
const json = args.includes("--json");
const [target = ".", example] = args.filter((arg) => arg !== "--json");
try {
  const files =
    target === "--example" && Object.hasOwn(examples, example)
      ? examples[example]
      : target === "--example"
        ? null
        : inspect(target);
  if (!files) throw Error("Choose " + Object.keys(examples).join(", "));
  const rows = scan(files);
  if (json) console.log(JSON.stringify(rows, null, 2));
  else
    for (const [label, status, source, tip] of rows)
      console.log(
        status.padEnd(9),
        label,
        "·",
        source,
        status === "Pass" ? "" : "\n           " + tip,
      );
  if (rows.some((row) => row[1] === "Error")) process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
