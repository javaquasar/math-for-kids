import { expect, test, type Page } from "@playwright/test";
import { chooseActivity } from "./workbook-controls";

const route = "practice/divisibility/";
const editions = [
  ["en", "Reasoning", "Check", "Counterexample found. The claim is false."],
  ["uk", "Міркуй", "Перевірити", "Контрприклад знайдено. Твердження хибне."],
  ["ru", "Рассуждай", "Проверить", "Контрпример найден. Утверждение неверно."],
] as const;
const mode = (page: Page) => page.locator("#reason-mode");
const task = (page: Page) => page.locator(".rs-task");
const work = (page: Page) => page.locator(".rs-work");
const result = (page: Page) => page.locator(".rs-success");
const retry = (page: Page) => page.locator(".rs-retry");
const choice = (page: Page, n: number) => page.locator(`.rs-choice[data-choice="${n}"]`);
const reason = (page: Page, n: number) => page.locator(`.rs-reason[data-reason="${n}"]`);
const digit = (page: Page, n: number) => page.locator(`.rs-digit[data-digit="${n}"]`);
const check = (page: Page) => page.locator("#reason-check").press("Enter");
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();

async function open(page: Page, locale: (typeof editions)[number] = editions[0]) {
  await page.addInitScript(active => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", active);
  }, locale[0]);
  await page.goto(route);
  await expect(page.locator("html")).toHaveAttribute("lang", locale[0]);
  await chooseActivity(page, "reason", locale[1]);
  await expect(page.locator("#reason-check")).toHaveAccessibleName(locale[2]);
}

async function noEvidence(page: Page) {
  await ready(page);
  expect(await page.evaluate(() => new Promise<unknown>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids");
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.transaction?.abort();
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(["state", "attempts"]);
      const profile = tx.objectStore("state").get("profile");
      const attempts = tx.objectStore("attempts").count();
      tx.oncomplete = () => {
        const { order, skills, events, round } = profile.result.review;
        db.close();
        const legacyView = profile.result.slices["divisibility-view-v1"];
        resolve({ attempts: attempts.result, order, skills, events, round, legacyView });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }))).toEqual({ attempts: 0, order: 0, skills: {}, events: {}, round: null, legacyView: undefined });
}

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: "reduce" });

for (const locale of editions) {
  test(`D5 ${locale[0]} requires a mistake and its reason before showing the explanation`, async ({ page }) => {
    await open(page, locale);
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    await page.locator("#dv-activities").press("Enter");
    await expect.poll(() => page.locator(".lab-picker").evaluate(el =>
      getComputedStyle(el).gridTemplateColumns.split(" ").length)).toBe(1);
    await page.keyboard.press("Escape");
    await expect(mode(page)).toHaveValue("mistake");
    await expect(task(page)).toContainText("4316");
    await expect(task(page)).toHaveAttribute("data-index", "0");
    await expect(work(page)).toHaveCount(0);
    await expect(page.locator(".rs-reason")).toHaveCount(0);
    await choice(page, 0).tap();
    await reason(page, 1).press("Space");
    await check(page);
    await expect(retry(page)).toBeVisible();
    await expect(work(page)).toHaveCount(0);
    await choice(page, 2).press("Space");
    if ((await reason(page, 1).getAttribute("aria-pressed")) === "true") await reason(page, 1).press("Space");
    await check(page);
    await expect(retry(page)).toBeVisible();
    await reason(page, 0).press("Enter");
    await check(page);
    await expect(retry(page)).toBeVisible();
    await expect(work(page)).toHaveCount(0);
    await reason(page, 1).press("Space");
    await check(page);
    await expect(result(page)).toBeVisible();
    await expect(work(page)).toContainText("14");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.locator("#reason-reset").press("Enter");
    await expect(work(page)).toHaveCount(0);
    await expect(task(page).locator('[aria-pressed="true"]')).toHaveCount(0);
    await page.locator("#reason-reveal").press("Enter");
    await expect(work(page)).toBeVisible();
    await expect(result(page)).toBeHidden();
    await mode(page).selectOption("counter");
    await page.locator("#reason-number").fill("12");
    await check(page);
    await expect(result(page)).toHaveText(locale[3]);
    await noEvidence(page);
  });
}

test("D5 checks that an original counterexample meets the conditions and fails the conclusion", async ({ page }) => {
  await open(page);
  await mode(page).selectOption("counter");
  const input = page.locator("#reason-number");
  const feedback = new Map<string, string>();
  for (const invalid of ["", "0", "012", "1000000", "+12", "12.0", " 12", "١٢", "6", "8"]) {
    await input.fill(invalid);
    await check(page);
    await expect(retry(page)).toBeVisible();
    await expect(input).toHaveValue(invalid);
    await expect(work(page)).toHaveCount(0);
    feedback.set(invalid, await retry(page).innerText());
  }
  expect(feedback.get("6")).not.toBe(feedback.get("8"));
  expect(feedback.get("8")).toContain("does not disprove");
  for (const n of [12, 4]) {
    await input.fill(String(n));
    await check(page);
    await expect(result(page)).toBeVisible();
    await expect(work(page)).toContainText(String(n));
    await page.locator("#reason-reset").press("Enter");
    await expect(input).toHaveValue("");
  }
  await noEvidence(page);
});

test("D5 complete set and classification require their mathematical reasons", async ({ page }) => {
  await open(page);
  await mode(page).selectOption("complete");
  const digits = Array.from({ length: 10 }, (_, n) => n).filter(n => Number(`31${n}2`) % 4 === 0);
  for (const n of digits.slice(0, -1)) await digit(page, n).press("Space");
  await reason(page, 1).press("Enter");
  await check(page);
  await expect(retry(page)).toBeVisible();
  await digit(page, digits.at(-1)!).press("Space");
  await digit(page, 0).press("Space");
  if ((await reason(page, 1).getAttribute("aria-pressed")) !== "true") await reason(page, 1).press("Enter");
  await check(page);
  await expect(retry(page)).toBeVisible();
  await digit(page, 0).press("Space");
  await reason(page, 0).press("Enter");
  await check(page);
  await expect(retry(page)).toBeVisible();
  await expect(work(page)).toHaveCount(0);
  await reason(page, 1).press("Enter");
  await check(page);
  await expect(result(page)).toBeVisible();
  await expect(work(page)).toBeVisible();

  await mode(page).selectOption("classify");
  await choice(page, 0).press("Space");
  await reason(page, 2).press("Enter");
  await check(page);
  await expect(retry(page)).toBeVisible();
  await expect(work(page)).toHaveCount(0);
  await choice(page, 1).press("Space");
  if ((await reason(page, 2).getAttribute("aria-pressed")) !== "true") await reason(page, 2).press("Enter");
  await check(page);
  await expect(result(page)).toBeVisible();
  await expect(work(page)).toBeVisible();
  await noEvidence(page);
});

test("D5 restores independent mode positions, entered reason and an earlier practice draft", async ({ page }) => {
  await open(page);
  const method = page.locator("#reason-mode option[value=method]");
  await expect(method).toHaveText(/Choose a method/);
  await expect(mode(page).locator("option")).toHaveCount(5);
  await chooseActivity(page, "practice");
  const practice = page.locator(".dv-choices button").first();
  await practice.press("Space");
  await expect(practice).toHaveAttribute("aria-pressed", "true");
  await chooseActivity(page, "reason");
  await mode(page).selectOption("method");
  await expect(task(page)).toContainText("2745");
  await choice(page, 1).press("Space");
  await reason(page, 0).press("Space");
  await check(page);
  await expect(retry(page)).toBeVisible();
  await expect(work(page)).toHaveCount(0);
  await reason(page, 2).press("Space");
  await check(page);
  await expect(result(page)).toBeVisible();
  await expect(work(page)).toContainText("18");
  for (let index = 0; index < 6; index++) {
    await expect(task(page)).toHaveAttribute("data-index", String(index));
    if (index < 5) await page.locator("#reason-next").press("Enter");
  }
  await page.locator("#reason-prev").press("Enter");
  await choice(page, 0).press("Enter");
  await reason(page, 0).press("Space");
  await mode(page).selectOption("counter");
  await expect(task(page)).toHaveAttribute("data-index", "0");
  await page.locator("#reason-number").fill("12");
  await page.getByRole("button", { name: "Change language, English", exact: true }).press("Enter");
  const picker = page.getByRole("dialog");
  await picker.getByRole("radio", { name: "Українська", exact: true }).press("Space");
  await picker.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(page.locator("#reason-number")).toHaveValue("12");
  await ready(page);
  await page.reload();
  await expect(page.locator("#dv-activities")).toContainText("Міркуй");
  await expect(page.locator("#reason-number")).toHaveValue("12");
  await mode(page).selectOption("method");
  await expect(task(page)).toHaveAttribute("data-index", "4");
  await expect(choice(page, 0)).toHaveAttribute("aria-pressed", "true");
  await expect(reason(page, 0)).toHaveAttribute("aria-pressed", "true");
  await expect(work(page)).toHaveCount(0);
  await chooseActivity(page, "practice");
  await expect(practice).toHaveAttribute("aria-pressed", "true");
  await noEvidence(page);
});
