const scene = document.querySelector(".sky"),
  toggle = document.querySelector("#motion");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function pause(value) {
  scene.classList.toggle("paused", value);
  toggle.setAttribute(
    "aria-label",
    value ? "Play animation" : "Pause animation",
  );
  toggle.title = toggle.getAttribute("aria-label");
}
pause(reduced.matches);
toggle.onclick = () => pause(!scene.classList.contains("paused"));
reduced.onchange = (e) => pause(e.matches);
scene.onpointermove = (e) => {
  if (scene.classList.contains("paused") || e.pointerType !== "mouse") return;
  const r = scene.getBoundingClientRect();
  scene.style.setProperty(
    "--dx",
    ((e.clientX - r.left) / r.width - 0.5) * 28 + "px",
  );
  scene.style.setProperty(
    "--dy",
    ((e.clientY - r.top) / r.height - 0.5) * 18 + "px",
  );
};
scene.onpointerleave = () => {
  scene.style.setProperty("--dx", "0px");
  scene.style.setProperty("--dy", "0px");
};

// Sample the SVG route once. The browser interpolates the glider transforms
// without a JS animation loop or per-frame layout reads.
function approach() {
  const path = scene.querySelector(".route");
  const sail = scene.querySelector(".sail");
  const length = path.getTotalLength();
  const count = 100;
  let angle = 0;
  const frames = Array.from({ length: count + 1 }, (_, i) => {
    const t = i / count;
    const distance = length * (1 - Math.pow(1 - t, 1.45));
    const p = path.getPointAtLength(distance);
    const a = path.getPointAtLength(Math.max(0, distance - 6));
    const b = path.getPointAtLength(Math.min(length, distance + 6));
    const bearing = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 31;
    angle += ((bearing - angle + 5400 + 180) % 360) - 180;
    const scale = 0.22 + 0.78 * t * t;
    const bank = Math.sin(t * Math.PI * 2) * 18;
    const turn =
      angle + bank + (Math.round(angle / 360) * 360 - angle) * Math.pow(t, 6);
    return {
      transform:
        "translate(" +
        (p.x - 490) +
        "px," +
        (p.y - 98) +
        "px) rotate(" +
        turn +
        "deg) scale(" +
        scale +
        ")",
      opacity: Math.min(1, t * 9),
    };
  });
  sail.style.transformOrigin = "490px 98px";
  const animation = sail.animate(frames, {
    duration: 1900,
    easing: "cubic-bezier(.25,.25,.22,1)",
  });
  toggle.addEventListener("click", () => animation.finish(), { once: true });
  reduced.addEventListener("change", () => animation.finish(), { once: true });
}
if (!reduced.matches && !location.hash) approach();
