import { expect, test, type Page } from "@playwright/test";
import { heading } from "./c04-fixture";

const orders = {
  C10: ["A", "B", "G", "D", "C", "E", "F", "H", "I", ..."KLMNOP"],
  C13: ["A", "G", "H", "B", "C", "D", "E", "F", "I", "J", ..."KLMNOP"],
  C14: ["A", "B", "D", "C", "E", "F", ..."KLMNOP"],
};
const copy = {
  en: { another: "Try another", correct: "You got it!" },
  uk: { another: "Інший приклад", correct: "Правильно!" },
  ru: { another: "Другой пример", correct: "Верно!" },
};

const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const radio = (page: Page, id: string) => page.locator(`main input[type=radio][value="${id}"]`);

async function locale(page: Page, language: string) {
  await page.addInitScript(active => localStorage.setItem("math-for-kids.language", active), language);
}

test.use({ viewport: { width: 360, height: 744 }, hasTouch: true, reducedMotion: "reduce" });

for (const [card, expected] of Object.entries(orders)) {
  test(`${card} shows the intended fresh v3 order from the normal entry`, async ({ page }) => {
    await locale(page, "en");
    const prompts: string[] = [];
    page.on("request", request => {
      const match = new URL(request.url()).pathname.match(new RegExp(`/steps/${card}-([A-P])-prompt\\.json$`));
      if (match) prompts.push(match[1]);
    });
    await page.goto(`review/${card}/`);
    for (const [index, caseId] of expected.entries()) {
      await expect(page.locator("#check")).toBeEnabled();
      expect(prompts).toEqual(expected.slice(0, index + 1));
      await page.locator("#hint").press("Enter");
      await page.locator("#reveal").press("Enter");
      await expect(heading(page, "Let’s look together")).toBeVisible();
      const another = button(page, "Try another");
      if (caseId !== expected.at(-1)) await another.click();
      else await expect(another).toHaveCount(0);
    }
  });
}

for (const [language, labels] of Object.entries(copy)) {
  test(`C01 moves the loose group without moving the meaning of either response in ${language}`, async ({ page }) => {
    await locale(page, language);
    await page.goto("review/C01/");
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    const loose = page.locator('[data-region="loose"]');
    const plates = page.locator('[data-region="plates"]');
    const responses = page.getByRole("main").getByRole("radio");
    const position = (region: typeof loose) => region.locator("rect").first().getAttribute("y").then(Number);
    for (const i of [0, 1, 2, 3, 4, 5]) {
      await expect(loose).toBeVisible();
      expect(await position(loose) < await position(plates)).toBe([1, 2, 5].includes(i)); // A, B, D, C, E, F
      await expect(responses).toHaveCount(2);
      await expect(radio(page, "loose")).toHaveAccessibleName(/\S/);
      if (i % 2 === 0) await loose.tap();
      else await radio(page, "loose").press("Space");
      await expect(radio(page, "loose")).toBeChecked();
      await expect(loose).toHaveAttribute("data-selected", "true");
      await page.locator("#check").press("Enter");
      await expect(heading(page, labels.correct)).toBeVisible();
      if (i < 5) await button(page, labels.another).click();
    }
  });

  test(`C09 uses the same first number in both claims and still checks the relation in ${language}`, async ({ page }) => {
    await locale(page, language);
    await page.goto("review/C09/");
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    for (const [index, answer] of ["p", "q", "q", "p", "p", "q"].entries()) {
      const responses = page.getByRole("main").getByRole("radio");
      await expect(responses).toHaveCount(2);
      const firstNumbers = await responses.evaluateAll(items => items.map(item =>
        (item as HTMLInputElement).labels?.[0]?.textContent?.match(/\d+/)?.[0]));
      expect(firstNumbers[0]).toBeTruthy();
      expect(firstNumbers[0]).toBe(firstNumbers[1]);
      if (index % 2 === 0) await radio(page, answer).press("Space");
      else await radio(page, answer).tap();
      await expect(radio(page, answer)).toBeChecked();
      await page.locator("#check").press("Enter");
      await expect(heading(page, labels.correct)).toBeVisible();
      if (index < 5) await button(page, labels.another).click();
    }
  });
}
