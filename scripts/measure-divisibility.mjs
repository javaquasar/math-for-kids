// Usage: node scripts/measure-divisibility.mjs <D16 client directory> [even sample count]
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { preview } from "vite";
import { base, output } from "../site.mjs";

const [reference, count = "6"] = process.argv.slice(2);
const runs = Number(count);
assert(reference && Number.isInteger(runs) && runs >= 6 && runs % 2 === 0,
  "Supply a packaged baseline directory and an even count of at least six");
const routes = [
  ["practice/", "#divisibility-link"],
  ["learn/digits/adding-digits/", "#divisibility-link"],
  ["review/", ".practice-group a"],
  ["practice/divisibility/", ".dv-choices button"],
];
const viewport = { width: 375, height: 812 };
const limits = { offline: false, latency: 40, downloadThroughput: 1250000, uploadThroughput: 250000 };
const cpu = 2;

async function serve(directory) {
  for (const [route] of routes) await access(resolve(directory, route, "index.html"));
  await access(resolve(directory, "revision.txt"));
  return preview({
    configFile: false, base, appType: "mpa", build: { outDir: resolve(directory) },
    preview: { host: "127.0.0.1", port: 0, cors: false },
  });
}

async function measure(browser, server, [path, selector]) {
  const page = await browser.newPage({ viewport, locale: "en-US" });
  try {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("requestfailed", request => errors.push(request.url()));
    page.on("response", response => { if (response.status() >= 400) errors.push(response.url()); });
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.emulateNetworkConditions", limits);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });
    await page.addInitScript(target => {
      const { document, requestAnimationFrame } = globalThis;
      localStorage.setItem("math-for-kids.language", "en");
      function ready() {
        const control = document.querySelector(target);
        if (document.querySelector('[data-save-state="ready"]') && control?.checkVisibility({ visibilityProperty: true }) &&
            !control.closest("[inert], :disabled, [aria-disabled=true]")) {
          performance.mark("first-control");
        } else requestAnimationFrame(ready);
      }
      requestAnimationFrame(ready);
    }, selector);
    await page.goto(new URL(path, server.resolvedUrls.local[0]).href);
    await page.waitForFunction(() => performance.getEntriesByName("first-control").length > 0);
    await page.waitForLoadState("networkidle");
    assert.deepEqual(errors, []);
    return await page.evaluate(() => {
      const entries = [...performance.getEntriesByType("navigation"), ...performance.getEntriesByType("resource")];
      const scripts = entries.filter(entry => new URL(entry.name).pathname.endsWith(".js"));
      const largest = scripts.reduce((a, b) => a.decodedBodySize > b.decodedBodySize ? a : b);
      const encoded = list => list.reduce((sum, entry) => sum + entry.encodedBodySize, 0);
      return {
        ms: Math.round(performance.getEntriesByName("first-control")[0].startTime),
        requests: entries.length, bytes: encoded(entries), scripts: scripts.length, jsBytes: encoded(scripts),
        decodedJs: scripts.reduce((sum, entry) => sum + entry.decodedBodySize, 0),
        largest: new URL(largest.name).pathname.split("/").pop(), largestDecoded: largest.decodedBodySize,
      };
    });
  } finally {
    await page.close();
  }
}

function summarize(samples) {
  const times = samples.map(s => s.ms).sort((a, b) => a - b);
  const mid = times.length / 2;
  const median = (times[mid - 1] + times[mid]) / 2;
  const first = samples[0];
  const metrics = Object.keys(first).filter(key => key !== "ms");
  return { median, times, ...Object.fromEntries(metrics.map(key =>
    [key, [...new Set(samples.map(sample => sample[key]))]])) };
}

const browser = await chromium.launch();
const servers = {};
try {
  servers.baseline = await serve(reference);
  servers.candidate = await serve(output);
  const samples = routes.map(() => ({ baseline: [], candidate: [] }));
  // Rotate routes and alternate which version runs first. Each visit gets a fresh context.
  for (let round = 0; round < runs; round++) {
    for (let i = 0; i < routes.length; i++) {
      const index = (round + i) % routes.length;
      const order = round % 2 ? ["candidate", "baseline"] : ["baseline", "candidate"];
      for (const version of order) {
        samples[index][version].push(await measure(browser, servers[version], routes[index]));
      }
    }
  }
  const results = routes.map(([path, selector], i) => ({
    path, selector, baseline: summarize(samples[i].baseline), candidate: summarize(samples[i].candidate),
  }));
  console.log(JSON.stringify({ browser: browser.version(), viewport, limits, cpu, runs, results }, null, 2));
} finally {
  await browser.close();
  await Promise.all(Object.values(servers).map(server => server.close()));
}
