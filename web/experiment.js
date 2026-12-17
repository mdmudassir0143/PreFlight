import { picker as attachPicker } from "./picker.js";
import { scan } from "./checks.js";

// A missing file and a zero-byte file are distinct inputs to the scanner.
export function compare(files, file, draft) {
  const copy = { ...files };
  if (draft === undefined) delete copy[file];
  else copy[file] = draft;
  const before = new Map(scan(files).map((row) => [row[0], row]));
  const after = new Map(scan(copy).map((row) => [row[0], row]));
  // Include rules that disappear when a prerequisite (e.g. valid JSON) fails.
  return [...new Set([...before.keys(), ...after.keys()])].map((label) => ({
    label,
    before: before.get(label)?.[1] ?? "—",
    after: after.get(label)?.[1] ?? "—",
    row: after.get(label),
  }));
}

const presets = {
  "README.md": [
    ["Test command", "# Atlas API\nRun npm ci to install.\nRun `npm test`."],
    ["Misleading instruction", "Run npm ci. Do not run npm test."],
    ["Different script", "Run npm ci. Run npm test:ci."],
  ],
  "package.json": [
    ["Test script", '{"scripts":{"test":"node --test"}}'],
    ["Blank script", '{"scripts":{"test":"  "}}'],
    ["Invalid JSON", "{"],
  ],
  "AGENTS.md": [
    ["Project layout", "Architecture: code in src/, tests in test/."],
    ["Keyword only", "No architecture notes yet."],
  ],
  "package-lock.json": [
    ["Empty file", ""],
    ["Invalid JSON", "{"],
  ],
};

export function experiment(name, files, rule, source) {
  const dialog = document.getElementById("experiment");
  const find = (id) => dialog.querySelector("#" + id);
  const editor = find("draft"),
    picker = find("inputFile");
  find("experimentTitle").textContent = rule;
  find("sampleName").textContent = name;
  picker.replaceChildren(
    ...Object.keys(presets).map((file) => new Option(file, file)),
  );
  picker.value = source;
  attachPicker(picker).sync();

  function update() {
    const results = compare(
      files,
      picker.value,
      editor.disabled ? undefined : editor.value,
    );
    const body = find("comparison");
    body.replaceChildren();
    for (const result of results) {
      const tr = body.insertRow();
      tr.classList.toggle("changed", result.before !== result.after);
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = result.label;
      tr.append(heading);
      for (const status of [result.before, result.after]) {
        const cell = tr.insertCell();
        cell.dataset.status = status;
        cell.textContent = status;
      }
    }
    const changes = results.filter((r) => r.before !== r.after).length;
    find("delta").textContent =
      changes === 1 ? "1 result changed" : changes + " results changed";
    const row = results.find((r) => r.label === rule)?.row;
    find("payload").textContent = row
      ? JSON.stringify(row, null, 2)
      : "The scanner returned no row for this check.";
  }
  function load(value) {
    editor.disabled = value === undefined;
    editor.value = value ?? "";
    editor.placeholder = editor.disabled
      ? "File absent from this scan"
      : "Empty file";
    find("presence").textContent = editor.disabled
      ? "Create file"
      : "Remove file";
    update();
  }
  function reset() {
    const file = picker.value;
    const options = presets[file].map(([label, value]) => {
      const button = document.createElement("button");
      button.textContent = label;
      button.onclick = () => load(value);
      return button;
    });
    find("presets").replaceChildren(...options);
    load(files[file]);
  }
  picker.onchange = reset;
  find("presence").onclick = () => load(editor.disabled ? "" : undefined);
  find("resetDraft").onclick = reset;
  editor.oninput = update;
  reset();
  dialog.querySelector("details").open = false;
  dialog.showModal();
  dialog.scrollTop = 0;
  dialog.onclose = () => {
    editor.value = "";
    find("comparison").replaceChildren();
    find("payload").textContent = "";
  };
}
