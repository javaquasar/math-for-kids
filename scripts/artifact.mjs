import { createHash } from "node:crypto";
import { readFile, readdir, lstat } from "node:fs/promises";
import { resolve, relative, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { base, output } from "../site.mjs";

export async function inspectClient() {
  const required = new Set(["index.html", "404.html", "revision.txt"]);
  const digest = createHash("sha256");
  const files = [];
  for (const name of (await readdir(output, { recursive: true })).sort()) {
    const path = resolve(output, name);
    const key = relative(output, path).split(sep).join("/");
    const info = await lstat(path);
    if (info.isDirectory() && key === "assets") continue;
    if (!info.isFile() || info.nlink !== 1 ||
        !(required.delete(key) || /^assets\/[\w.-]+\.(js|css|woff2?|svg|png)$/.test(key))) {
      throw new Error("Unexpected item in public client: " + key);
    }
    const bytes = await readFile(path);
    if (!bytes.length) throw new Error("Empty public file: " + key);
    if (key === "index.html" && !bytes.toString().includes(base + "assets/")) {
      throw new Error("Missing project asset prefix");
    }
    if (key === "revision.txt" && bytes.toString().trim() !== (process.env.GITHUB_SHA ?? "local")) {
      throw new Error("Revision mismatch");
    }
    digest.update(JSON.stringify([key, bytes.length])).update(bytes);
    files.push(key);
  }
  if (required.size) throw new Error("Missing " + [...required].join(", "));
  return { files, sha256: digest.digest("hex") };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) console.log(await inspectClient());
