import { expect, test, type Page } from "./english-fixture";
import { heading } from "./c04-fixture";

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const freshCard = (page: Page) => page.locator("#lab-card");
const shelf = "learn/arrays/rows-and-tiles/";
const record = (cardId: string, caseId: string, outcome: string, fresh: boolean, method?: string) =>
  expect.objectContaining({ cardId, caseId, outcome, fresh, ...(method ? { method } : {}) });

function receipts(page: Page) {
  return page.evaluate(() => new Promise<unknown[]>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onupgradeneeded = () => open.transaction?.abort();
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const read = db.transaction("attempts").objectStore("attempts").getAll();
      read.onsuccess = () => {
        db.close();
        resolve(read.result.map(({ attempt, decision }) => ({ cardId: attempt.cardId, caseId: attempt.caseId,
          method: attempt.method, outcome: decision.outcome, fresh: decision.context.fresh })));
      };
      read.onerror = () => { db.close(); reject(read.error); };
    };
  }));
}

async function reveal(page: Page) {
  await expect(page.locator("#problem-reveal")).toBeEnabled();
  await page.locator("#problem-reveal").press("Enter");
  await page.getByRole("dialog").getByRole("button", { name: "Show solution", exact: true }).press("Enter");
  await expect(page.locator('.garden-answer [data-figure="solution"] img')).toBeVisible();
}

async function gradeProblem(page: Page, number: string) {
  await page.locator("#problem-text").fill(number);
  await expect(page.locator("#problem-check")).toBeEnabled();
  await page.locator("#problem-check").press("Enter");
}

async function gradeCard(page: Page, value: string, fit?: "Yes" | "No") {
  await page.locator("#text").fill(value);
  if (fit) await page.getByRole("radio", { name: fit, exact: true }).check();
  await page.locator("#check").press("Enter");
}

test.use({ reducedMotion: "reduce", timezoneId: "UTC" });

test("P02 B disclosure supplies the calculation for P01 A across reload and tabs", async ({ page, context }) => {
  await page.goto("problems/P02/");
  await page.locator("#problem-text").fill("One more seed per pot uses four. Two left cannot fill a round.");
  await expect(page.locator("#problem-compare")).toBeEnabled();
  await page.locator("#problem-compare").press("Enter");
  await page.locator("#rating-independent").check();
  await page.locator("#problem-save").press("Enter");
  await page.locator("#problem-another").press("Enter");
  await reveal(page);
  await expect(page.getByText("17 = 5 × 3 + 2", { exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByText("17 = 5 × 3 + 2", { exact: true })).toBeVisible();

  const second = await context.newPage();
  await second.goto("problems/P01/");
  await gradeProblem(second, "2");
  await expect(second.getByText("9 + 8 = 17 = 5 × 3 + 2", { exact: true })).toBeVisible();
  const events = await receipts(second);
  expect(events).toHaveLength(2);
  expect(events).toEqual(expect.arrayContaining([
    record("P02", "A", "independent", true, "self-assessment"),
    record("P01", "A", "assisted", false, "number"),
  ]));
});

test("a P02 A comparison supplies C05 C but does not disqualify an unrelated remainder of two", async ({ page }) => {
  await page.goto("problems/P02/");
  await page.locator("#problem-paper").check();
  await expect(page.locator("#problem-compare")).toBeEnabled();
  await page.locator("#problem-compare").press("Enter");
  await expect(page.getByText("14 = 4 × 3 + 2", { exact: true })).toBeVisible();
  expect(await receipts(page)).toEqual([]);

  await page.goto("problems/P01/");
  await gradeProblem(page, "2");
  await expect(page.getByText("9 + 8 = 17 = 5 × 3 + 2", { exact: true })).toBeVisible();
  expect(await receipts(page)).toEqual([record("P01", "A", "independent", true, "number")]);

  await page.goto("review/C05/");
  for (const value of ["3", "0"]) {
    await gradeCard(page, value);
    await expect(heading(page, "You got it!")).toBeVisible();
    await button(page, "Try another").press("Enter");
  }
  await expect(heading(page, "Share 14 oranges equally among 4 plates. How many are left?")).toBeVisible();
  await gradeCard(page, "2");
  await expect.soft(heading(page, "You got it with help!")).toBeVisible({ timeout: 2500 });
  expect(await receipts(page)).toEqual(expect.arrayContaining([record("C05", "C", "assisted", false, "number")]));
});

test("an unanswered P03 prompt does not disqualify C10 A", async ({ page }) => {
  await page.goto("problems/P03/");
  await expect(page.locator('[data-figure="tray"] img')).toBeVisible();
  await expect(page.locator('[data-figure="solution"]')).toHaveCount(0);
  await page.goto(shelf);
  await expect(freshCard(page)).toHaveAccessibleName("Try a fresh card");
  await freshCard(page).press("Enter");
  await expect(heading(page, "Will 19 tiles fit a 3 × 6 frame exactly?")).toBeVisible();
  await gradeCard(page, "18", "No");
  await expect(heading(page, "You got it!")).toBeVisible();
  expect(await receipts(page)).toEqual([record("C10", "A", "independent", true, "combined")]);
});

test("the Arrays invitation skips exposed P03 A and preserves a saved C10 draft", async ({ page }) => {
  await page.goto("problems/P03/");
  await reveal(page);
  await page.goto(shelf);
  await expect(freshCard(page)).toHaveAccessibleName("Try a fresh card");
  await freshCard(page).press("Enter");
  await expect(heading(page, "Will 20 tiles fit a 4 × 5 frame exactly?")).toBeVisible({ timeout: 2500 });
  const draft = page.locator("#text");
  await draft.fill("20");
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  await page.goto(shelf);
  await expect(freshCard(page)).toHaveAccessibleName("Return to card");
  await freshCard(page).press("Enter");
  await expect(draft).toHaveValue("20");
  await gradeCard(page, "20", "Yes");
  // Visiting Arrays while holding a draft consults the lesson on that case.
  await expect(heading(page, "You got it with help!")).toBeVisible();
  expect(await receipts(page)).toEqual([record("C10", "B", "assisted", false, "combined")]);
});

test("a direct C10 entry without a saved draft skips exposed P03 A", async ({ page }) => {
  await page.goto("problems/P03/");
  await reveal(page);
  await page.goto("review/C10/");
  await expect(heading(page, "Will 20 tiles fit a 4 × 5 frame exactly?")).toBeVisible({ timeout: 2500 });
  await gradeCard(page, "20", "Yes");
  await expect(heading(page, "You got it!")).toBeVisible();
  expect(await receipts(page)).toEqual([record("C10", "B", "independent", true, "combined")]);
});

test("an already open Arrays invitation rechecks a disclosure saved by another tab", async ({ page, context }) => {
  await page.goto(shelf);
  await expect(freshCard(page)).toHaveAccessibleName("Try a fresh card");
  const second = await context.newPage();
  await second.goto("problems/P03/");
  await reveal(second);
  await expect(second.getByText("3 × 6 = 18", { exact: true })).toBeVisible();
  await expect(second.locator('[data-save-state="ready"]')).toBeVisible();
  await page.bringToFront();
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect(freshCard(page)).toHaveAccessibleName("Try a fresh card");
  await freshCard(page).press("Enter");
  await expect(heading(page, "Will 20 tiles fit a 4 × 5 frame exactly?")).toBeVisible({ timeout: 2500 });
  await gradeCard(page, "20", "Yes");
  await expect(heading(page, "You got it!")).toBeVisible();
  expect(await receipts(page)).toEqual([record("C10", "B", "independent", true, "combined")]);
});

test("the Arrays invitation returns to the reserved C10 case without replacing its round slot", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-05-01T10:00:00Z"));
  await page.goto("review/C10/");
  await gradeCard(page, "18", "No");
  await expect(heading(page, "You got it!")).toBeVisible();
  await page.clock.setFixedTime(new Date("2026-05-04T10:00:00Z"));
  await page.goto("review/");
  await page.locator("#start-review").press("Enter");
  await expect(heading(page, "Will 20 tiles fit a 4 × 5 frame exactly?")).toBeVisible();
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();

  const round = () => page.evaluate(() => new Promise<{ id: string; used: number; active: unknown }>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const read = db.transaction("state").objectStore("state").get("profile");
      read.onsuccess = () => { db.close(); resolve(read.result.review.round); };
      read.onerror = () => { db.close(); reject(read.error); };
    };
  }));
  const reserved = await round();
  expect(reserved).toMatchObject({ used: 0, active: { choice: { case: { cardId: "C10", caseId: "B" } } } });
  await page.goto(shelf);
  await expect(freshCard(page)).toHaveAccessibleName("Return to card");
  await freshCard(page).press("Enter");
  await expect(heading(page, "Will 20 tiles fit a 4 × 5 frame exactly?")).toBeVisible();
  expect(await round()).toEqual(reserved);
  await gradeCard(page, "20", "Yes");
  await expect(heading(page, "You got it with help!")).toBeVisible();
  expect(await round()).toMatchObject({ id: reserved.id, active: null, used: 1 });
  expect(await receipts(page)).toHaveLength(2);
});

test("the Arrays invitation skips both exposed P03 cases after a second tab switches language", async ({ page, context }) => {
  await page.goto("problems/P03/");
  await reveal(page);
  await page.locator("#fit-no").check();
  await gradeProblem(page, "18");
  await expect(page.getByText("You got it with help!", { exact: true })).toBeVisible();
  await page.locator("#problem-another").click();
  await expect(page.getByRole("img", { name: /there are 20 seedlings/i })).toBeVisible();
  await reveal(page);
  await expect(page.getByText("4 × 5 = 20", { exact: true })).toBeVisible();
  const other = await context.newPage();
  await other.goto(shelf);
  await button(other, "Change language, English").press("Enter");
  const chooser = other.getByRole("dialog");
  await chooser.getByRole("radio", { name: "Українська", exact: true }).press("Space");
  await chooser.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(other.locator("html")).toHaveAttribute("lang", "uk");
  await other.reload();
  await expect(freshCard(other)).toHaveAccessibleName("Спробувати нову картку");
  await freshCard(other).press("Enter");
  await expect(other.getByRole("main").getByRole("heading", { level: 1 })).toContainText(/Плиток — 14.*3 × 5/, { timeout: 2500 });
  await other.locator("#text").fill("15");
  await other.locator('main input[value="no"]').check();
  await other.locator("#check").press("Enter");
  await expect(heading(other, "Правильно!")).toBeVisible();
  const saved = await receipts(other);
  expect(saved).toHaveLength(2);
  expect(saved).toEqual(expect.arrayContaining([
    record("P03", "A", "assisted", false, "combined"),
    record("C10", "G", "independent", true, "combined"),
  ]));
});
