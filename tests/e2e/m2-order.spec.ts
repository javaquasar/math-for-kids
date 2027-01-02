import { expect, test, type Page } from "@playwright/test";
import { heading } from "./c04-fixture";

const orders = {
  C10: ["A", "B", "G", "D", "C", "E", "F", "H", "I"],
  C13: ["A", "G", "H", "B", "C", "D", "E", "F", "I", "J"],
  C14: ["A", "B", "D", "C", "E", "F"],
};
const copy = {
  en: { another: "Try another", correct: "You got it!", claim: "Which statement is true?" },
  uk: { another: "Інший приклад", correct: "Правильно!", claim: "Яке твердження правильне?" },
  ru: { another: "Другой пример", correct: "Верно!", claim: "Какое утверждение верно?" },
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
      const match = new URL(request.url()).pathname.match(new RegExp(`/steps/${card}-([A-J])-prompt\\.json$`));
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

async function waitForC01Prompt(page: Page, caseId: string) {
  const prompt = page.locator(`main [data-return-scope="C01-${caseId}prompt"]`);
  const error = page.locator("main .picture-error [role=alert]");
  // Wait for this case's verified prompt, whether fetched or served from the in-memory cache.
  await expect(prompt.or(error).first(), `C01 case ${caseId} prompt or load error`).toBeVisible({ timeout: 15_000 });
  if (await error.isVisible()) throw new Error(`C01 case ${caseId} failed to load: ${await error.innerText()}`);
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
    for (const [i, caseId] of ["A", "B", "D", "C", "E", "F"].entries()) {
      await waitForC01Prompt(page, caseId);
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

  test(`W67 C09 shows neutral wording and stable visible and accessible claim order in ${language}`, async ({ page }) => {
    await locale(page, language);
    await page.goto("review/C09/");
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    const main = page.getByRole("main");
    const delivery = [["A", "pq", "p"], ["B", "pq", "q"], ["D", "qp", "q"],
      ["C", "pq", "p"], ["E", "qp", "p"], ["F", "pq", "q"]] as const;
    for (const [index, [caseId, order, answer]] of delivery.entries()) {
      await expect(main.locator(`[data-return-scope="C09-${caseId}prompt"]`)).toBeVisible({ timeout: 15_000 });
      await expect(main.getByRole("heading", { name: labels.claim, exact: true })).toBeVisible();
      const responses = main.getByRole("radio");
      await expect(responses).toHaveCount(2);
      const choices = await responses.evaluateAll(items => items.map(item => {
        const radio = item as HTMLInputElement;
        return { id: radio.value, label: radio.labels?.[0]?.textContent?.trim() ?? "" };
      }));
      expect(choices.map(choice => choice.id).join("")).toBe(order);
      const firstNumbers = choices.map(choice => choice.label.match(/^\d+/)?.[0]);
      expect(firstNumbers[0]).toBeTruthy();
      expect(firstNumbers[0]).toBe(firstNumbers[1]);
      for (const [position, choice] of choices.entries()) {
        await expect(responses.nth(position)).toHaveAccessibleName(choice.label);
      }
      const tree = await main.ariaSnapshot();
      expect(tree).toContain(choices[0].label);
      expect(tree.indexOf(choices[0].label)).toBeLessThan(tree.indexOf(choices[1].label));
      if (index % 2 === 0) await radio(page, answer).press("Space");
      else await radio(page, answer).tap();
      await expect(radio(page, answer)).toBeChecked();
      expect(await responses.evaluateAll(items => items.map(item => (item as HTMLInputElement).value).join(""))).toBe(order);
      await page.locator("#check").press("Enter");
      await expect(heading(page, labels.correct)).toBeVisible();
      if (index < 5) await button(page, labels.another).click();
    }
  });
}
