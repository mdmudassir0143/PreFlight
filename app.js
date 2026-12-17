import { picker } from "./picker.js";
import { verify, targets } from "./ticket.js";
import { experiment } from "./experiment.js";
import { scan } from "./checks.js";
import { examples } from "./examples.js";
const $ = (id) => document.getElementById(id);
const route = document.querySelector(".route");
const flown = route.cloneNode();
flown.setAttribute("class", "flown");
flown.setAttribute("pathLength", "6");
route.after(flown);
const paths = {
  repo: "M5 4a2 2 0 0 1 2-2h12v18H7a2 2 0 0 1 0-4h12M5 4v14m5-12v5l2-1 2 1V6",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14",
  branch:
    "M6 8v8m12-8q0 5-6 5t-6 4M3 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0M3 19a3 3 0 1 0 6 0 3 3 0 1 0-6 0M15 5a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  external: "M6 18 18 6M7 6h11v11",
  down: "m6 9 6 6 6-6",
  left: "M20 12H4m7-7-7 7 7 7",
  right: "M4 12h16m-7-7 7 7-7 7",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  files: "M3 6h7l2 2h9v12H3ZM3 6V4h8l2 2h7v2",
  copy: "M9 9h12v12H9ZM15 5V3H3v12h2",
  Pass: "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0m6 0 3 3 5-6",
  Warning: "M12 3 1 21h22ZM12 10v4m0 3v.15",
  Error: "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0m7-3 6 6m0-6-6 6",
  Skip: "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0m6 0h8",
  info: "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 11v5m0-9v.1",
};
function icon(name, size = 16) {
  const el = document.createElement("i");
  el.className = name;
  el.innerHTML =
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="' +
    paths[name] +
    '"/></svg>';
  return el;
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => el.replaceWith(icon(el.dataset.icon)));
function enter(el, x = 0) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.getAnimations().forEach((a) => a.cancel());
  el.animate(
    [
      {
        opacity: 0.4,
        transform: reduced ? "none" : "translate(" + x + "px, 0)",
      },
      { opacity: 1, transform: "none" },
    ],
    { duration: reduced ? 120 : 220, easing: "cubic-bezier(.23,1,.32,1)" },
  );
}
const evidence = {
  "Project overview":
    "The README contains text. Check that it explains what the project does.",
  "Setup instructions": "The README mentions an npm setup command.",
  "Dependency lock": "The project includes a package-lock.json file.",
  "Agent guidance": "AGENTS.md contains instructions for a coding agent.",
  "Architecture notes":
    "AGENTS.md mentions the project structure or architecture.",
  "Test script":
    "The project defines a test script. Does the README tell you how to run it?",
  "Documented tests": "The README includes a test command.",
};
for (const name of Object.keys(examples)) $("repo").add(new Option(name, name));
const repoPicker = picker($("repo"), [
  "Starter project",
  "Complete setup",
  "No test script",
  "Invalid manifest",
]);
let rows;
function render() {
  repoPicker.sync();
  rows = scan(examples[$("repo").value]);
  const count = (status) => rows.filter((row) => row[1] === status).length;
  const issues = count("Warning") + count("Error");
  $("count").textContent =
    count("Pass") +
    " passed · " +
    issues +
    (issues === 1 ? " issue" : " issues") +
    (count("Skip") ? " · " + count("Skip") + " skipped" : "");
  $("rows").replaceChildren();
  for (const [label, status, file, tip] of rows) {
    if (
      $("filter").ariaPressed === "true" &&
      !["Error", "Warning"].includes(status)
    )
      continue;
    const item = document.createElement("details");
    const summary = document.createElement("summary");
    const source = document.createElement("span");
    source.textContent = file;
    summary.setAttribute("aria-label", [label, status, file].join(", "));
    summary.title = status;
    summary.append(icon(status, 18), label, source, icon("down"));
    const detail = document.createElement("p");
    detail.textContent =
      status +
      " · " +
      file +
      " — " +
      (status === "Pass" ? evidence[label] || tip : tip);
    const inspect = document.createElement("button");
    inspect.className = "inspect";
    inspect.textContent = "Try different inputs";
    inspect.append(icon("right"));
    inspect.onclick = () =>
      experiment($("repo").value, examples[$("repo").value], label, file);
    item.append(summary, detail, inspect);
    $("rows").append(item);
  }
  if (!$("rows").childElementCount) {
    const message = document.createElement("p");
    message.textContent =
      "No issues found. Choose All to see the checks that passed.";
    $("rows").append(message);
  }
  enter($("rows"));
}
for (const id of ["all", "filter"])
  $(id).onclick = () => {
    if ($(id).ariaPressed === "true") return;
    $("filter").ariaPressed = String(id === "filter");
    $("all").ariaPressed = String(id === "all");
    render();
  };
$("repo").onchange = render;
$("files").onclick = () => {
  $("dialogTitle").textContent = $("repo").value;
  $("source").replaceChildren();
  const tabs = document.createElement("div");
  tabs.className = "fileTabs";
  const contents = document.createElement("pre");
  $("source").append(tabs, contents);
  for (const [file, value] of Object.entries(examples[$("repo").value])) {
    const code = document.createElement("pre");
    code.textContent = value;
    if (file === "package.json") {
      try {
        code.textContent = JSON.stringify(JSON.parse(value), null, 2);
      } catch {
        /* Show malformed samples exactly as written. */
      }
    }
    const tab = document.createElement("button");
    tab.textContent = file;
    tab.onclick = () => {
      for (const child of tabs.children)
        child.ariaPressed = String(child === tab);
      contents.textContent = code.textContent;
      enter(contents, 3);
    };
    tabs.append(tab);
  }
  tabs.firstChild.click();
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
const isLocal = ["127.0.0.1", "localhost", "[::1]"].includes(location.hostname);
$("preview").hidden = isLocal;
if (isLocal) {
  $("startAction").href = "#workshop";
  $("localLink").href = "#workshop";
  $("localLink").firstChild.textContent = "Continue to the workshop ";
  $("start-title").textContent = "Check your setup";
  const [instructions, baseline] = document.querySelectorAll("#setup p");
  instructions.textContent =
    "You’re running Preflight locally. Leave the server open. In a second terminal, run these commands from the same PreFlight folder.";
  baseline.textContent =
    "On the starter, all 15 tests pass. The Atlas report shows one warning about architecture notes. That’s expected.";
  $("commands").replaceChildren();
  for (const line of ["npm test", "node src/cli.js --example atlas-api"]) {
    const code = document.createElement("code");
    code.textContent = line;
    $("commands").append(code);
  }
  for (const a of document.querySelectorAll(".links a")) {
    a.href = "./" + a.href.split("/blob/main/")[1];
  }
}
const steps = [
  [
    "Find the missing command",
    10,
    "Compare the test script in package.json with the README. Open your Preflight folder in Codex and paste this prompt.",
    "Read ticket PF-12 in README.md. Why does atlas-api pass the Test script check when its README never says how to run tests? Don’t change any files.",
  ],
  [
    "Follow one check",
    5,
    "Expand Test script in the Atlas report. Find out how the same check shows up in your terminal and browser.",
    "Trace Test script from the Atlas sample to the CLI and dashboard. Which file controls both results? Don’t edit anything yet.",
  ],
  [
    "Decide what counts",
    10,
    "Would “We write tests” help you run them? Compare the plan with the PF-12 table before approving it.",
    "Plan PF-12 using the table in README.md. Explain how you’ll handle a missing README and avoid matching npm test:ci. Wait for my review before editing.",
  ],
  [
    "Write a failing test",
    15,
    "After Codex adds the tests, run npm test yourself. Look for a missing check where you expected a warning.",
    "Add tests only in test/documented.test.js using node:test and strict assertions. Cover the PF-12 table and lookalikes. Run npm test and explain the failures. Stop before changing the scanner.",
  ],
  [
    "Try the change",
    12,
    "After the edit, refresh your local dashboard. Choose All and look for Documented tests. Switch projects to check all four examples.",
    "Implement PF-12 in web/checks.js. Run npm test and compare all four CLI examples with the README. Explain one case the rule could get wrong.",
  ],
  [
    "Review your work",
    8,
    "Ask Codex for a second opinion. Then check your change against four sample projects.",
    "Review the changes, including test/documented.test.js, against PF-12. Point out unrelated edits and one possible false positive. Don’t edit or commit.",
  ],
];
let step = 0;
try {
  step = Number(localStorage.getItem("pf-step")) || 0;
} catch {}
if (!steps[step]) step = 0;
steps.forEach(([title], index) => {
  const button = document.createElement("button");
  button.title = index + 1 + ". " + title;
  button.setAttribute("aria-label", button.title);
  button.onclick = () => guide(index);
  $("progress").append(button);
});
function guide(index) {
  $("next").disabled = false;
  if (index === 1) {
    $("repo").value = "atlas-api";
    $("filter").ariaPressed = "false";
    $("all").ariaPressed = "true";
    render();
  }
  const direction = Math.sign(index - step);
  step = index;
  flown.style.strokeDashoffset = String(5 - step);
  const [title, time, task, prompt] = steps[step];
  $("step").textContent = "Step " + (step + 1) + " of 6";
  $("duration").textContent = time + " min";
  Array.from($("progress").children).forEach((button, i) => {
    button.classList.toggle("active", i <= step);
    button.setAttribute("aria-current", i === step ? "step" : "false");
  });
  $("title").textContent = title;
  $("task").textContent = task;
  if (!isLocal && step === 0)
    $("task").textContent =
      "Compare package.json with the README. To try the prompt, open the local copy of Preflight in Codex.";
  if (step === 0) {
    const open = document.createElement("button");
    open.textContent = "View Atlas files";
    open.onclick = () => {
      $("repo").value = "atlas-api";
      $("all").click();
      render();
      $("files").click();
    };
    $("task").prepend(open, ". ");
  }
  $("prompt").textContent = prompt;
  $("back").disabled = step === 0;
  $("next").firstElementChild.textContent =
    step === 5 ? "Check my work" : "Next step";
  $("lesson").hidden = false;
  $("result").hidden = true;
  $("result").replaceChildren();
  $("back").onclick = () => guide(step - 1);
  $("next").onclick = advance;
  if (step === 5 && !isLocal) {
    $("task").textContent =
      "In the local workshop, you review the patch before committing. Here you can preview what the finished rule should do.";
    $("next").firstElementChild.textContent = "See the outcome";
  }
  $("copy").lastElementChild.textContent = "Copy prompt";
  $("copy").firstElementChild.replaceWith(icon("copy"));
  if (direction) {
    enter($("lesson"), direction * 10);
    const heading = $("title");
    if (heading.getBoundingClientRect().top < 0) {
      heading.focus({ preventScroll: true });
      heading.closest("aside").scrollIntoView({ block: "nearest" });
    }
  }
  try {
    localStorage.setItem("pf-step", step);
  } catch {}
}
$("copy").onclick = async () => {
  const current = step;
  try {
    await navigator.clipboard.writeText($("prompt").textContent);
    if (current !== step) return;
    $("copy").firstElementChild.replaceWith(icon("Pass"));
    $("copy").lastElementChild.textContent = "Copied";
    enter($("copy"));
  } catch {
    $("copy").lastElementChild.textContent = "Select text to copy";
  }
};
function closing(title, body, action, onNext, onBack = () => guide(5)) {
  $("lesson").hidden = true;
  $("duration").textContent = "";
  const panel = $("result");
  panel.hidden = false;
  const heading = document.createElement("h2");
  heading.textContent = title;
  const message = document.createElement("p");
  message.textContent = body;
  panel.replaceChildren(heading, message);
  $("next").firstElementChild.textContent = action;
  $("next").onclick = onNext;
  $("back").onclick = onBack;
  panel.focus({ preventScroll: true });
  requestAnimationFrame(() => {
    if (!panel.hidden)
      panel.closest("aside").scrollIntoView({ block: "nearest" });
  });
  enter(panel);
  return panel;
}

function finish() {
  $("step").textContent = "Workshop complete";
  const panel = closing(
    "Your first change is complete",
    "Atlas now has two warnings because your check caught a real gap. A new teammate can see that the README needs a test command.",
    "Start again",
    () => guide(0),
    advance,
  );
  const reflection = document.createElement("p");
  reflection.textContent =
    "For your next ticket, try the same sequence. Reproduce the gap, ask for a plan, see a test fail, then review the fix. What did you catch that Codex missed?";
  panel.append(reflection);
  const note = document.createElement("small");
  note.textContent =
    "Start again resets the guide only. Your files stay as they are.";
  panel.append(note);
}

function advance() {
  $("step").textContent = "Step " + (step + 1) + " of 6";
  if (step < 5) return guide(step + 1);
  if (!isLocal) {
    const panel = closing(
      "That’s the end of the demo",
      "The finished check tells a teammate when a project has tests but leaves out the command. Here’s what to expect after your change.",
      "Restart demo",
      () => guide(0),
    );
    const list = document.createElement("dl");
    for (const [name, status] of Object.entries(targets)) {
      const term = document.createElement("dt"),
        value = document.createElement("dd");
      term.textContent = name;
      value.textContent = status;
      list.append(term, value);
    }
    const link = document.createElement("a");
    link.href = "https://github.com/mdmudassir0143/PreFlight#start";
    link.textContent = "Build it locally →";
    panel.append(list, link);
    return;
  }
  const { state, results } = verify(scan);
  if (state === "missing") {
    const panel = closing(
      "The new check is still missing",
      "This is expected on the starter. Step 5 adds Documented tests to web/checks.js. Save the file and reload this page to pick up the change.",
      "Go to step 5",
      () => guide(4),
    );
    const note = document.createElement("p");
    note.textContent =
      "Already made the edit? Run npm run verify in the same folder as npm start. Check the rule name and make sure you’re looking at the right local server.";
    panel.append(note);
    return;
  }
  if (state === "partial") {
    const panel = closing(
      "One more pass",
      "Compare the results below with the ticket. Fix the rule, save web/checks.js and reload the dashboard.",
      "Return to step 5",
      () => guide(4),
    );
    const list = document.createElement("ul");
    for (const { name, actual, expected, ok } of results) {
      if (ok) continue;
      const item = document.createElement("li");
      item.textContent =
        name + " — expected " + expected + ", got " + actual + ".";
      list.append(item);
    }
    panel.append(list);
    return;
  }
  const panel = closing(
    "All four examples match",
    "Atlas should now have two warnings. The new one tells a teammate to document the test command. Run these checks in your second terminal.",
    "Finish workshop",
    finish,
  );
  const commands = document.createElement("pre");
  commands.textContent = "npm test\ngit status --short\ngit diff";
  const note = document.createElement("p");
  note.textContent =
    "Read test/documented.test.js too. If everything looks right, follow the README to stage and commit just the rule and its tests.";
  const label = document.createElement("label"),
    confirm = document.createElement("input");
  confirm.type = "checkbox";
  label.append(
    confirm,
    "My tests passed, I reviewed the diff and I committed locally.",
  );
  $("next").disabled = true;
  confirm.onchange = () => {
    $("next").disabled = !confirm.checked;
  };
  panel.append(commands, note, label);
}
guide(step);

document
  .querySelectorAll("[data-jump]")
  .forEach((link) =>
    link.addEventListener("click", () => guide(Number(link.dataset.jump))),
  );
