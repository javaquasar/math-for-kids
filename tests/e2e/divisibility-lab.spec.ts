import { expect, test, type Page } from "@playwright/test";
import { chooseActivity, configureRound } from "./workbook-controls";
import { studySnapshot } from "./workbook-study";
import { activeLab, type LabBook } from "../../src/learning/divisibility-lab-state";
import type { Profile } from "../../src/storage/learner";

const route = "practice/divisibility/";
const editions = {
  en: { combine: "Combine tests", build: "Build a number", check: "Check" },
  uk: { combine: "Поєднай ознаки", build: "Склади число", check: "Перевірити" },
  ru: { combine: "Объедини признаки", build: "Составь число", check: "Проверить" },
} as const;
const allDigits = Array.from({ length: 10 }, (_, n) => n);
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
const lab = (page: Page) => page.locator(".dv-lab");
const pattern = (page: Page) => page.locator(".lab-pattern").getAttribute("data-pattern");
const stage = (page: Page) => page.locator(".lab-stage");
const digit = (page: Page, n: number) => page.locator(`.lab-digit[data-digit="${n}"]`);
const tiles = (page: Page) => page.locator(".lab-tile");
const tile = (page: Page, n: number) => tiles(page).and(page.locator(`[data-digit="${n}"]`));
const check = (page: Page) => page.locator("#lab-check").press("Enter");

async function open(page: Page, locale: keyof typeof editions, view: "combine" | "build", source = route) {
  await page.addInitScript(active => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", active);
  }, locale);
  await page.goto(source);
  if (source !== route) {
    await page.locator("#divisibility-link").press("Enter");
    await expect(page).toHaveURL(/\/practice\/divisibility\/$/);
  }
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await chooseActivity(page, view, editions[locale][view]);
  await expect(lab(page)).toBeVisible();
  await expect(page.locator("#lab-check")).toHaveAccessibleName(editions[locale].check);
}

async function fitNarrow(page: Page) {
  await page.addStyleTag({ content: "html { font-size: 200% !important }" });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
}

async function noEvidence(page: Page) {
  await ready(page);
  const result = await page.evaluate(() => new Promise<unknown>((resolve, reject) => {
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
  expect(result).toEqual({ attempts: 0, order: 0, skills: {}, events: {}, round: null });
}

function completing(value: string, divisors: number[]) {
  return allDigits.filter(n => !(n === 0 && value.startsWith("?")) &&
    divisors.every(d => Number(value.replaceAll("?", String(n))) % d === 0));
}

async function tilesShown(page: Page) {
  return tiles(page).evaluateAll(items => items.map(item => Number(item.getAttribute("data-digit"))));
}

function configurations(pool: number[], divisors: number[]) {
  const valid = new Set<number>();
  const place = (prefix: string, unused: number[]) => {
    if (!unused.length) {
      const value = Number(prefix);
      if (divisors.every(d => value % d === 0)) valid.add(value);
      return;
    }
    unused.forEach((value, i) => {
      if (prefix || value) place(prefix + value, unused.filter((_, j) => i !== j));
    });
  };
  place("", pool);
  return [...valid].sort((a, b) => a - b);
}

async function construct(page: Page, value: number) {
  for (const n of String(value)) {
    await tile(page, Number(n)).and(page.locator("button:enabled")).first().press("Space");
  }
}

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: "reduce" });

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D3 ${locale} completes both exact sets and then their intersection`, async ({ page }) => {
    await open(page, locale, "combine");
    await fitNarrow(page);
    const initial = await pattern(page);
    expect(initial).toBe("24?2");
    await page.locator("#dv-settings").press("Enter");
    await expect(page.locator("#lab-topic option")).toHaveCount(8);
    await page.locator("#dv-cancel").press("Enter");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.locator("#dv-settings")).toBeFocused();
    const sets = [[4], [6], [4, 6]].map(ds => completing(initial!, ds));
    expect(sets[2]).toEqual(sets[0].filter(n => sets[1].includes(n)));
    await expect(page.locator(".lab-row")).toHaveCount(0);
    await expect(page.locator(".lab-success")).toBeHidden();
    for (const [step, expected] of sets.entries()) {
      await expect(stage(page)).toHaveAttribute("data-step", String(step));
      const wrong = digit(page, allDigits.find(n => !expected.includes(n))!);
      const retry = page.locator(".lab-retry");
      const selected = stage(page).locator('.lab-digit[aria-pressed="true"]');
      for (const n of expected.slice(0, -1)) await digit(page, n).press("Space");
      await check(page);
      await expect(retry).toBeVisible();
      await expect(stage(page)).toHaveAttribute("data-step", String(step));
      await digit(page, expected.at(-1)!).press("Space");
      await expect(selected).toHaveText(expected.map(String));
      await expect(retry).toBeHidden();
      await wrong.tap();
      await expect(wrong).toHaveAttribute("aria-pressed", "true");
      await check(page);
      await expect(retry).toBeFocused();
      // Start the correction from the confirmed checked selection.
      await ready(page);
      await expect(wrong).toBeEnabled();
      await wrong.focus();
      await expect(wrong).toBeFocused();
      await wrong.press("Space");
      await expect(wrong).toHaveAttribute("aria-pressed", "false");
      await expect(selected).toHaveText(expected.map(String));
      await expect(retry).toBeHidden();
      if (step === 1) {
        const [profiles] = await studySnapshot(page);
        const [profile] = profiles as Profile[];
        const book = profile.slices["divisibility-lab-v2/combine"] as LabBook;
        expect(activeLab(book)).toMatchObject({ index: 0, draft: { step, selection: expected, phase: "open", none: false } });
        await page.reload();
        if (!(await lab(page).isVisible())) await chooseActivity(page, "combine");
        await expect(stage(page)).toHaveAttribute("data-step", "1");
        await expect(selected).toHaveText(expected.map(String));
        await expect(wrong).toHaveAttribute("aria-pressed", "false");
        await expect(page.locator('.lab-row[data-divisor="4"]')).toBeVisible();
      }
      await check(page);
      if (step < 2) {
        const divisor = step === 0 ? 4 : 6;
        const row = page.locator(`.lab-row[data-divisor="${divisor}"]`);
        await expect(row).toBeVisible();
        for (const n of allDigits) {
          await expect(row.locator(`.lab-cell[data-digit="${n}"]`)).toHaveAttribute("data-pass", String(expected.includes(n)));
        }
        await row.locator('[data-digit="4"]').press("Enter");
        await expect(row.locator(".lab-trace")).toContainText("2442");
        await expect(row.locator(".dv-test")).toHaveCount(step === 0 ? 1 : 2);
        await page.locator("#lab-continue").press("Enter");
      }
    }
    await expect(page.locator(".lab-success")).toBeVisible();
    await expect(page.locator(".lab-work")).toBeVisible();
    await page.locator("#lab-reset").press("Enter");
    await expect(stage(page)).toHaveAttribute("data-step", "0");
    await expect(page.locator(".lab-row")).toHaveCount(0);
    await expect(page.locator(".lab-work")).toBeHidden();
    await page.locator("#lab-reveal").press("Enter");
    await expect(page.locator(".lab-work")).toBeVisible();
    await fitNarrow(page);
    await noEvidence(page);
  });

  test(`D4 ${locale} reasons about a fixed tile supply and finds when no construction is possible`, async ({ page }) => {
    await open(page, locale, "build");
    await fitNarrow(page);
    const topic = page.locator("#lab-topic");
    const goal = page.locator("#lab-goal");
    await page.locator("#dv-settings").press("Enter");
    await expect(topic.locator("option")).toHaveCount(24);
    await expect(goal.locator("option")).toHaveCount(3);
    await topic.selectOption({ value: "3" }); // Divisibility by 3
    await page.locator("#dv-apply").press("Enter");
    for (const kind of ["any", "smallest", "largest"] as const) {
      await configureRound(page, () => goal.selectOption({ value: kind }));
      await expect(page.locator(".lab-builder")).toHaveAttribute("data-goal", kind);
      let solved = false;
      let impossible = false;
      for (let index = 0; index < 6; index++) {
        await expect(lab(page)).toHaveAttribute("data-index", String(index));
        await expect(page.locator(".lab-work")).toBeHidden();
        const pool = await tilesShown(page);
        expect(pool.length).toBeGreaterThanOrEqual(3);
        const valid = configurations(pool, [3]);
        if (pool.includes(0)) await expect(tile(page, 0).first()).toBeDisabled();
        if (!valid.length && !impossible) {
          await check(page);
          await expect(page.locator(".lab-retry")).toBeVisible();
          await expect(page.locator(".lab-work")).toBeHidden();
          const attempt = configurations(pool, [])[0];
          await construct(page, attempt);
          await expect(page.locator(".lab-number")).toHaveAttribute("data-value", String(attempt));
          await page.locator("#lab-none").tap();
          await expect(page.locator("#lab-none")).toHaveAttribute("aria-pressed", "true");
          await check(page);
          await expect(page.locator(".lab-success")).toBeVisible();
          await expect(page.locator(".lab-number")).toBeHidden();
          await expect(page.locator(".lab-impossible")).toBeVisible();
          await expect(page.locator(".lab-work [data-witness]")).toHaveAttribute("data-witness", "none");
          await expect(page.locator(".lab-work .lab-trace")).toContainText(pool.join(" + "));
          impossible = true;
        } else if (valid.length > 1 && !solved) {
          const none = page.locator("#lab-none");
          await none.press("Enter");
          await check(page);
          await expect(page.locator(".lab-retry")).toBeVisible();
          await none.press("Enter");
          expect(await tilesShown(page)).toEqual(pool);
          if (kind !== "any") {
            await construct(page, kind === "smallest" ? valid.at(-1)! : valid[0]);
            await check(page);
            await expect(page.locator(".lab-retry")).toBeVisible();
            await page.locator("#lab-clear").press("Enter");
          }
          const answer = kind === "smallest" ? valid[0] : valid.at(-1)!;
          await construct(page, answer);
          await expect(page.locator(".lab-number")).toHaveAttribute("data-value", String(answer));
          await expect(tiles(page)).toHaveCount(pool.length);
          await expect(tiles(page).and(page.locator("button:disabled"))).toHaveCount(pool.length);
          await page.locator("#lab-undo").press("Enter");
          await expect(page.locator(".lab-number")).toHaveAttribute("data-value", String(answer).slice(0, -1));
          const last = Number(String(answer).at(-1));
          await tile(page, last).and(page.locator("button:enabled")).first().press("Enter");
          await check(page);
          await expect(page.locator(".lab-success")).toBeVisible();
          solved = true;
        }
        if (index < 5) await page.locator("#lab-next").press("Enter");
      }
      expect(solved, kind + " has several valid constructions").toBe(true);
      expect(impossible, kind + " has an impossible case").toBe(true);
    }
    await fitNarrow(page);
    await noEvidence(page);
  });
}

test("D4 explains cumulative filtering of distinct arrangements for a divisor group", async ({ page }) => {
  await open(page, "en", "build", "learn/digits/adding-digits/");
  await configureRound(page, () => page.locator("#lab-topic").selectOption({ value: "19" }));
  let possible = false;
  let impossible = false;
  for (let index = 0; index < 6; index++) {
    await expect(lab(page)).toHaveAttribute("data-index", String(index));
    const pool = await tilesShown(page);
    const legal = configurations(pool, []).length;
    const byFour = configurations(pool, [4]).length;
    const joint = configurations(pool, [4, 6]);
    if (joint.length ? !possible : !impossible) {
      await expect(page.locator(".lab-work")).toBeHidden();
      await page.locator("#lab-reveal").press("Enter");
      const work = page.locator(".lab-work");
      await expect(work.locator(".lab-counts > div > b")).toHaveText([legal, byFour, joint.length].map(String));
      if (joint.length) {
        await expect(work.locator(".lab-extremes b")).toHaveText([joint[0], joint.at(-1)!].map(String));
        possible = true;
      } else {
        await expect(work.locator("[data-witness]")).toHaveAttribute("data-witness", "none");
        impossible = true;
      }
    }
    if (possible && impossible) break;
    if (index < 5) await page.locator("#lab-next").press("Enter");
  }
  expect(possible).toBe(true);
  expect(impossible).toBe(true);
  await noEvidence(page);
  await page.locator("#back").press("Enter");
  await expect(page).toHaveURL(/\/learn\/digits\/adding-digits\/$/);
});

test("lab rounds recover their own choices after a new round, switch of language, and reload", async ({ page }) => {
  await open(page, "en", "combine");
  await page.locator("#lab-next").press("Enter");
  const second = await pattern(page);
  const firstPossible = completing(second!, [4])[0];
  await digit(page, firstPossible).press("Enter");
  await page.locator("#lab-new").press("Enter");
  await expect(lab(page)).toHaveAttribute("data-index", "0");
  await expect(page.locator('.lab-digit[aria-pressed="true"]')).toHaveCount(0);
  await page.locator("#lab-swap").press("Enter");
  await expect(lab(page)).toHaveAttribute("data-index", "1");
  await expect(page.locator(".lab-pattern")).toHaveAttribute("data-pattern", second!);
  await expect(digit(page, firstPossible)).toHaveAttribute("aria-pressed", "true");
  await chooseActivity(page, "build");
  const initialTiles = await tilesShown(page);
  const firstTile = initialTiles.find(n => n !== 0)!;
  await tile(page, firstTile).first().press("Space");
  await expect(page.locator(".lab-number")).toHaveAttribute("data-value", String(firstTile));
  await page.getByRole("button", { name: "Change language, English", exact: true }).press("Enter");
  const picker = page.getByRole("dialog");
  await picker.getByRole("radio", { name: "Українська", exact: true }).press("Space");
  await picker.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(page.locator(".lab-number")).toHaveAttribute("data-value", String(firstTile));
  await ready(page);
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "uk");
  await expect(page.locator(".lab-number")).toHaveAttribute("data-value", String(firstTile));
  expect(await tilesShown(page)).toEqual(initialTiles);
  await chooseActivity(page, "combine");
  await expect(lab(page)).toHaveAttribute("data-index", "1");
  await expect(page.locator(".lab-pattern")).toHaveAttribute("data-pattern", second!);
  await expect(digit(page, firstPossible)).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".lab-work")).toBeHidden();
  await noEvidence(page);
});
