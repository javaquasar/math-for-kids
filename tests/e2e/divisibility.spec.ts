import { expect, test, type Page } from "@playwright/test";

const path = "practice/divisibility/";
const ready = (page: Page) => expect(page.locator('[data-save-state="ready"]')).toBeVisible();

for (const [locale, title, rule, yes, no] of [
  ["en", "Divisibility tests", "The last digit", "Yes", "No"],
  ["uk", "Ознаки подільності", "Остання цифра", "Так", "Ні"],
  ["ru", "Признаки делимости", "Последняя цифра", "Да", "Нет"],
]) {
  test(locale + " opens single-language practice and restores a grouped puzzle", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), locale);
    await page.goto("practice/");
    await page.locator("#divisibility-link").press("Enter");
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(page.locator(".dv-work")).toHaveCount(0);
    const buttons = page.locator(".dv-actions button");
    await buttons.first().click();
    await expect(page.locator(".dv-retry")).toBeVisible();
    await page.getByRole("button", { name: yes, exact: true }).click();
    await buttons.first().click();
    await expect(page.locator(".dv-retry")).toBeVisible();
    await buttons.nth(1).click();
    await expect(page.locator("#dv-hints")).toContainText(rule);
    await page.getByRole("button", { name: no, exact: true }).press("Space");
    await buttons.first().click();
    await expect(page.locator(".dv-ok")).toBeFocused();
    await expect(page.locator(".dv-work")).toContainText("1207");
    const selects = page.locator(".dv-selectors select");
    await selects.first().selectOption("19");
    await selects.last().selectOption("all");
    for (let i = 0; i < 3; i++) await page.locator(".dv-nav button").last().click();
    await expect(page.locator(".dv-slot")).toHaveCount(2);
    await page.locator(".dv-choices button").nth(4).press("Enter");
    await ready(page);
    await page.reload();
    await expect(page.locator(".dv-choices [aria-pressed=true]")).toHaveText("4");
    await buttons.first().click();
    await expect(page.locator(".dv-retry")).toBeVisible();
    await buttons.last().click();
    await expect(page.locator(".dv-work")).toContainText("5232");
    await expect(page.locator(".dv-choices [aria-pressed=true]")).toHaveText("2");
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.locator("#back").click();
    await expect(page.locator("#divisibility-link")).toBeVisible();
  });
}

test("complete sets, one witness and the smallest increase are different checks", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
  await page.goto(path);
  const selects = page.locator(".dv-selectors select");
  const check = page.locator(".dv-actions button").first();
  const choices = page.locator(".dv-choices button");
  await selects.first().selectOption("3");
  await selects.last().selectOption("one");
  const prefix = await page.locator(".dv-numeral").innerText();
  const value = Number(prefix.replace(/\D/g, "")) * 10;
  await choices.nth((3 - value % 3) % 3).click();
  await check.click();
  await expect(page.locator(".dv-ok")).toBeVisible();
  await selects.last().selectOption("pick");
  const values = (await choices.allTextContents()).map(Number);
  const valid = values.filter(n => n % 3 === 0);
  await choices.nth(values.indexOf(valid[0])).click();
  await check.click();
  await expect(page.locator(".dv-retry")).toContainText("What else");
  await choices.nth(values.indexOf(valid[1])).click();
  await check.click();
  await expect(page.locator(".dv-line")).toHaveCount(4);
  await selects.last().selectOption("add");
  const input = page.locator(".dv-add input");
  await input.fill("-1");
  await input.press("Enter");
  await expect(page.locator(".dv-retry")).toContainText("whole number");
  await input.fill("4");
  await check.click();
  await expect(page.locator(".dv-retry")).toBeVisible();
  await input.fill("1");
  await input.press("Enter");
  await expect(page.locator(".dv-ok")).toBeVisible();
  await page.locator(".dv-nav button").last().click();
  await input.fill("0");
  await check.click();
  await expect(page.locator(".dv-ok")).toBeVisible();
  await ready(page);
  const attempts = await page.evaluate(() => new Promise<number>((resolve, reject) => {
    const db = indexedDB.open("math-for-kids");
    db.onsuccess = () => {
      const count = db.result.transaction("attempts").objectStore("attempts").count();
      count.onsuccess = () => { resolve(count.result); db.result.close(); };
      count.onerror = () => reject(count.error);
    };
    db.onerror = () => reject(db.error);
  }));
  expect(attempts).toBe(0);
});

test("Digits links to the practice route and reload preserves a revealed solution", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
  await page.goto("learn/digits/adding-digits/");
  await page.locator("#divisibility-link").click();
  await expect(page).toHaveURL(/\/practice\/divisibility\/$/);
  await page.locator(".dv-selectors select").first().selectOption("14");
  await page.getByRole("button", { name: "Show the solution" }).click();
  await expect(page.locator(".dv-work")).toContainText("× 7");
  await ready(page);
  await page.reload();
  await expect(page.locator(".dv-work")).toContainText("× 7");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator(".dv-work, .dv-retry")).toHaveCount(0);
  await page.locator("#back").click();
  await expect(page).toHaveURL(/\/learn\/digits\/adding-digits\/$/);
});
