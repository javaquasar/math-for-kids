import { expect, test, type Page } from "@playwright/test";

const route = "practice/divisibility/";
const editions = [
  ["en", /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b/i],
  ["uk", /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/i],
  ["ru", /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i],
] as const;
const paths = [
  { id: "digits", lesson: "learn/digits/adding-digits/", familiar: "practice", task: ".dv-numeral" },
  { id: "arrays", lesson: "learn/arrays/rows-and-tiles/", familiar: "combine", task: ".lab-stage" },
  { id: "sharing", lesson: "learn/sharing/another-round/", familiar: "groups", task: ".gp-task" },
] as const;
type Path = typeof paths[number]["id"];
const press = (page: Page, id: string) => page.locator("#" + id).press("Enter");
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
const proof = (page: Page) => page.locator("#transfer-proof");
const feedback = (page: Page) => page.locator("#transfer-feedback");
const pathView = (page: Page) => page.locator("#dv-path");
type SavedProgress = {
  review: { round: Record<string, unknown> | null; [key: string]: unknown };
  attempts: unknown[];
  pending: unknown[];
};

async function setLanguage(page: Page, locale: string) {
  await page.addInitScript(active => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", active);
  }, locale);
}

async function progress(page: Page) {
  await ready(page);
  return page.evaluate(() => new Promise<SavedProgress>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids");
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.transaction?.abort();
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(["state", "attempts", "pending"]);
      const profile = tx.objectStore("state").get("profile");
      const attempts = tx.objectStore("attempts").getAll();
      const pending = tx.objectStore("pending").getAll();
      tx.oncomplete = () => {
        const review = profile.result?.review ?? { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null };
        db.close();
        resolve({ review, attempts: attempts.result, pending: pending.result });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
}

async function switchToUkrainian(page: Page) {
  await page.getByRole("button", { name: "Change language, English", exact: true }).press("Enter");
  const chooser = page.getByRole("dialog");
  await chooser.getByRole("radio", { name: "Українська", exact: true }).press("Space");
  await chooser.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
}

async function openPath(page: Page, path: Path) {
  await press(page, "dv-path-" + path);
  await expect(page).toHaveURL(/\/practice\/divisibility\//);
  await expect(pathView(page)).toHaveAttribute("data-path", path);
}

async function submitIncorrectThenRight(page: Page, path: Path) {
  if (path === "digits") {
    const answer = [5624, 5724].find(n => n % 3 === 0);
    expect(answer).toBe(5724);
    await press(page, "transfer-rule-add");
    await press(page, "transfer-folder-5624");
    await press(page, "transfer-check");
    await expect(feedback(page)).toBeFocused();
    await expect(proof(page)).toHaveCount(0);
    await press(page, "transfer-folder-" + answer);
  } else if (path === "arrays") {
    const answer = Array.from({ length: 54 }, (_, n) => n + 1).find(n => n % 6 === 0 && n % 9 === 0);
    expect(answer).toBe(18);
    await press(page, "transfer-test-6");
    await press(page, "transfer-test-9");
    await press(page, "transfer-size-54");
    await press(page, "transfer-check");
    await expect(feedback(page)).toBeFocused();
    await expect(proof(page)).toHaveCount(0);
    await press(page, "transfer-size-" + answer);
  } else {
    const answer = Array.from({ length: 67 }, (_, n) => 67 - n).find(n => n % 4 === 0 && n % 6 === 0);
    expect(answer).toBe(60);
    await press(page, "transfer-direction-add");
    await page.locator("#transfer-change").fill("5");
    await page.locator("#transfer-total").fill("72");
    await press(page, "transfer-check");
    await expect(feedback(page)).toBeFocused();
    await expect(proof(page)).toHaveCount(0);
    await press(page, "transfer-direction-remove");
    await page.locator("#transfer-change").fill(String(67 - answer!));
    await page.locator("#transfer-total").fill(String(answer));
  }
  await press(page, "transfer-check");
  await expect(feedback(page)).toHaveAttribute("data-result", "right");
  await expect(proof(page)).toBeVisible();
  for (const token of path === "digits" ? ["5624", "5724"] : path === "arrays" ? ["18", "6", "9", "54"] : ["67", "7", "60"]) {
    await expect(proof(page)).toContainText(token);
  }
  const rows = path === "digits" ? [5624, 5724] : path === "arrays" ? [9, 18] : [66, 60];
  for (const [i, value] of rows.entries()) {
    await expect(proof(page).locator(`[data-value="${value}"]`)).toHaveAttribute("data-pass", String(i === 1));
  }
}

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, timezoneId: "UTC", reducedMotion: "reduce" });

for (const [locale, protectedTerms] of editions) {
  test(`D15 ${locale} applies each lesson to a fresh context and returns focus to its entry link`, async ({ page }) => {
    await setLanguage(page, locale);
    for (const { id, lesson, familiar, task } of paths) {
      await page.goto(lesson);
      await page.addStyleTag({ content: "html { font-size: 200% !important }" });
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("#divisibility-link")).toBeVisible();
      for (const other of paths) {
        await expect(page.locator("#dv-path-" + other.id)).toHaveCount(other.id === id ? 1 : 0);
      }
      const before = await progress(page);
      await openPath(page, id);
      await press(page, "path-step-intro");
      expect(await pathView(page).ariaSnapshot()).not.toMatch(protectedTerms);
      await press(page, "path-step-" + familiar);
      await expect(pathView(page)).toHaveAttribute("data-path", id);
      await expect(page.locator(task)).toBeVisible();
      await press(page, "path-step-transfer");
      await expect(page.locator("#transfer-task")).toHaveAttribute("data-path", id);
      await expect(page.locator("#transfer-heading")).toBeFocused();
      await expect(proof(page)).toHaveCount(0);
      expect(await page.locator("#transfer-task").ariaSnapshot()).not.toMatch(protectedTerms);
      await submitIncorrectThenRight(page, id);
      expect(await page.locator("#transfer-task").ariaSnapshot()).not.toMatch(protectedTerms);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await press(page, "transfer-reset");
      await expect(proof(page)).toHaveCount(0);
      await expect(page.locator("#transfer-heading")).toBeFocused();
      await page.locator("#transfer-reveal").tap();
      await expect(feedback(page)).toHaveAttribute("data-result", "worked");
      await expect(proof(page)).toBeVisible();
      expect(await page.locator("#transfer-task").ariaSnapshot()).not.toMatch(protectedTerms);
      expect(await progress(page)).toEqual(before);
      await press(page, "back");
      await expect(page).toHaveURL(new RegExp(lesson + "$"));
      await expect(page.locator("#dv-path-" + id)).toBeFocused();
    }
  });
}

test("D15 an explicit path preserves a partial D10 and both drafts survive language change and reload", async ({ page }) => {
  await setLanguage(page, "en");
  await page.goto(route);
  await press(page, "dv-activities");
  await press(page, "dv-mixed");
  await page.locator('.mx-option[data-divisor="2"]').press("Space");
  await press(page, "mixed-explain");
  await page.locator('.mx-rule[data-rule="12"]').press("Space");
  await press(page, "mixed-check");
  await press(page, "followup-start");
  const followup = page.locator(".fu-task");
  const original = await followup.getAttribute("data-number");
  const picked = page.locator(".fu-option").first();
  const chosen = await picked.getAttribute("data-divisor");
  await picked.press("Space");
  const before = await progress(page);
  await press(page, "back");
  await expect(page).toHaveURL(/\/practice\/$/);
  const resume = page.locator("#divisibility-link");
  await expect(resume).toHaveAccessibleDescription(/Mixed divisibility tests/);
  const position = page.locator("#dv-saved-position");
  await expect(position).toBeVisible();
  await expect(position).toContainText(/1\s*\/\s*6/);
  for (const path of paths) await expect(page.locator("#dv-path-" + path.id)).toBeVisible();
  await openPath(page, "arrays");
  await press(page, "path-step-transfer");
  await press(page, "transfer-test-6");
  await switchToUkrainian(page);
  await ready(page);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(pathView(page)).toHaveAttribute("data-path", "arrays");
  await expect(page.locator("#transfer-test-6")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#transfer-test-9")).toHaveAttribute("aria-pressed", "false");
  await expect(proof(page)).toHaveCount(0);
  await press(page, "path-resume");
  await expect(followup).toHaveAttribute("data-number", original!);
  await expect(page.locator(`.fu-option[data-divisor="${chosen}"]`)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".fu-work")).toHaveCount(0);
  expect(await progress(page)).toEqual(before);
});

test("D15 leaves an actual paused scheduled review round and the partial card untouched", async ({ page }) => {
  await setLanguage(page, "en");
  await page.clock.install({ time: new Date("2026-05-01T12:00:00Z") });
  await page.goto("review/C05/");
  const answer = page.getByRole("textbox", { name: "Oranges left" });
  await answer.fill("3");
  await page.getByRole("button", { name: "Check", exact: true }).press("Enter");
  await expect(page.getByRole("heading", { name: "You got it!", exact: true })).toBeVisible();
  await ready(page);
  await page.clock.setSystemTime(new Date("2026-05-04T12:00:00Z"));
  await page.goto("review/");
  await press(page, "start-review");
  await expect(page).toHaveURL(/\/review\/C05\//);
  await answer.fill("0");
  await page.getByRole("button", { name: "Pause", exact: true }).press("Enter");
  await expect(page.getByText("Your place is saved", { exact: false })).toBeVisible();
  const before = await progress(page);
  expect(before).toMatchObject({ review: { round: { status: "paused", active: expect.anything() } }, attempts: [expect.anything()] });
  await page.goto("practice/");
  await openPath(page, "sharing");
  await press(page, "path-step-transfer");
  await submitIncorrectThenRight(page, "sharing");
  expect(await progress(page)).toEqual(before);
  await page.goto("review/C05/");
  await expect(answer).toHaveValue("0");
  expect(await progress(page)).toEqual({
    ...before, review: { ...before.review, round: { ...before.review.round, status: "open" } },
  });
});

test("D15 prediction is temporary and guided comparisons survive a new ordinary round", async ({ page }) => {
  await setLanguage(page, "en");
  await page.goto("practice/");
  await openPath(page, "digits");
  await press(page, "dv-try");
  const number = Number(await page.locator(".dv-predict-number").innerText());
  await press(page, number % 3 === 0 ? "dv-yes" : "dv-no");
  await expect(page.locator(".dv-outcome")).toHaveAttribute("data-correct", "true");
  await press(page, "path-next");
  const digit = page.locator(".dv-choices button").nth(2);
  await digit.press("Space");
  await press(page, "path-step-intro");
  await expect(page.locator("#dv-try")).toBeVisible();
  await press(page, "path-next");
  await expect(digit).toHaveAttribute("aria-pressed", "true");
  await press(page, "path-next");

  async function missRule() {
    for (const n of [2, 3, 6]) await page.locator(`.mx-option[data-divisor="${n}"]`).press("Space");
    await press(page, "mixed-explain");
    await page.locator('.mx-rule[data-rule="6"]').press("Space");
    await press(page, "mixed-check");
  }
  await missRule();
  await press(page, "followup-start");
  const no = page.locator('[data-answer="no"]');
  await no.first().press("Space");
  await ready(page);
  await press(page, "path-resume");
  await press(page, "dv-activities");
  await press(page, "dv-mixed");
  await missRule();
  await press(page, "followup-skip");
  await press(page, "mixed-new");
  await ready(page);
  await press(page, "back");
  await openPath(page, "digits");
  await expect(no.first()).toBeVisible();
  await page.reload();
  await expect(no.first()).toHaveAttribute("aria-pressed", "true");
  await expect(no.nth(1)).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator('[data-answer="yes"]').nth(1)).toHaveAttribute("aria-pressed", "false");
  await press(page, "followup-back");
  await press(page, "mixed-edit");
  await press(page, "mixed-explain");
  await press(page, "mixed-check");
  await expect(page.locator("#followup-start")).toHaveCount(0);
});
