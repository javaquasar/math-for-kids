import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import type { LibraryEdition, LibraryProblem } from "../../src/content/library";
import { libraryWords } from "../../src/content/library-copy";
import { readLibrary } from "../../src/content/library-publication";
import { startLocale } from "./puzzle-controls";
import { studySnapshot } from "./workbook-study";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const source = readLibrary("content");
const locales = ["en", "uk", "ru"] as const;
const cases = {
  M075: { steps: ["group-stops", "subtract-stops"], finish: "finish-ticket", wrong: "no", correct: "yes" },
  M022: { steps: ["count-ends", "pair-odd-counts"], finish: "finish-network", wrong: "2", correct: "3" },
  M118: { steps: ["compare-draws", "list-once"], finish: "finish-chance", wrong: "39", correct: "40" },
} as const;
type CaseId = keyof typeof cases;
const ids = Object.keys(cases) as CaseId[];
const lib = (page: Page, id: string) => page.locator("#library-" + id);
const worked = (page: Page, id: string) => lib(page, "worked-" + id);
const method = (page: Page, id: string) => lib(page, "method-review-" + id);
const workPanel = (page: Page) => worked(page, "panel");
const methodPanel = (page: Page) => method(page, "panel");
const reflection = (page: Page) => worked(page, "reflection");
const currentCase = (page: Page) => page.locator(".library-case");
const solution = (page: Page) => lib(page, "solution-heading");
const revealed = (page: Page) => workPanel(page).locator("[data-worked-explanation]");
const button = (page: Page, locale: Locale, label: "hint" | "reveal" | "check" | "backToList") =>
  page.getByRole("button", { name: libraryWords(locale)[label], exact: true });
const activate = (loc: Locator, touch = false) => touch ? loc.tap() : loc.press("Enter");
const protectedTerm = { en: /\bremainders?\b/iu, uk: /остач/iu, ru: /остат(?:ок|к)/iu };
const mastery = { en: /(?:proof|argument).{0,14}(?:certified|correct|verified|proved)/iu,
  uk: /(?:доведення|доказ).{0,14}(?:перевірено|зараховано|правильн)/iu,
  ru: /доказательств.{0,14}(?:проверено|засчитано|верно)/iu };

const semanticSteps = {
  M075: {
    en: [/0, 1, 2, 3, 4 and 5.*seven.*two.*(?:share|same)/u, /equal, so they cancel when you subtract/u, /positive multiple of 6.*works for any ticket/u],
    uk: [/0, 1, 2, 3, 4 або 5.*сім.*дві.*(?:однієї|одній)/u, /(?:рівн|однаков).*віднімання.*зника/u, /додатна й кратна 6.*до будь-якого квитка/u],
    ru: [/0, 1, 2, 3, 4 или 5.*семь.*две.*(?:одну|одной)/u, /(?:равн|одинаков).*вычитани.*исчез/u, /положительна и кратна 6.*для любого билета/u],
  },
  M022: {
    en: [/Each path has two ends.*(?:sum|total).*even/u, /odd counts must come in pairs.*nine markers/u, /cannot be less than three.*three separate chains with three markers/u],
    uk: [/стежки два кінці.*сума.*парна/u, /Непарні числа мають утворювати пари.*дев’яти позначок/u, /не може бути менше ніж три.*три окремі ланцюжки/u],
    ru: [/тропинки два конца.*сумма.*чётная/u, /Нечётные числа должны составлять пары.*отметок девять/u, /не может быть меньше трёх.*три отдельные цепочки/u],
  },
  M118: {
    en: [/change from one set of trials to the next.*all equally likely pairs/u, /only with the tiles that come later.*each pair once/u, /15 pairs.*6 ÷ 15 = 40%/u],
    uk: [/серії спроб вона може змінитися.*усіх рівноймовірних пар/u, /лише з тими, що йдуть далі.*один раз/u, /15 пар.*6 ÷ 15 = 40%/u],
    ru: [/серии опытов она может измениться.*всех равновероятных пар/u, /только с теми, которые идут дальше.*один раз/u, /15 пар.*6 ÷ 15 = 40%/u],
  },
};
const checkedText = {
  en: { choice: "Right choice. How can you show it always works?", number: "The number is right. How would you explain it?" },
  uk: { choice: "Вибір правильний. Як це довести?", number: "Число правильне. Як це пояснити?" },
  ru: { choice: "Выбор верный. Как это доказать?", number: "Число верное. Как ты это объяснишь?" },
};
const differentArgument = { en: /a different argument.*covers the whole question/u,
  uk: /по-своєму.*все запитання/u, ru: /по-своему.*весь вопрос/u };

function original(id: CaseId) {
  const match = source?.find(item => item.id === id);
  if (!match) throw new Error("Missing authorised library case " + id);
  return match;
}

async function start(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
}

async function select(page: Page, id: CaseId | "M013" | "M045", touch = false) {
  await lib(page, "search").fill(id);
  await activate(lib(page, "item-" + id), touch);
  await expect(lib(page, "question")).toContainText(id);
}

async function packaged(page: Page, locale: Locale, id: CaseId) {
  const response = await page.request.get("steps/library-" + locale + ".json");
  expect(response.ok()).toBe(true);
  const edition = await response.json() as LibraryEdition;
  const item = edition.problems.find(problem => problem.id === id);
  if (!item?.workedReasoning) throw new Error("Missing W58 plan for " + id + " " + locale);
  expect(item.workedReasoning.steps.map(step => step.key)).toEqual(cases[id].steps);
  expect(item.workedReasoning.final.key).toBe(cases[id].finish);
  return { item, plan: item.workedReasoning };
}

async function notExposed(container: Locator, forbidden: readonly (string | RegExp)[]) {
  const accessible = await container.ariaSnapshot();
  for (const phrase of forbidden) {
    await expect(container).not.toContainText(phrase);
    if (typeof phrase === "string") expect(accessible).not.toContain(phrase);
    else expect(accessible).not.toMatch(phrase);
  }
}

async function gated(page: Page) {
  await expect(solution(page)).toHaveCount(0);
  await expect(method(page, "toggle")).toHaveCount(0);
  await expect(reflection(page)).toHaveCount(0);
}

async function openWorked(page: Page, expectedStep = 0, touch = false) {
  await expect(worked(page, "toggle")).toHaveCount(1);
  await expect(worked(page, "toggle")).toHaveAttribute("aria-expanded", "false");
  await expect(workPanel(page)).toHaveCount(0);
  await activate(worked(page, "toggle"), touch);
  await expect(worked(page, "prediction")).toBeFocused();
  await expect(workPanel(page)).toHaveCount(1);
  await expect(workPanel(page)).toHaveAttribute("data-revealed", String(expectedStep));
  await expect(revealed(page)).toHaveCount(expectedStep);
}

async function showStep(page: Page, n: number, touch = false) {
  await activate(worked(page, "next"), touch);
  await expect(workPanel(page)).toHaveAttribute("data-revealed", String(n));
  await expect(revealed(page)).toHaveCount(n);
  await expect(worked(page, "explanation-" + n)).toBeFocused();
}

async function closeWorked(page: Page, touch = false) {
  if (touch) await activate(worked(page, "close"), true);
  else await worked(page, "back").press("Escape");
  await expect(worked(page, "toggle")).toBeFocused();
  await expect(workPanel(page)).toHaveCount(0);
}

async function input(page: Page, locale: Locale, id: CaseId, isCorrect: boolean) {
  const value = isCorrect ? cases[id].correct : cases[id].wrong;
  if (value === "yes" || value === "no") {
    const field = page.getByRole("radio", { name: libraryWords(locale)[value], exact: true });
    await field.check();
    await expect(field).toBeChecked();
  } else {
    await lib(page, "answer").fill(value);
  }
}

async function assertPaper(page: Page, locale: Locale, id: CaseId, isCorrect = false) {
  const value = isCorrect ? cases[id].correct : cases[id].wrong;
  if (value === "yes" || value === "no") {
    await expect(page.getByRole("radio", { name: libraryWords(locale)[value], exact: true })).toBeChecked();
  } else {
    await expect(lib(page, "answer")).toHaveValue(value);
  }
}

async function singleModel(page: Page, id: CaseId, isOpen: boolean) {
  const name = id === "M022" ? "graph" : id === "M118" ? "probability" : null;
  if (!name) return;
  const toggle = lib(page, name + "-toggle");
  const body = lib(page, name + "-work");
  await expect(toggle).toHaveCount(1);
  await expect(body).toHaveCount(1);
  await expect(toggle).toHaveAttribute("aria-expanded", String(isOpen));
  if (isOpen) await expect(body).toBeVisible();
  else await expect(body).toBeHidden();
}

async function activeModel(page: Page, id: CaseId, populate = false) {
  await singleModel(page, id, !populate);
  if (id === "M022") {
    const model = lib(page, "graph-toggle");
    await expect(model).toBeVisible();
    if (populate) {
      await model.press("Enter");
      await lib(page, "graph-marker-A").press("Enter");
      await lib(page, "graph-marker-B").press("Enter");
    }
    await expect(lib(page, "graph-marker-A")).toHaveAttribute("data-degree", "1");
    await expect(lib(page, "graph-marker-B")).toHaveAttribute("data-degree", "1");
    await expect(lib(page, "graph-feedback")).toBeEmpty();
  }
  if (id === "M118") {
    const model = lib(page, "probability-toggle");
    await expect(model).toBeVisible();
    if (populate) {
      await model.press("Enter");
      await lib(page, "probability-first").selectOption("1-circle");
      await lib(page, "probability-second").selectOption("2-square");
      await lib(page, "probability-add").press("Enter");
      await page.evaluate(() => {
        const nativeRandom = Math.random;
        const values = [0.95, 0.05];
        Math.random = () => {
          const next = values.shift();
          if (!values.length) Math.random = nativeRandom;
          return next ?? 0;
        };
      });
      await lib(page, "probability-draw").press("Enter");
    }
    await expect(lib(page, "probability-tally")).toHaveAttribute("data-total", "1");
    await expect(lib(page, "probability-tally")).toHaveAttribute("data-wins", "1");
    await expect(lib(page, "probability-observed")).toHaveAttribute("data-trials", "1");
    await expect(lib(page, "probability-observed")).toHaveAttribute("data-wins", "1");
    await expect(lib(page, "probability-trial")).toHaveAttribute("data-result", "win");
    await expect(lib(page, "probability-exact")).toBeHidden();
  }
  await singleModel(page, id, true);
}

async function originalFigure(page: Page, locale: Locale, id: CaseId) {
  const alt = original(id)[locale][3];
  if (!alt) return;
  const figure = currentCase(page).getByRole("img", { name: alt, exact: true });
  await expect(figure).toHaveCount(1);
  await expect(figure).toBeVisible();
  await expect(figure.locator("[data-cell]")).toHaveText(["1○", "1△", "1□", "2○", "2△", "2□"]);
}

async function readMethod(page: Page, item: LibraryProblem, locale: Locale, touch = false) {
  if (!item.workedReasoning) throw new Error("Missing W58 reading data");
  const plan = item.workedReasoning;
  await expect(solution(page)).toBeVisible();
  await expect(reflection(page)).toBeVisible();
  await expect(reflection(page)).toContainText(differentArgument[locale]);
  await expect(reflection(page).locator("input,textarea,form,[contenteditable]")).toHaveCount(0);
  await notExposed(reflection(page), [mastery[locale]]);
  await expect(method(page, "toggle")).toHaveAttribute("aria-expanded", "false");
  await expect(methodPanel(page)).toHaveCount(0);
  await activate(method(page, "toggle"), touch);
  await expect(method(page, "heading")).toBeFocused();
  await expect(methodPanel(page).getByRole("listitem")).toHaveCount(1);
  if (item.id === "M075") {
    await expect(methodPanel(page).getByRole("listitem")).toContainText({
      en: /full groups of 6/u, uk: /повн\p{L}* груп\p{L}* по 6/u, ru: /полн\p{L}* групп\p{L}* по 6/u,
    }[locale]);
  }
  for (const n of [2, 3]) {
    await activate(method(page, "next"), touch);
    await expect(method(page, "step-" + n)).toBeFocused();
    await expect(methodPanel(page).getByRole("listitem")).toHaveCount(n);
  }
  await expect(method(page, "next")).toHaveCount(0);
  const id = item.id as CaseId;
  await expect(method(page, "step-3").locator("..")).toContainText(semanticSteps[id][locale][2]);
  await expect(methodPanel(page).locator("input,textarea,form,[contenteditable]")).toHaveCount(0);
  await notExposed(methodPanel(page), [...plan.steps.map(step => step.prompt), plan.final.prompt, mastery[locale]]);
  if (touch) await checkControls(page, [method(page, "close")]);
}

async function checkControls(page: Page, controls: Locator[]) {
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  for (const control of controls) {
    const box = await control.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.x).toBeGreaterThanOrEqual(-1);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(321);
  }
}

async function readablePanel(panel: Locator) {
  await panel.page().evaluate(async () => { await document.fonts.ready; });
  const layouts = await panel.locator("h3,h4,h5,p").evaluateAll(nodes => nodes.map(node => {
    const bounds = node.getBoundingClientRect();
    const box = node.closest(".library-worked-step,.library-worked-pending")?.getBoundingClientRect() ??
      node.closest("section")?.getBoundingClientRect();
    const content = document.createRange();
    content.selectNodeContents(node);
    const contained = !!box && [...content.getClientRects()].every(line =>
      line.left >= box.left - 1 && line.right <= box.right + 1 &&
      line.top >= box.top - 1 && line.bottom <= box.bottom + 1);
    const style = getComputedStyle(node);
    const isHeading = /^H[345]$/u.test(node.tagName);
    const singleLetterFragments = [];
    if (isHeading) {
      const cursor = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
      while (cursor.nextNode()) {
        const child = cursor.currentNode;
        const text = child.textContent ?? "";
        const measured = document.createRange();
        for (const word of text.matchAll(/\p{L}{4,}/gu)) {
          const perLine = new Map<number, string>();
          for (let i = 0; i < word[0].length; i++) {
            measured.setStart(child, word.index + i);
            measured.setEnd(child, word.index + i + 1);
            const rect = measured.getBoundingClientRect();
            const top = Math.round(rect.top);
            perLine.set(top, (perLine.get(top) ?? "") + word[0][i]);
          }
          if (perLine.size > 1 && [...perLine.values()].some(fragment => fragment.length === 1)) {
            singleLetterFragments.push([...perLine.values()].join("/"));
          }
        }
      }
    }
    return { text: node.textContent, width: bounds.width, contained,
      hyphens: style.hyphens, overflowWrap: style.overflowWrap, singleLetterFragments };
  }));
  expect(layouts.length).toBeGreaterThan(0);
  for (const layout of layouts) {
    expect(layout.width, layout.text ?? "").toBeGreaterThan(0);
    expect(layout.contained, layout.text ?? "").toBe(true);
    expect(layout.hyphens, layout.text ?? "").toBe("auto");
    expect(layout.overflowWrap, layout.text ?? "").toBe("break-word");
    expect(layout.singleLetterFragments, layout.text ?? "").toEqual([]);
  }
}

async function shoot(control: Locator, info: TestInfo, name: string) {
  if (process.env.W58_SCREENSHOTS) await info.attach(name, { body: await control.screenshot(), contentType: "image/png" });
}

type AssessmentEvidence = { attempts: unknown[]; pending: unknown[]; review: { skills: unknown } };
async function assessment(page: Page) {
  const { attempts, pending, review } = await getEvidence(page) as AssessmentEvidence;
  return { attempts, pending, skills: review.skills };
}

test.use({ reducedMotion: "reduce" });
test.skip(!source, "The authorised problem library package is optional and its source is absent.");

for (const locale of locales) {
  for (const id of ids) {
    test("W58 " + id + " gates each justification and the solved reading in " + locale, async ({ page }, info) => {
      test.setTimeout(60_000);
      await page.setViewportSize({ width: 1440, height: 1000 });
      await start(page, locale);
      await select(page, id);
      const baseline = await assessment(page);
      const { item, plan } = await packaged(page, locale, id);
      const forecasts = [...plan.steps.map(part => part.prompt), plan.final.prompt];
      const explanations = plan.steps.map(part => part.explanation);
      const undisclosed = [item.solution, semanticSteps[id][locale][2], ...(plan.final.bridge ? [plan.final.bridge] : [])];
      const hidden = [...forecasts, ...explanations, ...undisclosed];
      await originalFigure(page, locale, id);
      await gated(page);
      await notExposed(currentCase(page), hidden);
      await activeModel(page, id, true);
      await input(page, locale, id, false);
      await activate(button(page, locale, "check"));
      await expect(lib(page, "feedback")).toHaveAttribute("data-result", "incorrect");
      await activate(button(page, locale, "hint"));
      await expect(lib(page, "hint")).toHaveText(original(id)[locale][1]);
      await gated(page);
      await notExposed(currentCase(page), undisclosed);
      const saved = await studySnapshot(page);

      await openWorked(page);
      await activeModel(page, id);
      await expect(worked(page, "prompt")).toHaveText(forecasts[0]);
      await notExposed(workPanel(page), [...hidden.slice(1), ...(id === "M075" ? [protectedTerm[locale]] : [])]);
      await expect(workPanel(page).locator("input,textarea,form,[contenteditable]")).toHaveCount(0);
      for (const n of [1, 2]) {
        await showStep(page, n);
        await expect(revealed(page).nth(n - 1)).toHaveAttribute("data-worked-explanation", cases[id].steps[n - 1]);
        await expect(revealed(page).nth(n - 1)).toContainText(explanations[n - 1]);
        await expect(revealed(page).nth(n - 1)).toContainText(semanticSteps[id][locale][n - 1]);
        await expect(worked(page, "prompt")).toHaveText(forecasts[n]);
        await notExposed(workPanel(page), [
          ...forecasts.slice(n + 1), ...explanations.slice(n), ...undisclosed, mastery[locale],
          ...(id === "M075" ? [protectedTerm[locale]] : []), ...(id === "M118" ? [/\b40\s*%/u] : []),
        ]);
        await gated(page);
        await assertPaper(page, locale, id);
        await expect(lib(page, "hint")).toHaveText(original(id)[locale][1]);
        await activeModel(page, id);
        if (n === 1) {
          await activate(worked(page, "back"));
          await expect(lib(page, "question")).toBeFocused();
          await expect(workPanel(page)).toHaveAttribute("data-revealed", "1");
          await closeWorked(page);
          await openWorked(page, 1);
        }
      }
      await expect(worked(page, "next")).toHaveCount(0);
      expect(await studySnapshot(page)).toEqual(saved);
      await shoot(workPanel(page), info, "w58-" + locale + "-" + id + "-leave-conclusion");

      await activate(worked(page, "reveal"));
      await expect(lib(page, "feedback")).toHaveAttribute("data-result", "revealed");
      await expect(solution(page)).toBeFocused();
      await expect(solution(page).locator("..")).toContainText(item.solution);
      const beforeReading = await studySnapshot(page);
      await readMethod(page, item, locale);
      await activeModel(page, id);
      expect(await studySnapshot(page)).toEqual(beforeReading);
      await shoot(methodPanel(page), info, "w58-" + locale + "-" + id + "-method");
      await method(page, "close").press("Escape");
      await expect(method(page, "toggle")).toBeFocused();
      await expect(methodPanel(page)).toHaveCount(0);

      await restartProblem(page, id === "M075" ? "direct" : "confirm");
      await expect(lib(page, "question")).toBeFocused();
      await expect(worked(page, "toggle")).toHaveAttribute("aria-expanded", "false");
      await singleModel(page, id, false);
      await gated(page);
      await input(page, locale, id, true);
      await assertPaper(page, locale, id, true);
      await gated(page);
      await activate(button(page, locale, "check"));
      await expect(lib(page, "feedback")).toHaveAttribute("data-result", "correct");
      await expect(lib(page, "feedback")).toHaveText(checkedText[locale][id === "M075" ? "choice" : "number"]);
      await notExposed(lib(page, "feedback"), [mastery[locale]]);
      await expect(solution(page)).toBeFocused();
      await expect(solution(page).locator("..")).toContainText(item.solution);
      await readMethod(page, item, locale);
      await singleModel(page, id, false);
      await originalFigure(page, locale, id);
      expect(await assessment(page)).toEqual(baseline);
    });
  }
}

test("W58 visit-only walkthrough steps reset through language, reload, case return and restart", async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, "en");
  for (const id of ids) {
    await select(page, id);
    await input(page, "en", id, false);
    await activate(button(page, "en", "check"));
    await activate(button(page, "en", "hint"));
    await activeModel(page, id, true);
    if (id === "M022") await lib(page, "graph-explanation").fill("A first path");
    await openWorked(page);
    await showStep(page, 1);
    await activate(worked(page, "restart"));
    await expect(worked(page, "prediction")).toBeFocused();
    await expect(revealed(page)).toHaveCount(0);
    await singleModel(page, id, true);
    await showStep(page, 1);
    await switchLanguage(page, "en", "uk");
    await openWorked(page);
    await showStep(page, 1);
    await assertPaper(page, "uk", id);
    await expect(lib(page, "hint")).toHaveText(original(id).uk[1]);
    await activeModel(page, id);
    if (id === "M022") await expect(lib(page, "graph-explanation")).toHaveValue("");
    await ready(page);
    expect((await page.reload())?.status()).toBe(200);
    await expect(lib(page, "question")).toContainText(id);
    await openWorked(page);
    await assertPaper(page, "uk", id);
    await switchLanguage(page, "uk", "en");
    await openWorked(page);
    await showStep(page, 1);
    await activate(button(page, "en", "backToList"));
    await select(page, "M013");
    await expect(worked(page, "toggle")).toHaveCount(0);
    await activate(button(page, "en", "backToList"));
    await select(page, id);
    await openWorked(page);
    await assertPaper(page, "en", id);
    await expect(lib(page, "feedback")).toHaveAttribute("data-result", "incorrect");
    await activeModel(page, id);
    if (id === "M022") await expect(lib(page, "graph-explanation")).toHaveValue("A first path");
    await activate(button(page, "en", "backToList"));
  }
});

test("W58 M075 honors C06 consent and does not certify the proof after Yes", async ({ page }) => {
  await startLocale(page, "en");
  await page.goto("review/C06/");
  await page.locator("#text").fill("rem");
  await ready(page);
  await page.goto("practice/library/");
  await select(page, "M075");
  const dialog = page.getByRole("dialog");
  await activate(button(page, "en", "check"));
  await expect(lib(page, "feedback")).toHaveAttribute("data-result", "blank");
  for (const label of ["hint", "reveal"] as const) {
    const opener = button(page, "en", label);
    await activate(opener);
    await expect(dialog).toBeVisible();
    await gated(page);
    await dialog.getByRole("button", { name: "Keep trying", exact: true }).press("Enter");
    await expect(opener).toBeFocused();
    await notExposed(currentCase(page), [protectedTerm.en]);
  }
  await expect(lib(page, "hint")).toHaveCount(0);
  await openWorked(page);
  for (const n of [1, 2]) {
    await showStep(page, n);
    await notExposed(workPanel(page), [protectedTerm.en]);
  }
  const baseline = await assessment(page);
  await activate(worked(page, "reveal"));
  await expect(dialog).toBeVisible();
  await gated(page);
  await dialog.getByRole("button", { name: "Keep trying", exact: true }).press("Enter");
  await expect(dialog).toHaveCount(0);
  await expect(worked(page, "reveal")).toBeFocused();
  await expect(lib(page, "feedback")).toHaveAttribute("data-result", "blank");
  await gated(page);
  await input(page, "en", "M075", true);
  await activate(button(page, "en", "check"));
  await expect(lib(page, "feedback")).toHaveAttribute("data-result", "correct");
  await notExposed(lib(page, "feedback"), [mastery.en]);
  const inlineCancel = page.getByRole("button", { name: "Keep trying", exact: true });
  await expect(inlineCancel).toBeVisible();
  await gated(page);
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(lib(page, "feedback")).toHaveAttribute("data-result", "correct");
  await expect(inlineCancel).toBeVisible();
  await gated(page);
  await activate(inlineCancel);
  await expect(inlineCancel).toHaveCount(0);
  await expect(lib(page, "question")).toBeFocused();
  await gated(page);
  await activate(lib(page, "reopen-solution"));
  await dialog.getByRole("button", { name: "Show the word", exact: true }).press("Enter");
  await expect(solution(page)).toBeFocused();
  const { item } = await packaged(page, "en", "M075");
  await readMethod(page, item, "en");
  expect(await assessment(page)).toEqual(baseline);
});

test("W58 direct reveal and reload show the same reading choices without a walkthrough", async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, "en");
  for (const id of ids) {
    await select(page, id);
    const { item } = await packaged(page, "en", id);
    await expect(worked(page, "toggle")).toHaveAttribute("aria-expanded", "false");
    await activate(button(page, "en", "reveal"));
    await expect(lib(page, "feedback")).toHaveAttribute("data-result", "revealed");
    await expect(solution(page)).toBeFocused();
    await expect(worked(page, "toggle")).toHaveCount(0);
    await ready(page);
    expect((await page.reload())?.status()).toBe(200);
    await expect(lib(page, "question")).toContainText(id);
    await expect(lib(page, "feedback")).toHaveAttribute("data-result", "revealed");
    await readMethod(page, item, "en");
    await activate(button(page, "en", "backToList"));
  }
});

test("W58 M075 returns to its strategy path with the same checked choice and clue", async ({ page }) => {
  await start(page, "en");
  await activate(lib(page, "paths-entry"));
  await activate(lib(page, "path-choice-always"));
  await activate(lib(page, "path-step-M075"));
  await expect(lib(page, "question")).toContainText("M075");
  const place = await lib(page, "path-position").innerText();
  await input(page, "en", "M075", false);
  await activate(button(page, "en", "check"));
  await activate(button(page, "en", "hint"));
  await openWorked(page);
  await showStep(page, 1);
  await activate(lib(page, "path-back"));
  await expect(lib(page, "path-step-M075")).toBeFocused();
  await activate(lib(page, "path-step-M075"));
  await expect(lib(page, "path-position")).toHaveText(place);
  await assertPaper(page, "en", "M075");
  await expect(lib(page, "feedback")).toHaveAttribute("data-result", "incorrect");
  await expect(lib(page, "hint")).toHaveText(original("M075").en[1]);
  await openWorked(page);
});

test("W58 packaged plans belong to exactly six cases in all three language banks", async ({ page }) => {
  await start(page, "en");
  for (const locale of locales) {
    const response = await page.request.get("steps/library-" + locale + ".json");
    expect(response.ok()).toBe(true);
    const edition = await response.json() as LibraryEdition;
    expect(edition.problems).toHaveLength(123);
    expect(edition.problems.filter(item => item.figure)).toHaveLength(37);
    expect(edition.problems.filter(item => item.workedReasoning).map(item => item.id)).toEqual([
      "M022", "M045", "M075", "M081", "M090", "M118",
    ]);
    expect(edition.problems.filter(item => item.hints).map(item => item.id)).toEqual(["M045", "M081", "M090"]);
    expect(edition.problems.filter(item => item.variants).map(item => item.id)).toEqual(["M045", "M068", "M081", "M090"]);
    expect(edition.problems.filter(item => item.firstSteps).map(item => item.id)).toEqual(["M045", "M081", "M090"]);
  }
});

test.describe("W58 emulated touch and text enlargement", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  for (const locale of locales) {
    test("steps and solved methods fit at 320px and 200% in " + locale, async ({ page }, info) => {
      test.setTimeout(60_000);
      await start(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      expect(await page.evaluate(() => innerWidth)).toBe(320);
      for (const id of ids) {
        await select(page, id, true);
        const { item } = await packaged(page, locale, id);
        await gated(page);
        await openWorked(page, 0, true);
        await checkControls(page, [worked(page, "next"), worked(page, "back"), worked(page, "close")]);
        await showStep(page, 1, true);
        await checkControls(page, [worked(page, "next"), worked(page, "restart"), worked(page, "close")]);
        await showStep(page, 2, true);
        await checkControls(page, [worked(page, "reveal"), worked(page, "close")]);
        await gated(page);
        await readablePanel(workPanel(page));
        await shoot(workPanel(page), info, "w58-" + locale + "-" + id + "-320-steps");
        await activate(worked(page, "reveal"), true);
        await expect(solution(page)).toBeFocused();
        await readMethod(page, item, locale, true);
        await readablePanel(methodPanel(page));
        await shoot(methodPanel(page), info, "w58-" + locale + "-" + id + "-320-method");
        await activate(method(page, "close"), true);
        await expect(method(page, "toggle")).toBeFocused();
        await activate(button(page, locale, "backToList"), true);
      }
      await select(page, "M045", true);
      await openWorked(page, 0, true);
      await showStep(page, 1, true);
      await showStep(page, 2, true);
      await readablePanel(workPanel(page));
      await shoot(workPanel(page), info, "w58-" + locale + "-M045-320-legacy-steps");
      await activate(worked(page, "reveal"), true);
      await expect(solution(page)).toBeFocused();
      await activate(method(page, "toggle"), true);
      await expect(method(page, "heading")).toBeFocused();
      for (const n of [2, 3]) {
        await checkControls(page, [method(page, "next"), method(page, "close")]);
        await activate(method(page, "next"), true);
        await expect(method(page, "step-" + n)).toBeFocused();
      }
      await readablePanel(methodPanel(page));
      await shoot(methodPanel(page), info, "w58-" + locale + "-M045-320-legacy-method");
    });
  }
});
