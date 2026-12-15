import { relative, join, sep } from "node:path";
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { base, output, previewPort } from "../site.mjs";

// Serve only the packaged files. No development server or SPA rewrite.
const files = new Map();
for (const entry of await readdir(output, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  files.set(base + relative(output, path).split(sep).join("/"), path);
}
const types = { html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css",
  woff2: "font/woff2", woff: "font/woff", svg: "image/svg+xml", png: "image/png", txt: "text/plain" };
createServer(async (req, res) => {
  const { pathname } = new URL(req.url, "http://localhost");
  if (pathname === base.slice(0, -1)) {
    res.writeHead(301, { Location: base }).end();
    return;
  }
  const file = files.get(pathname.endsWith("/") ? pathname + "index.html" : pathname);
  try {
    const body = await readFile(file ?? output + "/404.html");
    res.writeHead(file ? 200 : 404, {
      "Content-Type": file ? types[file.split(".").at(-1)] ?? "application/octet-stream" : types.html,
      "Cache-Control": "no-store",
    });
    res.end(body);
  } catch {
    res.writeHead(500).end();
  }
}).listen(previewPort, "127.0.0.1", () => console.log("Preview at http://127.0.0.1:" + previewPort + base));
