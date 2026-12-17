// Keep the native select as the form value.
const controls = new WeakMap();
export function picker(select, hints = []) {
  if (controls.has(select)) return controls.get(select);

  const wrap = document.createElement("div"),
    trigger = document.createElement("button"),
    list = document.createElement("div");
  wrap.className = "picker";
  trigger.className = "trigger";
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  list.id = select.id + "Choices";
  list.className = "choices";
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-label", select.getAttribute("aria-label"));
  trigger.setAttribute("aria-controls", list.id);
  list.hidden = true;
  select.hidden = true;
  const parent = select.closest("label");
  if (parent) {
    parent.replaceWith(wrap);
    wrap.append(select);
  } else select.after(wrap);
  wrap.append(trigger, list);
  let prefix = "",
    lastKey = 0;
  function close(focus = false) {
    prefix = "";
    list.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    if (focus) trigger.focus();
  }
  function sync() {
    trigger.textContent = select.value;
    trigger.setAttribute(
      "aria-label",
      select.getAttribute("aria-label") + ", " + select.value,
    );
    Array.from(list.children).forEach((b, i) =>
      b.setAttribute("aria-selected", String(select.selectedIndex === i)),
    );
  }
  for (const [i, option] of Array.from(select.options).entries()) {
    const b = document.createElement("button");
    b.setAttribute("role", "option");
    b.textContent = option.text;
    if (hints[i]) {
      const small = document.createElement("small");
      small.textContent = hints[i];
      b.append(small);
    }
    b.onclick = () => {
      select.selectedIndex = i;
      sync();
      close(true);
      select.dispatchEvent(new Event("change", { bubbles: true }));
    };
    list.append(b);
  }
  function open() {
    list.hidden = false;
    const rect = trigger.getBoundingClientRect();
    list.classList.toggle(
      "above",
      innerHeight - rect.bottom < list.offsetHeight + 12 &&
        rect.top > list.offsetHeight + 12,
    );
    trigger.setAttribute("aria-expanded", "true");
    list.children[select.selectedIndex]?.focus({ preventScroll: true });
  }
  trigger.onclick = () => (list.hidden ? open() : close(true));
  wrap.onkeydown = (e) => {
    if (e.key === "Escape" && !list.hidden) {
      e.preventDefault();
      e.stopPropagation();
      close(true);
      return;
    }
    if (e.key === "Tab") {
      if (!list.hidden) close(true);
      return;
    }
    if (
      e.key.length === 1 &&
      /[a-z0-9.]/i.test(e.key) &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey
    ) {
      e.preventDefault();
      if (list.hidden) open();
      const now = performance.now();
      prefix = (now - lastKey > 600 ? "" : prefix) + e.key.toLowerCase();
      lastKey = now;
      const index = Array.from(select.options).findIndex((o) =>
        o.text.toLowerCase().startsWith(prefix),
      );
      if (index >= 0) list.children[index].focus();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    if (list.hidden) return open();
    const items = Array.from(list.children),
      n = items.length;
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? n - 1
          : (items.indexOf(document.activeElement) +
              (e.key === "ArrowUp" ? -1 : 1) +
              n) %
            n;
    items[next].focus();
  };
  document.addEventListener("pointerdown", (e) => {
    if (!wrap.contains(e.target)) close();
  });
  select.addEventListener("change", sync);
  wrap.closest("dialog")?.addEventListener("close", () => close());
  const api = { sync };
  controls.set(select, api);
  sync();
  return api;
}
