import { expect, test, type Page } from "@playwright/test";
import { base } from "../../site.mjs";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready } from "./workshop-controls";

const current = process.env.GITHUB_SHA ?? "local";
const identified = /^[0-9a-f]{40}$/.test(current);
const candidate = (current === "0".repeat(40) ? "1" : "0").repeat(40);
const marker = (url: URL) => url.pathname === base + "revision.txt";
const garden = (url: URL) => url.pathname === base + "steps/problems-en.json";
const update = (page: Page) => page.getByRole("button", { name: "Update workbook", exact: true });
const retry = (page: Page) => page.getByRole("button", { name: "Try loading again", exact: true });
const word = (page: Page) => page.getByRole("textbox", { name: "Your word", exact: true });

function documentRequests(page: Page) {
  const paths: string[] = [];
  page.on("request", request => {
    if (request.resourceType() === "document" && request.isNavigationRequest() && request.frame() === page.mainFrame()) {
      paths.push(new URL(request.url()).pathname);
    }
  });
  return paths;
}

for (const { name, status, markerStatus } of [
  { name: "503 with the same revision", status: 503, markerStatus: 200 },
  { name: "unverified bytes with the same revision", status: 200, markerStatus: 200 },
  { name: "unverified bytes and a missing revision", status: 200, markerStatus: 404 },
] as const) {
  test("W36 retries Garden in place for " + name, async ({ page }) => {
    await startLocale(page, "en");
    const documents = documentRequests(page);
    await page.route(marker, route => route.fulfill({ status: markerStatus, body: current }));
    await page.route(garden, route => route.fulfill({
      status,
      contentType: "application/json",
      body: JSON.stringify({ locale: "en", collection: { title: "Unverified lesson" }, problems: [] }),
    }), { times: 1 });
    const checkedMarker = identified ? page.waitForResponse(response => marker(new URL(response.url()))) : undefined;
    await page.goto("practice/");
    await expect(retry(page)).toBeVisible();
    await checkedMarker;
    await expect(page.getByText("Unverified lesson")).toHaveCount(0);
    await expect(update(page)).toHaveCount(0);
    await retry(page).press("Enter");
    await expect(page.locator("#problem-search")).toBeFocused();
    await expect(page).toHaveURL(url => url.pathname === base + "practice/");
    expect(documents).toEqual([base + "practice/"]);
  });
}

test("W36 keeps the retry usable while the publication check is delayed", async ({ page }) => {
  test.skip(!identified, "A packaged Git revision is needed to exercise a marker request.");
  await startLocale(page, "en");
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  const requested = page.waitForRequest(request => marker(new URL(request.url())));
  await page.route(marker, async route => {
    await held;
    // The successful retry can cancel the earlier check.
    await route.abort().catch(() => undefined);
  });
  await page.route(garden, route => route.fulfill({ status: 503 }), { times: 1 });
  try {
    await page.goto("practice/");
    await requested;
    await expect(retry(page)).toBeVisible();
    await retry(page).press("Enter");
    await expect(page.locator("#problem-search")).toBeFocused();
    await expect(page).toHaveURL(url => url.pathname === base + "practice/");
    await expect(update(page)).toHaveCount(0);
  } finally {
    release();
  }
});

test("W36 reuses verified Garden content within the running build", async ({ page }) => {
  await startLocale(page, "en");
  await page.goto("practice/");
  await expect(page.locator("#problem-search")).toBeVisible();
  let requests = 0;
  await page.route(garden, route => {
    requests += 1;
    return route.fulfill({ status: 503 });
  });
  await page.locator("#puzzles-link").press("Enter");
  await page.locator("#puzzles-back").press("Enter");
  await expect(page.locator("#problem-search")).toBeVisible();
  await expect(page.locator("#puzzles-link")).toBeFocused();
  expect(requests).toBe(0);
});

test("W36 waits for a failed save to recover before an explicit update", async ({ page }) => {
  test.skip(!identified, "A packaged Git revision is needed to establish a different release.");
  await startLocale(page, "en");
  await page.goto("review/C06/");
  await word(page).fill("rema");
  await page.getByRole("button", { name: "Get a hint", exact: true }).press("Enter");
  await expect(word(page)).toHaveAccessibleDescription(/Think of the word/);
  const clue = await page.locator("#clue").innerText();
  await ready(page);
  await page.route("**/steps/C06-A-explanation.json", route => route.fulfill({ status: 503 }), { times: 1 });
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  const checked = page.waitForRequest(request => marker(new URL(request.url())));
  await page.route(marker, async route => {
    await held;
    await route.fulfill({ contentType: "text/plain", body: candidate + "\n" });
  });
  await page.getByRole("button", { name: "Check", exact: true }).press("Enter");
  await checked;
  await expect(retry(page)).toBeVisible();

  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === "state" && args[0]?.id === "profile") {
        IDBObjectStore.prototype.put = put;
        throw new DOMException("Synthetic write interruption", "QuotaExceededError");
      }
      return put.apply(this, args);
    };
  });
  await word(page).fill("remain");
  await expect(page.locator('[data-save-state="draftFailed"]')).toBeAttached();
  const documents = documentRequests(page);
  release();

  const appearance = page.getByRole("button", { name: "Update workbook", exact: true, includeHidden: true });
  await expect(appearance).toHaveAttribute("aria-disabled", "true");
  expect(documents).toEqual([]);

  await page.locator("#retry-save").press("Enter");
  await ready(page);
  await expect(update(page)).toBeEnabled();
  await expect(word(page)).toHaveValue("remain");
  expect(await getEvidence(page)).toMatchObject({ attempts: [], pending: [] });
  expect(documents).toEqual([]);

  await update(page).press("Enter");
  await expect.poll(() => documents).toEqual([base + "review/C06/"]);
  await expect(page).toHaveURL(url => url.pathname === base + "review/C06/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(word(page)).toHaveValue("remain");
  await expect(word(page)).toHaveAccessibleDescription(clue);
  expect(await getEvidence(page)).toMatchObject({ attempts: [], pending: [] });
});

test("W36 offers recovery inside the first language confirmation when its edition changes", async ({ page }) => {
  test.skip(!identified, "A packaged Git revision is needed to establish a different release.");
  await page.route(marker, route => route.fulfill({ contentType: "text/plain", body: candidate }));
  await page.route("**/steps/edition-en.json", route => route.fulfill({ status: 404 }), { times: 1 });
  const documents = documentRequests(page);
  await page.goto("practice/");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: "English", exact: true }).check();
  await dialog.getByRole("button", { name: "Continue", exact: true }).press("Enter");
  await expect(dialog.getByRole("alert")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Update workbook", exact: true })).toBeVisible();
  expect(documents).toEqual([base + "practice/"]);
  await dialog.getByRole("button", { name: "Continue", exact: true }).press("Enter");
  await expect(page.locator("#problem-search")).toBeVisible();
  await expect(page).toHaveURL(url => url.pathname === base + "practice/");
  expect(documents).toEqual([base + "practice/"]);
});
