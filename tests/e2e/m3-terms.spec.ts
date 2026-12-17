import { expect, test, type Page } from "@playwright/test";
import { heading } from "./c04-fixture";

const editions = {
  en: { terms: ["remainder", "factor", "digit sum"], reminder: "Type a word or phrase.", correct: "You got it!",
    assisted: "You got it with help!", miss: "Not quite yet", retry: "Try again", check: "Check", lookup: "Look up the word",
    reveal: "Show the word", checked: "Checked", foreign: "остача", question: "Your word",
    factorSkill: "What do we call each number we multiply?" },
  uk: { terms: ["остача", "множник", "сума цифр"], reminder: "Введи слово або словосполучення.", correct: "Правильно!",
    assisted: "Правильно з підказкою!", miss: "Спробуй іще", retry: "Спробувати ще", check: "Перевірити", lookup: "Знайти слово",
    reveal: "Показати слово", checked: "Перевірено", foreign: "remainder", question: "Твоє слово",
    factorSkill: "Як називається кожне з чисел, які ми перемножуємо?" },
  ru: { terms: ["остаток", "множитель", "сумма цифр"], reminder: "Введи слово или словосочетание.", correct: "Верно!",
    assisted: "Верно с подсказкой!", miss: "Попробуй ещё", retry: "Попробовать ещё", check: "Проверить", lookup: "Найти слово",
    reveal: "Показать слово", checked: "Проверено", foreign: "remainder", question: "Твоё слово",
    factorSkill: "Как называется каждое из чисел, которые мы перемножаем?" },
};

const cardIds = ["C06", "C11", "C15"];
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
test.use({ viewport: { width: 360, height: 744 }, timezoneId: "UTC", reducedMotion: "reduce" });

async function open(page: Page, locale: string, cardId: string) {
  await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
  await page.clock.setFixedTime(new Date("2026-05-01T10:00:00Z"));
  await page.goto(`review/${cardId}/`);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
}

function decisions(page: Page) {
  return page.evaluate(() => new Promise<{
    before: { order: number; skills: unknown; cues: unknown };
    rows: Array<{ id: string; card: string; locale: string; outcome: string; due: string | null }>;
  }>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onupgradeneeded = () => open.transaction?.abort();
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(["state", "attempts"]);
      const profile = tx.objectStore("state").get("profile");
      const attempts = tx.objectStore("attempts").getAll();
      tx.oncomplete = () => {
        db.close();
        const { order = 0, skills = {}, cues = {} } = profile.result?.review ?? {};
        resolve({ before: { order, skills, cues }, rows: attempts.result.map(({ attempt, decision }) => ({
          id: attempt.eventId, card: attempt.cardId, locale: attempt.locale, outcome: decision.outcome, due: decision.skill.due,
        })) });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
}

for (const [locale, copy] of Object.entries(editions)) {
  for (const [index, cardId] of cardIds.entries()) {
    test(`${locale} ${cardId} prompts for words without grading and accepts a local term with a final dot`, async ({ page }) => {
      const requested: string[] = [];
      page.on("request", req => requested.push(new URL(req.url()).pathname));
      await open(page, locale, cardId);
      const field = page.getByRole("textbox", { name: copy.question, exact: true });
      await expect(field).toBeVisible();
      await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
      const before = await decisions(page);
      expect((await page.getByRole("main").ariaSnapshot()).toLocaleLowerCase(locale)).not.toContain(copy.terms[index]);
      for (const value of ["", "24"]) {
        await field.fill(value);
        await button(page, copy.check).press("Enter");
        await expect(page.getByRole("alert")).toHaveText(copy.reminder);
        await expect(field).toBeFocused();
        await expect(field).toHaveValue(value);
        await expect(field).toHaveAccessibleDescription(copy.reminder);
        expect(requested.some(path => path.endsWith(`${cardId}-A-explanation.json`))).toBe(false);
        expect(await decisions(page)).toEqual(before);
      }

      await field.fill(`${copy.terms[index]}.`);
      await button(page, copy.check).press("Enter");
      await expect(heading(page, copy.correct)).toBeVisible();
      const confirmed = await decisions(page);
      expect(confirmed.rows).toEqual([expect.objectContaining({ card: cardId, locale, outcome: "independent", due: "2026-05-04" })]);
      await page.goto(`progress/skills/s${cardId.slice(1)}/`);
      if (cardId === "C11") await expect(heading(page, copy.factorSkill)).toBeVisible();
      const attempt = page.locator("[data-attempt]");
      await expect(attempt).toHaveCount(1);
      await expect(attempt).toContainText(copy.checked);
      await expect(page.locator('main time[datetime="2026-05-04"]')).toBeVisible();
      expect((await page.getByRole("main").ariaSnapshot()).toLocaleLowerCase(locale)).not.toContain(copy.terms[index]);
      expect(await decisions(page)).toEqual(confirmed);
    });
  }

  test(`${locale} grades a foreign C06 term as a miss and a glossary-assisted retry as helped`, async ({ page }) => {
    await open(page, locale, "C06");
    const field = page.getByRole("textbox", { name: copy.question, exact: true });
    await field.fill(copy.foreign);
    await button(page, copy.check).press("Enter");
    await expect(heading(page, copy.miss)).toBeVisible();
    const missed = await decisions(page);
    expect(missed.rows).toEqual([expect.objectContaining({ card: "C06", locale, outcome: "miss" })]);
    await button(page, copy.retry).press("Enter");

    await button(page, copy.lookup).press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    expect((await dialog.ariaSnapshot()).toLocaleLowerCase(locale)).not.toContain(copy.terms[0]);
    await button(page, copy.reveal).press("Enter");
    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toHaveText(new RegExp(`^${copy.terms[0]}$`, "i"));
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await page.locator("#back").press("Enter");
    await expect(field).toBeFocused();
    await field.fill(`${copy.terms[0]}.`);
    await button(page, copy.check).press("Enter");
    await expect(heading(page, copy.assisted)).toBeVisible();
    const saved = await decisions(page);
    expect(saved.rows).toHaveLength(2);
    expect(saved.rows).toEqual(expect.arrayContaining([
      missed.rows[0], expect.objectContaining({ card: "C06", locale, outcome: "assisted", due: "2026-05-02" }),
    ]));
  });
}
