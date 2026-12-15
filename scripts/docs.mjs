import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { posix as path } from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "@playwright/test";
import GithubSlugger from "github-slugger";
import { parse } from "smol-toml";

const tracked = new Set(execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean));
const docs = new Map();
const anchors = new Map();
const diagrams = [];
const figures = new Set();
let links = 0;
for (const file of tracked) {
  if (!file.endsWith(".md")) continue;
  const text = await readFile(file, "utf8");
  const slugger = new GithubSlugger();
  docs.set(file, text);
  anchors.set(file, new Set([...text.matchAll(/^#{1,6} (.+)$/gm)].map(m => slugger.slug(m[1].trim()))));
  for (const [, source] of text.matchAll(/```mermaid\r?\n([\s\S]*?)\r?\n```/g)) {
    diagrams.push({ file, source });
  }
}
for (const [file, text] of docs) {
  for (const [, target, anchor] of text.matchAll(/\]\((?!https?:\/\/)([^)#]*)(?:#([^)]+))?\)/g)) {
    const ref = target ? path.join(path.dirname(file), target) : file;
    assert.ok(tracked.has(ref), file + " references missing " + ref);
    if (anchor) assert.ok(anchors.get(ref)?.has(anchor), file + " references missing #" + anchor);
    if (ref.endsWith(".png")) figures.add(ref);
    links++;
  }
}
const cards = text => [...text.matchAll(/^\| (C\d{2}) \|/gm)].map(m => m[1]);
const inventory = cards(docs.get("docs/learning-architecture.md"));
assert.equal(new Set(inventory).size, 15);
for (const file of ["learning-cards", "interactive-models"]) {
  assert.deepEqual(cards(docs.get("docs/" + file + ".md")), inventory);
}
const guide = docs.get("docs/implementation-agents.md");
const roles = await readdir(".codex/agents");
assert.equal(roles.length, 4);
for (const file of roles) {
  const role = parse(await readFile(".codex/agents/" + file, "utf8"));
  assert.equal(file, role.name + ".toml");
  const row = guide.split("\n").find(line => line.includes(file));
  assert.ok(row?.toLowerCase().replaceAll(" ", "-").includes(role.model));
  assert.ok(row.includes(role.model_reasoning_effort) && role.developer_instructions.includes("AGENTS.md"));
}
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.route("**/*", route => route.abort());
  await page.addScriptTag({ path: "node_modules/mermaid/dist/mermaid.min.js" });
  await page.evaluate(() => globalThis.mermaid.initialize({ startOnLoad: false, securityLevel: "strict" }));
  for (const [id, { file, source }] of diagrams.entries()) {
    const valid = await page.evaluate(async ({ id, source }) => {
      const result = await globalThis.mermaid.render("diagram" + id, source);
      const doc = new globalThis.DOMParser().parseFromString(result.svg, "text/html");
      const box = doc.querySelector("svg")?.viewBox.baseVal;
      return box?.width > 0 && box.height > 0 && !doc.querySelector(".error-text");
    }, { id, source });
    assert.ok(valid, "Diagram failed in " + file);
  }
  for (const file of figures) {
    const bytes = await readFile(file);
    await page.evaluate(async src => {
      const image = new globalThis.Image();
      image.src = src;
      await image.decode();
    }, "data:image/png;base64," + bytes.toString("base64"));
  }
} finally {
  await browser.close();
}
console.log({ documents: docs.size, links, diagrams: diagrams.length, figures: figures.size, roles: roles.length });
