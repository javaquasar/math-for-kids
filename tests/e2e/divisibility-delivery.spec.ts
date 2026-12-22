import { expect, test, type Page } from "@playwright/test";

const trainer = "practice/divisibility/";
const digitsLesson = "learn/digits/adding-digits/";
const trainerAsset = (url: URL) => /\/assets\/divisibility-[\w-]{8}\.js$/.test(url.pathname);
const trainerStyle = (url: URL) => /\/assets\/divisibility-[\w-]{8}\.css$/.test(url.pathname);
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
const press = (page: Page, id: string) => page.locator("#" + id).press("Enter");
const status = (page: Page) => page.locator('#dv-load-status[role="status"]');
const error = (page: Page) => page.locator('#dv-load-error[role="alert"]');
const retry = (page: Page) => page.locator("#dv-load-retry");

async function setLanguage(page: Page, locale: string) {
  await page.addInitScript(active => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", active);
  }, locale);
}

function requestsForTrainer(page: Page) {
  const requests: string[] = [];
  page.on("request", request => {
    if (trainerAsset(new URL(request.url()))) requests.push(request.url());
  });
  return requests;
}

for (const [route, control] of [
  ["practice/", "#divisibility-link"],
  [digitsLesson, "#dv-path-digits"],
  ["review/", "main h1"],
] as const) {
  test(`D17 cold ${route} loads before entering the trainer without requesting its chunk`, async ({ page }) => {
    await setLanguage(page, "en");
    const requests: string[] = [];
    page.on("request", request => {
      const url = new URL(request.url());
      if (trainerAsset(url) || trainerStyle(url)) requests.push(url.href);
    });
    const response = await page.goto(route, { waitUntil: "load" });
    expect(response?.ok()).toBe(true);
    await expect(page.locator(control)).toBeVisible();
    await ready(page);
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => performance.getEntriesByType("resource").map(entry => entry.name))
      .then(urls => urls.map(url => new URL(url)).filter(url => trainerAsset(url) || trainerStyle(url)))).toEqual([]);
  });
}

test("D17 direct project-prefixed entry fetches the trainer and reloads a confirmed draft", async ({ page }) => {
  await setLanguage(page, "en");
  const requests = requestsForTrainer(page);
  const response = await page.goto(trainer);
  expect(response?.ok()).toBe(true);
  await expect(page).toHaveURL(/\/math-for-kids\/practice\/divisibility\/$/);
  await expect(page.locator("#dv-activities")).toBeVisible();
  expect(requests).toHaveLength(1);
  expect(await page.evaluate(() => performance.getEntriesByType("resource").map(entry => entry.name))
    .then(urls => urls.filter(url => trainerStyle(new URL(url))))).toHaveLength(1);
  await expect(status(page)).toBeHidden();
  await expect(error(page)).toBeHidden();
  const first = page.locator(".dv-choices button").first();
  await first.press("Space");
  await ready(page);
  await page.reload();
  await expect(first).toHaveAttribute("aria-pressed", "true");
});

test("D17 a held trainer chunk leaves an accessible shell and returns keyboard focus to Practice", async ({ page }) => {
  await setLanguage(page, "en");
  const requests = requestsForTrainer(page);
  let release = () => {};
  const hold = new Promise<void>(resolve => { release = resolve; });
  await page.route(trainerAsset, async route => {
    await hold;
    await route.continue();
  });
  await page.goto("practice/");
  const entry = page.locator("#divisibility-link");
  await expect(entry).toBeVisible();
  expect(requests).toEqual([]);
  try {
    await entry.press("Enter");
    await expect.poll(() => requests.length).toBe(1);
    await expect(page.getByRole("heading", { name: "Divisibility tests", level: 1 })).toBeFocused();
    await expect(status(page)).toBeVisible();
    await expect(status(page)).toContainText(/opening|loading/i);
    await expect(page.locator("#back")).toBeVisible();
    await expect(page.locator("#dv-activities")).toBeHidden();
    await expect(error(page)).toBeHidden();
  } finally {
    release();
  }
  await expect(page.locator("#dv-activities")).toBeVisible();
  await expect(status(page)).toBeHidden();
  await press(page, "back");
  await expect(page).toHaveURL(/\/practice\/$/);
  await expect(entry).toBeFocused();
});

test("D17 offline chunk failure retries once and restores the Ukrainian lesson path, draft and Back focus", async ({ page, context }) => {
  await setLanguage(page, "uk");
  await page.goto(digitsLesson);
  await press(page, "dv-path-digits");
  await press(page, "path-step-transfer");
  await press(page, "transfer-rule-add");
  await expect(page.locator("#transfer-rule-add")).toHaveAttribute("aria-pressed", "true");
  await ready(page);
  await press(page, "back");
  await expect(page).toHaveURL(new RegExp(digitsLesson + "$"));

  // A fresh document discards the previous ESM graph while keeping IndexedDB.
  await page.reload();
  await ready(page);
  const requests = requestsForTrainer(page);
  await page.route(trainerAsset, route => route.continue());
  const navigations: string[] = [];
  page.on("request", request => {
    if (request.isNavigationRequest() && request.resourceType() === "document") navigations.push(request.url());
  });
  await context.setOffline(true);
  try {
    await press(page, "dv-path-digits");
    await expect(error(page)).toBeFocused();
    await expect(error(page)).toContainText(/не вдалося|не завантаж/i);
    await expect(retry(page)).toBeVisible();
    await expect(page.locator("#transfer-task")).toBeHidden();
    await expect(page.locator("#back")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "uk");
    expect(requests).toHaveLength(1);
    expect(navigations).toEqual([]);
    await retry(page).press("Enter");
    const retryStatus = page.locator('#dv-load-retry-status[role="status"]');
    await expect(retryStatus).toContainText(/мереж|інтернет|зв[’']яз|з[’']єднан/i);
    await expect(page).toHaveURL(/\/practice\/divisibility\//);
    await expect(error(page)).toBeVisible();
    await expect(page.locator("#back")).toBeVisible();
    expect(requests).toHaveLength(1);
    expect(navigations).toEqual([]);
  } finally {
    await context.setOffline(false);
  }
  await retry(page).press("Enter");
  await expect(page.locator("#dv-path")).toHaveAttribute("data-path", "digits");
  await expect(page.locator("#transfer-task")).toHaveAttribute("data-path", "digits");
  await expect(page.locator("#transfer-rule-add")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('#transfer-task [aria-pressed="true"]')).toHaveCount(1);
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(error(page)).toBeHidden();
  expect(requests).toHaveLength(2);
  expect(navigations).toHaveLength(1);
  await press(page, "back");
  await expect(page).toHaveURL(new RegExp(digitsLesson + "$"));
  await expect(page.locator("#dv-path-digits")).toBeFocused();
});

test("D17 a failed module can be dismissed by Back in Russian without another attempt", async ({ page }) => {
  await setLanguage(page, "ru");
  const requests = requestsForTrainer(page);
  await page.route(trainerAsset, route => route.abort("failed"));
  await page.goto("practice/");
  const entry = page.locator("#divisibility-link");
  await entry.press("Enter");
  await expect(error(page)).toBeFocused();
  await expect(error(page)).toContainText(/не удалось|не загруз/i);
  await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  await expect(page.locator("#dv-activities")).toBeHidden();
  await expect(retry(page)).toBeVisible();
  const failedRequests = requests.length;
  expect(failedRequests).toBeGreaterThan(0);
  await press(page, "back");
  await expect(page).toHaveURL(/\/practice\/$/);
  await expect(entry).toBeFocused();
  expect(requests).toHaveLength(failedRequests);
});

test("D17 retry from a direct cold entry preserves a confirmed partial D10 draft", async ({ page }) => {
  await setLanguage(page, "en");
  await page.goto(trainer);
  await press(page, "dv-activities");
  await press(page, "dv-mixed");
  await page.locator('.mx-option[data-divisor="2"]').press("Space");
  await press(page, "mixed-explain");
  await page.locator('.mx-rule[data-rule="12"]').press("Space");
  await press(page, "mixed-check");
  await press(page, "followup-start");
  const task = page.locator(".fu-task");
  const number = await task.getAttribute("data-number");
  const first = page.locator(".fu-option").first();
  const chosen = await first.getAttribute("data-divisor");
  await first.press("Space");
  await ready(page);
  await expect(first).toHaveAttribute("aria-pressed", "true");

  const requests = requestsForTrainer(page);
  let canLoad = false;
  await page.route(trainerAsset, route => {
    // Both module preload and import may request the same URL on failure.
    return canLoad ? route.continue() : route.abort("failed");
  });
  await page.reload();
  await expect(error(page)).toBeFocused();
  await expect(task).toBeHidden();
  const failedRequests = requests.length;
  expect(failedRequests).toBeGreaterThan(0);
  canLoad = true;
  await retry(page).press("Enter");
  await expect(task).toHaveAttribute("data-number", number!);
  await expect(task.locator(`[data-divisor="${chosen}"]`)).toHaveAttribute("aria-pressed", "true");
  await expect(task.locator(".fu-work")).toBeHidden();
  expect(requests).toHaveLength(failedRequests + 1);
  await press(page, "followup-back");
  await expect(page.locator(".mx-task")).toHaveAttribute("data-number", "4314");
  await expect(page.locator('.mx-rule[data-rule="12"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".fu-offer")).toHaveCount(0);
});

test("D17 retry after a failed stylesheet returns focus to the Sharing path link on Practice", async ({ page }) => {
  await setLanguage(page, "en");
  let canLoadStyle = false;
  await page.route(trainerStyle, route => canLoadStyle ? route.continue() : route.abort("failed"));
  await page.goto("practice/");
  const entry = page.locator("#dv-path-sharing");
  const navigations: string[] = [];
  page.on("request", request => {
    if (request.isNavigationRequest() && request.resourceType() === "document") navigations.push(request.url());
  });
  await entry.press("Enter");
  await expect(error(page)).toBeFocused();
  await expect(page.locator("#path-step-transfer")).toBeHidden();
  expect(navigations).toEqual([]);
  canLoadStyle = true;
  await retry(page).press("Enter");
  await expect(page.locator("#dv-path")).toHaveAttribute("data-path", "sharing");
  await expect(page.locator("#path-step-transfer")).toBeVisible();
  expect(navigations).toHaveLength(1);
  await press(page, "back");
  await expect(page).toHaveURL(/\/practice\/$/);
  await expect(entry).toBeFocused();
});

test("D17 retry and Back restore the Digits path link in a lesson resumed from Today", async ({ page }) => {
  await setLanguage(page, "en");
  await page.goto(digitsLesson);
  await page.getByRole("button", { name: "Pause", exact: true }).press("Enter");
  await expect(page.getByRole("dialog")).toContainText("Your place is saved");
  await ready(page);
  await page.goto("./");
  await press(page, "resume-card");
  await expect(page).toHaveURL(new RegExp(digitsLesson + "$"));

  let canLoad = false;
  await page.route(trainerAsset, route => canLoad ? route.continue() : route.abort("failed"));
  const entry = page.locator("#dv-path-digits");
  await entry.press("Enter");
  await expect(error(page)).toBeFocused();
  canLoad = true;
  await retry(page).press("Enter");
  await expect(page.locator("#dv-path")).toHaveAttribute("data-path", "digits");
  await press(page, "back");
  await expect(page).toHaveURL(new RegExp(digitsLesson + "$"));
  await expect(entry).toBeFocused();
});
