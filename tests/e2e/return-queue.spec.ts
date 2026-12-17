import { expect, test, type Page } from "./english-fixture";
import { heading } from "./c04-fixture";

const schoolDate = (page: Page, day: number, hour = 10) => page.clock.setFixedTime(new Date(Date.UTC(2026, 4, day, hour)));
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const check = (page: Page) => button(page, "Check").press("Enter");
const response = (page: Page) => page.getByRole("main").getByRole("textbox");
const ready = (page: Page) => page.locator('[data-save-state="ready"]').waitFor();

async function score(page: Page, card: string, value: string) {
  await page.goto(`review/${card}/`);
  await response(page).fill(value);
  await check(page);
  await expect(heading(page, "You got it!")).toBeVisible();
}

type Receipt = { eventId: string; attempt: { cardId: string; caseId: string }; decision?: { skill: { due: string } } };

function receipts(page: Page, store = "attempts") {
  return page.evaluate(name => new Promise<Receipt[]>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onupgradeneeded = () => open.transaction?.abort();
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const read = db.transaction(name).objectStore(name).getAll();
      read.onsuccess = () => { db.close(); resolve(read.result); };
      read.onerror = () => { db.close(); reject(read.error); };
    };
  }), store);
}

test.use({ timezoneId: "UTC", reducedMotion: "reduce" });

test("Today and compact Review refresh a saved result after returning from another tab", async ({ page, context }) => {
  const review = await context.newPage();
  const writer = await context.newPage();
  await Promise.all([page, review].map(tab => schoolDate(tab, 4, 9)));
  await page.goto("./");
  await review.goto("review/");
  for (const tab of [page, review]) {
    await ready(tab);
    await expect(tab.locator("#start-review")).toHaveCount(0);
  }
  await schoolDate(writer, 1);
  await score(writer, "C05", "3");
  const [saved] = await receipts(writer);
  expect(saved).toMatchObject({ attempt: { cardId: "C05", caseId: "A" }, decision: { skill: { due: "2026-05-04" } } });

  await writer.close();
  await Promise.all([page, review].map(tab => schoolDate(tab, 4, 14)));
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await review.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  for (const tab of [page, review]) {
    await expect.soft(tab.locator("#start-review"), `${new URL(tab.url()).pathname} after return`).toBeVisible({ timeout: 2500 });
    await expect.soft(tab.locator('.review-queue [data-card="C05"]')).toBeVisible({ timeout: 2500 });
    expect(await receipts(tab)).toEqual([saved]);
  }
});

test("focus while committing cannot overwrite the draft or duplicate a pending C05 receipt", async ({ page, context }) => {
  const observer = await context.newPage();
  await schoolDate(page, 1);
  await schoolDate(observer, 1);
  // The English fixture initializes the shared preference on the first page.
  await page.goto("review/C05/");
  await response(page).fill("3");
  await ready(page);
  await observer.goto("./");
  await ready(observer);
  await page.evaluate(() => {
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (...args) {
      const request = add.apply(this, args);
      if (this.name === "attempts") {
        IDBObjectStore.prototype.add = add;
        const transaction = this.transaction;
        request.addEventListener("success", () => {
          window.dispatchEvent(new Event("focus"));
          document.dispatchEvent(new Event("visibilitychange"));
          transaction.abort();
        }, { once: true });
      }
      return request;
    };
  });
  await check(page);
  const recover = button(page, "Try saving again");
  await expect(recover).toBeVisible();
  const [pending] = await receipts(page, "pending");
  expect(pending).toMatchObject({ attempt: { cardId: "C05", caseId: "A" } });
  expect(await receipts(page)).toEqual([]);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(recover).toBeVisible();
  expect(await receipts(page, "pending")).toEqual([pending]);
  await expect(response(page)).toHaveValue("3");
  await observer.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(observer.locator("#retry-save")).toBeVisible();
  expect(await receipts(observer, "pending")).toEqual([pending]);
  await recover.press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
  await observer.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(observer.locator("#retry-save")).toHaveCount(0);
  await expect(observer.locator('.today-panel time[datetime="2026-05-04"]')).toBeVisible();
  expect(await receipts(page, "pending")).toEqual([]);
  expect(await receipts(page)).toEqual([expect.objectContaining({ eventId: pending.eventId,
    decision: expect.objectContaining({ skill: expect.objectContaining({ due: "2026-05-04" }) }),
  })]);
});

test("the progress map keeps a lesson selection through focus during a delayed draft write", async ({ page }) => {
  await schoolDate(page, 1);
  await score(page, "C12", "5");
  await page.goto("review/C05/");
  await response(page).fill("2");
  await ready(page);
  await page.goto("progress/");
  await expect(page.locator("#progress-resume")).toBeVisible();
  const before = await receipts(page);
  const lesson = page.locator("#lesson-digits");
  await expect(lesson).toHaveAttribute("aria-expanded", "false");

  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      const request = put.apply(this, args);
      if (this.name !== "state" || args[0].slices?.["map-lesson"] !== "digits") return request;
      const writes = Number(sessionStorage.getItem("a2-selection-writes") ?? "0") + 1;
      sessionStorage.setItem("a2-selection-writes", String(writes));
      if (writes !== 1) return request;
      const transaction = this.transaction;
      const store = transaction.objectStore("state");
      transaction.addEventListener("complete", () => sessionStorage.setItem("a2-selection-committed", "true"), { once: true });
      // Queue real requests on the same IndexedDB transaction until the test releases it.
      function keepOpen() {
        if (sessionStorage.getItem("a2-selection-release") !== "true") {
          store.get("profile").addEventListener("success", keepOpen, { once: true });
        }
      }
      request.addEventListener("success", () => {
        sessionStorage.setItem("a2-selection-open", "true");
        keepOpen();
      }, { once: true });
      return request;
    };
  });

  await lesson.press("Enter");
  try {
    await page.waitForFunction(() => sessionStorage.getItem("a2-selection-open") === "true");
    await page.evaluate(() => {
      window.dispatchEvent(new Event("focus"));
      document.dispatchEvent(new Event("visibilitychange"));
    });
    await expect(page.locator('[data-save-state="saving"]')).toBeVisible();
    await expect(lesson).toHaveAttribute("aria-expanded", "true");
    expect(await page.evaluate(() => sessionStorage.getItem("a2-selection-committed"))).toBeNull();
  } finally {
    await page.evaluate(() => sessionStorage.setItem("a2-selection-release", "true"));
  }
  await page.waitForFunction(() => sessionStorage.getItem("a2-selection-committed") === "true");
  await ready(page);
  expect(await page.evaluate(() => sessionStorage.getItem("a2-selection-writes"))).toBe("1");

  await page.reload();
  await expect(lesson).toHaveAttribute("aria-expanded", "true");
  await page.locator("#progress-resume").press("Enter");
  await expect(page).toHaveURL(/\/review\/C05\/$/);
  await expect(response(page)).toHaveValue("2");
  expect(await receipts(page)).toEqual(before);
});

test("a Sharing round blocks Digits continuations until the learner ends it", async ({ page }) => {
  await schoolDate(page, 1);
  await score(page, "C05", "3");
  await score(page, "C12", "5");
  await schoolDate(page, 4);
  await page.goto("progress/");
  await page.locator("#lesson-sharing").press("Enter");
  await page.locator("#review-lesson").press("Enter");
  await expect(page).toHaveURL(/\/review\/C05\/$/);
  await response(page).fill("0");
  await button(page, "Pause").press("Enter");
  await expect(page.getByText("Your place is saved", { exact: false })).toBeVisible();
  await page.reload();
  await expect(response(page)).toHaveValue("0");
  await check(page);
  await expect(heading(page, "You got it!")).toBeVisible();
  await expect(page.locator("#next-card")).toHaveCount(0);
  await expect(page.locator("#end-round")).toBeVisible();

  async function noStart(id: string) {
    const start = page.locator(id);
    expect.soft(await start.isVisible() && await start.isEnabled(), `${new URL(page.url()).pathname} ${id}`).toBe(false);
  }
  for (const path of ["./", "review/"]) {
    await page.goto(path);
    await expect(page.locator("#end-round")).toBeVisible();
    await noStart("#start-review");
    await expect(page.locator(".lesson-round")).toContainText("This round · Sharing");
    await expect(page.locator(".lesson-round")).toContainText("Ready across all lessons · 1");
    await expect(page.locator(".today-panel time")).toHaveCount(0);
  }
  await page.goto("progress/");
  await ready(page);
  await expect(page.locator("#lesson-digits")).toContainText("Ready now · 1");
  await noStart("#progress-review");
  await expect(page.locator(".lesson-round")).toContainText("Ready across all lessons · 1");
  await expect(page.locator(".map-hero time")).toHaveCount(0);
  await expect.soft(page.locator("#progress-finish")).toHaveAccessibleName("End this round");
  await page.locator("#lesson-digits").press("Enter");
  await noStart("#review-lesson");
  await page.locator("#skill-C12").press("Enter");
  await expect(page).toHaveURL(/\/progress\/skills\/s12\/$/);
  await expect(page.locator("#skill-lesson")).toBeVisible();
  await noStart("#review-skill");
  await expect.soft(page.locator("#progress-end-round")).toHaveAccessibleName("End this round");

  const before = await receipts(page);
  expect(before.map(row => `${row.attempt.cardId}/${row.attempt.caseId}`).sort()).toEqual(["C05/A", "C05/B", "C12/A"]);
  await page.goto("./");
  await page.locator("#end-round").press("Enter");
  await expect(page.getByText("See you next time!", { exact: true })).toBeVisible();
  await page.goto("review/");
  await expect(page.locator('.review-queue [data-card="C12"]')).toBeVisible();
  await page.locator("#start-review").press("Enter");
  await expect(heading(page, "What do the digits of 407 add up to?")).toBeVisible();
  expect(await receipts(page)).toEqual(before);
});

test("a newly loaded round in another language can be resumed without copying the response", async ({ page, context }) => {
  await schoolDate(page, 4);
  await page.goto("./");
  await ready(page);
  const writer = await context.newPage();
  await schoolDate(writer, 1);
  await score(writer, "C05", "3");
  await schoolDate(writer, 4);
  await writer.goto("./");
  await writer.locator("#language").click();
  await writer.getByRole("radio", { name: "Українська" }).check();
  await button(writer, "Apply").click();
  await expect(writer.locator("html")).toHaveAttribute("lang", "uk");
  await writer.locator("#start-review").click();
  await response(writer).fill("2");
  await button(writer, "Пауза").click();
  await ready(writer);
  await writer.close();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(page.locator("#resume-card")).toBeVisible();
  await expect(page.locator("#start-review")).toHaveCount(0);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.locator("#resume-card").click();
  await expect(heading(page, "Share 12 oranges equally among 4 plates. How many are left?")).toBeVisible();
  await expect(response(page)).toHaveValue("");
  await page.locator("#language").click();
  await page.getByRole("radio", { name: "Українська" }).check();
  await button(page, "Apply").click();
  await expect(response(page)).toHaveValue("2");
  expect(await receipts(page)).toHaveLength(1);
});
