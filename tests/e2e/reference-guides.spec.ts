import { expect, test, type Page } from "./english-fixture";
import { correctA } from "./c04-fixture";
import { studySnapshot } from "./workbook-study";
import type { Profile } from "../../src/storage/learner";

const divPath = "reference/divisibility/";
const opsPath = "reference/operations/";
const answerTerms = /\bremainder\b|\bfactor\b|\bdigit sum\b/i;

function field(page: Page) {
  return page.getByRole("textbox", { name: "Your word", exact: true });
}

async function switchLanguage(page: Page, locale: string, apply: string) {
  await page.locator("#language").click();
  const picker = page.getByRole("dialog");
  await picker.getByRole("radio", { name: locale, exact: true }).check();
  await picker.getByRole("button", { name: apply, exact: true }).click();
  await expect(picker).toBeHidden();
}

async function savedReview(page: Page) {
  const [profiles, attempts, pending] = await studySnapshot(page);
  const [profile] = profiles as Profile[];
  return { review: profile.review, attempts, pending };
}

test("both published guides can be opened from Learn and the glossary and return focus", async ({ page, request }) => {
  for (const path of [divPath, opsPath]) expect((await request.get(path)).status()).toBe(200);
  await page.goto("learn/");
  for (const [from, source] of [["Learn", /\/learn\/$/], ["Terms and rules", /\/reference\/$/]] as const) {
    if (from === "Terms and rules") await page.locator("#reference").press("Enter");
    const expectSource = async () => {
      await expect(page).toHaveURL(source);
      await expect(page.getByRole("heading", { name: from, exact: true, level: 1 })).toBeVisible();
    };
    await expectSource();
    for (const [guide, path, title] of [
      ["divisibility", divPath, "Divisibility rules"],
      ["operations", opsPath, "Names of numbers in arithmetic"],
    ]) {
      const link = page.locator("#" + guide + "-guide-link");
      await expect(link).toHaveAttribute("href", "/math-for-kids/" + path);
      await link.press("Enter");
      await expect(page).toHaveURL(new RegExp("/" + path + "$"));
      const heading = page.getByRole("heading", { name: title, exact: true, level: 1 });
      await expect(heading).toBeFocused();
      const back = page.getByRole("link", { name: "Back to " + from, exact: true });
      await back.press("Enter");
      await expectSource();
      await expect(link).toBeFocused();
    }
  }
});

test("divisibility jumps preserve one-step Back to Learn and the opener focus", async ({ page }) => {
  await page.goto("learn/");
  const learnUrl = page.url();
  const opener = page.locator("#divisibility-guide-link");
  await opener.press("Enter");
  await expect(page.locator("#divisibility-guide-title")).toBeFocused();
  const guideUrl = page.url();
  const entries = await page.evaluate(() => history.length);

  const rule = "divisibility-guide-rule-8";
  await page.locator('a[href="#' + rule + '"]').press("Enter");
  await expect(page.locator("#" + rule)).toBeFocused();
  const overview = "divisibility-guide-overview";
  await page.locator('[data-guide-rule="8"] a[href="#' + overview + '"]').press("Enter");
  await expect(page.locator("#" + overview)).toBeFocused();
  const explorer = "divisibility-guide-explorer";
  await page.locator('a[href="#' + explorer + '"]').press("Enter");
  await expect(page.locator("#" + explorer)).toBeFocused();

  await expect(page).toHaveURL(guideUrl);
  expect(await page.evaluate(() => history.length)).toBe(entries);
  await page.locator("#back").press("Enter");
  await expect(page).toHaveURL(learnUrl);
  await expect(opener).toBeFocused();
});

test("the divisibility guide waits for consent and records each word it displays", async ({ page }) => {
  const drafts = [["C06", "rema"], ["C11", "fact"], ["C15", "digi"]];
  for (const [id, draft] of drafts) {
    await page.goto("review/" + id + "/");
    await field(page).fill(draft);
    await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  }
  const before = await savedReview(page);
  await page.locator("#learn").press("Enter");
  const link = page.locator("#divisibility-guide-link");
  await link.press("Enter");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "This will show the words." })).toBeFocused();
  expect(await main.ariaSnapshot()).not.toMatch(answerTerms);
  await expect(page).toHaveTitle("Divisibility rules · Math for Kids");
  await main.getByRole("button", { name: "Keep trying" }).press("Enter");
  await expect(link).toBeFocused();
  expect(await savedReview(page)).toEqual(before);

  const response = await page.goto(divPath);
  expect(response?.status()).toBe(200);
  await main.getByRole("button", { name: "Show the words" }).press("Enter");
  await expect(main.getByRole("heading", { name: "Divisibility rules", level: 1 })).toBeFocused();
  const after = await savedReview(page);
  expect(Object.keys(after.review.cues).sort()).toEqual(["en/C06", "en/C11", "en/C15"]);
  expect(after.review.skills).toEqual(before.review.skills);
  expect(after.attempts).toEqual(before.attempts);
  expect(after.pending).toEqual(before.pending);

  for (const [id, draft] of drafts) {
    await page.goto("review/" + id + "/");
    await expect(field(page)).toHaveValue(draft);
  }
  await field(page).fill("digit sum");
  await page.getByRole("button", { name: "Check", exact: true }).press("Enter");
  await expect(main.getByRole("heading", { name: "You got it with help!", exact: true })).toBeVisible();
});

test("the operations guide protects only the selected panel and rechecks the active language", async ({ page }) => {
  await page.goto("review/C06/");
  await field(page).fill("rema");
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  await page.goto("review/C11/");
  await field(page).fill("fact");
  await switchLanguage(page, "Українська", "Apply");
  await page.getByRole("textbox", { name: "Твоє слово", exact: true }).fill("множ");
  await switchLanguage(page, "English", "Застосувати");
  await expect(field(page)).toHaveValue("fact");
  const before = await savedReview(page);

  await page.goto(opsPath);
  const main = page.getByRole("main");
  await expect(main.getByRole("radio", { name: "Addition", exact: true })).toBeChecked();
  expect(await main.ariaSnapshot()).not.toMatch(answerTerms);
  expect(await savedReview(page)).toEqual(before);

  await main.getByRole("radio", { name: "Multiplication", exact: true }).check();
  expect(await main.ariaSnapshot()).not.toMatch(answerTerms);
  await main.getByRole("button", { name: "Show the word", exact: true }).press("Enter");
  await expect(main.getByRole("button", { name: /first factor/i })).toBeVisible();
  const english = await savedReview(page);
  expect(Object.keys(english.review.cues)).toEqual(["en/C11"]);
  expect(english.attempts).toEqual(before.attempts);

  await switchLanguage(page, "Українська", "Apply");
  await expect(main.getByRole("radio", { name: "Множення", exact: true })).toBeChecked();
  expect(await main.ariaSnapshot()).not.toMatch(/множник|остача|сума цифр/i);
  await main.getByRole("button", { name: "Показати слово", exact: true }).press("Enter");
  const ukrainian = await savedReview(page);
  expect(Object.keys(ukrainian.review.cues).sort()).toEqual(["en/C11", "uk/C11"]);
  expect(ukrainian.review.skills).toEqual(before.review.skills);
  expect(ukrainian.attempts).toEqual(before.attempts);
  expect(ukrainian.pending).toEqual(before.pending);
});

test("only a shown remainder rule assists the pending sharing card", async ({ page }) => {
  await page.goto("review/C04/");
  const choice = page.getByRole("radio", { name: correctA, exact: true });
  await choice.check();
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();

  await page.goto("review/C06/");
  await field(page).fill("rema");
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  const before = await studySnapshot(page);

  await page.locator("#learn").press("Enter");
  const opener = page.locator("#operations-guide-link");
  const division = page.getByRole("radio", { name: "Division", exact: true });
  const rule = page.getByRole("heading", { name: "The remainder rule", exact: true });
  await opener.press("Enter");
  await division.check();
  await expect(rule).toHaveCount(0);
  await page.getByRole("button", { name: "Keep trying" }).press("Enter");
  await expect(opener).toBeFocused();
  expect(await studySnapshot(page)).toEqual(before);

  await opener.press("Enter");
  await division.check();
  await page.getByRole("button", { name: "Show the word", exact: true }).press("Enter");
  await expect(rule).toBeVisible();
  const [, attempts, pending] = await studySnapshot(page);
  expect(attempts).toEqual(before[1]);
  expect(pending).toEqual(before[2]);

  await page.goto("review/C04/");
  await expect(choice).toBeChecked();
  await page.locator("#check").press("Enter");
  await expect(page.getByRole("heading", { name: "You got it with help!", exact: true })).toBeVisible();
});
