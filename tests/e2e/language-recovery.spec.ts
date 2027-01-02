import { expect, test } from "@playwright/test";

const labels = {
  en: ["English", "Apply", "Math for Kids"],
  uk: ["Українська", "Застосувати", "Математика для дітей"],
  ru: ["Русский", "Применить", "Математика для детей"],
};
const route = "review/C06/";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("math-for-kids.language", "en"));
});

for (const lesson of ["sharing/another-round", "arrays/rows-and-tiles", "digits/adding-digits"]) {
  test("all six switch directions keep the same model on " + lesson, async ({ page }) => {
    await page.goto("learn/" + lesson + "/");
    const lab = page.locator(".division-lab");
    await expect(lab).toBeVisible();
    const path = page.url();
    let current: keyof typeof labels = "en";
    for (const locale of ["uk", "ru", "en", "ru", "uk", "en"] as const) {
      await page.locator("#language").click();
      const picker = page.getByRole("dialog");
      await picker.getByRole("radio", { name: labels[locale][0] }).check();
      await picker.getByRole("button", { name: labels[current][1], exact: true }).click();
      await expect(picker).toBeHidden();
      await expect(page).toHaveURL(path);
      await expect(page).toHaveTitle(new RegExp(labels[locale][2]));
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(lab.getByRole("status")).not.toBeEmpty();
      if (locale !== "en") expect(await lab.ariaSnapshot()).not.toMatch(/\b(Reset|Replay|Compare|Try a fresh card)\b/);
      current = locale;
    }
  });
}

test("a missing reference illustration record leaves an unseen word independent", async ({ page }) => {
  await page.goto(route);
  await page.route("**/steps/sharing-notes.json", intercept => intercept.abort());
  await page.getByRole("textbox").fill("rema");
  await page.getByRole("button", { name: "Look up the word" }).click();
  await page.getByRole("button", { name: "Show the word" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.getByRole("link", { name: "Back to card" }).click();
  await expect(page.getByRole("textbox")).toHaveValue("rema");
  await page.getByRole("textbox").fill("remainder");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByRole("heading", { name: "You got it!", exact: true })).toBeVisible();
});

test("a failed target detail preserves the active edition and the selected entry", async ({ page }) => {
  await page.goto("reference/term/remainder/");
  await expect(page.getByRole("heading", { name: "Remainder" })).toBeVisible();
  await page.route("**/steps/uk-sharing-notes.json", intercept => intercept.abort());
  await page.locator("#language").click();
  await page.getByRole("radio", { name: "Українська" }).check();
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Remainder" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  expect(await page.evaluate(() => localStorage.getItem("math-for-kids.language"))).toBe("en");
});

test("Back dismisses the picker without leaving a draft", async ({ page }) => {
  await page.goto("review/");
  await page.locator("#open-C06").click();
  const field = page.getByRole("textbox");
  await field.fill("rema");
  await page.locator("#language").click();
  await page.getByRole("radio", { name: "Русский" }).check();
  await page.goBack();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(field).toHaveValue("rema");
  await expect(page.locator("#language")).toBeFocused();
});

test("the glossary list protects recent words and requires consent after a clue", async ({ page }) => {
  await page.goto(route);
  await page.getByRole("button", { name: "Get a hint" }).click();
  await expect(page.locator("#clue")).toBeVisible();
  await page.locator("#learn").click();
  await page.locator("#reference").click();
  await expect(page.getByRole("button", { name: "Keep trying" })).toBeVisible();
  expect(await page.getByRole("main").ariaSnapshot()).not.toMatch(/\bremainder\b/i);
  await page.getByRole("button", { name: "Show terms and rules", exact: true }).click();
  await expect(page.locator(".reference-entry")).toHaveCount(15);
  await page.locator("#review").click();
  await page.locator("#open-C11").click();
  await page.getByRole("textbox").fill("factor");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByRole("heading", { name: "You got it with help!" })).toBeVisible();
});

test("the R2 title supplies the word, even when opened from a different card", async ({ page }) => {
  await page.goto("review/C04/");
  await page.getByRole("button", { name: "Get a hint" }).click();
  await page.locator("#see-rule").click();
  await expect(page.getByRole("heading", { name: "The remainder rule" })).toBeVisible();
  await page.locator("#review").click();
  await page.locator("#open-C06").click();
  await page.getByRole("textbox").fill("remainder");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByRole("heading", { name: "You got it with help!" })).toBeVisible();
});
