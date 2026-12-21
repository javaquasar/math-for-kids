import { expect, test, type Page } from "@playwright/test";

const route = "practice/divisibility/";
const editions = [
  ["en", "All solutions", /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b/i],
  ["uk", "Усі розв’язки", /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/i],
  ["ru", "Все решения", /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i],
] as const;
const task = (page: Page) => page.locator(".sl-task");
const input = (page: Page) => page.locator("#solutions-number");
const none = (page: Page) => page.locator("#solutions-none");
const chips = (page: Page) => page.locator(".sl-chip");
const work = (page: Page) => page.locator(".sl-work");
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
const act = (page: Page, action: string) => page.locator(`#solutions-${action}`).press("Enter");

async function open(page: Page, edition: (typeof editions)[number] = editions[0]) {
  await page.addInitScript(locale => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", locale);
  }, edition[0]);
  await page.goto(route);
  await expect(page.locator("html")).toHaveAttribute("lang", edition[0]);
  const tab = page.locator("#dv-solutions");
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
      const attempts = tx.objectStore("attempts").count();
      tx.oncomplete = () => {
        const { order, skills, events, cues, cueEvents, round } = profile.result.review;
        db.close();
        resolve({ attempts: attempts.result, order, skills, events, cues, cueEvents, round });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
  expect(evidence).toEqual({ attempts: 0, order: 0, skills: {}, events: {}, cues: {}, cueEvents: {}, round: null });
}

async function checkRows(page: Page, low: number, high: number) {
  const endingFour = Array.from({ length: high - low + 1 }, (_, n) => n + low).filter(n => n % 10 === 4);
  const rows = page.locator(".sl-row");
  await expect(rows).toHaveCount(endingFour.length);
  for (const [index, n] of endingFour.entries()) {
    const row = rows.nth(index);
    await expect(row).toHaveAttribute("data-value", String(n));
    await expect(row).toHaveAttribute("data-pass", String(n % 3 === 0 && n % 4 === 0));
  }
}

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: "reduce" });

for (const edition of editions) {
  test(`D8 ${edition[0]} requires every solution and distinguishes a blank from an empty set`, async ({ page }) => {
    await open(page, edition);
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    await expect(task(page)).toHaveAttribute("data-index", "0");
    await expect(task(page)).toHaveAttribute("data-low", "1300");
    await expect(task(page)).toHaveAttribute("data-high", "1460");
    await expect(task(page)).toHaveAttribute("data-digit", "4");
    const prompt = await task(page).ariaSnapshot();
    expect(prompt).not.toMatch(/1344|1404/);
    expect(prompt).not.toMatch(edition[2]);
    await expect(work(page)).toHaveCount(0);
    const feedback = page.locator(".sl-retry");
    await act(page, "check");
    await expect(feedback).toBeFocused();
    await expect(work(page)).toHaveCount(0);
    for (const malformed of ["144", "٠١٢٣", "12345"]) {
      await input(page).fill(malformed);
      await input(page).press("Enter");
      await expect(chips(page)).toHaveCount(0);
      await expect(work(page)).toHaveCount(0);
    }

    await input(page).fill("1404");
    await expect(none(page)).toBeDisabled();
    await page.locator("#solutions-add").tap();
    await expect(chips(page)).toHaveAttribute("data-value", "1404");
    await expect(none(page)).toBeDisabled();
    await input(page).fill("1404");
    await input(page).press("Enter");
    await expect(chips(page)).toHaveCount(1);
    await input(page).fill("");
    await act(page, "check");
    await expect(feedback).toBeFocused();
    const missing = await feedback.innerText();
    await expect(work(page)).toHaveCount(0);

    await input(page).fill("1464"); // Satisfies both divisors and the ending, but lies outside the interval.
    await act(page, "check");
    await expect(feedback).toBeFocused();
    expect(await feedback.innerText()).not.toBe(missing);
    await expect(work(page)).toHaveCount(0);
    await expect(chips(page)).toHaveAttribute("data-value", "1404");
    await expect(input(page)).toHaveValue("1464");
    await input(page).fill("1354"); // In range and ends in 4, but fails the divisor tests.
    await act(page, "check");
    await expect(feedback).toBeFocused();
    await expect(work(page)).toHaveCount(0);
    await expect(chips(page)).toHaveCount(2);
    await page.locator("#solutions-edit").tap();
    await expect(input(page)).toBeFocused();
    await expect(input(page)).toHaveValue("1354");
    await expect(chips(page)).toHaveAttribute("data-value", "1404");
    await input(page).press("Enter");
    await chips(page).and(page.locator('[data-value="1354"]')).press("Enter");
    await chips(page).press("Enter");
    await expect(chips(page)).toHaveCount(0);
    await none(page).press("Space");
    await act(page, "check");
    await expect(feedback).toBeFocused();
    await expect(work(page)).toHaveCount(0);
    await expect(none(page)).toHaveAttribute("aria-pressed", "true");
    await expect(input(page)).toBeDisabled();
    await page.locator("#solutions-edit").tap();
    await expect(none(page)).toHaveAttribute("aria-pressed", "false");
    await expect(input(page)).toBeEnabled();
    await expect(input(page)).toBeFocused();
    await input(page).fill("1404");
    await input(page).press("Enter");
    await input(page).fill("1344");
    await act(page, "check"); // Check counts the pending text without requiring another Add action.
    await expect(page.locator(".sl-success")).toBeVisible();
    await checkRows(page, 1300, 1460);
    const failing = page.locator('.sl-row[data-value="1304"]');
    await expect(failing.locator(".sl-rule").first()).toBeHidden();
    await failing.locator("summary").press("Enter");
    await expect(failing.locator(".sl-rule")).toHaveCount(2);
    await expect(failing.locator(".sl-rule").last()).toBeVisible();
    expect(await task(page).ariaSnapshot()).not.toMatch(edition[2]);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

    await act(page, "next");
    await expect(task(page)).toHaveAttribute("data-low", "1345");
    await expect(task(page)).toHaveAttribute("data-high", "1403");
    await act(page, "check");
    await expect(feedback).toBeFocused();
    await none(page).tap();
    await expect(none(page)).toHaveAttribute("aria-pressed", "true");
    await act(page, "check");
    await expect(page.locator(".sl-success")).toBeVisible();
    await checkRows(page, 1345, 1403);
    await act(page, "reset");
    await expect(none(page)).toHaveAttribute("aria-pressed", "false");
    await expect(work(page)).toHaveCount(0);
    await act(page, "reveal");
    await expect(work(page)).toBeVisible();
    await expect(page.locator(".sl-success")).toBeHidden();
    expect(await task(page).ariaSnapshot()).not.toMatch(edition[2]);
    await noEvidence(page);
  });
}

test("D8 restores a list, pending text and D7 draft across rounds, language and reload", async ({ page }) => {
  await open(page);
  await page.locator("#dv-groups").press("Enter");
  const d7 = page.locator("#groups-loose");
  await d7.fill("0");
  await page.locator("#dv-solutions").press("Enter");
  await input(page).fill("1404");
  await input(page).press("Enter");
  await input(page).fill("1344");
  await act(page, "next");
  await expect(task(page)).toHaveAttribute("data-index", "1");
  await expect(input(page)).toHaveValue("");
  await none(page).press("Space");
  await expect(none(page)).toHaveAttribute("aria-pressed", "true");
  await act(page, "prev");
  await expect(task(page)).toHaveAttribute("data-index", "0");
  await expect(input(page)).toHaveValue("1344");
  await act(page, "new");
  await expect(input(page)).toHaveValue("");
  await expect(chips(page)).toHaveCount(0);
  await act(page, "swap");
  await expect(chips(page)).toHaveAttribute("data-value", "1404");
  await expect(input(page)).toHaveValue("1344");

  await page.getByRole("button", { name: "Change language, English", exact: true }).press("Enter");
  const picker = page.getByRole("dialog");
  await picker.getByRole("radio", { name: "Українська", exact: true }).press("Space");
  await picker.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(input(page)).toHaveValue("1344");
  await ready(page);
  await page.reload();
  await expect(task(page)).toHaveAttribute("data-index", "0");
  await expect(task(page)).toHaveAttribute("data-low", "1300");
  await expect(chips(page)).toHaveAttribute("data-value", "1404");
  await expect(input(page)).toHaveValue("1344");
  await expect(work(page)).toHaveCount(0);
  await act(page, "next");
  await expect(none(page)).toHaveAttribute("aria-pressed", "true");
  await expect(input(page)).toHaveValue("");
  await expect(chips(page)).toHaveCount(0);
  await page.locator("#dv-groups").press("Enter");
  await expect(d7).toHaveValue("0");
  await noEvidence(page);
});
