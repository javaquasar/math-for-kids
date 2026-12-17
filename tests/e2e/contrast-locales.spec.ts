import { expect, test, type Page } from "@playwright/test";
import { heading } from "./c04-fixture";

const editions = {
  uk: {
    another: "Інший приклад", correct: "Правильно!", frame: /^Порожня рамка.*3.*5/,
    hidden: "дорівнює порожньому місцю", equals: "дорівнює", tickets: "квитки в пачки по три",
    placed: "Плиток у рамці", empty: "Порожніх місць", outside: "Плиток поза рамкою",
    frameReasons: ["Одне місце залишається порожнім. Поза рамкою плиток немає. 15 − 14 = 1.",
      "На кожному місці є плитка. Поза рамкою плиток немає.",
      "На кожному місці є плитка. Одна плитка залишається поза рамкою. 16 − 15 = 1."],
    ticketReasons: ["В обох. Якщо додати цифри, обидва результати кратні 3.",
      "У жодному. Якщо додати цифри, жоден результат не кратний 3.",
      "Лише там, де квитків 432. Тільки для цього числа додавання цифр дає число, кратне 3.",
      "Лише там, де квитків 552. Тільки для цього числа додавання цифр дає число, кратне 3."],
  },
  ru: {
    another: "Другой пример", correct: "Верно!", frame: /^Пустая рамка.*3.*5/,
    hidden: "равно пропуску", equals: "равно", tickets: "билеты в пачки по три",
    placed: "Плиток в рамке", empty: "Пустых мест", outside: "Плиток вне рамки",
    frameReasons: ["Одно место остаётся пустым. За рамкой плиток нет. 15 − 14 = 1.",
      "На каждом месте есть плитка. За рамкой плиток нет.",
      "На каждом месте есть плитка. Одна плитка остаётся за рамкой. 16 − 15 = 1."],
    ticketReasons: ["В обоих. Если сложить цифры, оба результата кратны 3.",
      "Ни в одном. Если сложить цифры, ни один результат не кратен 3.",
      "Только там, где билетов 432. Лишь у этого числа при сложении цифр получается число, кратное 3.",
      "Только там, где билетов 552. Лишь у этого числа при сложении цифр получается число, кратное 3."],
  },
};

async function reachContrast(page: Page, locale: string, card: "C10" | "C13", another: string) {
  await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
  await page.goto(`review/${card}/`);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await revealAndAdvance(page, another, card === "C10" ? 2 : 1);
  expect(await outcomes(page)).toEqual([]);
}

async function revealAndAdvance(page: Page, another: string, count: number) {
  for (let earlier = 0; earlier < count; earlier++) {
    await page.locator("#hint").press("Enter");
    await page.locator("#reveal").press("Enter");
    await page.getByRole("button", { name: another, exact: true }).press("Enter");
  }
}

function outcomes(page: Page) {
  return page.evaluate(() => new Promise<string[][]>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onupgradeneeded = () => open.transaction?.abort();
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const read = db.transaction("attempts").objectStore("attempts").getAll();
      read.onsuccess = () => {
        db.close();
        resolve(read.result.map(({ attempt, decision }) =>
          [attempt.cardId, attempt.caseId, attempt.locale, decision.outcome]).sort());
      };
      read.onerror = () => { db.close(); reject(read.error); };
    };
  }));
}

const choice = (page: Page, id: string) => page.locator(`main input[type="radio"][value="${id}"]`);

test.use({ viewport: { width: 360, height: 744 }, reducedMotion: "reduce" });

for (const [locale, copy] of Object.entries(editions)) {
  test(`C10 ${locale} checks all three fit boundaries along the new order`, async ({ page }) => {
    await reachContrast(page, locale, "C10", copy.another);
    const main = page.getByRole("main");
    const prompt = main.locator('[data-scene="frame"]');
    const result = main.locator('[data-scene="frame-result"]');
    const expected: string[][] = [];
    for (const [index, { id, supply, gap, outside, fit }] of [
      { id: "G", supply: 14, gap: 1, outside: 0, fit: "no" },
      { id: "H", supply: 15, gap: 0, outside: 0, fit: "yes" },
      { id: "I", supply: 16, gap: 0, outside: 1, fit: "no" },
    ].entries()) {
      await expect(prompt).toHaveAccessibleName(copy.frame);
      await expect(prompt).toHaveAccessibleName(new RegExp(`${supply} плит`));
      await expect(result).toHaveCount(0);
      await expect(main.getByText(copy.frameReasons[index], { exact: false })).toHaveCount(0);
      await expect(main.getByText("3 × 5 = 15", { exact: true })).toHaveCount(0);
      const field = main.getByRole("textbox");
      await expect(field).toHaveValue("");
      await field.fill("15");
      await choice(page, fit).check();
      await page.locator("#check").press("Enter");
      await expect(heading(page, copy.correct)).toBeVisible();
      await expect(result).toHaveRole("img");
      await expect(result).toHaveAccessibleName(new RegExp(`${copy.placed}: ${supply - outside}\\. ${copy.empty}: ${gap}\\. ${copy.outside}: ${outside}\\.`));
      await expect(result.locator(".card-diagram-tile")).toHaveCount(supply);
      await expect(result.locator(".card-diagram-cell")).toHaveCount(gap);
      await expect(main.getByText(copy.frameReasons[index], { exact: false })).toBeVisible();
      expected.push(["C10", id, locale, "independent"]);
      expect(await outcomes(page)).toEqual(expected);
      if (id !== "I") await page.getByRole("button", { name: copy.another, exact: true }).press("Enter");
      if (id === "G") await revealAndAdvance(page, copy.another, 4); // D, C, E, F
    }
    await page.reload();
    await expect(heading(page, copy.correct)).toBeVisible();
    await expect(result.locator(".card-diagram-tile")).toHaveCount(16);
    expect(await outcomes(page)).toEqual(expected);
  });

  test(`C13 ${locale} checks four reasoned ticket decisions without disclosing sums early`, async ({ page }) => {
    await reachContrast(page, locale, "C13", copy.another);
    const main = page.getByRole("main");
    const pictures = main.locator('[data-scene="digits"]');
    const expected: string[][] = [];
    for (const [index, { id, numerals, sums, option }] of [
      { id: "G", numerals: [342, 372], sums: [9, 12], option: "both" },
      { id: "H", numerals: [352, 362], sums: [10, 11], option: "neither" },
      { id: "I", numerals: [432, 442], sums: [9, 10], option: "left" },
      { id: "J", numerals: [542, 552], sums: [11, 12], option: "right" },
    ].entries()) {
      await expect(main.getByRole("heading", { level: 1 })).toContainText(copy.tickets);
      await expect(main.getByRole("radio")).toHaveCount(4);
      await expect(main.getByRole("radio", { checked: true })).toHaveCount(0);
      await expect(pictures.locator(".card-diagram-equation strong")).toHaveText(["?", "?"]);
      for (const [position, numeral] of numerals.entries()) {
        await expect(pictures.nth(position)).toHaveAccessibleName(new RegExp(`^${numeral}\\..*${copy.hidden}\\.$`));
      }
      await expect(choice(page, option)).toHaveAccessibleName(copy.ticketReasons[index]);
      await choice(page, option).check();
      await page.locator("#check").press("Enter");
      await expect(heading(page, copy.correct)).toBeVisible();
      await expect(pictures.locator(".card-diagram-equation strong")).toHaveText(sums.map(String));
      for (const [position, numeral] of numerals.entries()) {
        await expect(pictures.nth(position)).toHaveAccessibleName(new RegExp(`^${numeral}\\..*${copy.equals} ${sums[position]}\\.$`));
      }
      await expect(main.getByText(copy.ticketReasons[index], { exact: false })).toBeVisible();
      expected.push(["C13", id, locale, "independent"]);
      expect(await outcomes(page)).toEqual(expected);
      if (id !== "J") await page.getByRole("button", { name: copy.another, exact: true }).press("Enter");
      if (id === "H") await revealAndAdvance(page, copy.another, 5); // B, C, D, E, F
    }
    await page.reload();
    await expect(heading(page, copy.correct)).toBeVisible();
    await expect(pictures.locator(".card-diagram-equation strong")).toHaveText(["11", "12"]);
    expect(await outcomes(page)).toEqual(expected);
  });
}
