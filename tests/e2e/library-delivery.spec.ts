import { existsSync } from "node:fs";
import { expect, test, type Page, type Request } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import type { Profile } from "../../src/storage/learner";
import { startLocale } from "./puzzle-controls";
import { studySnapshot } from "./workbook-study";
import { checkLayout, ready, switchLanguage, type Locale } from "./workshop-controls";

const library = "practice/library/";
const libraryJS = (url: URL) => /\/assets\/library-catalogue-[\w-]{8}\.js$/.test(url.pathname);
const libraryCSS = (url: URL) => /\/assets\/library-catalogue-[\w-]{8}\.css$/.test(url.pathname);
const entry = (page: Page) => page.locator("#library-link");
const secondary = (page: Page) => page.locator("#library-mixed-return");
const lib = (page: Page, name: string) => page.locator("#library-" + name);
const pending = (page: Page) => lib(page, "load-status");
const failed = (page: Page) => lib(page, "load-error");
const retry = (page: Page) => lib(page, "load-retry");

async function open(page: Page, path: string, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto(path))?.status()).toBe(200);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await ready(page);
}
function requests(page: Page, match: (url: URL) => boolean) {
  const paths: string[] = [];
  page.on("request", request => {
    if (match(new URL(request.url()))) paths.push(request.url());
  });
  return paths;
}
async function select(page: Page, id: string) {
  await lib(page, "search").fill(id);
  await lib(page, "item-" + id).press("Enter");
  await expect(lib(page, "question")).toContainText(id);
}
async function snapshot(page: Page, id: string) {
  const [profiles, attempts, pending] = await studySnapshot(page);
  const [profile] = profiles as Profile[];
  return { draft: profile?.slices["library-v1/case/" + id], mixed: profile?.slices["library-v1/mixed"],
    review: profile?.review, attempts, pending };
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

for (const path of ["learn/", "review/", "practice/"]) {
  test("W42 cold " + path + " leaves the optional library activity unloaded", async ({ page }) => {
    const optional = requests(page, url => libraryJS(url) || libraryCSS(url) || /\/steps\/library-/.test(url.pathname));
    await open(page, path, "en");
    await expect(page.locator("main h1")).toBeVisible();
    if (path === "practice/") await expect(entry(page)).toBeVisible();
    expect(optional).toEqual([]);
  });
}

test("W42 a held library import allows exit and cannot steal Practice focus", async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let capture!: (request: Request) => void;
  const intercepted = new Promise<Request>(resolve => { capture = resolve; });
  const scriptRequests = requests(page, libraryJS);
  await page.route(libraryJS, async route => {
    capture(route.request());
    await gate;
    await route.continue();
  });
  await open(page, "practice/", "en");
  let request: Request;
  try {
    await entry(page).press("Enter");
    request = await intercepted;
    expect(request.resourceType()).toBe("script");
    await expect(pending(page)).toBeVisible();
    await expect(lib(page, "heading")).toBeVisible();
    await expect(lib(page, "search")).toHaveCount(0);
    await lib(page, "back").press("Enter");
    await expect(page).toHaveURL(/\/practice\/$/);
    await expect(entry(page)).toBeFocused();
  } finally { release(); }
  const response = await request.response();
  expect(response?.ok()).toBe(true);
  expect(await response?.finished()).toBeNull();
  // Wait for execution through Chromium's existing module record before checking focus.
  await page.evaluate(async url => {
    await import(url);
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  }, request.url());
  expect(scriptRequests).toEqual([request.url()]);
  await expect(page.locator("#practice-goals")).toBeVisible();
  await expect(entry(page)).toBeFocused();
});

for (const [asset, locale] of [[libraryJS, "uk"], [libraryCSS, "ru"]] as const) {
  test("W42 explicit retry restores the library and ordinary return focus in " + locale, async ({ page }) => {
    await open(page, "practice/", locale);
    const documents: string[] = [];
    page.on("request", request => {
      if (request.isNavigationRequest() && request.resourceType() === "document") documents.push(request.url());
    });
    let failing = true;
    let blocked = 0;
    let restored = 0;
    await page.route(asset, route => {
      if (failing) {
        blocked++;
        return route.abort("failed");
      }
      restored++;
      return route.continue();
    });
    await entry(page).press("Enter");
    await expect(failed(page)).toBeVisible();
    await expect(failed(page)).toHaveText(libraryWords(locale).loadError);
    await expect(retry(page)).toBeVisible();
    await expect(lib(page, "search")).toHaveCount(0);
    expect(documents).toEqual([]);
    await checkLayout(page, ["library-back", "library-load-retry"]);
    failing = false;
    await retry(page).press("Enter");
    await expect(lib(page, "search")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    expect(documents).toHaveLength(1);
    expect(blocked).toBeGreaterThan(0);
    expect(restored).toBeGreaterThan(0);
    await lib(page, "back").press("Enter");
    await expect(entry(page)).toBeFocused();
  });
}

test("W42 direct nested reload retains the original figure, answer and requested help", async ({ page }) => {
  await open(page, library, "en");
  await select(page, "M045");
  await lib(page, "answer").fill("09");
  await page.getByRole("button", { name: libraryWords("en").hintLevels[1], exact: true }).press("Enter");
  await expect(lib(page, "hint-step")).toBeVisible();
  const figure = page.locator(".library-case .library-figure[role=img]");
  await expect(figure).toHaveCount(1);
  const accessibleName = await figure.getAttribute("aria-label");
  expect(accessibleName).toBeTruthy();
  const before = await snapshot(page, "M045");
  expect((await page.reload())?.status()).toBe(200);
  await expect(lib(page, "question")).toContainText("M045");
  await expect(lib(page, "answer")).toHaveValue("09");
  await expect(lib(page, "hint-step")).toBeVisible();
  await expect(figure).toHaveAttribute("aria-label", accessibleName ?? "");
  expect(await snapshot(page, "M045")).toEqual(before);
  await switchLanguage(page, "en", "ru");
  await expect(lib(page, "answer")).toHaveValue("09");
  await expect(lib(page, "hint-step")).toBeVisible();
  await expect(figure).not.toHaveAttribute("aria-label", accessibleName ?? "");
  expect((await snapshot(page, "M045")).draft).toEqual(before.draft);
});

test("W42 offline retry does not lose a W41 mixed problem or its Practice return link", async ({ page, context }) => {
  await open(page, library, "en");
  await lib(page, "mixed-entry").press("Enter");
  for (const topic of ["patterns", "geometry"]) {
    await page.locator('input[name="library-mixed-topic"][value="' + topic + '"]').press("Space");
  }
  await lib(page, "mixed-start").press("Enter");
  await lib(page, "mixed-step-M102").press("Enter");
  await expect(lib(page, "question")).toContainText("M102");
  await lib(page, "answer").fill("09");
  await lib(page, "hint-toggle").press("Enter");
  await expect(lib(page, "hint")).toBeVisible();
  const durable = await snapshot(page, "M102");
  await lib(page, "back").press("Enter");
  await expect(page).toHaveURL(/\/practice\/$/);
  await page.reload();
  await expect(secondary(page)).toBeVisible();
  await page.route(libraryJS, route => route.continue());
  const documents: string[] = [];
  page.on("request", request => {
    if (request.isNavigationRequest() && request.resourceType() === "document") documents.push(request.url());
  });
  await context.setOffline(true);
  try {
    await secondary(page).press("Enter");
    await expect(failed(page)).toBeVisible();
    await retry(page).press("Enter");
    await expect(lib(page, "load-retry-status")).toHaveText(libraryWords("en").offline);
    await expect(retry(page)).toBeEnabled();
    await expect(failed(page)).toBeVisible();
    expect(documents).toEqual([]);
  } finally { await context.setOffline(false); }
  await retry(page).press("Enter");
  await expect(lib(page, "question")).toContainText("M102");
  await expect(lib(page, "answer")).toHaveValue("09");
  await expect(lib(page, "hint")).toBeVisible();
  await page.locator(".library-model-original summary").press("Enter");
  await expect(page.locator(".library-model-original .library-figure[role=img]")).toBeVisible();
  expect(await snapshot(page, "M102")).toEqual(durable);
  expect(documents).toHaveLength(1);
  await lib(page, "back").press("Enter");
  await expect(secondary(page)).toBeFocused();
});

test("W42 a rejected library answer save does not claim confirmation", async ({ page }) => {
  await open(page, library, "en");
  await select(page, "M045");
  await lib(page, "answer").fill("17");
  const durable = await snapshot(page, "M045");
  expect(durable.draft).toMatchObject({ value: "17", phase: "editing" });
  await page.evaluate(() => {
    const original = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      const result = original.apply(this, args);
      if (this.name === "state" && args[0]?.slices?.["library-v1/case/M045"]?.value === "28") {
        IDBObjectStore.prototype.put = original;
        const transaction = this.transaction;
        result.addEventListener("success", () => transaction.abort(), { once: true });
      }
      return result;
    };
  });
  await lib(page, "answer").fill("28");
  await expect(page.locator('[data-save-state="draftFailed"]')).toHaveCount(1);
  await expect(page.locator('[data-save-state="ready"]')).toHaveCount(0);
  const old = await page.evaluate(() => new Promise<unknown>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("state");
      const record = tx.objectStore("state").get("profile");
      tx.oncomplete = () => { db.close(); resolve(record.result?.slices["library-v1/case/M045"]); };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
  expect(old).toEqual(durable.draft);
  await page.locator("#retry-save").press("Enter");
  await expect(lib(page, "answer")).toHaveValue("28");
  const repaired = await snapshot(page, "M045");
  expect(repaired.draft).toMatchObject({ value: "28", phase: "editing" });
  expect(repaired.attempts).toEqual(durable.attempts);
  expect(repaired.pending).toEqual(durable.pending);
  expect(repaired.review).toEqual(durable.review);
});

test("W42 Back during the held Retry HEAD never reloads Practice or steals focus", async ({ page }) => {
  await page.route(libraryJS, route => route.abort("failed"));
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let settled!: () => void;
  const finished = new Promise<void>(resolve => { settled = resolve; });
  await page.route(url => url.pathname.endsWith("/practice/library/"), async route => {
    if (route.request().method() !== "HEAD") return route.continue();
    try { await gate; await route.fulfill({ status: 200 }); }
    catch {
      // The unmounted Retry request may already have been canceled by Chromium.
    } finally { settled(); }
  });
  await open(page, "practice/", "en");
  const documentRequests: string[] = [];
  page.on("request", request => {
    if (request.isNavigationRequest() && request.resourceType() === "document") documentRequests.push(request.url());
  });
  await entry(page).press("Enter");
  await expect(failed(page)).toBeFocused();
  try {
    await retry(page).press("Enter");
    await expect(lib(page, "load-retry-status")).toHaveText(libraryWords("en").checking);
    await lib(page, "back").press("Enter");
    await expect(page).toHaveURL(/\/practice\/$/);
    await expect(entry(page)).toBeFocused();
  } finally { release(); }
  await finished;
  await expect(entry(page)).toBeFocused();
  expect(documentRequests).toEqual([]);
});
