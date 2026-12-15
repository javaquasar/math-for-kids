import { relative, join, sep } from "node:path";
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { base, output, previewPort } from "../site.mjs";

// Serve the packaged directory without a catch-all rewrite.
const files = new Map();
const directories = new Set([base.slice(0, -1)]);
for (const entry of await readdir(output, { recursive: true, withFileTypes: true })) {
  const path = join(entry.parentPath, entry.name);
  const key = base + relative(output, path).split(sep).join("/");
  if (entry.isFile()) files.set(key, path);
  if (entry.isDirectory()) directories.add(key);
}
const types = { json: "application/json", html: "text/html; charset=utf-8", js: "text/javascript", css: "text/css",
  woff2: "font/woff2", woff: "font/woff", svg: "image/svg+xml", png: "image/png", txt: "text/plain" };
createServer(async (req, res) => {
  const queryStart = req.url.indexOf("?");
  const pathname = queryStart === -1 ? req.url : req.url.slice(0, queryStart);
  if (directories.has(pathname)) {
    const query = queryStart === -1 ? "" : req.url.slice(queryStart);
    res.writeHead(301, { Location: pathname + "/" + query }).end();
    return;
  }
  const file = files.get(pathname.endsWith("/") ? pathname + "index.html" : pathname);
  try {
    const body = await readFile(file ?? join(output, "404.html"));
    res.writeHead(file ? 200 : 404, {
      "Content-Type": file ? types[file.split(".").at(-1)] ?? "application/octet-stream" : types.html,
      "Cache-Control": "no-store",
      "Content-Length": body.length,
    });
    res.end(req.method === "HEAD" ? undefined : body);
  } catch {
    res.writeHead(500).end();
  }
}).listen(previewPort, "127.0.0.1", () => console.log("Preview at http://127.0.0.1:" + previewPort + base));
