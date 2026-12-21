import { expect, test, type Page } from "@playwright/test";
import { chooseActivity } from "./workbook-controls";

const route = "practice/divisibility/";
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();
const task = (page: Page) => page.locator(".rs-task");
const work = (page: Page) => page.locator(".rs-work");
const choice = (page: Page, slot: number) => page.locator(`.rs-choice[data-slot="${slot}"]`);
const reason = (page: Page, slot: number) => page.locator(`.rs-reason[data-slot="${slot}"]`);
const check = (page: Page) => page.locator("#reason-check").press("Enter");
const editions = {
  en: { language: "English", apply: "Apply", method: "Method" },
  uk: { language: "Українська", apply: "Застосувати", method: "Спосіб" },
  ru: { language: "Русский", apply: "Применить", method: "Способ" },
} as const;
type Locale = keyof typeof editions;

async function english(page: Page) {
  await page.addInitScript(() => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", "en");
  });
}

async function changeLanguage(page: Page, from: Locale, to: Locale) {
  await page.locator("#language").click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: editions[to].language, exact: true }).check();
  await dialog.getByRole("button", { name: editions[from].apply, exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", to);
  await expect(dialog).toBeHidden();
}

async function readBooks(page: Page) {
  await ready(page);
  return page.evaluate(() => new Promise<unknown>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids");
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("state", "readonly");
      const state = tx.objectStore("state").get("profile");
      tx.oncomplete = () => {
        db.close();
        const slices = state.result.slices;
        resolve({ legacy: slices["divisibility-reasoning-v1"], current: slices["divisibility-reasoning-v2"] });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
}

const legacy = {
  mode: "method",
  positions: { method: 4, mistake: 2 },
  drafts: {
    "method-2745-15": { choice: 1, reason: 2, digits: [], input: "", phase: "checked" },
    "method-5832-8": { choice: 0, reason: 1, digits: [], input: "", phase: "open" },
    "method-3962-7": { choice: 2, reason: 0, digits: [], input: "", phase: "worked" },
  },
};

test("D5 opens new books with new slots and keeps semantic responses and explanations across languages", async ({ page }) => {
  await english(page);
  await page.goto(route);
  await chooseActivity(page, "reason", "Reasoning");
  await page.locator("#reason-mode").selectOption("method");
  await expect(task(page)).toHaveAttribute("data-reasoning-version", "2");
  const cases = [
    { method: 3, reason: 1, number: 2745, equation: "2 + 7 + 4 + 5 = 18", to: "uk" },
    { method: 1, reason: 3, number: 8175, equation: "75 = 3 × 25", to: "ru" },
    { method: 2, reason: 2, number: 2728, equation: "15 − 4 = 11", to: "en" },
    { method: 1, reason: 1, number: 7392, equation: "92 = 23 × 4", to: "ru" },
    { method: 3, reason: 2, number: 5832, equation: "832 = 104 × 8", to: "uk" },
    { method: 2, reason: 3, number: 3962, equation: "396 − 2 × 2 = 392", to: "en" },
  ] as const;
  let from: Locale = "en";
  for (const [index, q] of cases.entries()) {
    await expect(task(page)).toHaveAttribute("data-index", String(index));
    await expect(task(page)).toContainText(String(q.number));
    await choice(page, q.method).press("Space");
    await reason(page, q.reason).press("Space");
    await expect(work(page)).toHaveCount(0);
    await ready(page);
    if (index === 0) {
      expect(await readBooks(page)).toMatchObject({
        legacy: undefined,
        current: { version: 2, drafts: { "method-2745-15": { choice: 1, reason: 2, phase: "open" } } },
      });
      await page.reload();
    }
    await changeLanguage(page, from, q.to);
    await expect(choice(page, q.method)).toHaveAttribute("aria-pressed", "true");
    await expect(reason(page, q.reason)).toHaveAttribute("aria-pressed", "true");
    await check(page);
    await expect(page.locator(".rs-success")).toBeVisible();
    await expect(work(page).locator(".rs-answer strong")).toHaveText(editions[q.to].method + " " + q.method);
    await expect(work(page)).toContainText(q.equation);
    if (index < cases.length - 1) await page.locator("#reason-next").press("Enter");
    from = q.to;
  }
  await changeLanguage(page, from, "uk");
  await expect(page.locator(".rs-success")).toBeVisible();
  await expect(work(page).locator(".rs-answer strong")).toHaveText("Спосіб 2");
  await expect(work(page)).toContainText("396 − 2 × 2 = 392");
});

test("D5 keeps historical slots, text, saved selection, result and reveal from a legacy book", async ({ page }) => {
  await english(page);
  await page.goto("revision.txt");
  await page.evaluate(book => new Promise<void>((resolve, reject) => {
    const request = indexedDB.open("math-for-kids", 10);
    request.onerror = () => reject(request.error);
    request.onupgradeneeded = () => {
      const db = request.result;
      db.createObjectStore("state", { keyPath: "id" }).put({
        id: "profile", revision: 1, places: {},
        slices: { "divisibility-view-v6": "reason", "divisibility-reasoning-v1": book },
        review: { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null },
      });
      db.createObjectStore("attempts", { keyPath: "eventId" });
      db.createObjectStore("pending", { keyPath: "eventId" });
    };
    request.onsuccess = () => { request.result.close(); resolve(); };
  }), legacy);
  await page.goto(route);
  await expect(task(page)).toHaveAttribute("data-reasoning-version", "1");
  await expect(task(page)).toHaveAttribute("data-index", "4");
  await expect(choice(page, 1)).toContainText("The last three digits make 832, which divides evenly by 8.");
  await expect(choice(page, 1)).toHaveAttribute("aria-pressed", "true");
  await expect(reason(page, 2)).toContainText("Every thousand divides evenly by 8, so only the last three digits need to be tested.");
  await expect(reason(page, 2)).toHaveAttribute("aria-pressed", "true");
  await changeLanguage(page, "en", "uk");
  await expect(choice(page, 1)).toContainText("Три останні цифри утворюють 832, яке ділиться на 8.");
  await expect(choice(page, 1)).toHaveAttribute("aria-pressed", "true");
  await expect(reason(page, 2)).toHaveAttribute("aria-pressed", "true");
  await check(page);
  await expect(page.locator(".rs-success")).toBeVisible();
  await expect(work(page).locator(".rs-answer strong")).toHaveText("Спосіб 1");
  await expect(work(page)).toContainText("832 = 104 × 8");
  await page.locator("#reason-next").press("Enter");
  await expect(page.locator(".rs-guided")).toBeVisible();
  await expect(work(page)).toContainText("396 − 2 × 2 = 392");
  expect(await readBooks(page)).toMatchObject({ legacy, current: { positions: { method: 5, mistake: 2 } } });
  await page.reload();
  await expect(task(page)).toHaveAttribute("data-reasoning-version", "1");
  await expect(page.locator(".rs-guided")).toBeVisible();
  await page.locator("#reason-prev").press("Enter");
  await expect(page.locator(".rs-success")).toBeVisible();
  await expect(work(page)).toContainText("832 = 104 × 8");
  for (let index = 4; index > 0; index--) await page.locator("#reason-prev").press("Enter");
  await expect(work(page).locator(".rs-answer strong")).toHaveText("Спосіб 2");
  await expect(work(page)).toContainText("2 + 7 + 4 + 5 = 18");
});
