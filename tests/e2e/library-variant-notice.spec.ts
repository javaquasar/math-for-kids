import { existsSync } from "node:fs";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { confirmRestart, keepWork, restartButton, restartDialog } from "./library-restart-controls";
import { startLocale } from "./puzzle-controls";
import { studySnapshot } from "./workbook-study";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";

const owners = ["M045", "M068", "M081", "M090"] as const;
type Owner = typeof owners[number];
type Choice = 1 | 2;
const cases = { M045: { base: "2", first: "5" }, M068: { base: "11", first: "9" },
  M081: { base: "170", first: "91" }, M090: { base: "7", first: "6" } };
const editions = ["en", "uk", "ru"] as const;
const following = { en: "uk", uk: "ru", ru: "en" } as const;
const wording = {
  en: { group: "Choose an example", keep: "Both answers stay if you switch examples or close this section.",
    startFresh: "They go away if you leave the problem, reload the page, switch languages, or start this problem over.",
    protected: /\b(?:factors?|multiples?|remainders?|digit sums?|sums? of (?:the )?digits)\b/iu },
  uk: { group: "Обери приклад", keep: "Обидві відповіді залишаться, якщо обрати інший приклад або закрити розділ.",
    startFresh: "Вони зітруться, якщо вийти із задачі, оновити сторінку, змінити мову або почати задачу заново.",
    protected: /(?<!\p{L})(?:множник|кратн|остач)\p{L}*|сум\p{L}* цифр/iu },
  ru: { group: "Выбери пример", keep: "Оба ответа останутся, если выбрать другой пример или закрыть раздел.",
    startFresh: "Они сотрутся, если выйти из задачи, обновить страницу, сменить язык или начать задачу заново.",
    protected: /(?<!\p{L})(?:множител|кратн|остат(?:ок|к))\p{L}*|сумм\p{L}* цифр/iu },
};

const library = (page: Page, id: string) => page.locator("#library-" + id);
const variant = (page: Page, id: string) => library(page, "variant-" + id);
const panel = (page: Page) => library(page, "variants-panel");
const notice = (page: Page) => variant(page, "notice");
const group = (page: Page) => panel(page).locator("fieldset");
const input = (page: Page) => variant(page, "answer");
const radio = (page: Page, position: Choice) => group(page).locator(`input[name="library-variant"][value="${position}"]`);
const parentSolution = (page: Page) => library(page, "solution-heading");
const back = (page: Page) => page.locator(".library-list-return");
const activate = (item: Locator, touch: boolean) => touch ? item.tap() : item.press("Enter");
const normalize = (text: string) => text.replace(/\s+/gu, " ").trim();
const widenText = (page: Page) => page.addStyleTag({ content: "html { font-size: 200% !important; }" });

async function start(page: Page, locale: Locale, touch: boolean) {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  if (touch) {
    await widenText(page);
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
  }
}

async function openParent(page: Page, id: string, touch: boolean) {
  await library(page, "search").fill(id);
  await activate(library(page, "item-" + id), touch);
  await expect(library(page, "question")).toContainText(id);
  await expect(library(page, "question")).toBeFocused();
  await ready(page);
}

async function solveParent(page: Page, locale: Locale, id: Owner, touch: boolean, correctly = false) {
  const copy = libraryWords(locale);
  await expect(notice(page)).toHaveCount(0);
  await expect(library(page, "variants-toggle")).toHaveCount(0);
  const button = (label: string) => page.locator(".library-case").getByRole("button", { name: label, exact: true });
  await library(page, "answer").fill(correctly ? cases[id].base : "60041");
  await activate(button(id === "M068" ? copy.hint : copy.hintLevels[1]), touch);
  await expect(library(page, id === "M068" ? "hint" : "hint-step")).toBeVisible();
  await activate(button(correctly ? copy.check : copy.reveal), touch);
  await expect(parentSolution(page)).toBeFocused();
  await expect(library(page, "feedback")).toHaveAttribute("data-result", correctly ? "correct" : "revealed");
  await expect(notice(page)).toHaveCount(0);
}

async function checkNotice(page: Page, locale: Locale) {
  const copy = wording[locale];
  await expect(notice(page)).toHaveCount(1);
  await expect(notice(page)).toBeVisible();
  await expect(group(page)).toHaveAccessibleName(copy.group);
  await expect(group(page)).toHaveAttribute("aria-describedby", "library-variant-notice");
  await expect(group(page)).toHaveAccessibleDescription(`${copy.keep} ${copy.startFresh}`);
  await expect(notice(page).locator("p")).toHaveText([copy.keep, copy.startFresh]);
  const layout = await group(page).evaluate(fieldset => [...fieldset.children].map(element => ({
    tag: element.tagName, id: element.id, css: element.className,
  })));
  expect(layout[0].tag).toBe("LEGEND");
  expect(layout[1].id).toBe("library-variant-notice");
  expect(layout[2].css).toContain("library-variant-controls");
  const description = normalize(await notice(page).innerText());
  const tree = await group(page).ariaSnapshot();
  const textBeforeChoices = normalize(tree.slice(0, tree.indexOf("radio "))
    .replace(/^\s*-\s*(?:strong|text|paragraph)\s*:?\s*/gmu, "").replace(/"/gu, ""));
  expect(textBeforeChoices).toContain(copy.keep);
  expect(textBeforeChoices).toContain(copy.startFresh);
  expect(description).not.toMatch(/[0-9]/u);
  expect(description).not.toMatch(copy.protected);
  expect(tree.replace(/\[checked\]|Example [12]|Приклад [12]|Пример [12]/gu, "")).not.toMatch(copy.protected);
  await expect(notice(page).locator("a, button, input, [tabindex], [role], [aria-live]")).toHaveCount(0);
  await expect(notice(page)).not.toHaveAttribute("aria-live");
  await expect(notice(page)).not.toHaveAttribute("role");
}

async function openExamples(page: Page, locale: Locale, touch: boolean) {
  await activate(library(page, "variants-toggle"), touch);
  await expect(library(page, "variants-title")).toBeFocused();
  await checkNotice(page, locale);
}

async function changeExample(page: Page, position: Choice, touch: boolean) {
  const selected = radio(page, position);
  if (touch) await selected.locator("..").tap();
  else {
    await selected.press("Space");
    await expect(selected).toBeFocused();
  }
  await expect(selected).toBeChecked();
}

async function expectFresh(page: Page, id: Owner, touch: boolean) {
  await expect(radio(page, 1)).toBeChecked();
  for (const position of [1, 2] as const) {
    if (position === 2) await changeExample(page, position, touch);
    await expect(panel(page).locator("[data-library-variant]")).toHaveAttribute("data-library-variant", `${id}-v${position}`);
    await expect(input(page)).toHaveValue("");
    await expect(variant(page, "solution")).toHaveCount(0);
    await expect(variant(page, "feedback")).toBeEmpty();
  }
}

async function fillBoth(page: Page, first: string, second: string, touch: boolean) {
  await changeExample(page, 1, touch);
  await input(page).fill(first);
  await changeExample(page, 2, touch);
  await input(page).fill(second);
  await changeExample(page, 1, touch);
  await expect(input(page)).toHaveValue(first);
  await changeExample(page, 2, touch);
  await expect(input(page)).toHaveValue(second);
}

async function expectKept(page: Page, first: string, second: string, touch: boolean) {
  await expect(input(page)).toHaveValue(second);
  await changeExample(page, 1, touch);
  await expect(input(page)).toHaveValue(first);
  await changeExample(page, 2, touch);
  await expect(input(page)).toHaveValue(second);
}

async function savedParent(page: Page, id: Owner) {
  const [records] = await studySnapshot(page);
  const profile = (records as { slices?: Record<string, unknown> }[]).find(record => record.slices);
  return profile?.slices?.[`library-v1/case/${id}`];
}

async function assessedEvidence(page: Page) {
  const state = await getEvidence(page) as { attempts: unknown; pending: unknown;
    review: { skills: unknown; evidence: unknown; events: unknown; order: number; round: unknown } };
  const { skills, evidence, events, order, round } = state.review;
  return { attempts: state.attempts, pending: state.pending, skills, evidence, events, order, round };
}

async function original(page: Page, id: Owner, correct: boolean) {
  await expect(library(page, "question")).toContainText(id);
  await expect(parentSolution(page)).toBeVisible();
  await expect(page.locator(".library-help")).toHaveCount(0);
  await expect(library(page, "feedback")).toHaveAttribute("data-result", correct ? "correct" : "revealed");
}

async function confirm(page: Page, action: "keep" | "escape" | "start", touch: boolean) {
  await activate(restartButton(page), touch);
  await expect(restartDialog(page)).toBeVisible();
  await expect(restartDialog(page).locator("[data-work-at-risk='examples']")).toBeVisible();
  await expect(keepWork(page)).toBeFocused();
  if (action === "escape") await page.keyboard.press("Escape");
  else await activate(action === "keep" ? keepWork(page) : confirmRestart(page), touch);
  await expect(restartDialog(page)).toHaveCount(0);
  if (action !== "start") await expect(restartButton(page)).toBeFocused();
  else await expect(library(page, "question")).toBeFocused();
}

async function capture(page: Page, info: TestInfo, file: string, touch: boolean) {
  const measure = (block: ScrollLogicalPosition) => group(page).evaluate(async (field, block) => {
    await document.fonts.ready;
    field.scrollIntoView({ block, behavior: "instant" });
    function bounds(element: Element) {
      const { left, right, top, bottom, width, height } = element.getBoundingClientRect();
      return { left, right, top, bottom, width, height };
    }
    const area = field.querySelector("#library-variant-notice")!;
    const region = bounds(area);
    const lines = [...area.querySelectorAll("p")].flatMap(p => {
      const range = document.createRange();
      range.selectNodeContents(p);
      return [...range.getClientRects()].filter(rect => rect.width > 0);
    });
    const clipped = lines.filter(rect => rect.left < region.left - 1 || rect.right > region.right + 1 ||
      rect.top < region.top - 1 || rect.bottom > region.bottom + 1).length;
    const visibleLines = lines.flatMap((rect, index) => rect.left >= -1 && rect.right <= innerWidth + 1 &&
      rect.top >= -1 && rect.bottom <= innerHeight + 1 ? [index] : []);
    const labelBounds = [...field.querySelectorAll("label")].map(bounds);
    const legend = bounds(field.querySelector("legend")!);
    return { region, lines: lines.length, clipped, visibleLines, labelBounds, legend, offset: scrollY,
      viewport: { width: innerWidth, height: innerHeight }, documentWidth: document.documentElement.scrollWidth,
      textSize: parseFloat(getComputedStyle(document.documentElement).fontSize) };
  }, block);
  const head = await measure(touch ? "start" : "center");
  await page.screenshot({ path: info.outputPath(file + ".png") });
  const foot = touch ? await measure("end") : head;
  if (touch) await page.screenshot({ path: info.outputPath(file + "-choices.png") });
  const visible = new Set([...head.visibleLines, ...foot.visibleLines]);
  await info.attach(file + ".json", { body: JSON.stringify({ head, foot, visible: visible.size }), contentType: "application/json" });
  expect(head.lines).toBeGreaterThanOrEqual(2);
  expect(visible.size).toBe(head.lines);
  for (const dimensions of [head, foot]) {
    expect(dimensions.clipped).toBe(0);
    expect(dimensions.documentWidth).toBe(dimensions.viewport.width);
  }
  if (touch) {
    expect(head.viewport).toEqual({ width: 320, height: 680 });
    expect(head.textSize).toBe(32);
    expect(head.legend.bottom).toBeLessThanOrEqual(head.region.top + 1);
    expect(head.legend.top).toBeGreaterThanOrEqual(-1);
    for (const target of foot.labelBounds) {
      expect(target.width).toBeGreaterThanOrEqual(44);
      expect(target.height).toBeGreaterThanOrEqual(44);
      expect(target.top).toBeGreaterThanOrEqual(foot.region.bottom - 1);
      expect(target.bottom).toBeLessThanOrEqual(foot.viewport.height + 1);
    }
  }
}
test.use({ reducedMotion: "reduce", viewport: { width: 1440, height: 1000 } });
test.skip(!existsSync("content/library.json"), "The optional library is absent.");

for (const locale of editions) for (const id of owners) {
  test(`W64 ${id} notice and both temporary answers agree across every boundary in ${locale}`, async ({ page }, info) => {
    await start(page, locale, false);
    await openParent(page, id, false);
    const correct = id === "M045";
    await solveParent(page, locale, id, false, correct);
    await original(page, id, correct);
    const originalText = await page.locator(".library-solution > p").first().innerText();
    const persisted = await studySnapshot(page);
    const originalDraft = await savedParent(page, id);
    expect(originalDraft).toMatchObject({ value: correct ? cases[id].base : "60041",
      ...(id === "M068" ? { hint: true } : { hintLevel: 1 }) });
    const assessedBefore = await assessedEvidence(page);
    const browserStorage = () => page.evaluate(() => [Object.entries(localStorage).sort(), Object.entries(sessionStorage).sort()]);
    const initialStorage = await browserStorage();
    await openExamples(page, locale, false);
    await expect(input(page)).toHaveValue("");
    if (id === "M068") await capture(page, info, `${locale}-${id}-wide-before`, false);
    await page.keyboard.press("Tab");
    await expect(radio(page, 1)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(radio(page, 2)).toBeChecked();
    await expect(radio(page, 2)).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(input(page)).toBeFocused();

    await expect(input(page)).toHaveAccessibleDescription(normalize(await variant(page, "question").innerText()));
    await fillBoth(page, "64011", "64012", false);
    await activate(variant(page, "check"), false);
    await expect(variant(page, "feedback")).toHaveAttribute("data-result", "incorrect");
    const incorrect = normalize(await variant(page, "feedback").innerText());
    const question = normalize(await variant(page, "question").innerText());
    await expect(input(page)).toHaveAccessibleDescription(`${question} ${incorrect}`);
    await expect(input(page)).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(notice(page)).toHaveCount(0);
    await expect(parentSolution(page)).toBeFocused();
    await openExamples(page, locale, false);
    await expect(radio(page, 2)).toBeChecked();
    await expectKept(page, "64011", "64012", false);
    await expect(variant(page, "feedback")).toHaveAttribute("data-result", "incorrect");

    await changeExample(page, 1, false);
    await activate(variant(page, "clear"), false);
    await expect(input(page)).toBeFocused();
    await expect(input(page)).toHaveValue("");
    await changeExample(page, 2, false);
    await expect(input(page)).toHaveValue("64012");
    await changeExample(page, 1, false);
    await input(page).fill(cases[id].first);
    await activate(variant(page, "check"), false);
    await expect(variant(page, "feedback")).toHaveAttribute("data-result", "correct");
    await expect(variant(page, "solution-heading")).toBeFocused();
    await checkNotice(page, locale);
    await activate(variant(page, "retry"), false);
    await expect(input(page)).toBeFocused();
    await expect(input(page)).toHaveValue("");
    await changeExample(page, 2, false);
    await expect(input(page)).toHaveValue("64012");
    await input(page).fill("64021");
    await activate(variant(page, "reveal"), false);
    await expect(variant(page, "feedback")).toHaveAttribute("data-result", "revealed");
    await expect(variant(page, "solution-heading")).toBeFocused();
    await checkNotice(page, locale);
    if (id === "M068") await capture(page, info, `${locale}-${id}-wide-solution`, false);
    await activate(variant(page, "retry"), false);
    await expect(input(page)).toHaveValue("");

    await fillBoth(page, "64031", "64032", false);
    await activate(library(page, "variants-close"), false);
    await expect(notice(page)).toHaveCount(0);
    await expect(parentSolution(page)).toBeFocused();
    await confirm(page, "keep", false);
    await openExamples(page, locale, false);
    await expectKept(page, "64031", "64032", false);
    expect(await studySnapshot(page)).toEqual(persisted);
    expect(await browserStorage()).toEqual(initialStorage);
    await expect(page.locator(".library-solution > p").first()).toHaveText(originalText);
    await original(page, id, correct);

    for (const action of ["keep", "escape"] as const) {
      await activate(variant(page, "clear"), false);
      await expect(input(page)).toHaveValue("");
      await expect(radio(page, 2)).toBeChecked();
      await activate(library(page, "variants-close"), false);
      await confirm(page, action, false);
      await openExamples(page, locale, false);
      await expect(radio(page, 2)).toBeChecked();
      await expectKept(page, "64031", "", false);
    }

    await fillBoth(page, "64111", "64112", false);
    expect(await studySnapshot(page)).toEqual(persisted);
    await activate(back(page), false);
    await expect(library(page, "search")).toHaveValue(id);
    await expect(library(page, "item-" + id)).toBeFocused();
    await openParent(page, "M102", false);
    await expect(notice(page)).toHaveCount(0);
    await activate(back(page), false);
    await openParent(page, id, false);
    await original(page, id, correct);
    expect(await savedParent(page, id)).toEqual(originalDraft);
    await test.step("Reopening examples adds no recall cues", async () => {
      const before = await getEvidence(page);
      await openExamples(page, locale, false);
      await expectFresh(page, id, false);
      expect(await getEvidence(page)).toEqual(before);
    });

    const beforeReload = await getEvidence(page);
    await fillBoth(page, "64211", "64212", false);
    expect(await getEvidence(page)).toEqual(beforeReload);
    await ready(page);
    expect((await page.reload())?.status()).toBe(200);
    await ready(page);
    await original(page, id, correct);
    expect(await savedParent(page, id)).toEqual(originalDraft);
    await expect(notice(page)).toHaveCount(0);
    await test.step("Reopening examples adds no recall cues", async () => {
      const before = await getEvidence(page);
      await openExamples(page, locale, false);
      await expectFresh(page, id, false);
      expect(await getEvidence(page)).toEqual(before);
    });

    const beforeLanguageChange = await getEvidence(page);
    await fillBoth(page, "64311", "64312", false);
    expect(await getEvidence(page)).toEqual(beforeLanguageChange);
    const nextLocale = following[locale];
    await switchLanguage(page, locale, nextLocale);
    await original(page, id, correct);
    expect(await savedParent(page, id)).toEqual(originalDraft);
    await expect(notice(page)).toHaveCount(0);
    await test.step("Reopening examples adds no recall cues", async () => {
      const before = await getEvidence(page);
      await openExamples(page, nextLocale, false);
      await expectFresh(page, id, false);
      expect(await getEvidence(page)).toEqual(before);
    });
    expect(await assessedEvidence(page)).toEqual(assessedBefore);

    const beforeRestart = await getEvidence(page);
    await fillBoth(page, "64411", "64412", false);
    expect(await getEvidence(page)).toEqual(beforeRestart);
    await confirm(page, "start", false);
    await expect(parentSolution(page)).toHaveCount(0);
    await expect(notice(page)).toHaveCount(0);
    await expect(library(page, "variants-toggle")).toHaveCount(0);
    await expect(library(page, "hint")).toHaveCount(0);
    await expect(library(page, "answer")).toHaveValue("");
    await expect(library(page, "feedback")).toBeEmpty();
    expect(await assessedEvidence(page)).toEqual(assessedBefore);
    await solveParent(page, nextLocale, id, false);
    await test.step("Reopening examples adds no recall cues", async () => {
      const before = await getEvidence(page);
      await openExamples(page, nextLocale, false);
      await expectFresh(page, id, false);
      expect(await getEvidence(page)).toEqual(before);
    });
    await activate(library(page, "variants-close"), false);
    await activate(restartButton(page), false);
    await expect(restartDialog(page)).toHaveCount(0);
    await expect(library(page, "question")).toBeFocused();
    await expect(library(page, "answer")).toHaveValue("");
    await expect(parentSolution(page)).toHaveCount(0);
  });
}

test.describe("W64 notice at 320 CSS px and 200% enlarged text", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 680 } });
  for (const locale of editions) {
    test(`W64 complete notice remains readable and both choices work by touch in ${locale}`, async ({ page }, info) => {
      await start(page, locale, true);
      for (const id of owners) {
        await openParent(page, id, true);
        await solveParent(page, locale, id, true);
        await openExamples(page, locale, true);
        await expectFresh(page, id, true);
        await changeExample(page, 1, true);
        await capture(page, info, `${locale}-${id}-narrow-before`, true);
        await fillBoth(page, "64511", "64512", true);
        await activate(library(page, "variants-close"), true);
        await expect(notice(page)).toHaveCount(0);
        await expect(parentSolution(page)).toBeFocused();
        await openExamples(page, locale, true);
        await expectKept(page, "64511", "64512", true);
        await activate(variant(page, "reveal"), true);
        await expect(variant(page, "solution-heading")).toBeFocused();
        await checkNotice(page, locale);
        if (id === "M068") await capture(page, info, `${locale}-${id}-narrow-solution`, true);
        await activate(library(page, "variants-close"), true);
        await activate(back(page), true);
        await expect(library(page, "search")).toBeVisible();
      }
    });
  }
});
