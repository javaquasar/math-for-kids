import { existsSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { heading } from "./c04-fixture";

const oldClue = "Think of the name of a number that divides the total exactly.";
const revisedClue = "Count the rows and the tiles in one row. What do we call each of the two numbers we multiply?";

async function seedOldEnglishDraft(page: Page, revision: 1 | 2 = 1, mode: "hinted" | "unassisted" = "hinted") {
  await page.goto("revision.txt");
  await page.evaluate(({ clue, revision, helped }) => new Promise<void>((resolve, reject) => {
    localStorage.setItem("math-for-kids.language", "en");
    const open = indexedDB.open("math-for-kids", 10);
    open.onupgradeneeded = () => {
      const db = open.result;
      const run = {
        index: 0, revision, check: "C11-check", identity: "C11-A", deliveryVersion: 2,
        phase: "prompt", draft: { text: "fact", choice: "", first: "", second: "" }, attempts: [],
        marks: [], helped, hinted: helped, exposed: false, clueOpen: helped, clue: helped ? clue : undefined, replay: false,
      };
      db.createObjectStore("state", { keyPath: "id" }).put({ id: "profile", revision: 1, places: { en: { path: "/review/C11" } },
        review: { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null },
        slices: { practice: { current: { C11: run }, drafts: { "en/C11/0": run } } } });
      db.createObjectStore("attempts", { keyPath: "eventId" });
      db.createObjectStore("pending", { keyPath: "eventId" });
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => { open.result.close(); resolve(); };
  }), { clue: revision === 1 ? oldClue : revisedClue, revision, helped: mode === "hinted" });
  if (mode === "hinted") await page.goto("review/C11/");
}

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

test("C11 upgrades a private English draft and keeps its earlier help without reusing the old hint", async ({ page }) => {
  await seedOldEnglishDraft(page);
  const english = page.getByRole("textbox", { name: "Your word", exact: true });
  await expect(english).toHaveValue("fact");
  await expect(page.getByText(oldClue, { exact: true })).toHaveCount(0);
  await button(page, "Change language, English").press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: "Українська", exact: true }).press("Space");
  await dialog.getByRole("button", { name: "Apply", exact: true }).press("Enter");
  const ukrainian = page.getByRole("textbox", { name: "Твоє слово", exact: true });
  await expect(ukrainian).toHaveValue("");
  await expect(page.locator("#hint")).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByText(oldClue, { exact: true })).toHaveCount(0);
  await ukrainian.fill("множ");
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  await page.reload();
  await expect(ukrainian).toHaveValue("множ");

  await button(page, "Змінити мову, Українська").press("Enter");
  await dialog.getByRole("radio", { name: "English", exact: true }).press("Space");
  await dialog.getByRole("button", { name: "Застосувати", exact: true }).press("Enter");
  await expect(english).toHaveValue("fact");
  await expect(page.getByText(oldClue, { exact: true })).toHaveCount(0);
  await english.fill("factor");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
});

test("C11 refreshes a cached clue using the multiplication roles without supplying the word", async ({ page }) => {
  await seedOldEnglishDraft(page);
  await page.reload();
  const hint = page.locator("#hint");
  await expect(hint).toBeVisible();
  if (await hint.getAttribute("aria-expanded") === "false") await hint.press("Enter");
  const field = page.getByRole("textbox", { name: "Your word", exact: true });
  await expect(field).toHaveValue("fact");
  await expect(field).toHaveAccessibleDescription(revisedClue);
  await expect(page.getByText(oldClue, { exact: true })).toHaveCount(0);
  expect(await page.getByRole("main").ariaSnapshot()).not.toMatch(/\bfactors?\b/i);
});

test("C11 keeps revision-two working and its unchanged multiplication clue open", async ({ page }) => {
  await seedOldEnglishDraft(page, 2);
  const field = page.getByRole("textbox", { name: "Your word", exact: true });
  await expect(field).toHaveValue("fact");
  await expect(page.locator("#hint")).toHaveAttribute("aria-expanded", "true");
  await expect(field).toHaveAccessibleDescription(revisedClue);
  await field.fill("factor");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
});

const editions = {
  en: { word: "Your word", invalid: "divisor", answer: "factor", check: "Check", retry: "Try again", correction: "You corrected it!" },
  uk: { word: "Твоє слово", invalid: "дільник", answer: "множник", check: "Перевірити", retry: "Спробувати ще", correction: "Помилку виправлено!" },
  ru: { word: "Твоё слово", invalid: "делитель", answer: "множитель", check: "Проверить", retry: "Попробовать ещё", correction: "Ошибка исправлена!" },
};

for (const [locale, copy] of Object.entries(editions)) {
  test(`C11 ${locale} distinguishes a divisor from the same-language factor`, async ({ page }) => {
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
    await page.goto("review/C11/");
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    const field = page.getByRole("textbox", { name: copy.word, exact: true });
    await field.fill(copy.invalid);
    await button(page, copy.check).press("Enter");
    await expect(button(page, copy.retry)).toBeVisible();
    await button(page, copy.retry).press("Enter");
    await field.fill(copy.answer);
    await button(page, copy.check).press("Enter");
    await expect(heading(page, copy.correction)).toBeVisible();
  });
}

test("W33 a factor hint discloses an unfinished revision-one draft before C11 has been opened", async ({ page }) => {
  test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");
  await page.clock.setFixedTime(new Date("2026-05-01T10:00:00Z"));
  await seedOldEnglishDraft(page, 1, "unassisted");
  await page.goto("practice/library/");
  await page.locator("#library-search").fill("M036");
  await page.locator("#library-item-M036").press("Enter");
  await page.locator("#library-hint-toggle").press("Enter");
  await page.getByRole("dialog").getByRole("button", { name: "Show the word", exact: true }).press("Enter");
  await expect(page.locator("#library-hint")).toContainText(/\bfactors\b/);
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();

  await page.clock.setFixedTime(new Date("2026-05-02T10:00:00Z"));
  await page.goto("review/C11/");
  const field = page.getByRole("textbox", { name: "Your word", exact: true });
  await expect(field).toHaveValue("fact");
  await field.fill("factor");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
  await expect(page.locator('time[datetime="2026-05-03"]')).toBeVisible();
});
