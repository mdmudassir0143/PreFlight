import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const port = Number(process.env.PORT || 4173);
const routes = new Set([
  "index.html",
  "style.css",
  "page.css",
  "page.js",
  "app.js",
  "checks.js",
  "examples.js",
  "experiment.js",
  "ticket.js",
  "alps.webp",
  "mark.svg",
  "trace.svg",
  "test.svg",
  "review.svg",
  "flight.js",
  "picker.js",
  "geist.woff2",
]);
const guides = new Set(["docs/ENGINEERING.md", "PROGRAM.md", "FACILITATOR.md"]);
createServer(async (req, res) => {
  const file = req.url === "/" ? "index.html" : req.url.slice(1);
  if (!routes.has(file) && !guides.has(file)) return res.writeHead(404).end();
  const type = file.endsWith(".svg")
    ? "image/svg+xml"
    : guides.has(file)
      ? "text/plain"
      : file === "alps.webp"
        ? "image/webp"
        : file.endsWith(".woff2")
          ? "font/woff2"
          : file.endsWith(".js")
            ? "text/javascript"
            : file.endsWith(".css")
              ? "text/css"
              : "text/html";
  try {
    const data = await readFile(
      new URL((guides.has(file) ? "../" : "../web/") + file, import.meta.url),
    );
    res
      .writeHead(200, {
        "Content-Type": type.startsWith("text/")
          ? type + "; charset=utf-8"
          : type,
        "Cache-Control": "no-store",
      })
      .end(data);
  } catch {
    res.writeHead(500).end();
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Preflight → http://127.0.0.1:" + port),
);
