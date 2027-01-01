import { existsSync } from "node:fs";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { confirmRestart, keepWork, restartButton, restartDialog, restartProblem } from "./library-restart-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { studySnapshot } from "./workbook-study";

const L = (page: Page, name: string) => page.locator("#library-" + name);
const graph = (page: Page, id: string) => L(page, "graph-" + id);
const chance = (page: Page, id: string) => L(page, "probability-" + id);
const edit = (page: Page) => L(page, "edit-answer");
const answer = (page: Page) => L(page, "answer");
const solution = (page: Page) => L(page, "solution-heading");
const trigger = (page: Page, locale: Locale, action: "check" | "hint" | "reveal") =>
  page.locator(".library-case").getByRole("button", { name: libraryWords(locale)[action], exact: true });
const activate = (loc: Locator, touch = false) => touch ? loc.tap() : loc.press("Enter");
const labels = {
  en: { edit: "Edit my answer", restart: "Start this problem over", title: "What will be lost?", keep: "Keep my work",
    graph: [/draw|path/iu, /notes?/iu, /every language|all languages/iu], chance: [/prediction/iu, /draw|trial/iu, /pair/iu], temporary: /example/iu },
  uk: { edit: "Змінити відповідь", restart: "Почати задачу заново", title: "Що зітреться?", keep: "Залишити мою роботу",
    graph: [/малюн|стеж/iu, /нотат|пояснен/iu, /(?:у|в)сіма мовами|в усіх мовах|кожною мовою/iu], chance: [/прогноз/iu, /витяг|спроб|випроб/iu, /пар/iu], temporary: /приклад/iu },
  ru: { edit: "Исправить ответ", restart: "Начать задачу заново", title: "Что сотрётся?", keep: "Оставить мою работу",
    graph: [/рисун|троп/iu, /замет|объяснен/iu, /на всех языках|на каждом языке/iu], chance: [/прогноз/iu, /вытяг|проб|испыт|попыт/iu, /пар/iu], temporary: /пример/iu },
};
const locales = ["en", "uk", "ru"] as const;
const note = "TEST-PRIVATE-61";
const edges = ["AB", "AC", "BC", "DE", "FG", "HI"];
const edgeList = (page: Page) => graph(page, "edges").locator("li");
const pairs = (page: Page) => chance(page, "pairs").locator("li[data-first][data-second]");

async function selectCase(page: Page, id: string, touch = false) {
  await L(page, "search").fill(id);
  await activate(L(page, "item-" + id), touch);
  await expect(L(page, "question")).toContainText(id);
  await ready(page);
}
async function start(page: Page, locale: Locale, id: string, touch = false) {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  if (touch) {
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");
  }
  await selectCase(page, id, touch);
}
async function fillGraph(page: Page, touch: boolean) {
  await activate(graph(page, "toggle"), touch);
  for (const [a, b] of edges) {
    await activate(graph(page, "marker-" + a), touch);
    await activate(graph(page, "marker-" + b), touch);
  }
  await graph(page, "explanation").fill(note);
  await activate(graph(page, "check"), touch);
  await expect(graph(page, "feedback")).toHaveAttribute("data-result", "minimum");
}
async function fillChance(page: Page, touch: boolean) {
  await activate(chance(page, "toggle"), touch);
  await chance(page, "prediction").fill("30");
  await activate(chance(page, "save-prediction"), touch);
  await page.evaluate(() => {
    const values = [0.05, 0.05, 0.05, 0.7];
    const random = Math.random;
    Math.random = () => {
      const next = values.shift();
      if (!values.length) Math.random = random;
      if (next === undefined) throw new Error("Too many test random calls");
      return next;
    };
  });
  await activate(chance(page, "draw"), touch);
  await activate(chance(page, "draw"), touch);
  for (const [one, two] of [["1-circle", "1-triangle"], ["1-circle", "2-square"]]) {
    await chance(page, "first").selectOption(one);
    await chance(page, "second").selectOption(two);
    await activate(chance(page, "add"), touch);
  }
  await activate(chance(page, "check"), touch);
  await expect(chance(page, "pair-status")).toHaveAttribute("data-result", "incomplete");
}
async function retained(page: Page, id: string) {
  if (id === "M022") {
    await expect(edgeList(page)).toHaveCount(6);
    await expect(graph(page, "explanation")).toHaveValue(note);
    await expect(graph(page, "feedback")).toHaveAttribute("data-result", "minimum");
    await expect(graph(page, "undo")).toBeEnabled();
  } else {
    await expect(chance(page, "prediction-status")).toHaveAttribute("data-prediction", "30");
    await expect(chance(page, "observed")).toHaveAttribute("data-trials", "2");
    await expect(chance(page, "observed")).toHaveAttribute("data-wins", "1");
    await expect(pairs(page)).toHaveCount(2);
    await expect(chance(page, "pair-status")).toHaveAttribute("data-result", "incomplete");
    await expect(chance(page, "undo")).toBeEnabled();
  }
}
async function ask(page: Page, locale: Locale, wording: readonly RegExp[], touch = false) {
  const anticipated = labels[locale];
  await expect(restartButton(page)).toHaveAccessibleName(anticipated.restart);
  await activate(restartButton(page), touch);
  const dialog = restartDialog(page);
  await expect(dialog).toHaveAccessibleName(anticipated.title);
  await expect(keepWork(page)).toHaveAccessibleName(anticipated.keep);
  await expect(keepWork(page)).toBeFocused();
  await expect(confirmRestart(page)).toHaveAccessibleName(anticipated.restart);
  for (const phrase of wording) await expect(dialog).toHaveAccessibleDescription(phrase);
  await expect(dialog).not.toContainText(note);
  expect(await dialog.ariaSnapshot()).not.toContain(note);
}
async function namedWork(page: Page, expected: readonly string[]) {
  const values = await restartDialog(page).locator("[data-work-at-risk]").evaluateAll(items =>
    items.map(item => item.getAttribute("data-work-at-risk")).sort());
  expect(values).toEqual([...expected].sort());
}

async function cancel(page: Page, method: "keep" | "escape" | "touch") {
  if (method === "escape") await page.keyboard.press("Escape");
  else await activate(keepWork(page), method === "touch");
  await expect(restartDialog(page)).toHaveCount(0);
  await expect(restartButton(page)).toBeFocused();
}
async function blank(page: Page, id: string) {
  await expect(answer(page)).toHaveValue("");
  await expect(L(page, "feedback")).toBeEmpty();
  await expect(L(page, "hint")).toHaveCount(0);
  await expect(solution(page)).toHaveCount(0);
  const toggle = id === "M022" ? graph(page, "toggle") : chance(page, "toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await activate(toggle);
  if (id === "M022") {
    await expect(edgeList(page)).toHaveCount(0);
    await expect(graph(page, "explanation")).toHaveValue("");
    await expect(graph(page, "undo")).toHaveAttribute("aria-disabled", "true");
  } else {
    await expect(chance(page, "prediction")).toHaveValue("");
    await expect(chance(page, "observed")).toHaveAttribute("data-trials", "0");
    await expect(pairs(page)).toHaveCount(0);
    await expect(chance(page, "undo")).toHaveAttribute("aria-disabled", "true");
  }
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The optional problem library is absent.");

for (const locale of locales) {
  for (const id of ["M022", "M118"] as const) {
    test(`W61 ${id} edit, preserve and explicitly restart in ${locale}`, async ({ page }) => {
      await start(page, locale, id);
      const assessment = await getEvidence(page);
      if (id === "M022") await fillGraph(page, false);
      else await fillChance(page, false);
      const original = id === "M022" ? "4" : "41";
      await answer(page).fill(original);
      await activate(trigger(page, locale, "check"));
      await expect(L(page, "feedback")).toHaveAttribute("data-result", "incorrect");
      await activate(trigger(page, locale, "hint"));
      const hint = await L(page, "hint").innerText();
      const baseline = await studySnapshot(page);
      await expect(edit(page)).toHaveAccessibleName(labels[locale].edit);
      await edit(page).focus();
      await page.keyboard.press("Tab");
      await expect(restartButton(page)).toBeFocused();
      await activate(edit(page));
      await expect(answer(page)).toBeFocused();
      await expect(answer(page)).toHaveValue(original);
      await expect(L(page, "feedback")).toHaveAttribute("data-result", "incorrect");
      await expect(L(page, "hint")).toHaveText(hint);
      await retained(page, id);
      expect(await studySnapshot(page)).toEqual(baseline);
      const wording = id === "M022" ? labels[locale].graph : labels[locale].chance;
      await ask(page, locale, wording);
      await namedWork(page, id === "M022" ? ["graph", "notes"] : ["prediction", "draws", "pairs"]);
      for (let n = 0; n < 3 && !await confirmRestart(page).evaluate(el => el === document.activeElement); n++) {
        await page.keyboard.press("Shift+Tab");
        expect(await restartDialog(page).evaluate(el => el.contains(document.activeElement))).toBe(true);
      }
      await expect(confirmRestart(page)).toBeFocused();
      for (let n = 0; n < 3 && !await keepWork(page).evaluate(el => el === document.activeElement); n++) {
        await page.keyboard.press("Tab");
        expect(await restartDialog(page).evaluate(el => el.contains(document.activeElement))).toBe(true);
      }
      await expect(keepWork(page)).toBeFocused();
      await cancel(page, "keep");
      expect(await studySnapshot(page)).toEqual(baseline);
      await ask(page, locale, wording);
      await cancel(page, "escape");
      expect(await studySnapshot(page)).toEqual(baseline);
      await answer(page).fill(id === "M022" ? "3" : "40");
      await activate(trigger(page, locale, "check"));
      await expect(solution(page)).toBeFocused();
      await expect(edit(page)).toHaveCount(0);
      await retained(page, id);
      const tool = id === "M022" ? graph(page, "toggle") : chance(page, "toggle");
      await activate(tool);
      await expect(tool).toHaveAttribute("aria-expanded", "false");
      const closed = await studySnapshot(page);
      await ask(page, locale, wording);
      await cancel(page, "escape");
      await expect(tool).toHaveAttribute("aria-expanded", "false");
      await expect(solution(page)).toBeVisible();
      expect(await studySnapshot(page)).toEqual(closed);
      await ask(page, locale, wording);
      await activate(confirmRestart(page));
      await expect(L(page, "question")).toBeFocused();
      await ready(page);
      expect((await page.reload())?.status()).toBe(200);
      await ready(page);
      await expect(L(page, "question")).toContainText(id);
      await blank(page, id);
      expect(await getEvidence(page)).toEqual(assessment);
    });
  }
}

test("W61 focuses the checked No without editing or exposing the M075 answer", async ({ page }) => {
  await start(page, "en", "M075");
  const no = L(page, "answer-no");
  await no.press("Space");
  await activate(trigger(page, "en", "check"));
  await activate(trigger(page, "en", "hint"));
  await activate(L(page, "worked-toggle"));
  await activate(L(page, "worked-next"));
  await expect(L(page, "worked-panel")).toHaveAttribute("data-revealed", "1");
  const saved = await studySnapshot(page);
  await activate(edit(page));
  await expect(no).toBeFocused();
  await expect(no).toBeChecked();
  await expect(L(page, "feedback")).toHaveAttribute("data-result", "incorrect");
  await expect(L(page, "hint")).toBeVisible();
  await expect(L(page, "worked-panel")).toHaveAttribute("data-revealed", "1");
  await expect(solution(page)).toHaveCount(0);
  expect(await studySnapshot(page)).toEqual(saved);
  await restartProblem(page, "direct");
  await expect(L(page, "answer-yes")).toBeFocused();
  await expect(no).not.toBeChecked();
  await expect(L(page, "hint")).toHaveCount(0);
  await expect(L(page, "worked-toggle")).toHaveAttribute("aria-expanded", "false");
});

test("W61 warns only for actual graph work and protects notes from another edition", async ({ page }) => {
  await start(page, "en", "M022");
  await activate(graph(page, "toggle"));
  await activate(graph(page, "check"));
  await expect(graph(page, "feedback")).toHaveAttribute("data-result", "isolated");
  await answer(page).fill("4");
  await activate(trigger(page, "en", "check"));
  await restartProblem(page, "direct");
  await expect(answer(page)).toBeFocused();
  await activate(graph(page, "toggle"));
  await graph(page, "explanation").fill(note);
  await activate(graph(page, "toggle"));
  await switchLanguage(page, "en", "uk");
  await activate(graph(page, "toggle"));
  await expect(graph(page, "explanation")).toHaveValue("");
  await expect(edgeList(page)).toHaveCount(0);
  await activate(graph(page, "toggle"));
  await answer(page).fill("4");
  await activate(trigger(page, "uk", "check"));
  const baseline = await studySnapshot(page);
  await ask(page, "uk", labels.uk.graph.slice(1));
  await namedWork(page, ["notes"]);
  await cancel(page, "escape");
  expect(await studySnapshot(page)).toEqual(baseline);
  await ask(page, "uk", labels.uk.graph.slice(1));
  await activate(confirmRestart(page));
  await expect(answer(page)).toBeFocused();
  await ready(page);
  await switchLanguage(page, "uk", "en");
  await blank(page, "M022");
});

for (const boundary of ["text", "zero", "one tile", "undo only"] as const) {
  test(`W61 protects probability ${boundary} in isolation`, async ({ page }) => {
    await start(page, "en", "M118");
    await activate(chance(page, "toggle"));
    if (boundary === "text") await chance(page, "prediction").fill("3");
    else if (boundary === "zero") {
      await chance(page, "prediction").fill("0");
      await activate(chance(page, "save-prediction"));
      await expect(chance(page, "prediction-status")).toHaveAttribute("data-prediction", "0");
    } else {
      await chance(page, "first").selectOption("1-circle");
      if (boundary === "undo only") {
        await activate(chance(page, "reset"));
        await expect(chance(page, "first")).toHaveValue("");
        await expect(chance(page, "prediction")).toHaveValue("");
        await expect(chance(page, "observed")).toHaveAttribute("data-trials", "0");
        await expect(pairs(page)).toHaveCount(0);
        await expect(chance(page, "undo")).toBeEnabled();
      }
    }
    await activate(chance(page, "toggle"));
    await answer(page).fill("41");
    await activate(trigger(page, "en", "check"));
    const stored = await studySnapshot(page);
    const work = boundary === "text" || boundary === "zero" ? labels.en.chance[0] : labels.en.chance[2];
    await ask(page, "en", [work]);
    await namedWork(page, [boundary === "text" || boundary === "zero" ? "prediction" : "pairs"]);
    await cancel(page, "keep");
    expect(await studySnapshot(page)).toEqual(stored);
    await ask(page, "en", [work]);
    await activate(confirmRestart(page));
    await expect(answer(page)).toBeFocused();
    await ready(page);
    await blank(page, "M118");
  });
}

for (const locale of locales) {
  test(`W61 M068 protects an answer hidden by a temporary example switch in ${locale}`, async ({ page }) => {
    await start(page, locale, "M068");
    await activate(trigger(page, locale, "reveal"));
    await activate(L(page, "variants-toggle"));
    const choices = L(page, "variants-panel").getByRole("radio");
    const input = L(page, "variant-answer");
    await input.fill("8");
    await choices.nth(1).press("Space");
    await input.fill("5");
    await activate(L(page, "variant-reveal"));
    await activate(L(page, "variant-retry"));
    await expect(input).toHaveValue("");
    await activate(L(page, "variants-close"));
    const stored = await studySnapshot(page);
    await ask(page, locale, [labels[locale].temporary]);
    await namedWork(page, ["examples"]);
    await cancel(page, "keep");
    expect(await studySnapshot(page)).toEqual(stored);
    await expect(L(page, "variants-panel")).toHaveCount(0);
    await activate(L(page, "variants-toggle"));
    await expect(choices.nth(1)).toBeChecked();
    await expect(input).toHaveValue("");
    await choices.nth(0).press("Space");
    await expect(input).toHaveValue("8");
    await activate(L(page, "variants-close"));
    await ask(page, locale, [labels[locale].temporary]);
    await activate(confirmRestart(page));
    await expect(L(page, "question")).toBeFocused();
    await activate(trigger(page, locale, "reveal"));
    await activate(L(page, "variants-toggle"));
    await expect(choices.nth(0)).toBeChecked();
    await expect(input).toHaveValue("");
    await choices.nth(1).press("Space");
    await expect(input).toHaveValue("");
    await activate(L(page, "variants-close"));
    await restartProblem(page, "direct");
    await expect(L(page, "question")).toBeFocused();
  });
}

test("W61 a pending restart does not follow a problem to a new route or visit", async ({ page }) => {
  await start(page, "en", "M022");
  await activate(graph(page, "toggle"));
  await graph(page, "explanation").fill(note);
  await answer(page).fill("4");
  await activate(trigger(page, "en", "check"));
  const stored = await studySnapshot(page);
  await ask(page, "en", labels.en.graph.slice(1));
  expect((await page.reload())?.status()).toBe(200);
  await ready(page);
  await expect(restartDialog(page)).toHaveCount(0);
  await expect(answer(page)).toHaveValue("4");
  await expect(graph(page, "explanation")).toHaveValue(note);
  expect(await studySnapshot(page)).toEqual(stored);
  await page.locator(".library-list-return").press("Enter");
  await selectCase(page, "M118");
  await expect(restartDialog(page)).toHaveCount(0);
  await answer(page).fill("41");
  await activate(trigger(page, "en", "check"));
  await restartProblem(page, "direct");
  await page.locator(".library-list-return").press("Enter");
  await selectCase(page, "M022");
  await expect(answer(page)).toHaveValue("4");
  await expect(graph(page, "explanation")).toHaveValue(note);
});

async function measureDialog(page: Page, info: TestInfo, filename: string) {
  const dialog = restartDialog(page);
  await page.evaluate(async () => { await document.fonts.ready; });
  for (const target of [keepWork(page), confirmRestart(page)]) {
    const box = await target.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.x).toBeGreaterThanOrEqual(0);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
  }
  const bounds = await dialog.evaluate(el => {
    const box = el.getBoundingClientRect();
    const text = [...el.querySelectorAll("h2,p,button")].flatMap(element => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return [...range.getClientRects()].filter(rect => rect.left < box.left - 1 || rect.right > box.right + 1);
    });
    const description = el.querySelector(".wb-dialog-description");
    const workItems = [...(description?.querySelectorAll("[data-work-at-risk]") ?? [])];
    const first = workItems[0]?.firstChild;
    const range = document.createRange();
    if (first?.textContent) {
      range.setStart(first, 0);
      range.setEnd(first, 1);
    }
    const line = range.getBoundingClientRect();
    const descBox = description?.getBoundingClientRect();
    const keep = el.querySelector("#library-restart-keep")?.getBoundingClientRect();
    const visibleWork = workItems.filter(item => {
      const box = item.getBoundingClientRect();
      return descBox && box.top >= Math.max(0, descBox.top) - 1 && box.bottom <= Math.min(innerHeight, descBox.bottom) + 1;
    }).map(item => item.getAttribute("data-work-at-risk"));
    return {
      width: innerWidth, height: innerHeight, firstWork: workItems[0]?.getAttribute("data-work-at-risk"), visibleWork, excess: text.length, pageWidth: document.documentElement.scrollWidth,
      descriptionHeight: description?.clientHeight ?? 0, textHeight: description?.scrollHeight ?? 0, lineHeight: line.height,
      startsVisible: !!descBox && line.height > 0 && line.top >= Math.max(0, descBox.top) - 1 &&
        line.bottom <= Math.min(innerHeight, descBox.bottom) + 1,
      keepVisible: !!keep && keep.top >= 0 && keep.bottom <= innerHeight,
    };
  });
  await info.attach(filename.replace(".png", ".json"), { body: JSON.stringify(bounds), contentType: "application/json" });
  await dialog.screenshot({ path: info.outputPath(filename) });
  expect(bounds).toMatchObject({ width: 320, excess: 0, pageWidth: 320, startsVisible: true, keepVisible: true });
  expect(bounds.descriptionHeight).toBeGreaterThanOrEqual(Math.ceil(bounds.lineHeight * 2));
  expect(bounds.visibleWork[0]).toBe(bounds.firstWork);
}

async function keyboardScrollDialog(page: Page) {
  const dialog = restartDialog(page);
  const description = dialog.locator(".wb-dialog-description");
  const parts = [description, keepWork(page), confirmRestart(page)];
  const visited = new Set<number>();
  for (let n = 0; n < 5; n++) {
    await page.keyboard.press("Tab");
    expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true);
    for (const [index, target] of parts.entries()) {
      if (await target.evaluate(el => el === document.activeElement)) visited.add(index);
    }
    if (visited.size === 3 && await description.evaluate(el => el === document.activeElement)) break;
  }
  expect([...visited].sort()).toEqual([0, 1, 2]);
  await expect(description).toBeFocused();
  await expect.poll(() => description.evaluate(el => el.scrollHeight > el.clientHeight)).toBe(true);
  await page.keyboard.press("End");
  await expect.poll(() => description.evaluate(el => Math.ceil(el.scrollTop + el.clientHeight) >= el.scrollHeight - 1)).toBe(true);
  await expect.poll(() => description.evaluate(el => {
    const text = el.querySelector("p")?.lastChild;
    if (!text?.textContent?.length) return false;
    const range = document.createRange();
    range.setStart(text, text.textContent.length - 1);
    range.setEnd(text, text.textContent.length);
    const row = range.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    return row.height > 0 && row.top >= box.top - 1 && row.bottom <= box.bottom + 1;
  })).toBe(true);
  await page.keyboard.press("Home");
  await expect.poll(() => description.evaluate(el => el.scrollTop)).toBe(0);
  await page.keyboard.press("Shift+Tab");
  expect(await dialog.evaluate(el => el.contains(document.activeElement))).toBe(true);
}

test.describe("W61 narrow confirmation", () => {
  test.use({ viewport: { width: 320, height: 680 }, isMobile: true, hasTouch: true });
  for (const locale of locales) {
    test(`W61 320px 200% keeps and restarts using touch in ${locale}`, async ({ page }, info) => {
      await start(page, locale, "M022", true);
      await activate(graph(page, "toggle"), true);
      await graph(page, "explanation").fill(note);
      await activate(graph(page, "toggle"), true);
      await answer(page).fill("4");
      await activate(trigger(page, locale, "check"), true);
      await activate(edit(page), true);
      await expect(answer(page)).toBeFocused();
      await expect(answer(page)).toHaveValue("4");
      await ask(page, locale, labels[locale].graph.slice(1), true);
      await measureDialog(page, info, `w61-${locale}-M022-320-restart.png`);
      await cancel(page, "touch");
      await expect(answer(page)).toHaveValue("4");
      await page.setViewportSize({ width: 320, height: 568 });
      await ask(page, locale, labels[locale].graph.slice(1), true);
      await measureDialog(page, info, `w61-${locale}-M022-320x568-restart.png`);
      await activate(confirmRestart(page), true);
      await expect(answer(page)).toBeFocused();
      await blank(page, "M022");
      await page.setViewportSize({ width: 320, height: 680 });
      await activate(page.locator(".library-list-return"), true);
      await selectCase(page, "M118", true);
      await fillChance(page, true);
      await answer(page).fill("41");
      await activate(trigger(page, locale, "check"), true);
      await activate(edit(page), true);
      await expect(answer(page)).toBeFocused();
      await expect(answer(page)).toHaveValue("41");
      await ask(page, locale, labels[locale].chance, true);
      await namedWork(page, ["prediction", "draws", "pairs"]);
      await measureDialog(page, info, `w61-${locale}-M118-320-restart.png`);
      await cancel(page, "touch");
      await retained(page, "M118");
      await page.setViewportSize({ width: 320, height: 568 });
      await ask(page, locale, labels[locale].chance, true);
      await measureDialog(page, info, `w61-${locale}-M118-320x568-restart.png`);
      await keyboardScrollDialog(page);
      await activate(confirmRestart(page), true);
      await expect(answer(page)).toBeFocused();
      await blank(page, "M118");
    });
  }
});
