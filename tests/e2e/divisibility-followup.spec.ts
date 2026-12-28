import { expect, test, type Page } from "@playwright/test";
import { chooseActivity } from "./workbook-controls";

const route = "practice/divisibility/";
const editions = [
  ["en", "Mixed divisibility tests", "missing", /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b/i],
  ["uk", "Різні ознаки подільності", "extra", /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/i],
  ["ru", "Разные признаки делимости", "rule", /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i],
] as const;
const sixDivisors = [2, 3, 4, 6, 9, 12];
const offer = (page: Page) => page.locator(".fu-offer");
const task = (page: Page) => page.locator(".fu-task");
const work = (page: Page) => page.locator(".fu-work");
const mixedOption = (page: Page, n: number) => page.locator(`.mx-option[data-divisor="${n}"]`);
const mixedRule = (page: Page, n: number) => page.locator(`.mx-rule[data-rule="${n}"]`);
const option = (page: Page, n: number) => page.locator(`.fu-option[data-divisor="${n}"]`);
const act = (page: Page, id: string) => page.locator(`#${id}`).press("Enter");
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();

async function open(page: Page, edition: (typeof editions)[number] = editions[0]) {
  await page.addInitScript(locale => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", locale);
  }, edition[0]);
  await page.goto(route);
  await expect(page.locator("html")).toHaveAttribute("lang", edition[0]);
  await chooseActivity(page, "mixed", edition[1]);
  await expect(page.locator(".mx-task")).toHaveAttribute("data-number", "4314");
}

async function evidence(page: Page) {
  await ready(page);
  return page.evaluate(() => new Promise<unknown>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids");
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => request.transaction?.abort();
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(["state", "attempts"]);
      const profile = tx.objectStore("state").get("profile");
      const attempts = tx.objectStore("attempts").count();
      tx.oncomplete = () => {
        const { review, slices } = profile.result;
        const { order, skills, events, cues, cueEvents, round } = review;
        const followUp = slices["divisibility-mixed-v1"]?.followUp ?? null;
        db.close();
        resolve({ attempts: attempts.result, order, skills, events, cues, cueEvents, round, followUp });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
}

const noEvidence = { attempts: 0, order: 0, skills: {}, events: {}, cues: {}, cueEvents: {}, round: null, followUp: null };

async function submitMixed(page: Page, chosen: number[], rule: number) {
  for (const n of chosen) await mixedOption(page, n).press("Space");
  await act(page, "mixed-explain");
  await mixedRule(page, rule).press("Space");
  await act(page, "mixed-check");
}

async function recheckWithoutChanges(page: Page, priorRule: number) {
  await act(page, "mixed-edit");
  await expect(page.locator('.mx-option[aria-pressed="true"]').first()).toBeVisible();
  await expect.soft(page.locator(".mx-retry")).toHaveCount(0);
  await act(page, "mixed-explain");
  await expect(mixedRule(page, priorRule)).toHaveAttribute("aria-pressed", "true");
  await act(page, "mixed-check");
  await expect(offer(page)).toHaveCount(0);
}

async function checkRows(page: Page, number: number, divisors: number[]) {
  const rows = page.locator(".fu-row");
  await expect(rows).toHaveCount(divisors.length);
  for (const n of divisors) {
    await expect(rows.and(page.locator(`[data-divisor="${n}"]`))).toHaveAttribute("data-pass", String(number % n === 0));
  }
}

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: "reduce" });

for (const edition of editions) {
  test(`D10 ${edition[0]} offers relevant ${edition[2]} practice and returns to the same checked work`, async ({ page }) => {
    await open(page, edition);
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    const kind = edition[2];
    const chosen = kind === "missing" ? [2, 3] : kind === "extra" ? [2, 3, 4, 6] : [2, 3, 6];
    const pickedRule = 15; // A wrong set takes priority over an additional wrong rule.
    await expect(offer(page)).toHaveCount(0);
    await submitMixed(page, chosen, pickedRule);
    await expect(offer(page)).toHaveAttribute("data-kind", kind);
    await expect(page.locator(".mx-work")).toHaveCount(0);
    await page.locator("#followup-start").tap();
    await expect(task(page)).toHaveAttribute("data-kind", kind);
    await expect(page.locator("#followup-heading")).toBeFocused();
    await expect(page.locator(".mx-task")).toBeHidden();
    const number = Number(await task(page).getAttribute("data-number"));
    expect(number).toBeGreaterThan(0);
    expect(number).not.toBe(4314);
    await expect(offer(page)).toHaveCount(0);
    await expect(work(page)).toHaveCount(0);
    expect(await task(page).ariaSnapshot()).not.toMatch(edition[3]);
    await act(page, "followup-check");
    await expect(page.locator(".fu-retry")).toBeFocused();
    await expect(work(page)).toHaveCount(0);

    if (kind === "rule") {
      expect([12, 15].filter(d => number % d === 0)).toHaveLength(1);
      expect(number).not.toBe(12); // The prior feedback already compares these rules on 12.
      for (const d of [12, 15]) {
        const comparison = page.locator(`.fu-test[data-divisor="${d}"]`);
        await comparison.locator(`[data-answer="${number % d === 0 ? "yes" : "no"}"]`).press("Space");
        if (d === 12) {
          await act(page, "followup-check");
          await expect(page.locator(".fu-retry")).toBeFocused();
          await expect(work(page)).toHaveCount(0);
        }
      }
      await act(page, "followup-check");
      await expect(page.locator(".fu-success")).toBeVisible();
      await checkRows(page, number, [12, 15]);
    } else {
      await expect(page.locator(".fu-option")).toHaveCount(6);
      if (kind === "missing") expect(number % 6).toBe(0);
      else expect(number % 4).not.toBe(0);
      const wrong = sixDivisors.find(d => number % d !== 0)!;
      await option(page, wrong).press("Space");
      await act(page, "followup-check");
      await expect(page.locator(".fu-retry")).toBeFocused();
      await expect(work(page)).toHaveCount(0);
      if (kind === "extra") {
        await act(page, "followup-reveal");
        await expect(page.locator(".fu-guided")).toBeVisible();
        await expect(page.locator(".fu-success")).toHaveCount(0);
      } else {
        await option(page, wrong).press("Space");
        for (const n of sixDivisors.filter(d => number % d === 0)) await option(page, n).press("Space");
        await act(page, "followup-check");
        await expect(page.locator(".fu-success")).toBeVisible();
      }
      await checkRows(page, number, sixDivisors);
    }
    await expect(offer(page)).toHaveCount(0);
    expect(await task(page).ariaSnapshot()).not.toMatch(edition[3]);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await act(page, "followup-back");
    await expect(page.locator("#mixed-heading")).toBeFocused();
    await expect(page.locator(".mx-task")).toHaveAttribute("data-number", "4314");
    await expect(page.locator(".mx-retry")).toBeVisible();
    await expect(mixedRule(page, pickedRule)).toHaveAttribute("aria-pressed", "true");
    await expect(offer(page)).toHaveCount(0);
    await act(page, "mixed-check");
    await expect(offer(page)).toHaveCount(0);
    await recheckWithoutChanges(page, pickedRule);
    expect(await evidence(page)).toEqual(noEvidence);
  });
}

test("D10 leaves blank, partial, revealed and correct responses alone and respects Skip", async ({ page }) => {
  await open(page);
  await act(page, "mixed-explain");
  await expect(offer(page)).toHaveCount(0);
  await mixedOption(page, 2).press("Space");
  await act(page, "mixed-explain");
  await act(page, "mixed-check");
  await expect(offer(page)).toHaveCount(0);
  await act(page, "mixed-reveal");
  await expect(page.locator(".mx-work")).toBeVisible();
  await expect(offer(page)).toHaveCount(0);
  await act(page, "mixed-reset");
  await submitMixed(page, [2], 12);
  await expect(offer(page)).toHaveAttribute("data-kind", "missing");
  await act(page, "followup-skip");
  await expect(offer(page)).toHaveCount(0);
  await act(page, "mixed-check");
  await expect(offer(page)).toHaveCount(0);
  await recheckWithoutChanges(page, 12);
  await act(page, "mixed-edit");
  await mixedOption(page, 3).press("Space");
  await mixedOption(page, 6).press("Space");
  await act(page, "mixed-explain");
  await mixedRule(page, 12).press("Space");
  await act(page, "mixed-check");
  await expect(page.locator(".mx-success")).toBeVisible();
  await expect(offer(page)).toHaveCount(0);
  expect(await evidence(page)).toEqual(noEvidence);
});

test("D10 keeps one unfinished follow-up across tabs, language and reload", async ({ page }) => {
  await open(page);
  await submitMixed(page, [2], 12);
  await expect(offer(page)).toHaveAttribute("data-kind", "missing");
  await act(page, "followup-start");
  const number = (await task(page).getAttribute("data-number"))!;
  await option(page, 2).press("Space");
  await chooseActivity(page, "stories");
  await expect(page.locator(".st-task")).toBeVisible();
  await chooseActivity(page, "mixed");
  await expect(task(page)).toHaveAttribute("data-number", number);
  await expect(option(page, 2)).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "Change language, English", exact: true }).press("Enter");
  const picker = page.getByRole("dialog");
  await picker.getByRole("radio", { name: "Українська", exact: true }).press("Space");
  await picker.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await ready(page);
  await page.reload();
  await expect(task(page)).toHaveAttribute("data-number", number);
  await expect(option(page, 2)).toHaveAttribute("aria-pressed", "true");
  await expect(work(page)).toHaveCount(0);
  await act(page, "followup-back");
  await expect(page.locator("#mixed-heading")).toBeFocused();
  await act(page, "mixed-next");
  await act(page, "mixed-prev");
  await expect(page.locator(".mx-task")).toHaveAttribute("data-number", "4314");
  await expect(offer(page)).toHaveCount(0);
  expect(await evidence(page)).toEqual(noEvidence);
});
