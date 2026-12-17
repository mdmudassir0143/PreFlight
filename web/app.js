import { scan } from "./checks.js";
import { examples } from "./examples.js";

const $ = (id) => document.getElementById(id);
for (const name of Object.keys(examples)) $("repo").add(new Option(name, name));
let rows;
function render() {
  rows = scan(examples[$("repo").value]);
  const count = (status) => rows.filter((row) => row[1] === status).length;
  const total = rows.length - count("Skip");
  $("count").textContent = count("Pass") + "/" + total;
  const ring = document.querySelector(".ring");
  ring.style.setProperty("--pass", (100 * count("Pass")) / total + "%");
  ring.style.setProperty("--warn", 100 * (1 - count("Error") / total) + "%");
  $("headline").textContent =
    count("Pass") === total
      ? "All applicable checks passed"
      : "Review suggested";
  $("stats").textContent = ["Pass", "Warning", "Error", "Skip"]
    .filter(count)
    .map((s) => s + " " + count(s))
    .join("  ·  ");
  $("rows").replaceChildren();
  for (const [label, status, file, tip] of rows) {
    if (
      $("filter").ariaPressed === "true" &&
      !["Error", "Warning"].includes(status)
    )
      continue;
    const item = document.createElement("details");
    item.innerHTML = "<summary></summary><p></p>";
    const badge = document.createElement("span");
    badge.className = badge.textContent = status;
    item.firstChild.append(label, badge);
    item.lastChild.textContent = file + " — " + tip;
    $("rows").append(item);
  }
  if (!$("rows").childElementCount) $("rows").textContent = "No open issues.";
}
$("filter").onclick = () => {
  $("filter").ariaPressed = String($("filter").ariaPressed !== "true");
  render();
};
$("repo").onchange = render;
$("files").onclick = () => {
  document.querySelector("pre").textContent = Object.entries(
    examples[$("repo").value],
  )
    .map(([k, v]) => k + "\n" + v)
    .join("\n\n");
  document.querySelector("dialog").showModal();
};
$("save").onclick = () => {
  const link = document.createElement("a");
  link.download = $("repo").value + ".md";
  const report =
    "# " +
    $("repo").value +
    "\n\n" +
    rows
      .map(
        ([label, status, file, tip]) =>
          "- **" + status + "** " + label + " (" + file + ") — " + tip,
      )
      .join("\n");
  link.href = URL.createObjectURL(
    new Blob([report], { type: "text/markdown" }),
  );
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
render();

const steps = [
  [
    "Meet the team",
    5,
    "Maya, platform lead · “Welcome aboard! Atlas has tests, but new hires can’t find the command. Open the sample files and see what’s missing.”",
    "Read README.md and summarize ticket PF-12. Explain the baseline report for atlas-api. Don’t edit files.",
  ],
  [
    "Trace a finding",
    10,
    "Open a passing finding. Can you explain which file it checks?",
    "Trace Test script from sample files through the scanner to both interfaces. Name the smallest edit surface. No edits.",
  ],
  [
    "Challenge the plan",
    10,
    "A teammate suggests matching the word “tests”. Try that idea against Atlas.",
    "Plan PF-12 using the acceptance table. Explain why matching just “tests” or “npm test:ci” would mislead us. Wait for review.",
  ],
  [
    "Make it fail first",
    15,
    "Run the new tests before approving the fix. Confirm the failure is the missing rule.",
    "Add PF-12 tests only. Run npm test and show the intended failure. Stop before implementation.",
  ],
  [
    "Implement and verify",
    12,
    "Refresh after editing. Compare Atlas and Orbit, then inspect Relay and the broken manifest.",
    "Implement the smallest change to web/checks.js for PF-12. Run npm test and compare all four CLI examples. Explain any remaining limitations.",
  ],
  [
    "Own your commit",
    8,
    "Review git diff and git status. Commit only the rule and tests when you can explain both.",
    "Review the diff against PF-12. Flag unrelated edits and give one possible false positive. Do not edit or commit.",
  ],
];
let step = 0;
try {
  step = Number(localStorage.getItem("pf-step")) || 0;
} catch {}
if (!steps[step]) step = 0;
function guide() {
  const [title, time, task, prompt] = steps[step];
  $("step").textContent =
    "DAY ONE   /   " + (step + 1) + " OF 6   ·   " + time + " MIN";
  $("title").textContent = title;
  $("task").textContent = task;
  $("prompt").textContent = prompt;
  $("copy").textContent = "Copy prompt";
  $("back").disabled = !step;
  $("next").textContent = step === 5 ? "Check ticket" : "Next step →";
  $("result").textContent = "";
  try {
    localStorage.setItem("pf-step", step);
  } catch {}
}
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText($("prompt").textContent);
    $("copy").textContent = "Copied ✓";
  } catch {
    $("copy").textContent = "Select and copy the text above";
  }
};
$("back").onclick = () => {
  step--;
  guide();
};
$("next").onclick = () => {
  if (step < 5) {
    step++;
    guide();
    return;
  }
  const ok =
    ["atlas-api", "orbit-web", "relay-worker"].every((name, i) =>
      scan(examples[name]).some(
        ([label, status]) =>
          label === "Documented tests" &&
          status === ["Warning", "Pass", "Skip"][i],
      ),
    ) && scan(examples["broken-app"]).some((row) => row[1] === "Error");
  $("result").textContent = ok
    ? "Four examples passed! Confirm npm test and review your commit."
    : "PF-12 pending. Check the acceptance table and refresh your local dashboard after editing.";
};
guide();
