import { expect, test, type Page } from "./english-fixture";
import { heading } from "./c04-fixture";

const skillPath = (number: string) => `progress/skills/s${number}/`;
const row = (page: Page, card: string) => page.locator(`#skill-${card}`);
const attempts = (page: Page) => page.locator("main [data-attempt]");
const award = (page: Page, kind: string) => page.locator(`#progress-awards [data-award='${kind}']`);

function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

async function date(page: Page, day: number) {
  await page.clock.setFixedTime(new Date(Date.UTC(2026, 4, day, 12)));
}

async function submit(page: Page, label: string, value: string) {
  await page.getByRole("textbox", { name: label, exact: true }).fill(value);
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
}

async function openSharing(page: Page) {
  const lesson = page.locator("#lesson-sharing");
  await expect(lesson).toBeVisible();
  if (await lesson.getAttribute("aria-expanded") !== "true" && !(await row(page, "C05").isVisible())) {
    await lesson.press("Enter");
  }
  await expect(row(page, "C05")).toBeVisible();
}

async function studyDays(page: Page) {
  return attempts(page).locator("time[datetime]").evaluateAll(dates => dates.map(element => element.getAttribute("datetime")));
}

test.use({ timezoneId: "UTC", reducedMotion: "reduce" });

test("a fresh due review updates C05 history and returns focus to its map row", async ({ page }) => {
  await date(page, 1);
  await page.goto("./");
  await page.locator("#my-progress").press("Enter");
  await expect(heading(page, "My progress")).toBeVisible();
  await openSharing(page);
  await row(page, "C05").press("Enter");
  await expect(page).toHaveURL(/\/progress\/skills\/s05\/$/);
  await expect(heading(page, "Find how many are left")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Not tried yet", level: 2, exact: true })).toBeVisible();
  await expect(attempts(page)).toHaveCount(0);

  await page.goto("review/C05/");
  await submit(page, "Oranges left", "3");
  await button(page, "Try another").press("Enter");
  await submit(page, "Oranges left", "0");
  await page.goto("progress/");
  await expect(award(page, "own")).toHaveCount(1);
  await expect(award(page, "return")).toHaveCount(0);
  await openSharing(page);
  await row(page, "C05").press("Enter");
  await expect(attempts(page)).toHaveCount(2);
  await expect(attempts(page).first()).toContainText("Checked");
  await expect(page.locator('main time[datetime="2026-05-04"]')).not.toHaveCount(0);
  await expect.poll(() => studyDays(page)).toEqual(["2026-05-01", "2026-05-01"]);

  await date(page, 4);
  await page.goto("progress/");
  await openSharing(page);
  await row(page, "C05").press("Enter");
  await page.locator("#review-skill").press("Enter");
  await expect(page).toHaveURL(/\/review\/C05\/$/);
  await expect(heading(page, "Share 14 oranges equally among 4 plates. How many are left?")).toBeVisible();
  await submit(page, "Oranges left", "2");
  await page.locator("#return-skill").press("Enter");
  await expect(page).toHaveURL(/\/progress\/skills\/s05\/$/);
  await expect(page.locator('main time[datetime="2026-05-11"]')).not.toHaveCount(0);
  await expect.poll(() => studyDays(page)).toEqual(["2026-05-04", "2026-05-01"]);
  await page.locator("#older-attempts").press("Enter");
  await expect.poll(() => studyDays(page)).toEqual(["2026-05-04", "2026-05-01", "2026-05-01"]);

  await page.locator("#back").press("Enter");
  await expect(row(page, "C05")).toBeFocused();
  await expect(award(page, "own")).toHaveCount(1);
  await expect(award(page, "return")).toHaveCount(1);
  await page.reload();
  await expect(award(page, "own")).toHaveCount(1);
  await expect(award(page, "return")).toHaveCount(1);
});

test("an interrupted save contributes no progress until the original attempt is confirmed", async ({ page }) => {
  await date(page, 1);
  await page.goto("review/C05/");
  const answer = page.getByRole("textbox", { name: "Oranges left", exact: true });
  await answer.fill("3");
  await page.evaluate(() => {
    const add = IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add = function (...args) {
      const request = add.apply(this, args);
      if (this.name === "attempts") {
        IDBObjectStore.prototype.add = add;
        const transaction = this.transaction;
        request.addEventListener("success", () => transaction.abort(), { once: true });
      }
      return request;
    };
  });
  await button(page, "Check").press("Enter");
  await expect(button(page, "Try saving again")).toBeVisible();
  await page.goto(skillPath("05"));
  await expect(page.getByText("Not tried yet", { exact: true })).toBeVisible();
  await expect(attempts(page)).toHaveCount(0);
  await page.goto("progress/");
  await expect(heading(page, "My progress")).toBeVisible();
  await expect(award(page, "own")).toHaveCount(0);

  await page.goto("review/C05/");
  await button(page, "Try saving again").press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
  await page.goto(skillPath("05"));
  await expect.poll(() => studyDays(page)).toEqual(["2026-05-01"]);
  await page.reload();
  await expect.poll(() => studyDays(page)).toEqual(["2026-05-01"]);
  await expect(attempts(page).first()).toContainText("Checked");
  await page.goto("progress/");
  await expect(award(page, "own")).toHaveCount(1);
});

test("P02 contributes a dated self-check to the shared explanation history", async ({ page }) => {
  await date(page, 2);
  await page.goto("problems/P02/");
  const work = "Give four of the six seeds to the pots. There are two left.";
  await page.locator("#problem-text").fill(work);
  await page.locator("#problem-compare").press("Enter");
  await page.locator("#rating-independent").check();
  // A full navigation can abort the IndexedDB draft write before it commits.
  await page.locator('[data-save-state="ready"]').waitFor();
  await page.goto(skillPath("04"));
  await expect(page.locator("#skill-lesson")).toBeVisible();
  await expect(attempts(page)).toHaveCount(0);
  await page.goto("problems/P02/");
  await expect(page.locator("#rating-independent")).toBeChecked();
  await page.locator("#problem-save").press("Enter");
  await expect(page.locator("#problem-save")).toHaveCount(0);
  await page.goto(skillPath("04"));
  await expect(attempts(page)).toHaveCount(1);
  await expect(attempts(page).first()).toContainText("Self-check");
  await expect(attempts(page).first()).toContainText(/you said/i);
  await expect(attempts(page).first()).not.toContainText(work);
  await expect.poll(() => studyDays(page)).toEqual(["2026-05-02"]);
  await expect(page.locator('main time[datetime="2026-05-05"]')).not.toHaveCount(0);
  await page.locator("#back").press("Enter");
  await expect(heading(page, "My progress")).toBeVisible();
  await expect(award(page, "own")).toHaveCount(0);
});

test("word awards exclude a supplied answer and switch independently of shared mathematics", async ({ page }) => {
  await date(page, 1);
  await page.goto("review/C01/");
  await expect(heading(page, "Which oranges show the remainder?")).toBeVisible();
  await button(page, "Pause").press("Enter");
  await expect(page.getByText("Your place is saved", { exact: false })).toBeVisible();
  await page.goto("review/C06/");
  await expect(page.getByText("Practice only.", { exact: false })).toBeVisible();
  await page.getByRole("textbox", { name: "Your word", exact: true }).fill("remainder");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
  // Leave the shown word on day 1 so reopening never supplies it again on day 2.
  await button(page, "Try another").press("Enter");
  const freshCue = heading(page, "What is the maths word for the number of loose oranges here?");
  await expect(freshCue).toBeVisible();
  await button(page, "Pause").press("Enter");
  await expect(page.getByText("Your place is saved", { exact: false })).toBeVisible();
  await page.goto("progress/");
  await expect(award(page, "word")).toHaveCount(0);

  await page.goto("review/C05/");
  await submit(page, "Oranges left", "3");
  await date(page, 2);
  await page.goto("review/C06/");
  await expect(freshCue).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Your word", exact: true })).toHaveValue("");
  await expect(page.getByText("Practice only.", { exact: false })).toHaveCount(0);
  expect(await page.getByRole("main").ariaSnapshot()).not.toMatch(/\bremainder\b/i);
  await submit(page, "Your word", "remainder");
  await page.goto("progress/");
  await expect(award(page, "word")).toHaveCount(1);
  await expect(award(page, "own")).toHaveCount(1);
  await openSharing(page);
  await row(page, "C06").press("Enter");
  await expect(page).toHaveURL(/\/progress\/skills\/s06\/$/);
  await expect(attempts(page)).toHaveCount(1);
  expect(await page.getByRole("main").ariaSnapshot()).not.toMatch(/\bremainder\b/i);

  await button(page, "Change language, English").press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: "Українська", exact: true }).check();
  await dialog.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(attempts(page)).toHaveCount(0);
  await page.locator("#back").press("Enter");
  await expect(award(page, "word")).toHaveCount(0);
  await expect(award(page, "own")).toHaveCount(1);
  await openSharing(page);
  await row(page, "C05").press("Enter");
  await expect.poll(() => studyDays(page)).toEqual(["2026-05-01"]);
  await expect(page.locator('main time[datetime="2026-05-04"]')).not.toHaveCount(0);
});

test("a due C06 opens a fresh recall cue and returns to the focused skill row", async ({ page }) => {
  await date(page, 1);
  await page.goto("review/C06/");
  await submit(page, "Your word", "remainder");
  await date(page, 4);
  await page.goto("progress/");
  await openSharing(page);
  const skill = row(page, "C06");
  await skill.press("Enter");
  await expect(page).toHaveURL(/\/progress\/skills\/s06\/$/);
  await expect.poll(() => studyDays(page)).toEqual(["2026-05-01"]);
  expect(await page.getByRole("main").ariaSnapshot()).not.toMatch(/\bremainder\b/i);

  await page.locator("#review-skill").press("Enter");
  await expect(page).toHaveURL(/\/review\/C06\/$/);
  await expect(heading(page, "What is the maths word for the number of loose oranges here?")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Your word", exact: true })).toHaveValue("");
  await expect(page.getByText("Practice only.", { exact: false })).toHaveCount(0);
  expect(await page.getByRole("main").ariaSnapshot()).not.toMatch(/\bremainder\b/i);
  await submit(page, "Your word", "remainder");

  await page.locator("#return-skill").press("Enter");
  await expect(page).toHaveURL(/\/progress\/skills\/s06\/$/);
  await expect.poll(() => studyDays(page)).toEqual(["2026-05-04", "2026-05-01"]);
  await expect(page.locator('main time[datetime="2026-05-11"]')).not.toHaveCount(0);
  expect(await page.getByRole("main").ariaSnapshot()).not.toMatch(/\bremainder\b/i);
  await page.locator("#back").press("Enter");
  await expect(skill).toBeFocused();
  await expect(award(page, "word")).toHaveCount(1);
});

for (const width of [320, 360, 768, 944]) {
  test(`skill rows remain readable and keyboard reachable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("progress/");
    if (width <= 360) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await openSharing(page);
    const skill = row(page, "C05");
    await skill.scrollIntoViewIfNeeded();
    const bounds = await skill.boundingBox();
    expect(bounds?.width).toBeGreaterThanOrEqual(44);
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
    expect(await fits()).toBe(true);
    await skill.press("Enter");
    await expect(page).toHaveURL(/\/progress\/skills\/s05\/$/);
    expect(await fits()).toBe(true);
    await page.locator("#back").press("Enter");
    await expect(skill).toBeFocused();
    await expect(skill).toBeInViewport();
  });
}

test("starting a review as soon as the skill opens survives the map cleanup", async ({ page }) => {
  await date(page, 1);
  await page.goto("review/C05/");
  await submit(page, "Oranges left", "3");
  await date(page, 4);
  await page.goto("progress/");
  await openSharing(page);
  // Start on the first frame in which the new route offers an enabled action.
  await page.evaluate(() => {
    const observer = new MutationObserver(() => {
      const start = document.querySelector<HTMLButtonElement>("#review-skill:enabled");
      if (!start) return;
      observer.disconnect();
      start.click();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
  await row(page, "C05").press("Enter");
  await expect(heading(page, "Share 12 oranges equally among 4 plates. How many are left?")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Oranges left" })).toHaveValue("");
});
