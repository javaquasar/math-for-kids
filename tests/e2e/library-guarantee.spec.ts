import { existsSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { ready, switchLanguage, type Locale } from "./workshop-controls";
import { studySnapshot } from "./workbook-study";
import { restartProblem } from "./library-restart-controls";

const route = "practice/library/";
const cases = {
  1: { key: "M068-v1", shapes: 4, limit: 2, avoid: 8, force: 9 },
  2: { key: "M068-v2", shapes: 5, limit: 1, avoid: 5, force: 6 },
} as const;
type Example = keyof typeof cases;
const locales = ["en", "uk", "ru"] as const;
const words = {
  en: { common: [/at least (?:three|3)/iu, /without looking/iu, /(?:don.t|do not|without|keep|leave).*(?:return|put .* back|out of)/iu, /(?:smallest|fewest|minimum)/iu],
    first: [/(?:four|4) (?:different )?shapes/iu, /(?:three|3) .*same shape/iu], second: [/(?:five|5) (?:different )?shapes/iu, /(?:two|2) .*same shape/iu] },
  uk: { common: [/(?:щонайменше|принаймні|не менше).*?(?:три|3)/iu, /навмання|не дивлячись/iu, /не поверта|залиша[єю].*поза/iu, /щонайменше|найменш/iu],
    first: [/(?:чотир\p{L}*|4) (?:різн\p{L}* )?форм/iu, /(?:три|3) .*однакової форми/iu], second: [/(?:п.ят\p{L}*|5) (?:різн\p{L}* )?форм/iu, /(?:дві|2) .*однакової форми/iu] },
  ru: { common: [/(?:хотя бы|как минимум|не менее).*?(?:три|3)/iu, /наугад|не глядя/iu, /не возвраща|оставля.*вне/iu, /минимум|наименьш/iu],
    first: [/(?:четыр\p{L}*|4) (?:разн\p{L}* )?форм/iu, /(?:три|3) .*одинаковой формы/iu], second: [/(?:пят\p{L}*|5) (?:разн\p{L}* )?форм/iu, /(?:две|2) .*одинаковой формы/iu] },
};
const prose = {
  en: {
    1: [/no shape appears three times/iu, /must appear at least three times/iu],
    2: [/all of different shapes/iu, /must appear at least twice/iu],
  },
  uk: {
    1: [/жодна форма не трапиться тричі/iu, /обов’язково трапиться щонайменше тричі/iu],
    2: [/різної форми|різних форм/iu, /обов’язково трапиться щонайменше двічі/iu],
  },
  ru: {
    1: [/ни одна форма не встретится трижды/iu, /встретится не меньше трёх раз/iu],
    2: [/у каждой будет своя форма|все плитки разных форм/iu, /встретится не меньше двух раз/iu],
  },
};

const lib = (page: Page, id: string) => page.locator("#library-" + id);
const variant = (page: Page, id: string) => lib(page, "variant-" + id);
const panel = (page: Page) => lib(page, "variants-panel");
const toggle = (page: Page) => lib(page, "variants-toggle");
const choice = (page: Page, number: Example) => panel(page).locator(`input[name="library-variant"][value="${number}"]`);
const parent = (page: Page, label: string) => page.locator(".library-case").getByRole("button", { name: label, exact: true });
const activate = (item: Locator, touch: boolean) => touch ? item.tap() : item.press("Enter");

async function openCase(page: Page, id: string) {
  await lib(page, "search").fill(id);
  await lib(page, "item-" + id).press("Enter");
  await expect(lib(page, "question")).toContainText(id);
  await expect(lib(page, "question")).toBeFocused();
}

async function enter(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto(route))?.status()).toBe(200);
  await ready(page);
  await openCase(page, "M068");
  await expect(toggle(page)).toHaveCount(0);
}

async function openPanel(page: Page, touch = false) {
  await expect(toggle(page)).toHaveCount(1);
  await activate(toggle(page), touch);
  await expect(panel(page)).toHaveCount(1);
  await expect(toggle(page)).toHaveAttribute("aria-expanded", "true");
  await expect(lib(page, "variants-title")).toBeFocused();
}

async function select(page: Page, number: Example, touch = false) {
  const radio = choice(page, number);
  if (touch) await radio.locator("..").tap();
  else {
    await radio.focus();
    await radio.press("Space");
    await expect(radio).toBeFocused();
  }
  await expect(radio).toBeChecked();
}

async function expectPrompt(page: Page, locale: Locale, selected: Example) {
  const question = variant(page, "question");
  await expect(panel(page).locator("[data-library-variant]")).toHaveCount(1);
  await expect(panel(page).locator("[data-library-variant]")).toHaveAttribute("data-library-variant", cases[selected].key);
  await expect(panel(page).getByRole("img")).toHaveCount(0);
  for (const phrase of [...words[locale].common, ...words[locale][selected === 1 ? "first" : "second"]]) {
    await expect(question).toContainText(phrase);
    expect(await panel(page).ariaSnapshot()).toMatch(phrase);
  }
  expect((await question.innerText()).match(/\b(?:8|9|6|10|11)\b/gu)).toBeNull();
}

async function expectWithheld(page: Page) {
  await expect(variant(page, "solution")).toHaveCount(0);
  const tree = (await panel(page).ariaSnapshot()).replace(/\[level=\d+\]/gu, "")
    .replace(/(^[ \t]*- textbox[^\n]*):\s*"?[-a-z0-9?]+"?$/gimu, "$1");
  const reading = [await panel(page).innerText(), tree].join("\n");
  expect(reading).not.toMatch(/[×=]|\b(?:6|8|9|10|11)\b/u);
}

async function expectSolution(page: Page, locale: Locale, selected: Example, result: "correct" | "revealed") {
  await expect(variant(page, "feedback")).toHaveAttribute("data-result", result);
  await expect(variant(page, "solution-heading")).toBeFocused();
  const { shapes, limit, avoid, force } = cases[selected];
  const proof = variant(page, "solution");
  const witness = new RegExp(`${shapes}\\s*×\\s*${limit}\\s*=\\s*${avoid}`, "u");
  const forcing = new RegExp(`${avoid}\\s*\\+\\s*1\\s*=\\s*${force}`, "u");
  const steps = proof.locator("li");
  await expect(steps).toHaveCount(3);
  await expect(steps.nth(0)).toContainText(prose[locale][selected][0]);
  await expect(steps.nth(1)).toContainText(prose[locale][selected][1]);
  await expect(steps.nth(2)).toContainText(new RegExp(`\\b${force}\\b`, "u"));
  await expect(proof).toContainText(witness);
  await expect(proof).toContainText(forcing);
  const spoken = (await proof.ariaSnapshot()).replace(/\[level=\d+\]/gu, "");
  expect(spoken).toMatch(witness);
  expect(spoken).toMatch(forcing);
  expect(spoken).not.toMatch(selected === 1 ? /\b6\b/u : /\b(?:8|9)\b/u);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

for (const locale of locales) {
  test(`W59 M068 isolates both temporary examples in ${locale}`, async ({ page }) => {
    await enter(page, locale);
    const copy = libraryWords(locale);
    await lib(page, "answer").fill("10");
    await activate(parent(page, copy.check), false);
    await expect(lib(page, "feedback")).toHaveAttribute("data-result", "incorrect");
    await activate(parent(page, copy.hint), false);
    await expect(toggle(page)).toHaveCount(0);
    await expect(lib(page, "answer")).toHaveValue("10");
    const parentQuestion = await page.locator(".library-problem-text").innerText();
    const parentHint = await lib(page, "hint").innerText();
    if (locale === "en") {
      await lib(page, "answer").fill("11");
      await activate(parent(page, copy.check), false);
    } else await activate(parent(page, copy.reveal), false);
    await expect(lib(page, "feedback")).toHaveAttribute("data-result", locale === "en" ? "correct" : "revealed");
    const parentSolution = page.locator(".library-solution > p").first();
    const original = await parentSolution.innerText();
    expect(original).toMatch(/\b10\b.*\b11\b/su);
    const saved = await studySnapshot(page);
    await openPanel(page);
    await page.keyboard.press("Tab");
    await expect(choice(page, 1)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(choice(page, 2)).toBeFocused();
    await expect(choice(page, 2)).toBeChecked();
    await expectPrompt(page, locale, 2);
    await expectWithheld(page);
    await page.keyboard.press("Tab");
    const answer = variant(page, "answer");
    await expect(answer).toBeFocused();
    await expect(answer).toHaveAttribute("aria-describedby", "library-variant-question");
    await activate(variant(page, "check"), false);
    await expect(variant(page, "feedback")).toHaveAttribute("data-result", "blank");
    await answer.fill("5x");
    await activate(variant(page, "check"), false);
    await expect(variant(page, "feedback")).toHaveAttribute("data-result", "invalid");
    for (const wrong of [11, cases[1].force, cases[2].force + 1, cases[2].avoid]) {
      await answer.fill(String(wrong));
      await activate(variant(page, "check"), false);
      await expect(variant(page, "feedback")).toHaveAttribute("data-result", "incorrect");
      await expect(answer).toBeFocused();
      await expectWithheld(page);
    }
    await select(page, 1);
    await expect(answer).toHaveValue("");
    await expectPrompt(page, locale, 1);
    await expectWithheld(page);
    for (const wrong of [11, cases[2].force, cases[1].force + 1, cases[1].avoid]) {
      await answer.fill(String(wrong));
      await activate(variant(page, "check"), false);
      await expect(variant(page, "feedback")).toHaveAttribute("data-result", "incorrect");
      await expectWithheld(page);
    }
    await answer.press("Escape");
    await expect(panel(page)).toHaveCount(0);
    await expect(lib(page, "solution-heading")).toBeFocused();
    await openPanel(page);
    await expect(choice(page, 1)).toBeChecked();
    await expect(answer).toHaveValue(String(cases[1].avoid));
    await answer.fill(String(cases[1].force));
    await activate(variant(page, "check"), false);
    await expectSolution(page, locale, 1, "correct");
    await select(page, 2);
    await expect(answer).toHaveValue(String(cases[2].avoid));
    await expect(variant(page, "feedback")).toHaveAttribute("data-result", "incorrect");
    await expectWithheld(page);
    await activate(variant(page, "reveal"), false);
    await expectSolution(page, locale, 2, "revealed");
    await activate(variant(page, "retry"), false);
    await expect(answer).toBeFocused();
    await expect(answer).toHaveValue("");
    await expectWithheld(page);
    await answer.fill(String(cases[2].force));
    await activate(variant(page, "check"), false);
    await expectSolution(page, locale, 2, "correct");
    await select(page, 1);
    await expect(variant(page, "feedback")).toHaveAttribute("data-result", "correct");
    await expect(variant(page, "solution")).toContainText(/8\s*\+\s*1\s*=\s*9/u);
    await expect(parentSolution).toHaveText(original);
    await expect(page.locator(".library-problem-text")).toHaveText(parentQuestion);
    expect(await studySnapshot(page)).toEqual(saved);
    expect(parentHint.trim()).not.toBe("");
  });
}

test("W59 forgets temporary M068 work across language, reload, case and parent retry", async ({ page }) => {
  await enter(page, "en");
  await lib(page, "answer").fill("10");
  await activate(parent(page, libraryWords("en").hint), false);
  await activate(parent(page, libraryWords("en").reveal), false);
  const saved = await studySnapshot(page);
  await openPanel(page);
  const answer = variant(page, "answer");
  await answer.fill("8");
  await select(page, 2);
  await activate(variant(page, "reveal"), false);
  await expectSolution(page, "en", 2, "revealed");
  expect(await studySnapshot(page)).toEqual(saved);
  await switchLanguage(page, "en", "uk");
  await expect(panel(page)).toHaveCount(0);
  await openPanel(page);
  await expect(choice(page, 1)).toBeChecked();
  await expect(answer).toHaveValue("");
  await select(page, 2);
  await expect(answer).toHaveValue("");
  await expectWithheld(page);
  await answer.fill("5");
  expect((await page.reload())?.status()).toBe(200);
  await ready(page);
  await expect(panel(page)).toHaveCount(0);
  await openPanel(page);
  await select(page, 2);
  await expect(answer).toHaveValue("");
  await answer.fill("5");
  await page.locator(".library-list-return").press("Enter");
  await openCase(page, "M045");
  await expect(toggle(page)).toHaveCount(0);
  await page.locator(".library-list-return").press("Enter");
  await openCase(page, "M068");
  await openPanel(page);
  await select(page, 2);
  await expect(answer).toHaveValue("");
  await answer.fill("5");
  await restartProblem(page, "confirm");
  await expect(toggle(page)).toHaveCount(0);
  await expect(lib(page, "answer")).toHaveValue("");
  await expect(lib(page, "hint")).toHaveCount(0);
  await activate(parent(page, libraryWords("uk").reveal), false);
  await openPanel(page);
  await expect(choice(page, 1)).toBeChecked();
  await expect(answer).toHaveValue("");
  await select(page, 2);
  await expect(answer).toHaveValue("");
  await expectWithheld(page);
});

async function checkNarrowText(section: Locator) {
  const issues = await section.evaluate(async el => {
    await document.fonts.ready;
    const container = el.getBoundingClientRect();
    const failures: string[] = [];
    for (const text of el.querySelectorAll("p, li, legend, h4, h5, h6")) {
      const range = document.createRange();
      range.selectNodeContents(text);
      if ([...range.getClientRects()].some(rect => rect.left < container.left - 1 || rect.right > container.right + 1)) {
        failures.push(text.textContent ?? "");
      }
    }
    return { failures, width: innerWidth, scroll: document.documentElement.scrollWidth };
  });
  expect(issues).toEqual({ failures: [], width: 320, scroll: 320 });
}

test.describe("W59 narrow touch and enlarged text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 680 } });
  for (const locale of locales) {
    test(`M068 prompts and explanations fit at 320px and 200% in ${locale}`, async ({ page }, info) => {
      await enter(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      await activate(parent(page, libraryWords(locale).reveal), true);
      await openPanel(page, true);
      for (const n of [1, 2] as const) {
        await select(page, n, true);
        await expectPrompt(page, locale, n);
        await expectWithheld(page);
        await checkNarrowText(panel(page));
        for (const control of [choice(page, 1).locator(".."), choice(page, 2).locator(".."),
          variant(page, "answer"), variant(page, "check"), variant(page, "reveal"), variant(page, "clear"), lib(page, "variants-close")]) {
          const box = await control.boundingBox();
          expect(box?.width).toBeGreaterThanOrEqual(44);
          expect(box?.height).toBeGreaterThanOrEqual(44);
        }
        await panel(page).screenshot({ path: info.outputPath(`w59-${locale}-v${n}-320-question.png`) });
        await activate(variant(page, "reveal"), true);
        await expectSolution(page, locale, n, "revealed");
        await checkNarrowText(panel(page));
        const retry = await variant(page, "retry").boundingBox();
        expect(retry?.width).toBeGreaterThanOrEqual(44);
        expect(retry?.height).toBeGreaterThanOrEqual(44);
        await panel(page).screenshot({ path: info.outputPath(`w59-${locale}-v${n}-320-solution.png`) });
      }
      await activate(lib(page, "variants-close"), true);
      await expect(panel(page)).toHaveCount(0);
      await expect(lib(page, "solution-heading")).toBeFocused();
    });
  }
});
