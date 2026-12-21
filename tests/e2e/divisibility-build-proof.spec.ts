import { expect, test, type Page } from "@playwright/test";

const route = "practice/divisibility/";
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
const proof = (page: Page) => page.locator("#d4-proof");
const openProof = (page: Page) => proof(page).locator(":scope > summary").press("Enter");

async function fixture(page: Page, divisor: 7 | 11, level: number, seed: number, index: number) {
  await page.addInitScript(() => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", "en");
  });
  await page.goto("revision.txt");
  await page.evaluate(({ divisor, level, seed, index }) => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids", 10);
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore("state", { keyPath: "id" }).put({
        id: "profile", revision: 1, places: {},
        slices: {
          "divisibility-view-v6": "build",
          "divisibility-lab-v1/build": {
            mode: "build", topic: divisor === 7 ? 14 : 15, goal: "any", level,
            rounds: { ["build/" + divisor + "/" + level + "/any"]: { current: { seed, index, drafts: {} }, latest: seed } },
          },
        },
        review: { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null },
      });
      db.createObjectStore("attempts", { keyPath: "eventId" });
      db.createObjectStore("pending", { keyPath: "eventId" });
    };
    request.onsuccess = () => { request.result.close(); resolve(); };
  }), { divisor, level, seed, index });
  await page.goto(route);
  await expect(page.locator(".lab-builder")).toBeVisible();
  await ready(page);
}

function distinctPermutations(tiles: readonly number[]) {
  const values = new Set<number>();
  const append = (prefix: string, remaining: readonly number[]) => {
    if (!remaining.length) values.add(Number(prefix));
    remaining.forEach((digit, i) => {
      if (prefix || digit > 0) append(prefix + digit, remaining.filter((_, j) => i !== j));
    });
  };
  append("", tiles);
  return [...values].sort((a, b) => a - b);
}

const editions = {
  en: { language: "English", apply: "Apply", proof: "See why none work" },
  uk: { language: "Українська", apply: "Застосувати", proof: "Дізнайся, чому жодне число не підходить" },
  ru: { language: "Русский", apply: "Применить", proof: "Посмотри, почему ни одно число не подходит" },
} as const;

const recallTerms = {
  en: /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b/i,
  uk: /остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр/i,
  ru: /остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i,
};

async function noRecallTerms(page: Page, locale: keyof typeof editions) {
  const view = page.locator(".lab-builder");
  expect(await view.innerText()).not.toMatch(recallTerms[locale]);
  expect(await view.ariaSnapshot()).not.toMatch(recallTerms[locale]);
}

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, reducedMotion: "reduce" });

test("D4 explains all three alternating sum pairs after an explicit result, across languages and reload", async ({ page }) => {
  await fixture(page, 11, 1, 4, 0);
  await page.addStyleTag({ content: "html { font-size: 200% !important }" });
  await expect(page.locator(".lab-tile")).toHaveText(["6", "4", "1", "5"]);
  await expect(proof(page)).toHaveCount(0);
  await page.locator("#lab-check").press("Enter");
  await expect(proof(page)).toHaveCount(0);
  await page.locator("#lab-none").press("Space");
  await page.locator("#lab-check").press("Enter");
  await expect(page.locator(".lab-success")).toBeVisible();
  await expect(page.locator("#d4-proof-observation")).toContainText("Add every other digit");
  await expect(page.locator("[data-d4-difference], [data-d4-number]")).toHaveCount(0);
  await openProof(page);
  for (const [difference, groups] of [[6, ["1 + 4 = 5", "5 + 6 = 11", "11 − 5 = 6"]],
    [4, ["1 + 5 = 6", "4 + 6 = 10", "10 − 6 = 4"]], [2, ["1 + 6 = 7", "4 + 5 = 9", "9 − 7 = 2"]]] as const) {
    const row = page.locator(`[data-d4-difference="${difference}"]`);
    for (const sum of groups) await expect(row).toContainText(sum);
    await expect(row).toHaveAttribute("data-d4-count", "8");
  }
  await expect(page.locator("[data-d4-number]")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

  const firstGroup = page.locator('[data-d4-difference="6"]');
  await firstGroup.locator("[data-d4-group-open]").press("Enter");
  await firstGroup.locator("[data-d4-number] summary").first().press("Enter");
  await expect(firstGroup.locator("[data-d4-calculation]")).toBeVisible();
  await noRecallTerms(page, "en");

  let current: keyof typeof editions = "en";
  for (const locale of ["uk", "ru", "en", "ru", "uk", "en"] as const) {
    await page.locator("#language").click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("radio", { name: editions[locale].language }).check();
    await dialog.getByRole("button", { name: editions[current].apply, exact: true }).click();
    await expect(proof(page).locator(":scope > summary")).toHaveText(editions[locale].proof);
    await expect(page.locator('[data-d4-difference="6"]')).toContainText("11 − 5 = 6");
    await expect(firstGroup.locator("[data-d4-calculation]")).toBeVisible();
    await noRecallTerms(page, locale);
    current = locale;
  }
  await ready(page);
  await page.reload();
  await expect(page.locator(".lab-success")).toBeVisible();
  await expect(page.locator("[data-d4-number]")).toHaveCount(0);
  await openProof(page);
  await expect(page.locator("[data-d4-difference]")).toHaveCount(3);
  await page.locator("#lab-reset").press("Enter");
  await expect(proof(page)).toHaveCount(0);
});

test("D4 pages through all distinct six-tile placements and reveals a concrete test for 7", async ({ page }) => {
  const tiles = [8, 1, 1, 2, 8, 0];
  const numbers = distinctPermutations(tiles);
  expect(numbers).toHaveLength(150);
  await fixture(page, 7, 3, 6, 2);
  await expect(page.locator(".lab-tile")).toHaveText(tiles.map(String));
  await expect(proof(page)).toHaveCount(0);
  await page.locator("#lab-reveal").press("Enter");
  await expect(page.locator(".lab-reveal")).toBeVisible();
  await expect(page.locator("[data-d4-remainder]")).toHaveCount(0);
  await openProof(page);
  await expect(page.locator("[data-d4-remainder]")).toHaveCount(6);
  await expect(page.locator('[data-d4-remainder="0"]')).toHaveCount(0);
  await expect(page.locator("[data-d4-number], [data-d4-calculation]")).toHaveCount(0);
  for (let remainder = 1; remainder < 7; remainder++) {
    const group = page.locator(`[data-d4-remainder="${remainder}"]`);
    const expected = numbers.filter(number => number % 7 === remainder);
    await expect(group).toHaveAttribute("data-d4-count", String(expected.length));
    const disclosures = group.locator("[data-d4-group-open]");
    await disclosures.press("Enter");
    const rows = group.locator("[data-d4-number]");
    const seen: number[] = [];
    for (let start = 0; start < expected.length; start += 12) {
      await expect(rows).toHaveCount(Math.min(12, expected.length - start));
      const values = await rows.evaluateAll(items => items.map(item => Number(item.getAttribute("data-d4-number"))));
      seen.push(...values);
      if (remainder === 1 && start === 0) {
        const row = rows.first();
        await expect(row.locator("[data-d4-calculation]")).toHaveCount(0);
        await row.locator("summary").press("Enter");
        const number = values[0];
        await expect(row.locator("[data-d4-calculation]")).toHaveText("Divide in full · " + number + " = " + Math.floor(number / 7) + " × 7 + 1");
        await expect(row.locator(".dv-test")).toHaveCount(0);
        await noRecallTerms(page, "en");
      }
      if (start + 12 < expected.length) await group.locator("[data-d4-next]").press("Enter");
    }
    expect(seen).toEqual(expected);
    await disclosures.press("Enter");
    await expect(rows).toHaveCount(0);
  }
  await ready(page);
  await page.reload();
  await expect(page.locator(".lab-reveal")).toBeVisible();
  await expect(page.locator("[data-d4-remainder]")).toHaveCount(0);
  await openProof(page);
  await expect(page.locator("[data-d4-remainder]")).toHaveCount(6);
});
