import { expect, test, type Page } from "@playwright/test";

const route = "practice/divisibility/";
const editions = [
  ["en", "Mixed practice", "Change my choices"],
  ["uk", "Змішане тренування", "Змінити вибір"],
  ["ru", "Смешанная тренировка", "Изменить выбор"],
] as const;
const divisors = [2, 3, 4, 6, 9, 12];
const task = (page: Page) => page.locator(".mx-task");
const option = (page: Page, d: number) => page.locator(`.mx-option[data-divisor="${d}"]`);
const options = (page: Page) => page.locator(".mx-option");
const rule = (page: Page, d: number) => page.locator(`.mx-rule[data-rule="${d}"]`);
const work = (page: Page) => page.locator(".mx-work");
const act = (page: Page, action: string) => page.locator(`#mixed-${action}`).press("Enter");
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();

async function open(page: Page, edition: (typeof editions)[number] = editions[0]) {
  await page.addInitScript(locale => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", locale);
  }, edition[0]);
  await page.goto(route);
  await expect(page.locator("html")).toHaveAttribute("lang", edition[0]);
  const tab = page.locator("#dv-mixed");
  await expect(tab).toHaveAccessibleName(edition[1]);
  await tab.press("Enter");
  await expect(task(page)).toBeVisible();
}

async function noEvidence(page: Page) {
  await ready(page);
  const evidence = await page.evaluate(() => new Promise<unknown>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids");
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.transaction?.abort();
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(["state", "attempts"]);
      const profile = tx.objectStore("state").get("profile");
      const count = tx.objectStore("attempts").count();
      tx.oncomplete = () => {
        const { order, skills, events, round } = profile.result.review;
        db.close();
        resolve({ attempts: count.result, order, skills, events, round });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
  expect(evidence).toEqual({ attempts: 0, order: 0, skills: {}, events: {}, round: null });
}

async function checkRows(page: Page, number: number) {
  const rows = page.locator(".mx-row");
  await expect(rows).toHaveCount(divisors.length);
  for (const d of divisors) {
    await expect(rows.and(page.locator(`[data-divisor="${d}"]`))).toHaveAttribute("data-pass", String(number % d === 0));
  }
}

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: "reduce" });

for (const edition of editions) {
  test(`D6 ${edition[0]} checks the complete divisor set and a separate rule`, async ({ page }) => {
    await open(page, edition);
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    await expect(task(page)).toHaveAttribute("data-index", "0");
    await expect(task(page)).toHaveAttribute("data-number", "4314");
    await expect(options(page)).toHaveCount(divisors.length);
    await expect(work(page)).toHaveCount(0);
    await expect(page.locator(".mx-row, .mx-rule, .mx-success")).toHaveCount(0);
    const explain = page.locator("#mixed-explain");
    if (await explain.isEnabled()) await explain.press("Enter");
    await expect(page.locator(".mx-rule")).toHaveCount(0);
    await expect(work(page)).toHaveCount(0);

    await option(page, 2).tap();
    await act(page, "explain");
    const heading = page.locator("#mixed-heading");
    await expect(heading).toBeFocused();
    await expect(page.locator(".mx-rule")).toHaveCount(3);
    await expect(page.locator(".mx-success, .mx-row")).toHaveCount(0);
    await expect(work(page)).toHaveCount(0);
    const feedback = page.locator(".mx-retry");
    const edit = page.locator("#mixed-edit");
    await expect(edit).toHaveText(edition[2]);
    await rule(page, 15).press("Space");
    await act(page, "check");
    await expect(feedback).toContainText(edition[2]);
    const missingChoice = await feedback.innerText();
    await expect(work(page)).toHaveCount(0);
    await act(page, "edit");
    await expect(option(page, 2)).toHaveAttribute("aria-pressed", "true");
    for (const d of divisors.filter(d => d !== 2 && 4314 % d === 0)) await option(page, d).press("Space");
    await option(page, 4).press("Space");
    await act(page, "explain");
    await rule(page, 12).press("Space");
    await act(page, "check");
    await expect(feedback).toContainText(edition[2]);
    expect(await feedback.innerText()).not.toBe(missingChoice);
    await expect(work(page)).toHaveCount(0);
    await act(page, "edit");
    await option(page, 4).press("Space");
    await act(page, "explain");
    await act(page, "check");
    await expect(feedback).toBeFocused();
    const omittedRule = await feedback.innerText();
    await expect(work(page)).toHaveCount(0);
    await rule(page, 15).press("Space");
    await act(page, "check");
    await expect(feedback).toBeFocused();
    expect(await feedback.innerText()).not.toBe(omittedRule);
    await expect(feedback).toContainText("15");
    await expect(work(page)).toHaveCount(0);
    await rule(page, 12).press("Space");
    await act(page, "check");
    await expect(page.locator(".mx-success")).toBeVisible();
    await checkRows(page, 4314);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

    await act(page, "reset");
    await expect(options(page).and(page.locator('[aria-pressed="true"]'))).toHaveCount(0);
    await expect(work(page)).toHaveCount(0);
    await act(page, "reveal");
    await expect(work(page)).toBeVisible();
    await expect(page.locator(".mx-success")).toBeHidden();
    await checkRows(page, 4314);
    await noEvidence(page);
  });
}

test("D6 swaps a six-item round and preserves separate drafts through a language switch and reload", async ({ page }) => {
  await open(page);
  await page.locator("#dv-practice").press("Enter");
  const practice = page.locator(".dv-choices button").first();
  await practice.press("Space");
  await expect(practice).toHaveAttribute("aria-pressed", "true");
  await page.locator("#dv-mixed").press("Enter");
  const seen = new Set<string>();
  for (const [i, width] of [4, 4, 5, 5, 6, 6].entries()) {
    await expect(task(page)).toHaveAttribute("data-index", String(i));
    const value = (await task(page).getAttribute("data-number"))!;
    expect(value).toHaveLength(width);
    seen.add(value);
    if (i < 5) await act(page, "next");
  }
  expect(seen.size).toBe(6);
  const old = (await task(page).getAttribute("data-number"))!;
  const chosenOption = Number(await options(page).first().getAttribute("data-divisor"));
  await option(page, chosenOption).press("Space");
  await act(page, "explain");
  await page.locator(".mx-rule").first().press("Space");
  const chosenRule = (await page.locator('.mx-rule[aria-pressed="true"]').getAttribute("data-rule"))!;
  await act(page, "new");
  await expect(task(page)).toHaveAttribute("data-index", "0");
  await expect(task(page)).not.toHaveAttribute("data-number", "4314");
  await expect(options(page).and(page.locator('[aria-pressed="true"]'))).toHaveCount(0);
  await act(page, "swap");
  await expect(task(page)).toHaveAttribute("data-index", "5");
  await expect(task(page)).toHaveAttribute("data-number", old);
  await expect(rule(page, Number(chosenRule))).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Change language, English", exact: true }).press("Enter");
  const picker = page.getByRole("dialog");
  await picker.getByRole("radio", { name: "Українська", exact: true }).press("Space");
  await picker.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(rule(page, Number(chosenRule))).toHaveAttribute("aria-pressed", "true");
  await ready(page);
  await page.reload();
  await expect(task(page)).toHaveAttribute("data-index", "5");
  await expect(task(page)).toHaveAttribute("data-number", old);
  await expect(rule(page, Number(chosenRule))).toHaveAttribute("aria-pressed", "true");
  await expect(work(page)).toHaveCount(0);
  await act(page, "edit");
  await expect(option(page, chosenOption)).toHaveAttribute("aria-pressed", "true");
  await page.locator("#dv-practice").press("Enter");
  await expect(practice).toHaveAttribute("aria-pressed", "true");
  await noEvidence(page);
});
