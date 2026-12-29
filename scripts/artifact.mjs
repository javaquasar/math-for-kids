import { createHash } from "node:crypto";
import { readFile, readdir, lstat } from "node:fs/promises";
import { dirname, join, relative, sep } from "node:path";
import { editions } from "../src/content/editions.ts";
import { libraryPath } from "../src/library-route.ts";
import { base, buildRevision, output } from "../site.mjs";

const libraryEntry = libraryPath.slice(1) + "/index.html";
const libraryUrl = base + libraryPath.slice(1) + "/";
const libraryEditions = new Map(["en", "uk", "ru"].map(locale => ["steps/library-" + locale + ".json", locale]));

export const buildInventory = join(dirname(output), "client-build.sha256");
export const fontLicense = "node_modules/@fontsource-variable/nunito/LICENSE";

export const recoveryPage = `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found · Math for Kids</title>
<style>
body{background:#fffefb;color:#192e48;font:1.2rem/1.6 system-ui;margin:0;padding:12vh 8vw}
main{max-width:32rem;margin:auto} h1{line-height:1.2} a{display:inline-block;background:#3e45ae;color:white;padding:.8em 1.2em;border-radius:1em;font-weight:700}
a:focus-visible{outline:3px solid #207180;outline-offset:5px}
</style></head>
<body><main><strong>404</strong><h1>We can’t find that page.</h1>
<p>Check the link or start again from the cover.</p>
<a href="${base}">Back to Math for Kids</a></main></body></html>\n`;

const slug = /^[A-Za-z0-9]+(?:[.-][A-Za-z0-9]+)*$/;
const device = /^(?:aux|con|nul|prn|com[1-9]|lpt[1-9])(?:\.|$)/i;
const bundledFile = /^assets\/[\w.-]+-[\w-]{8}\.(?:js|css|woff2?|svg|png)$/;
const gardenMedia = /^media\/(?:garden-(?:placements|rule)|p01-[ab]-(?:packs-(?:en|uk|ru)|pots|distribution)|p02-[ab]-(?:arrangement|distribution)|p03-[ab]-(?:tray|solution))\.svg$/;
const mediaFile = /^media\/[A-Za-z0-9-]+\.svg$/;

export function revisionMarker() {
  return buildRevision() + "\n";
}

/** @param {{ routes: readonly string[], media: readonly string[], steps?: Record<string, string>, generatedMedia?: Record<string, string> }} [plan] */
export function publicationInventory({ routes, media, generatedMedia = {}, steps = {} } = editions()) {
  const routeEntries = new Set();
  const mediaEntries = new Map();
  const directories = new Map([["assets", "assets"]]);
  const reserved = new Set([
    "assets", "media", "steps", "404.html", "revision.txt", "nunito-license.txt",
    base.slice(1, -1).toLowerCase(),
  ]);
  for (const route of routes) {
    const segments = route.slice(1).split("/");
    if (!route.startsWith("/") || reserved.has(segments[0].toLowerCase()) ||
        segments.some((segment) => !slug.test(segment) || device.test(segment) || segment.toLowerCase() === "index.html")) {
      throw new Error("Invalid published route: " + route);
    }

    let path = "";
    for (const segment of segments) {
      path += (path ? "/" : "") + segment;
      const folded = path.toLowerCase();
      const existing = directories.get(folded);
      if (existing && existing !== path) throw new Error("Published route case collision: " + existing + " and " + path);
      directories.set(folded, path);
    }
    const entry = path + "/index.html";
    if (routeEntries.has(entry)) throw new Error("Duplicate published route: " + route);
    routeEntries.add(entry);
  }

  for (const path of media) {
    if (!mediaFile.test(path) || device.test(path.slice("media/".length))) {
      throw new Error("Invalid published media path: " + path);
    }
    const folded = path.toLowerCase();
    if (mediaEntries.has(folded)) {
      throw new Error("Published media collision: " + mediaEntries.get(folded) + " and " + path);
    }
    mediaEntries.set(folded, path);
  }
  for (const [path, body] of Object.entries(generatedMedia)) {
    if (!media.includes(path) || (!/^media\/c04-[d-g](?:-final)?\.svg$/.test(path) && !gardenMedia.test(path)) || !body) {
      throw new Error("Invalid generated illustration: " + path);
    }
  }
  const stepEntries = new Map(Object.entries(steps));
  for (const [path, bytes] of stepEntries) {
    if (!/^steps\/(?:(?:edition|reference|problems|library)-(?:en|uk|ru)|problem-(?:en|uk|ru)-(?:R2|P0[123]-[AB]-(?:prompt|hints|solution))|(?:(?:uk|ru)-)?(?:[ABD-G]-(?:clue|explanation)|(?:C(?:0[1235-9]|1[0-5])-[A-F]|C10-[G-I]|C13-[G-J])-(?:prompt|clue|explanation)|(?:sharing|arrays|digits)-notes))\.json$/.test(path) || !bytes) {
      throw new Error("Invalid card step: " + path);
    }
  }
  if (stepEntries.size) directories.set("steps", "steps");
  if (mediaEntries.size) directories.set("media", "media");
  return {
    routeEntries, stepEntries, generatedMedia,
    mediaEntries: new Set(mediaEntries.values()),
    directories: new Set(directories.values()),
  };
}

export async function scanClient(directories, clientDir = output) {
  if (!(await lstat(clientDir)).isDirectory()) throw new Error("Expected an ordinary client directory: " + clientDir);
  const entries = new Map();
  for (const entry of await readdir(clientDir, { recursive: true, withFileTypes: true })) {
    const path = join(entry.parentPath, entry.name);
    const key = relative(clientDir, path).split(sep).join("/");
    if (entry.isDirectory() && directories.has(key)) continue;
    const info = await lstat(path);
    if (!info.isFile() || info.nlink !== 1) throw new Error("Unexpected item in public client: " + key);
    entries.set(key, path);
  }
  return entries;
}

function hash(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

export async function snapshotBuild(entries) {
  const lines = [];
  for (const key of [...entries.keys()].sort()) {
    if (key !== "index.html" && !bundledFile.test(key)) continue;
    const bytes = await readFile(entries.get(key));
    if (!bytes.length) throw new Error("Empty public file: " + key);
    if (key === "index.html" && !bytes.includes(base + "assets/")) {
      throw new Error("Missing project asset prefix");
    }
    lines.push(hash(bytes) + "  " + key);
  }
  if (!entries.has("index.html") || lines.length < 2) throw new Error("Missing application shell or bundled assets");
  return lines.join("\n") + "\n";
}

async function buildHashes(inventory) {
  const hashes = new Map();
  for (const line of (await readFile(inventory, "utf8")).trimEnd().split("\n")) {
    const [checksum, key] = line.split("  ");
    if (!/^[0-9a-f]{64}$/.test(checksum) || !key || (key !== "index.html" && !bundledFile.test(key)) ||
        line !== checksum + "  " + key || hashes.has(key)) throw new Error("Invalid client build inventory: " + line);
    hashes.set(key, checksum);
  }
  if (!hashes.has("index.html") || hashes.size < 2) throw new Error("Incomplete client build inventory");
  return hashes;
}

function changedField(approved, actual, field = "") {
  if (approved === actual) return undefined;
  if (approved === null || actual === null || typeof approved !== "object" || typeof actual !== "object" ||
      Array.isArray(approved) !== Array.isArray(actual)) return field || "problem";
  for (const [key, value] of Object.entries(approved)) {
    const path = Array.isArray(approved) ? field + "[" + key + "]" : field ? field + "." + key : key;
    if (!Object.hasOwn(actual, key)) return path;
    const change = changedField(value, actual[key], path);
    if (change) return change;
  }
  if (Object.keys(actual).length !== Object.keys(approved).length) return field || "problem";
  return undefined;
}

function libraryDifference(key, locale, expectedBytes, actualBytes) {
  const label = "Library release " + locale;
  const approved = JSON.parse(expectedBytes);
  let actual;
  try {
    actual = JSON.parse(actualBytes.toString("utf8"));
  } catch {
    return label + " contains invalid JSON in " + key;
  }
  if (actual?.locale !== locale) return label + " locale differs from the approved edition in " + key;
  if (!Array.isArray(actual.problems)) return label + " problems must be an array in " + key;
  const approvedIds = new Set(approved.problems.map(problem => problem.id));
  const byId = new Map();
  for (const [index, problem] of actual.problems.entries()) {
    if (!approvedIds.has(problem?.id)) return label + " problems[" + index + "].id is unapproved in " + key;
    if (byId.has(problem.id)) return label + " " + problem.id + " is duplicated in " + key;
    byId.set(problem.id, problem);
  }
  for (const [index, problem] of approved.problems.entries()) {
    const published = byId.get(problem.id);
    const context = label + " " + problem.id;
    if (!published) return context + " is missing from " + key;
    if (actual.problems[index].id !== problem.id) return context + " is out of approved order in " + key;
    const field = changedField(problem, published);
    if (field) return context + " " + field + " differs from the approved value in " + key;
  }
  return label + " differs from the approved publication bytes in " + key;
}

function checkRequiredLibrary(routeEntries, stepEntries, entries) {
  if (!routeEntries.has(libraryEntry)) throw new Error("Library release requires the complete approved library at " + libraryUrl);
  if (!entries.has(libraryEntry)) throw new Error("Missing library route " + libraryUrl);
  for (const [key, locale] of libraryEditions) {
    if (!stepEntries.has(key)) throw new Error("Library release requires an approved " + locale + " edition at " + base + key);
    if (!entries.has(key)) throw new Error("Missing library edition " + locale + " at " + base + key);
  }
}

/** @param {{ requireLibrary?: boolean, root?: string }} [options] */
export async function inspectClient({ requireLibrary = false, root = "." } = {}) {
  const content = join(root, "content");
  const { routeEntries, mediaEntries, generatedMedia, stepEntries, directories } = publicationInventory(editions(content));
  const entries = await scanClient(directories, join(root, output));
  if (requireLibrary) checkRequiredLibrary(routeEntries, stepEntries, entries);
  const hashes = await buildHashes(join(root, buildInventory));
  for (const key of routeEntries) hashes.set(key, hashes.get("index.html"));
  for (const key of mediaEntries) hashes.set(key, hash(generatedMedia[key] ?? await readFile(join(content, key))));
  for (const [key, bytes] of stepEntries) hashes.set(key, hash(bytes));
  hashes.set("404.html", hash(recoveryPage));
  hashes.set("nunito-license.txt", hash(await readFile(join(root, fontLicense))));
  hashes.set("revision.txt", hash(revisionMarker()));

  const digest = createHash("sha256");
  const files = [...entries.keys()].sort();
  for (const key of files) {
    if (!hashes.has(key)) throw new Error("Unexpected item in public client: " + key);
    const bytes = await readFile(entries.get(key));
    if (key === libraryEntry && !bytes.includes(base + "assets/")) {
      throw new Error("Invalid project asset prefix at library route " + libraryUrl);
    }
    if (!bytes.length) throw new Error("Empty public file: " + key);
    if (hash(bytes) !== hashes.get(key)) {
      const locale = libraryEditions.get(key);
      if (locale) throw new Error(libraryDifference(key, locale, stepEntries.get(key), bytes));
      throw new Error("Public file differs from expected bytes: " + (key === libraryEntry ? libraryUrl : key));
    }
    hashes.delete(key);
    digest.update(JSON.stringify([key, bytes.length])).update(bytes);
  }
  if (hashes.size) throw new Error("Missing public file: " + [...hashes.keys()].join(", "));
  return { files, sha256: digest.digest("hex") };
}

if (import.meta.main) console.log(await inspectClient());
