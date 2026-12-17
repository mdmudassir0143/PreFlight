const menu = document.querySelector("#menu");
const navigation = document.querySelector("#navigation");
function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  navigation.classList.toggle("visible", open);
  if (open && !matchMedia("(prefers-reduced-motion: reduce)").matches)
    navigation.animate(
      [
        { opacity: 0, transform: "translateY(-6px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 180, easing: "ease-out" },
    );
}
menu.onclick = () => setMenu(!navigation.classList.contains("visible"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && navigation.classList.contains("visible")) {
    setMenu(false);
    menu.focus();
  }
});
navigation.addEventListener("focusout",(e) => {
  if (!navigation.contains(e.relatedTarget) && e.relatedTarget !== menu)
    setMenu(false);
});
const copySetup = document.querySelector("#cmd");
let resetCopy;
copySetup.onclick = async () => {
  const label = copySetup.querySelector("span");
  try {
    await navigator.clipboard.writeText(
      Array.from(document.querySelectorAll("#commands code"), (line) =>
        line.textContent.trim(),
      ).join("\n"),
    );
    label.textContent = "Copied";
  } catch {
    label.textContent = "Select commands below";
  }
  clearTimeout(resetCopy);
  resetCopy = setTimeout(() => (label.textContent = "Copy commands"), 2200);
};
const motion = document.querySelector("#motion");
function syncMotion() {
  document.documentElement.classList.toggle(
    "still",
    document.querySelector(".sky").classList.contains("paused"),
  );
}
syncMotion();
new MutationObserver(syncMotion).observe(document.querySelector(".sky"), {
  attributes: true,
  attributeFilter: ["class"],
});
const reveal = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      reveal.unobserve(entry.target);
      if (
        !document.documentElement.classList.contains("still") &&
        !matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        entry.target.animate(
          [
            { opacity: 0.45, transform: "translateY(14px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 420, easing: "cubic-bezier(.23,1,.32,1)" },
        );
      }
    }
  },
  { threshold: 0.07 },
);
document
  .querySelectorAll(
    ".phase,.workhead,#resources h2,#setup>div,#why>div,#faq>div",
  )
  .forEach((el) => reveal.observe(el));

// Illustration of the ticket's acceptance criteria. Never modifies the samples.
const story = document.getElementById("why");
const storyCases = [
  [
    "We write tests.",
    "Test script found",
    "The starter only checks for a script.",
  ],
  [
    "We write tests.",
    "Missing test command",
    "The new check tells the author to add npm test.",
  ],
  [
    "Run npm test.",
    "Test command documented",
    "Now a teammate can copy the command.",
  ],
];
const storyButtons = story.querySelectorAll(".story-checkpoints button");
function showStory(index) {
  const current = story.querySelector("#story-example");
  if (current.dataset.phase === String(index)) return;
  const [line, status, message] = storyCases[index];
  current.dataset.phase = String(index);
  story.style.setProperty("--story-shift", index * 100 + "%");
  storyButtons.forEach((b, i) =>
    b.setAttribute("aria-pressed", String(i === index)),
  );
  story.querySelector("#story-line").textContent = line;
  story.querySelector("#story-status").textContent = status;
  story.querySelector("#story-message").textContent = message;
  if (matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    const result = story.querySelector(".story-footer");
    result.getAnimations().forEach((animation) => animation.cancel());
    result.animate(
      [
        { opacity: 0.4, transform: "translateY(4px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 200, easing: "cubic-bezier(.23,1,.32,1)" },
    );
  }
}
storyButtons.forEach((button, index) =>
  button.addEventListener("click", () => showStory(index)),
);
