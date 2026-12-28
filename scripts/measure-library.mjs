// Usage: node scripts/measure-library.mjs <W41 client> <candidate client> <external results.json> [even samples=6 | --smoke]
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { access, readFile, readdir, realpath, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { availableParallelism, cpus, platform, release } from "node:os";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, expect } from "@playwright/test";
import { preview } from "vite";
import { base } from "../site.mjs";

const [baseline, candidate, report, count = "6", ...extra] = process.argv.slice(2);
const smoke = count === "--smoke";
const runs = smoke ? 1 : Number(count);
assert(baseline && candidate && report && !extra.length &&
  (smoke || Number.isInteger(runs) && runs >= 6 && runs % 2 === 0),
  "Supply both packaged client directories, an external results file and an even count of at least six (or --smoke)");

const routes = {
  learn: { path: "learn/", selector: "#sharing-shortcut" },
  review: { path: "review/", selector: ".practice-group a" },
  practice: { path: "practice/", selector: "#library-link" },
  library: { path: "practice/library/", selector: "#library-search" },
  illustratedProblem: { path: "practice/library/", selector: "#library-answer", problem: true },
};
const problemId = "M045";
const problemItem = "#library-item-" + problemId;
const answer = routes.illustratedProblem.selector;
const draftKey = "library-v1/case/" + problemId;
const figure = ".library-case .library-figure[role=img]";
const draftValue = "7";
const workload = [0, 100, 1000];
const viewport = { width: 375, height: 812 };
const limits = { offline: false, latency: 40, downloadThroughput: 1250000, uploadThroughput: 250000 };
const cpu = 2;

function contains(root, path) {
  const difference = relative(root, path);
  return difference !== ".." && !difference.startsWith(".." + sep) && !isAbsolute(difference);
}

const directories = { baseline: await realpath(baseline), candidate: await realpath(candidate) };
const destination = join(await realpath(dirname(resolve(report))), basename(report));
const checkout = await realpath(fileURLToPath(new URL("../", import.meta.url)));
assert(![checkout, ...Object.values(directories)].some(root => contains(root, destination)),
  "Keep the results outside the checkout and both client directories");
const edition = JSON.parse(await readFile(join(directories.baseline, "steps/library-en.json"), "utf8"));
const expectedFigure = edition.problems.find(problem => problem.id === problemId)?.figure?.alt;
assert(expectedFigure?.trim(), `Missing the baseline illustration for ${problemId}`);

async function identify(directory) {
  const paths = (await readdir(directory, { recursive: true, withFileTypes: true }))
    .filter(entry => entry.isFile()).map(entry => relative(directory, join(entry.parentPath, entry.name)))
    .map(path => path.split(sep).join("/")).sort();
  const hash = createHash("sha256");
  for (const path of paths) {
    const body = await readFile(join(directory, path));
    hash.update(JSON.stringify([path, createHash("sha256").update(body).digest("hex")]) + "\n");
  }
  const revision = (await readFile(join(directory, "revision.txt"), "utf8")).trim();
  assert.match(revision, /^(local|[\da-f]{40})$/);
  return { directory, revision, sha256: hash.digest("hex"), files: paths.length };
}

async function serve(directory) {
  for (const { path } of Object.values(routes)) await access(join(directory, path, "index.html"));
  await access(join(directory, "steps/library-en.json"));
  return preview({
    configFile: false, base, appType: "mpa", build: { outDir: directory },
    preview: { host: "127.0.0.1", port: 0, cors: false },
  });
}

async function syntheticProfiles() {
  // Node's type stripping requires an explicit extension for the review module's one local import.
  const reviewModule = new URL("../src/learning/review.ts", import.meta.url);
  const hooks = registerHooks({ resolve(specifier, context, next) {
    return next(context.parentURL === reviewModule.href && specifier === "./practice-revisions"
      ? specifier + ".ts" : specifier, context);
  } });
  const { applyReview, emptyReview, reviewPolicy, reviewedWorkedCase } = await import(reviewModule.href)
    .finally(() => hooks.deregister());
  const item = { ...reviewedWorkedCase("C07-B", "en"), order: 701 };
  const clock = { day: "2026-05-01", instant: "2026-05-01T12:00:00.000Z", zone: "UTC" };
  return Object.fromEntries(workload.map(size => {
    let review = emptyReview();
    const receipts = [];
    // Repeated outside-round misses on the reviewed C07-B case, with distinct deliveries.
    for (let i = 1; i <= size; i++) {
      const eventId = "synthetic-w42-" + String(i).padStart(4, "0");
      const outcome = "miss";
      const attempt = { eventId, cardId: item.cardId, revision: item.revision, checkId: item.checkId,
        caseId: item.caseId, equivalenceId: item.equivalenceId, skillId: item.skillId, scope: item.scope,
        locale: item.locale, method: "choice", outcome, helped: false, exposed: false };
      const input = { eventId, case: item, clock, outcome, policyVersion: reviewPolicy.version };
      const { state, status, decision } = applyReview(review, input);
      assert.equal(status, "committed");
      receipts.push({ eventId, attempt, input, clock, position: "practice/" + (2 * i - 2), decision });
      review = state;
    }
    const profile = { id: "profile", revision: 2 * size, slices: {}, places: {}, review,
      ...(size ? { last: receipts.at(-1).eventId } : {}) };
    return [size, { profile, receipts }];
  }));
}

async function withPage(browser, url, target, run) {
  const context = await browser.newContext({ viewport, locale: "en-US", timezoneId: "UTC", reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    page.setDefaultNavigationTimeout(30000);
    const failures = [];
    let requestCount = 0;
    page.on("pageerror", error => failures.push(error.message));
    page.on("console", message => { if (message.type() === "error") failures.push(message.text()); });
    page.on("request", () => requestCount++);
    page.on("requestfailed", request => failures.push(request.failure()?.errorText + " " + request.url()));
    page.on("response", response => {
      if (response.status() >= 400) failures.push(response.status() + " " + response.url());
    });
    const cdp = await context.newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    await cdp.send("Network.emulateNetworkConditions", limits);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    await page.addInitScript(({ target, answer, problemItem, figure, problemId, expectedFigure }) => {
      const { document, requestAnimationFrame, MutationObserver, Element, localStorage, sessionStorage } = globalThis;
      localStorage.setItem("math-for-kids.language", "en");
      performance.setResourceTimingBufferSize(1000);
      const visible = node => node?.checkVisibility({ visibilityProperty: true });
      const store = () => document.querySelector("[data-save-state]");
      function ready() {
        const control = document.querySelector(target.selector);
        const enabled = visible(control) && !control.closest("[inert], :disabled, [aria-disabled=true], [readonly]");
        const image = document.querySelector(figure);
        const illustrated = visible(image) && image.getAttribute("aria-label") === expectedFigure && image.childElementCount > 0;
        const restored = sessionStorage.getItem("w42-reopen-answer");
        if (store()?.dataset.saveState === "ready" && enabled && (!target.problem ||
            illustrated && document.querySelector("#library-question")?.textContent.trim() === "Problem " + problemId &&
            (restored === null || control.value === restored))) {
          performance.mark("first-control");
        } else requestAnimationFrame(ready);
      }
      requestAnimationFrame(ready);
      document.addEventListener("click", event => {
        if (event.isTrusted && event.target instanceof Element && event.target.closest(problemItem)) {
          performance.mark("catalogue-selection");
        }
      }, true);
      document.addEventListener("input", event => {
        if (!event.isTrusted || event.target.id !== answer.slice(1) || store()?.dataset.saveState !== "ready") return;
        performance.mark("answer-input");
        const state = store();
        let saving = false;
        const observer = new MutationObserver(records => {
          const current = state.dataset.saveState;
          saving ||= current === "saving" || records.some(record => record.oldValue === "saving");
          if (saving && current === "ready") {
            performance.mark("answer-confirmed");
            observer.disconnect();
          }
        });
        observer.observe(state, { attributes: true, attributeOldValue: true, attributeFilter: ["data-save-state"] });
      }, true);
    }, { target, answer, problemItem, figure, problemId, expectedFigure });
    const result = await run(page, url, () => requestCount);
    assert.deepEqual(failures, [], "Unexpected browser or network errors");
    return result;
  } finally {
    await context.close();
  }
}

async function markTime(page, name) {
  await page.waitForFunction(name => performance.getEntriesByName(name, "mark").length > 0, name);
  return page.evaluate(name => performance.getEntriesByName(name, "mark")[0].startTime, name);
}

async function waitForCatalogueControl(page, selector, editable = false) {
  await page.waitForFunction(({ selector, editable }) => {
    const { document, HTMLInputElement } = globalThis;
    const control = document.querySelector(selector);
    return !!document.querySelector('[data-save-state="ready"]') &&
      control?.checkVisibility({ visibilityProperty: true }) &&
      !control.closest("[inert], :disabled, [aria-disabled=true]") &&
      (!editable || control instanceof HTMLInputElement && !control.readOnly);
  }, { selector, editable }, { polling: "raf", timeout: 15000 });
}

async function open(page, url, route) {
  assert.equal((await page.goto(new URL(route.path, url).href))?.status(), 200);
  if (route.problem) {
    await waitForCatalogueControl(page, routes.library.selector, true);
    await page.locator(routes.library.selector).fill(problemId);
    await waitForCatalogueControl(page, problemItem);
    await page.locator(problemItem).press("Enter");
  }
  return markTime(page, "first-control");
}

async function traffic(page) {
  return page.evaluate(() => [...performance.getEntriesByType("navigation"), ...performance.getEntriesByType("resource")]
    .map(entry => ({ path: new URL(entry.name).pathname, type: entry.initiatorType,
      encodedBytes: entry.encodedBodySize, decodedBytes: entry.decodedBodySize })));
}

function measureRoute(browser, url, route) {
  return withPage(browser, url, route, async (page, url, requests) => {
    const navigationMs = await open(page, url, route);
    const selectionMs = route.problem ? navigationMs - await markTime(page, "catalogue-selection") : undefined;
    if (route.problem) assert(selectionMs > 0, "The problem must start after the catalogue selection");
    await page.waitForLoadState("networkidle");
    const resources = await traffic(page);
    const scripts = resources.filter(resource => resource.path.endsWith(".js"));
    assert(scripts.length > 0 && scripts.every(script => script.encodedBytes > 0), "Missing script transfer sizes");
    return { navigationMs, ...(route.problem ? { selectionMs } : {}), requests: requests(),
      encodedBytes: resources.reduce((sum, item) => sum + item.encodedBytes, 0),
      encodedJsBytes: scripts.reduce((sum, item) => sum + item.encodedBytes, 0), resources };
  });
}

function database(page, seed) {
  return page.evaluate(seed => new Promise((resolve, reject) => {
    const { indexedDB } = globalThis;
    const opening = indexedDB.open("math-for-kids", 20); // Dexie schema version 2
    opening.onerror = () => reject(opening.error);
    opening.onblocked = () => reject(new Error("The benchmark database is blocked"));
    opening.onupgradeneeded = () => {
      if (!seed) return opening.transaction.abort();
      const db = opening.result;
      db.createObjectStore("state", { keyPath: "id" });
      db.createObjectStore("attempts", { keyPath: "eventId" });
      db.createObjectStore("pending", { keyPath: "eventId" }).createIndex("position", "position", { unique: true });
    };
    opening.onsuccess = () => {
      const db = opening.result;
      const tx = db.transaction(["state", "attempts", "pending"], seed ? "readwrite" : "readonly");
      const state = tx.objectStore("state");
      const attempts = tx.objectStore("attempts");
      const pending = tx.objectStore("pending");
      tx.onabort = () => { db.close(); reject(tx.error); };
      if (seed) {
        state.add(seed.profile);
        for (const row of seed.receipts) attempts.add(row);
        tx.oncomplete = () => { db.close(); resolve(); };
      } else {
        const profile = state.get("profile");
        const receipts = attempts.getAll();
        const pendingCount = pending.count();
        tx.oncomplete = () => { db.close(); resolve({ profile: profile.result, receipts: receipts.result, pending: pendingCount.result }); };
      }
    };
  }), seed);
}

function measureStorage(browser, url, seed) {
  const route = routes.illustratedProblem;
  return withPage(browser, url, route, async (page, url) => {
    assert.equal((await page.goto(new URL("revision.txt", url).href))?.status(), 200);
    await database(page, seed);
    await open(page, url, route);
    const picture = page.locator(figure);
    const description = await picture.getAttribute("aria-label");
    const field = page.locator(answer);
    await expect(field).toHaveValue("");
    const before = await database(page);
    assert.deepEqual(before.profile.review, seed.profile.review);
    assert.deepEqual(before.receipts, seed.receipts);
    assert.equal(before.pending, 0);

    await field.press(draftValue);
    const saveMs = await markTime(page, "answer-confirmed") - await markTime(page, "answer-input");
    const saved = await database(page);
    assert.equal(saved.profile.revision, before.profile.revision + 1);
    assert.equal(saved.profile.slices[draftKey].value, draftValue);
    assert.deepEqual(saved.profile.review, seed.profile.review);
    assert.deepEqual(saved.receipts, seed.receipts);
    assert.equal(saved.pending, 0);

    await page.evaluate(value => globalThis.sessionStorage.setItem("w42-reopen-answer", value), draftValue);
    assert.equal((await page.reload())?.status(), 200);
    const reopenMs = await markTime(page, "first-control");
    await expect(field).toHaveValue(draftValue);
    assert.equal(await picture.getAttribute("aria-label"), description);
    assert.deepEqual(await database(page), saved);
    return { saveMs, reopenMs, events: saved.receipts.length, restored: true };
  });
}

function summarize(samples) {
  const result = {};
  for (const [key, value] of Object.entries(samples[0])) {
    if (typeof value !== "number") continue;
    const sorted = samples.map(sample => sample[key]).sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    result[key] = { median: sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2,
      min: sorted[0], max: sorted.at(-1) };
  }
  return result;
}

async function pairs(keys, measure) {
  const results = Object.fromEntries(keys.map(key => [key, { baseline: [], candidate: [] }]));
  for (let round = 0; round < runs; round++) {
    for (let i = 0; i < keys.length; i++) {
      const key = keys[(round + i) % keys.length];
      const versions = round % 2 ? ["candidate", "baseline"] : ["baseline", "candidate"];
      for (const version of versions) {
        try {
          results[key][version].push(await measure(key, version));
        } catch (error) {
          throw new Error(`${key}, ${version}, round ${round + 1}`, { cause: error });
        }
      }
    }
    console.log(`Completed paired round ${round + 1}/${runs} for ${keys.join(", ")}`);
  }
  return Object.fromEntries(Object.entries(results).map(([key, versions]) => [key,
    Object.fromEntries(Object.entries(versions).map(([version, samples]) => [version, { summary: summarize(samples), samples }]))]));
}

const builds = Object.fromEntries(await Promise.all(Object.entries(directories).map(async ([name, directory]) =>
  [name, await identify(directory)])));
const profiles = await syntheticProfiles();
const servers = {};
const browser = await chromium.launch();
try {
  for (const [name, directory] of Object.entries(directories)) servers[name] = await serve(directory);
  const url = version => servers[version].resolvedUrls.local[0];
  const routeResults = await pairs(Object.keys(routes), (key, version) => measureRoute(browser, url(version), routes[key]));
  const storageResults = await pairs(workload, (events, version) => measureStorage(browser, url(version), profiles[events]));
  for (const [name, directory] of Object.entries(directories)) assert.deepEqual(await identify(directory), builds[name]);
  await writeFile(destination, JSON.stringify({ smoke, runs, builds, routes, problemId, viewport, limits, cpu,
    environment: { node: process.version, browser: browser.version(), os: platform(), release: release(),
      cpuModel: cpus()[0]?.model, logicalCpus: availableParallelism(), locale: "en", timezone: "UTC",
      cache: "disabled for entry and reopening", server: "Vite preview on loopback with compression" },
    routeResults, storageResults }, null, 2) + "\n", { flag: "wx" });
  console.log("Wrote " + destination);
} finally {
  await browser.close();
  await Promise.all(Object.values(servers).map(server => server.close()));
}
