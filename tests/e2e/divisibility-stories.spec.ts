import { expect, test, type Page } from "@playwright/test";

const route = "practice/divisibility/";
const editions = [
  ["en", "Story problems", /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b/i],
  ["uk", "Сюжетні задачі", /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/i],
  ["ru", "Сюжетные задачи", /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i],
] as const;
const task = (page: Page) => page.locator(".st-task");
const option = (page: Page, size: number) => page.locator(`.st-option[data-size="${size}"]`);
const change = (page: Page) => page.locator("#stories-change");
const total = (page: Page) => page.locator("#stories-total");
const work = (page: Page) => page.locator(".st-work");
const retry = (page: Page) => page.locator(".st-retry");
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
const act = (page: Page, action: string) => page.locator(`#stories-${action}`).press("Enter");

async function open(page: Page, edition: (typeof editions)[number] = editions[0]) {
  await page.addInitScript(locale => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", locale);
  }, edition[0]);
  await page.goto(route);
  await expect(page.locator("html")).toHaveAttribute("lang", edition[0]);
  const tab = page.locator("#dv-stories");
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

async function answer(page: Page, amount: string, result: string) {
  await change(page).fill(amount);
  await total(page).fill(result);
  await act(page, "check");
}

async function checkProof(page: Page, start: number, direction: 1 | -1, final: number) {
  const candidates: number[] = [];
  for (let n = start; n > 0; n += direction) {
    if (n % 6 === 0) candidates.push(n);
    if (n % 4 === 0 && n % 6 === 0) break;
  }
  expect(candidates.at(-1)).toBe(final);
  const rows = work(page).locator(".st-candidate");
  await expect(rows).toHaveCount(candidates.length);
  for (const [i, n] of candidates.entries()) {
    await expect(rows.nth(i)).toHaveAttribute("data-value", String(n));
    await expect(rows.nth(i)).toHaveAttribute("data-pass", String(n % 4 === 0));
  }
  const plans = work(page).locator(".st-plan");
  await expect(plans).toHaveCount(2);
  for (const size of [4, 6]) {
    await expect(plans.and(page.locator(`[data-size="${size}"]`))).toHaveAttribute("data-groups", String(final / size));
  }
}

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: "reduce" });

for (const edition of editions) {
  test(`D9 ${edition[0]} requires both plans, the permitted direction and the least change`, async ({ page }) => {
    await open(page, edition);
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    await expect(task(page)).toHaveAttribute("data-start", "50");
    await expect(task(page)).toHaveAttribute("data-index", "0");
    await expect(page.locator(".st-option")).toHaveCount(3);
    await expect(task(page).locator('[aria-pressed="true"]')).toHaveCount(0);
    expect(await task(page).ariaSnapshot()).not.toMatch(edition[2]);
    await expect(page.locator(".st-candidate, .st-plan, .st-work")).toHaveCount(0);

    await option(page, 4).tap();
    await act(page, "check");
    await expect(retry(page)).toBeFocused();
    await option(page, 6).press("Space");
    await act(page, "remove");
    await answer(page, "2", "48");
    await expect(retry(page)).toBeFocused();
    await expect(work(page)).toHaveCount(0);
    await act(page, "add");
    await expect(page.locator("#stories-remove")).toHaveAttribute("aria-pressed", "false");
    await option(page, 5).press("Space");
    await answer(page, "10", "60");
    await expect(retry(page)).toBeFocused();
    await expect(work(page)).toHaveCount(0);
    await option(page, 5).press("Space");

    await answer(page, "60", "10");
    await expect(retry(page)).toBeFocused();
    await page.locator("#stories-edit").tap();
    await expect(change(page)).toBeFocused();
    await expect(change(page)).toHaveValue("60");
    await expect(total(page)).toHaveValue("10");
    await expect(option(page, 4)).toHaveAttribute("aria-pressed", "true");
    await expect(option(page, 6)).toHaveAttribute("aria-pressed", "true");

    for (const [amount, result] of [["4", "54"], ["22", "72"], ["10a", "60"]]) {
      await answer(page, amount, result);
      await expect(retry(page)).toBeFocused();
      await expect(work(page)).toHaveCount(0);
    }
    await answer(page, "010", "60");
    await expect(page.locator(".st-success")).toBeVisible();
    await checkProof(page, 50, 1, 60);
    expect(await task(page).ariaSnapshot()).not.toMatch(edition[2]);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

    await act(page, "next");
    await expect(task(page)).toHaveAttribute("data-start", "50");
    await option(page, 6).press("Space");
    await option(page, 4).press("Space");
    await act(page, "remove");
    await answer(page, "2", "48");
    await expect(page.locator(".st-success")).toBeVisible();
    await checkProof(page, 50, -1, 48);

    await act(page, "next");
    await expect(task(page)).toHaveAttribute("data-start", "48");
    await option(page, 4).press("Space");
    await option(page, 6).press("Space");
    await act(page, "add");
    await answer(page, "", "48");
    await expect(retry(page)).toBeFocused();
    await expect(work(page)).toHaveCount(0);
    await answer(page, "0", "48");
    await expect(page.locator(".st-success")).toBeVisible();
    await checkProof(page, 48, 1, 48);
    await act(page, "reset");
    await expect(change(page)).toHaveValue("");
    await expect(total(page)).toHaveValue("");
    await expect(work(page)).toHaveCount(0);
    await act(page, "reveal");
    await expect(work(page)).toBeVisible();
    await expect(page.locator(".st-success")).toBeHidden();
    expect(await task(page).ariaSnapshot()).not.toMatch(edition[2]);
    await noEvidence(page);
  });
}

test("D9 draws each group of the tile mosaic on its own row at both widths", async ({ page }) => {
  await page.setViewportSize({ width: 920, height: 900 });
  await open(page);
  for (let index = 0; index < 3; index++) await act(page, "next");
  await expect(task(page)).toHaveAttribute("data-index", "3");
  await expect(task(page)).toHaveAttribute("data-start", "73");
  await option(page, 8).press("Space");
  await option(page, 9).press("Space");
  await act(page, "remove");
  await answer(page, "1", "72");
  await expect(page.locator(".st-success")).toBeVisible();

  for (const width of [920, 320]) {
    if (width === 320) {
      await page.setViewportSize({ width, height: 640 });
      await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    }
    for (const size of [8, 9]) {
      const plan = work(page).locator(`.st-plan[data-size="${size}"]`);
      const packs = plan.locator(".st-pack");
      const groups = 72 / size;
      await expect(plan).toHaveAttribute("data-groups", String(groups));
      await expect(packs).toHaveCount(groups);
      await expect.poll(() => packs.evaluateAll(items =>
        new Set(items.map(item => item.getBoundingClientRect().top)).size,
      ), `${size} tiles per row at ${width}px`).toBe(groups);
      for (const pack of await packs.all()) await expect(pack.locator("i")).toHaveCount(size);
    }
  }
});

test("D9 restores an unsolved draft and earlier D8 work across round, language and reload", async ({ page }) => {
  await open(page);
  await page.locator("#dv-solutions").press("Enter");
  const d8 = page.locator("#solutions-number");
  await d8.fill("1344");
  await d8.press("Enter");
  await d8.fill("1404");
  await page.locator("#dv-stories").press("Enter");
  await act(page, "next");
  await option(page, 4).press("Space");
  await act(page, "remove");
  await change(page).fill("2");
  await act(page, "new");
  await expect(task(page)).toHaveAttribute("data-index", "0");
  await expect(change(page)).toHaveValue("");
  await act(page, "swap");
  await expect(task(page)).toHaveAttribute("data-index", "1");
  await expect(change(page)).toHaveValue("2");

  await page.getByRole("button", { name: "Change language, English", exact: true }).press("Enter");
  const picker = page.getByRole("dialog");
  await picker.getByRole("radio", { name: "Українська", exact: true }).press("Space");
  await picker.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(change(page)).toHaveValue("2");
  await ready(page);
  await page.reload();
  await expect(task(page)).toHaveAttribute("data-index", "1");
  await expect(task(page)).toHaveAttribute("data-start", "50");
  await expect(option(page, 4)).toHaveAttribute("aria-pressed", "true");
  await expect(option(page, 6)).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator("#stories-remove")).toHaveAttribute("aria-pressed", "true");
  await expect(change(page)).toHaveValue("2");
  await expect(total(page)).toHaveValue("");
  await expect(work(page)).toHaveCount(0);
  await page.locator("#dv-solutions").press("Enter");
  await expect(page.locator(".sl-chip")).toHaveAttribute("data-value", "1344");
  await expect(d8).toHaveValue("1404");
  await noEvidence(page);
});
