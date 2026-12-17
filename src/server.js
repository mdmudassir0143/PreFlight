import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
const port = Number(process.env.PORT || 4173);
const routes = new Set([
  "index.html",
  "style.css",
  "app.js",
  "checks.js",
  "examples.js",
]);
createServer(async (req, res) => {
  const file = req.url === "/" ? "index.html" : req.url.slice(1);
  if (!routes.has(file)) return res.writeHead(404).end();
  const type = file.endsWith(".js")
    ? "text/javascript"
    : file.endsWith(".css")
      ? "text/css"
      : "text/html";
  try {
    const data = await readFile(new URL("../web/" + file, import.meta.url));
    res
      .writeHead(200, {
        "Content-Type": type + "; charset=utf-8",
        "Cache-Control": "no-store",
      })
      .end(data);
  } catch {
    res.writeHead(500).end();
  }
}).listen(port, "127.0.0.1", () =>
  console.log("Preflight → http://127.0.0.1:" + port),
);
