import { expect, test, type Page } from "@playwright/test";
import { checkLayout, getEvidence, openRegular, openWorkshop, ready, selectTopic, switchLanguage } from "./workshop-controls";

const node = (page: Page, id: string) => page.locator("#dw-" + id);
const press = (page: Page, id: string) => node(page, id).press("Enter");
const worked = (page: Page) => node(page, "worked");
const assertResult = (page: Page, result: string) => expect(node(page, "feedback")).toHaveAttribute("data-result", result);
const directions = ["en", "uk", "en", "ru", "uk", "ru", "en"] as const;
const recall = /\b(?:remainders?|factors?|digit sums?|sums? of (?:the )?digits)\b|остач[а-яіїє]*|множник[а-яіїє]*|сум[а-яіїє]* цифр|остат(?:ок|к[а-я]*)|множител[а-я]*|сумм[а-я]* цифр/i;

async function checkCues(page: Page) {
  const panel = page.locator(".dw");
  expect(await panel.innerText()).not.toMatch(recall);
  expect(await panel.ariaSnapshot()).not.toMatch(recall);
}

test.use({ viewport: { width: 360, height: 744 }, hasTouch: true, reducedMotion: "reduce" });

const labels = { en: "Full trays", uk: "Повних лотків", ru: "Полных лотков" };
async function fillGroup(page: Page, values: readonly string[]) {
  for (const [index, field] of ["groups", "loose", "remove", "add"].entries()) {
    await node(page, field).fill(values[index]);
  }
}

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D27 ${locale} compares tray sizes at the same total and checks a completed grouping`, async ({ page }, testInfo) => {
    await openRegular(page, locale);
    await openWorkshop(page);
    await selectTopic(page, "d27");
    await expect(node(page, "groups")).toHaveAccessibleName(labels[locale]);
    await checkLayout(page, ["dw-groups", "dw-loose", "dw-remove", "dw-add", "dw-explore", "dw-check", "dw-hint", "dw-show"]);
    await page.setViewportSize({ width: 944, height: 720 });
    await page.screenshot({ path: testInfo.outputPath("division-944.png"), fullPage: true });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await node(page, "check").press("Tab");
    await expect(node(page, "hint")).toBeFocused();
    expect(await node(page, "hint").evaluate(el => el.matches(":focus-visible"))).toBe(true);
    await node(page, "hint").tap();
    await expect(worked(page)).toBeHidden();
    expect(await page.locator("[data-case=division-1]").ariaSnapshot()).not.toMatch(/7 × 5|38 − 3|38 \+ 4/);
    await checkCues(page);
    await node(page, "explore").tap();
    for (const [size, trays, outside] of [[6, 6, 2], [8, 4, 6], [7, 5, 3]]) {
      await press(page, "size-" + size);
      const figure = page.locator("#dw-tray-panel figure");
      await expect(figure).toHaveAttribute("data-total", "38");
      await expect(figure).toHaveAttribute("data-size", String(size));
      await expect(figure.locator(".dw-tray")).toHaveCount(trays);
      await expect(figure.locator(".dw-tray i")).toHaveCount(size * trays);
      await expect(figure.locator(".dw-loose i")).toHaveCount(outside);
    }
    await node(page, "explore").tap();
    await fillGroup(page, ["4", "10", "3", "4"]);
    await press(page, "check");
    await assertResult(page, "looseBound");
    await expect(node(page, "loose")).toHaveValue("10");
    await expect(worked(page)).toBeHidden();
    await node(page, "retry").tap();
    await expect(node(page, "question")).toBeFocused();
    await fillGroup(page, ["5", "3", "3", "4"]);
    await press(page, "check");
    await assertResult(page, "right");
    await expect(worked(page)).toContainText("7 × 5 + 3 = 38");
    await expect(worked(page)).toContainText("38 − 3 = 35");
    await expect(worked(page)).toContainText("38 + 4 = 42");
    await checkCues(page);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: testInfo.outputPath("division-320-200.png"), fullPage: true });
  });
}

test("D27 recovers exact-fill and reconstruction drafts without recording progress", async ({ page }) => {
  await openRegular(page, "en");
  const regularQuestion = await page.locator("#dv-question").innerText();
  const before = await getEvidence(page);
  await openWorkshop(page);
  await selectTopic(page, "d27");
  await press(page, "next");
  await fillGroup(page, ["5", "0", "0", ""]);
  await press(page, "check");
  await assertResult(page, "blank");
  await expect(node(page, "add")).toHaveAttribute("aria-invalid", "true");
  for (let index = 1; index < directions.length; index++) {
    await switchLanguage(page, directions[index - 1], directions[index]);
    await expect(page.locator("[data-case=division-2]")).toHaveAttribute("data-phase", "checked");
    await expect(node(page, "loose")).toHaveValue("0");
    await expect(node(page, "add")).toHaveValue("");
  }
  await press(page, "next");
  await expect(node(page, "groups")).toHaveValue("");
  await fillGroup(page, ["0", "6", "6", "2"]);
  await press(page, "check");
  await assertResult(page, "right");
  await press(page, "next");
  await node(page, "total").fill("20");
  await press(page, "check");
  await assertResult(page, "total");
  await press(page, "show");
  await assertResult(page, "worked");
  await expect(worked(page)).toContainText("5 × 4 + 2 = 22");
  await checkCues(page);
  await press(page, "retry");
  await node(page, "total").fill("22");
  await ready(page);
  await page.reload();
  await expect(node(page, "total")).toHaveValue("22");
  await press(page, "check");
  await assertResult(page, "right");
  await press(page, "prev");
  await press(page, "prev");
  await assertResult(page, "blank");
  await expect(node(page, "add")).toHaveValue("");
  await node(page, "add").fill("0");
  await press(page, "check");
  await assertResult(page, "right");
  await press(page, "back");
  await expect(page.locator("#dv-question")).toHaveText(regularQuestion);
  expect(await getEvidence(page)).toEqual(before);
});

const groupingCopy = {
  en: {
    clauses: [/original total each time/, /fewest to remove and the fewest to add/, /no counters stay outside full trays/,
      /change can be 0/, /0 full trays/],
    comparison: (size: number) => `The total stays the same. Use trays of ${size} for your answers above.`,
  },
  uk: {
    clauses: [/Щоразу починай із початкової кількості/, /найменше треба забрати й скільки найменше додати/,
      /поза повними лотками не лишилося фішок/, /забрати або додати 0 фішок/, /Повних лотків може бути 0/],
    comparison: (size: number) => `Загальна кількість фішок та сама. У відповідях вище використовуй лотки по ${size} фішок.`,
  },
  ru: {
    clauses: [/Каждый раз бери исходное количество/, /сколько фишек нужно убрать и сколько добавить/,
      /вне полных лотков не осталось ни одной/, /Оба изменения должны быть наименьшими/,
      /убрать или добавить 0 фишек/, /Полных лотков может быть 0/],
    comparison: (size: number) => `Общее число фишек не меняется. В ответах выше используй лотки по ${size} фишек.`,
  },
};

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D27 ${locale} states the original total, target and zero boundaries for 38, 35 and 6`, async ({ page }) => {
    await openRegular(page, locale);
    await openWorkshop(page);
    await selectTopic(page, "d27");
    const cases = [[38, 7, 6], [35, 7, 5], [6, 8, 5]] as const;
    for (const [index, [total, size, other]] of cases.entries()) {
      if (index > 0) await press(page, "next");
      const puzzle = page.locator(`[data-case=division-${index + 1}]`);
      await expect(node(page, "question")).toContainText(String(total));
      await expect(node(page, "question")).toContainText(String(size));
      for (const clause of groupingCopy[locale].clauses) await expect(puzzle.locator(":scope > p").first()).toContainText(clause);
      const prompt = await node(page, "question").innerText();
      const offered = groupingCopy[locale].comparison(size);
      await node(page, "groups").fill("0");
      await press(page, "explore");
      const panel = node(page, "tray-panel");
      await expect(panel).toBeVisible();
      await expect(panel).toContainText(offered);
      await press(page, "size-" + other);
      await expect(panel).toContainText(offered);
      await expect(panel.locator("figure")).toHaveAttribute("data-total", String(total));
      await expect(panel.locator("figure")).toHaveAttribute("data-size", String(other));
      await expect(node(page, "question")).toHaveText(prompt);
      await expect(node(page, "groups")).toHaveValue("0");
    }
  });
}
