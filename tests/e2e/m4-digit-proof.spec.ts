import { expect, test, type Page } from "@playwright/test";

const editions = {
  en: { name: "English", change: "Change language, English", apply: "Apply", other: "uk" },
  uk: { name: "Українська", change: "Змінити мову, Українська", apply: "Застосувати", other: "ru" },
  ru: { name: "Русский", change: "Сменить язык, Русский", apply: "Применить", other: "en" },
} as const;
type Locale = keyof typeof editions;

async function change(page: Page, from: Locale, to: Locale) {
  await page.getByRole("button", { name: editions[from].change, exact: true }).press("Enter");
  const chooser = page.getByRole("dialog");
  await chooser.getByRole("radio", { name: editions[to].name, exact: true }).press("Space");
  await chooser.getByRole("button", { name: editions[from].apply, exact: true }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", to);
}

async function history(page: Page) {
  return page.evaluate(() => new Promise<unknown>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onupgradeneeded = () => open.transaction?.abort();
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction(["state", "attempts"]);
      const profile = tx.objectStore("state").get("profile");
      const attempts = tx.objectStore("attempts").count();
      tx.oncomplete = () => {
        db.close();
        const { skills = {}, events = {}, round = null } = profile.result?.review ?? {};
        resolve({ skills, events, round, attempts: attempts.result });
      };
      tx.onabort = () => { db.close(); reject(tx.error); };
    };
  }));
}

test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, timezoneId: "UTC", reducedMotion: "reduce" });

for (const language of ["en", "uk", "ru"] as const) {
  test(`Digits ${language} exchanges tens and hundreds, accounts for zero, and keeps study unscored`, async ({ page }) => {
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), language);
    await page.clock.setFixedTime(new Date("2026-05-01T10:00:00Z"));
    await page.goto("review/C12/");
    await page.locator("#text").fill("5");
    await page.locator("#check").press("Enter");
    await page.locator(".round-actions [role=status]").waitFor();
    const before = await history(page);
    expect(before).toMatchObject({ attempts: 1, round: null });

    await page.goto("learn/digits/adding-digits/");
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    const toggle = page.locator(".contrast-toggle");
    const proofToggle = page.locator("#digit-proof-toggle");
    const openProof = async () => {
      if (!(await proofToggle.isVisible())) await toggle.press("Enter");
      if (await proofToggle.locator("..").getAttribute("open") === null) await proofToggle.press("Enter");
    };
    await openProof();
    const ten = page.locator("#digit-proof-predict-10");
    const hundred = page.locator("#digit-proof-predict-100");
    const show = page.locator("#digit-proof-show");
    await expect(show).toBeDisabled();
    await expect(page.locator("[data-digit-proof-group]")).toHaveCount(0);
    await ten.locator('input[value="0"]').press("Space");
    await expect(show).toBeDisabled();
    await hundred.locator('input[value="1"]').tap();
    await show.press("Enter");
    await expect(page.locator("#digit-proof-exchange")).toBeFocused();
    for (const [value, groups] of [[10, 3], [100, 33]]) {
      const figure = page.locator(`[data-digit-proof-value="${value}"]`);
      await expect(figure.locator("..").locator("p").first()).toHaveText(new RegExp(`\\D+${value}\\D+${value === 10 ? 0 : 1}\\D*$`));
      await expect(figure.locator("[data-digit-proof-group]")).toHaveCount(groups);
      await expect(figure.locator("[data-digit-proof-leftover]")).toHaveCount(1);
      await expect(figure.getByRole("img")).toHaveAccessibleName(new RegExp(`^${groups}\\D+1\\D+$`));
      await expect(figure.locator("..").getByRole("math")).toHaveText(`${value} = ${value - 1} + 1`);
    }
    await page.locator("#digit-proof-strip").press("Enter");
    await expect(page.locator("#digit-proof-proof")).toBeFocused();
    const zero = page.locator('[data-digit-proof-number="102"]');
    const tenMore = page.locator('[data-digit-proof-number="112"]');
    await expect(zero.locator('[data-digit-proof-place="tens"]')).toContainText("0");
    await expect(zero).toHaveAttribute("data-digit-proof-left", "0");
    await expect(zero).toHaveAttribute("data-digit-proof-single-count", "3");
    await expect(tenMore).toHaveAttribute("data-digit-proof-left", "1");
    await expect(tenMore).toHaveAttribute("data-digit-proof-single-count", "4");
    await expect(zero.locator(".digit-proof-equation")).toHaveText("1 + 0 + 2 = 3");
    await expect(tenMore.locator(".digit-proof-equation")).toHaveText("1 + 1 + 2 = 4");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(await history(page)).toEqual(before);

    await proofToggle.press("Enter");
    await expect(page.locator("#digit-proof-proof")).toBeHidden();
    await proofToggle.press("Enter");
    await expect(page.locator("#digit-proof-proof")).toBeVisible();
    await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
    await page.reload();
    await expect(page.locator("#digit-proof-proof")).toBeVisible();

    const other = editions[language].other;
    await change(page, language, other);
    await openProof();
    await expect(show).toBeDisabled();
    await expect(ten.locator("input:checked")).toHaveCount(0);
    await expect(hundred.locator("input:checked")).toHaveCount(0);
    await change(page, other, language);
    await expect(page.locator("#digit-proof-proof")).toBeVisible();
    await page.locator("#digit-proof-reset").press("Enter");
    await expect(page.locator("#digit-proof-prediction")).toBeFocused();
    await expect(show).toBeDisabled();
    expect(await history(page)).toEqual(before);
  });
}
