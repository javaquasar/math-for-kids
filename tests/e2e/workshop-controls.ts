import { expect, type Page } from "@playwright/test";

export const languages = {
  en: { name: "English", apply: "Apply", title: "Divisibility workshop", first: "First missing digit", second: "Second missing digit" },
  uk: { name: "Українська", apply: "Застосувати", title: "Майстерня подільності", first: "Перша пропущена цифра", second: "Друга пропущена цифра" },
  ru: { name: "Русский", apply: "Применить", title: "Мастерская делимости", first: "Первая пропущенная цифра", second: "Вторая пропущенная цифра" },
} as const;
export type Locale = keyof typeof languages;
export const sizes = [[320, 640, 200], [360, 744, 100], [768, 944, 100], [944, 720, 100]] as const;
export const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();

export async function openRegular(page: Page, locale: Locale) {
  await page.addInitScript(active => {
    if (!localStorage.getItem("math-for-kids.language")) localStorage.setItem("math-for-kids.language", active);
  }, locale);
  await page.goto("practice/divisibility/");
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await expect(page.locator("#dv-question")).toBeVisible();
}

export async function openWorkshop(page: Page) {
  await page.locator("#dv-activities").press("Enter");
  await page.locator("#dv-workshop").press("Enter");
  await expect(page.locator("#dw-heading")).toBeVisible();
}

export async function switchLanguage(page: Page, from: Locale, to: Locale) {
  await page.locator("#language").press("Enter");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: languages[to].name, exact: true }).press("Space");
  await dialog.getByRole("button", { name: languages[from].apply, exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", to);
}

export async function getEvidence(page: Page) {
  await ready(page);
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open("math-for-kids");
      open.onupgradeneeded = () => open.transaction?.abort();
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    try {
      return await new Promise<unknown>((resolve, reject) => {
        const tx = db.transaction(["state", "attempts", "pending"]);
        const profile = tx.objectStore("state").get("profile");
        const attempts = tx.objectStore("attempts").getAll();
        const pending = tx.objectStore("pending").getAll();
        tx.oncomplete = () => resolve({ review: profile.result?.review ?? { skills: {}, evidence: {}, cues: {}, cueEvents: {}, events: {}, order: 0, round: null },
          attempts: attempts.result,
          pending: pending.result });
        tx.onabort = () => reject(tx.error);
      });
    } finally {
      db.close();
    }
  });
}

export async function selectTopic(page: Page, id: "d25" | "d26" | "d27" | "d28" | "d29") {
  await page.locator("#dw-topic-" + id).press("Enter");
  await expect(page.locator("#dw-topic-" + id)).toHaveAttribute("aria-pressed", "true");
}

export async function checkLayout(page: Page, ids: string[]) {
  for (const [width, height, size] of sizes) {
    await page.setViewportSize({ width, height });
    const text = await page.addStyleTag({ content: `html { font-size: ${size}% !important; }` });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    for (const id of ids) {
      const box = await page.locator("#" + id).boundingBox();
      expect(box?.width, id).toBeGreaterThanOrEqual(44);
      expect(box?.height, id).toBeGreaterThanOrEqual(44);
    }
    await text.evaluate(style => style.parentNode?.removeChild(style));
  }
}
