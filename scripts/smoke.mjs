import { progressRoutes } from "../src/progress-routes.ts";
import { chromium, request } from "@playwright/test";
import { appendFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";
import { base } from "../site.mjs";
import { checkActivities } from "./smoke-activities.mjs";

const { SITE_URL, GITHUB_SHA, GITHUB_STEP_SUMMARY, GITHUB_ACTIONS, SMOKE_EXPECT_LIBRARY = "required" } = process.env;
assert.ok(SITE_URL && GITHUB_SHA, "Provide SITE_URL and GITHUB_SHA");
const site = new URL(SITE_URL.endsWith("/") ? SITE_URL : SITE_URL + "/");
assert.ok(["http:", "https:"].includes(site.protocol) && !site.username && !site.password && !site.search && !site.hash,
  "Provide an HTTP(S) SITE_URL for the project without credentials, a query or a fragment");
assert.equal(site.pathname, base, "SITE_URL must use the published project prefix");

const loopback = ["127.0.0.1", "localhost", "[::1]"].includes(site.hostname);
assert.ok(["required", "absent"].includes(SMOKE_EXPECT_LIBRARY), "SMOKE_EXPECT_LIBRARY must be required or absent");
assert.ok(SMOKE_EXPECT_LIBRARY === "required" || loopback && GITHUB_ACTIONS !== "true",
  "A library-free expectation is allowed only on local loopback outside GitHub Actions");

async function verifyRevision(signal) {
  const client = await request.newContext();
  try {
    const marker = new URL("revision.txt", site);
    const attempts = loopback ? 1 : 5;
    for (let attempt = 1; attempt <= attempts; attempt++) {
      signal.throwIfAborted();
      marker.searchParams.set("check", Date.now().toString());
      try {
        const response = await client.get(marker.href, { timeout: 10000, maxRedirects: 0 });
        try {
          assert.equal(response.status(), 200, "Revision marker HTTP status");
          const served = (await response.text()).trim();
          assert.equal(served, GITHUB_SHA, "Wrong served revision");
          return served;
        } finally {
          await response.dispose();
        }
      } catch (error) {
        if (attempt === attempts) throw error;
        console.warn("Waiting for Pages revision " + attempt + "/" + attempts + ":", error.message);
        await sleep(30000, undefined, { signal });
      }
    }
  } finally {
    await client.dispose();
  }
}

async function withProfile(browser, stage, run) {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  try {
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.setDefaultNavigationTimeout(15000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => {
      const url = new URL(response.url());
      const verifiedPicture = url.protocol === "blob:" && url.origin === site.origin && response.request().resourceType() === "image";
      if (response.status() >= 400 || (!verifiedPicture && !response.url().startsWith(site.href))) {
        errors.push(response.status() + " " + url.href);
      }
    });
    try {
      stage("Workbook startup");
      const response = await page.goto(site.href);
      assert.equal(response?.status(), 200);
      assert.equal(page.url(), site.href);
      const picker = page.getByRole("dialog");
      await picker.getByRole("radio", { name: "English" }).check();
      await picker.getByRole("button", { name: "Continue" }).click();
      await page.getByRole("heading", { name: "Today", exact: true }).waitFor();
      await run(page, picker);
      stage("Browser and asset integrity");
      assert.deepEqual(errors, []);
    } catch (error) {
      if (errors.length) console.error("Browser and asset failures:", errors.join("\n"));
      throw error;
    }
  } finally {
    await context.close();
  }
}

async function checkLegacy(page, picker, stage) {
  stage("Cover, pattern and reference index");
  await page.locator("#explore").click();
  await page.getByRole("heading", { name: "Learn", level: 1 }).waitFor({ timeout: 10000 });
  await page.getByRole("link", { name: "Terms and rules" }).click();
  await page.locator(".reference-entry").first().waitFor({ timeout: 10000 });
  assert.equal(await page.locator(".reference-entry").count(), 15);
  await page.goto(site.href, { timeout: 15000 });
  await page.getByRole("heading", { name: "Math for Kids", level: 1 }).waitFor({ timeout: 10000 });
  await page.getByRole("button", { name: "Preview topics" }).click({ timeout: 5000 });
  await page.getByRole("button", { name: "Hide topics" }).waitFor({ timeout: 5000 });
  await page.locator("main img").evaluate(image => image.decode());
  assert.equal(await page.evaluate(() => globalThis.document.styleSheets.length > 0), true);
  await page.getByRole("button", { name: "Try the workbook" }).click({ timeout: 5000 });
  await page.getByRole("heading", { name: "Make a pattern" }).waitFor({ timeout: 5000 });
  await page.getByText("Triangle", { exact: true }).click({ timeout: 5000 });
  assert.ok(await page.getByRole("radio", { name: "Triangle" }).isChecked());
  await page.getByRole("button", { name: "Back to cover" }).click({ timeout: 5000 });
  await page.getByRole("button", { name: "Try the workbook" }).waitFor({ timeout: 5000 });
  stage("Sharing, R2 and C04 direct entries");
  for (const [path, title, file] of [
    ["learn/sharing/another-round/", "Sharing", "media/s.svg"],
    ["reference/rule/R2/", "The remainder rule", "media/s.svg"],
    ["review/C04/", "Can we stop sharing these 17 oranges?", "media/a.svg"],
  ]) {
    const url = new URL(path, site).href;
    for (const refresh of [false, true]) {
      const entry = refresh ? await page.reload({ timeout: 15000 }) : await page.goto(url, { timeout: 15000 });
      assert.equal(entry?.status(), 200);
      assert.equal(page.url(), url);
      await page.getByRole("heading", { name: title, level: 1, exact: true }).waitFor({ timeout: 10000 });
      const image = page.locator("main img");
      await image.evaluate(img => img.decode());
      assert.equal(await image.evaluate(img => img.currentSrc), new URL(file, site).href);
      if (path.startsWith("learn/sharing/")) {
        const lab = page.getByRole("region", { name: "Sharing lab" });
        await lab.getByRole("button", { name: "Add one orange" }).click();
        await lab.getByRole("math", { name: "15 = 3 × 5 + 0" }).waitFor({ timeout: 5000 });
        await lab.getByRole("button", { name: "Reset" }).click();
        await lab.getByRole("math", { name: "14 = 3 × 4 + 2" }).waitFor({ timeout: 5000 });
        // The reset renders optimistically. Refresh only after IndexedDB acknowledges it.
        await page.locator('[data-save-state="ready"]').waitFor({ timeout: 5000 });
      }
    }
  }
  stage("Missing and private resources");
  for (const path of ["review/unknown/", "media/c.svg", "content/sharing.json", "content/inventory.json", "content/division.json", "content/division-review.json", "content/models.json", "content/models-review.json"]) {
    const response = await page.request.get(new URL(path, site).href, { timeout: 10000 });
    assert.equal(response.status(), 404, path);
  }
  assert.equal(await page.getByRole("radio").count(), 2);
  assert.equal(await page.getByRole("radio", { checked: true }).count(), 0);
  stage("Review prompts and language switch");
  for (const id of ["C05", "C10", "C12", "C15"]) {
    const response = await page.goto(new URL("review/" + id + "/", site).href, { timeout: 15000 });
    assert.equal(response?.status(), 200);
    const field = page.getByRole("textbox");
    await field.waitFor({ timeout: 10000 });
    assert.equal(await field.inputValue(), "");
    if (id === "C05") {
      assert.equal(await page.getByTestId("division-board").getAttribute("data-loose"), "11");
      assert.equal(await page.getByTestId("division-equation").count(), 0);
    }
    assert.equal(await page.getByRole("radio", { checked: true }).count(), 0);
    assert.equal(await page.locator("main .card-diagram").count(), 1);
  }
  for (const [path, name, action, result, initial] of [
    ["learn/arrays/rows-and-tiles/", "Arrays lab", "Turn array", "6 rows of 3", "3 rows of 6"],
    ["learn/digits/adding-digits/", "Digits lab", "4", "47 groups of 3", "132 is divisible by 3"],
  ]) {
    const response = await page.goto(new URL(path, site).href, { timeout: 15000 });
    assert.equal(response?.status(), 200);
    const lab = page.getByRole("region", { name, exact: true });
    await lab.getByRole("button", { name: action, exact: true }).click({ timeout: 10000 });
    await lab.getByRole("status").filter({ hasText: result }).waitFor({ timeout: 5000 });
    await lab.getByRole("button", { name: "Reset" }).click();
    await lab.getByRole("status").filter({ hasText: initial }).waitFor({ timeout: 5000 });
  }
  await page.goto(new URL("review/C06/", site).href, { timeout: 15000 });
  for (const [name, action, field] of [
    ["Українська", "Apply", "Твоє слово"], ["Русский", "Застосувати", "Твоё слово"], ["English", "Применить", "Your word"],
  ]) {
    await page.locator("#language").click({ timeout: 10000 });
    await picker.getByRole("radio", { name }).check();
    await picker.getByRole("button", { name: action }).click();
    const answer = page.getByRole("textbox", { name: field, exact: true });
    assert.equal(await answer.inputValue({ timeout: 10000 }), "");
  }
  stage("Garden and Challenges");
  await page.goto(new URL("practice/", site).href, { timeout: 15000 });
  await page.locator("#full-set").click({ timeout: 10000 });
  await page.locator("#entry-P01").click({ timeout: 10000 });
  await page.locator(".garden-blocks [data-figure=groups] img").waitFor({ timeout: 10000 });
  assert.equal(await page.locator("#problem-text").inputValue(), "");
  assert.equal(await page.locator("[data-figure=solution]").count(), 0);
  assert.deepEqual(await page.locator("main [data-figure]").evaluateAll(uses =>
    uses.map(use => use.dataset.figure)), ["supply", "groups"]);
  await page.goto(new URL("challenges/", site).href, { timeout: 15000 });
  await page.locator("#challenge-P03").click({ timeout: 10000 });
  await page.locator("[data-figure=context] img").waitFor({ timeout: 10000 });
  assert.equal(await page.getByRole("radio", { checked: true }).count(), 0);
  // Check the static entries separately from client-side navigation.
  for (const [path, selector] of [
    ["practice/", "#problem-P01"], ["challenges/", "#challenge-P03"],
    ["collections/garden-club/", "#entry-P03"], ["problems/P01/", "[data-figure=groups] img"],
    ["problems/P02/", "[data-figure=arrangement] img"], ["problems/P03/", "[data-figure=tray] img"],
  ]) {
    const url = new URL(path, site).href;
    for (const refresh of [false, true]) {
      const entry = refresh ? await page.reload({ timeout: 15000 }) : await page.goto(url, { timeout: 15000 });
      assert.equal(entry?.status(), 200);
      assert.equal(page.url(), url);
      await page.locator(selector).waitFor({ timeout: 10000 });
      if (path === "problems/P02/" || path === "problems/P03/") {
        await page.locator("[data-figure=context] img").waitFor({ timeout: 10000 });
        assert.equal(await page.locator("[data-figure=context]").count(), 1);
      }
      await page.locator('[data-save-state="ready"]').waitFor({ timeout: 5000 });
    }
  }
  stage("Divisibility practice recovery");
  // Exercise the deep link and a confirmed draft in this run's disposable browser profile.
  const trainer = new URL("practice/divisibility/", site).href;
  const direct = await page.goto(trainer, { timeout: 15000 });
  assert.equal(direct?.status(), 200);
  assert.equal(page.url(), trainer);
  for (const selector of [
    "#dv-activities", "#dv-mixed", '.mx-option[data-divisor="2"]', "#mixed-explain",
    '.mx-rule[data-rule="12"]', "#mixed-check", "#followup-start",
  ]) await page.locator(selector).click({ timeout: 10000 });
  await page.locator("#followup-heading").waitFor({ timeout: 10000 });
  await page.locator('[data-save-state="ready"]').waitFor({ timeout: 5000 });
  await page.reload({ timeout: 15000 });
  await page.locator("#followup-back").click({ timeout: 10000 });
  await page.locator('.mx-task[data-number="4314"] .mx-retry').waitFor({ timeout: 10000 });
  assert.equal(await page.locator('.mx-rule[data-rule="12"]').getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator("#followup-start").count(), 0);
  await page.locator('[data-save-state="ready"]').waitFor({ timeout: 5000 });
  stage("Progress routes");
  for (const path of progressRoutes) {
    const url = new URL(path.slice(1) + "/", site).href;
    for (const refresh of [false, true]) {
      const entry = refresh ? await page.reload({ timeout: 15000 }) : await page.goto(url, { timeout: 15000 });
      assert.equal(entry?.status(), 200);
      assert.equal(page.url(), url);
      await page.locator(".progress-map h1").waitFor({ timeout: 10000 });
      assert.equal(await page.locator(".progress-map #back").count(), 1);
      assert.equal(await page.locator("[data-attempt], [data-award]").count(), 0);
      assert.doesNotMatch(await page.getByRole("main").ariaSnapshot(), /\b(remainder|factor|digit sum|C\d\d)\b/i);
      if (path === "/progress") assert.equal(await page.locator(".map-lesson").count(), 3);
      else await page.locator("#skill-lesson").waitFor({ timeout: 5000 });
    }
  }
  stage("Missing picture");
  const missing = await page.request.get(new URL("media/missing-picture.png", site).href, { timeout: 10000 });
  assert.equal(missing.status(), 404);
}

const started = performance.now();
const controller = new AbortController();
const budgetMs = 7 * 60 * 1000;
let browser;
let currentStage = "Revision marker";
function stage(name) {
  controller.signal.throwIfAborted();
  currentStage = name;
  console.log("Checking " + name);
}
const deadline = setTimeout(() => {
  controller.abort(new Error("Smoke check exceeded the seven-minute budget"));
  void browser?.close().catch(() => {});
}, budgetMs).unref();

try {
  stage("Revision marker");
  const served = await verifyRevision(controller.signal);
  stage("Browser launch");
  browser = await chromium.launch({ timeout: 30000 });
  await withProfile(browser, stage, (page, picker) => checkLegacy(page, picker, stage));
  await withProfile(browser, stage, page => checkActivities(page, site, SMOKE_EXPECT_LIBRARY, stage));
  controller.signal.throwIfAborted();
  const seconds = ((performance.now() - started) / 1000).toFixed(1);
  const message = "Verified " + served + " at " + site.href + " on " + new Date().toISOString() +
    " in " + seconds + " s (library " + SMOKE_EXPECT_LIBRARY + ")";
  console.log(message);
  if (GITHUB_STEP_SUMMARY) await appendFile(GITHUB_STEP_SUMMARY, message + "\n");
} catch (error) {
  const failure = controller.signal.reason ?? error;
  throw new Error("Smoke failed [" + currentStage + "]: " + failure.message, { cause: error });
} finally {
  clearTimeout(deadline);
  await browser?.close();
}
