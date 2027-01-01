import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { readLibrary } from "../../src/content/library-publication";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, sizes, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const source = readLibrary("content");
const locales = ["en", "uk", "ru"] as const;
const tiles = ["1-circle", "1-triangle", "1-square", "2-circle", "2-triangle", "2-square"] as const;
type Tile = typeof tiles[number];
type Pair = readonly [Tile, Tile];
type RandomControl = typeof Math & { releaseW57Trial?: { calls: number; native: () => number } };

const pairs = tiles.flatMap((first, index) => tiles.slice(index + 1).map(second => [first, second] as const));
const ordered = tiles.flatMap(first => tiles.filter(second => second !== first).map(second => [first, second] as const));
const loss = ["1-circle", "1-triangle"] as const;
const oppositeNumberSameShape = ["1-square", "2-square"] as const;
const win = ["2-square", "1-circle"] as const;

const tool = (page: Page, id: string) => page.locator("#library-probability-" + id);
const answer = (page: Page) => page.locator("#library-answer");
const fraction = (page: Page) => tool(page, "fraction");
const exact = (page: Page) => tool(page, "exact");
const result = (page: Page) => tool(page, "pair-status");
const rows = (page: Page) => tool(page, "pairs").locator("li[data-first][data-second]");
const button = (page: Page, locale: Locale, label: "hint" | "reveal" | "check" | "backToList") =>
  page.getByRole("button", { name: libraryWords(locale)[label], exact: true });
const activate = (locator: Locator, touch = false) => touch ? locator.tap() : locator.press("Enter");
const wins = ([first, second]: Pair) => first[0] !== second[0] && first.slice(2) !== second.slice(2);
const names = {
  en: { draw: "Draw two tiles", observed: "Observed frequency", exact: "Exact chance as a percent",
    circle: "circle", triangle: "triangle", square: "square", remove: "Remove" },
  uk: { draw: "Витягти дві плитки", observed: "Спостережена частота виграшу", exact: "Точна ймовірність у відсотках",
    circle: "коло", triangle: "трикутник", square: "квадрат", remove: "Видалити" },
  ru: { draw: "Вытащить две плитки", observed: "Наблюдаемая частота выигрыша", exact: "Точная вероятность в процентах",
    circle: "круг", triangle: "треугольник", square: "квадрат", remove: "Удалить" },
};
function tileName(tile: Tile, locale: Locale) {
  const shape = tile.slice(2) as "circle" | "triangle" | "square";
  return tile[0] + " · " + names[locale][shape];
}
const pct = (percentage: number) => new RegExp(
  "(?:^|[^\\d])" + percentage + "\\s*(?:%|percent|відсотк|процент)", "iu");

function publicCase() {
  const match = source?.find(item => item.id === "M118");
  if (!match) throw new Error("Missing authorised M118");
  return match;
}

async function start(page: Page, locale: Locale, touch = false) {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
  await page.locator("#library-search").fill("M118");
  await activate(page.locator("#library-item-M118"), touch);
  await expect(page.locator("#library-question")).toContainText("M118");
}

async function open(page: Page, touch = false) {
  const toggle = tool(page, "toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAccessibleName(/\p{L}{3}/u);
  const target = await toggle.getAttribute("aria-controls");
  expect(target).toBeTruthy();
  const panel = page.locator("#" + target);
  await expect(panel).toBeHidden();
  await activate(toggle, touch);
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(panel).toBeVisible();
  return panel;
}

async function phoneText(page: Page, zoom: number) {
  return page.addStyleTag({ content: "html { font-size: " + zoom + "% !important; }" });
}

async function picture(page: Page, locale: Locale) {
  const figure = page.getByRole("img", { name: publicCase()[locale][3], exact: true });
  await expect(figure).toHaveCount(1);
  await expect(figure).toBeVisible();
  await expect(figure.locator("[data-cell]")).toHaveText(["1○", "1△", "1□", "2○", "2△", "2□"]);
}

async function hiddenAnswers(page: Page, percentInObservation = false) {
  await expect(exact(page)).toBeHidden();
  await expect(page.locator("#library-solution-heading")).toHaveCount(0);
  if (!percentInObservation) {
    const section = page.locator(".library-case");
    await expect(section).not.toContainText(pct(40));
    expect(await section.ariaSnapshot()).not.toMatch(pct(40));
  }
}

async function paperAlone(page: Page, value = "") {
  await expect(answer(page)).toHaveValue(value);
  await expect(page.locator("#library-feedback")).toBeEmpty();
  await expect(page.locator("#library-hint")).toHaveCount(0);
}

function asRolls([first, second]: Pair) {
  const firstRank = tiles.indexOf(first);
  const rest = tiles.filter(tile => tile !== first);
  const secondRank = rest.findIndex(tile => tile === second);
  if (secondRank < 0) throw new Error("The deterministic fixture cannot draw a tile twice");
  return [(firstRank + 0.5) / tiles.length, (secondRank + 0.5) / rest.length];
}

async function fixedRolls(page: Page, planned: readonly Pair[]) {
  await page.evaluate(rolls => {
    const math = Math as RandomControl;
    if (math.releaseW57Trial) throw new Error("A previous trial fixture is still active");
    const control = { calls: 0, native: math.random };
    math.releaseW57Trial = control;
    math.random = () => {
      const next = rolls[control.calls++];
      if (next === undefined) throw new Error("More random calls than planned");
      return next;
    };
  }, planned.flatMap(asRolls));
}

async function finishRolls(page: Page, expected: number) {
  const calls = await page.evaluate(() => {
    const math = Math as RandomControl;
    const control = math.releaseW57Trial;
    if (!control) throw new Error("Missing deterministic trial fixture");
    math.random = control.native;
    delete math.releaseW57Trial;
    return control.calls;
  });
  expect(calls).toBe(expected * 2);
}

async function shownTrial(page: Page, pair: Pair, locale: Locale = "en") {
  const tray = tool(page, "tray");
  await expect(tray.locator("[data-tile]")).toHaveCount(6);
  await expect(tray.locator('[data-draw="1"]')).toHaveAttribute("data-tile", pair[0]);
  await expect(tray.locator('[data-draw="2"]')).toHaveAttribute("data-tile", pair[1]);
  await expect(tray.locator("[data-draw]")).toHaveCount(2);
  await expect(tray.locator('[data-draw="1"] .library-probability-draw-order')).toHaveText("①");
  await expect(tray.locator('[data-draw="2"] .library-probability-draw-order')).toHaveText("②");
  const trial = tool(page, "trial");
  await expect(trial).toHaveAttribute("data-result", wins(pair) ? "win" : "loss");
  await expect(trial.locator("..")).toHaveAttribute("role", "status");
  await expect(trial).toContainText(new RegExp(tileName(pair[0], locale) + ".*" + tileName(pair[1], locale), "u"));
}

async function observed(page: Page, trials: number, won: number, percentage?: number) {
  const summary = tool(page, "observed");
  await expect(summary).toHaveAttribute("data-trials", String(trials));
  await expect(summary).toHaveAttribute("data-wins", String(won));
  if (percentage === undefined && trials === 0) await expect(summary).not.toContainText(/\d\s*%/u);
  if (percentage !== undefined) await expect(summary).toContainText(pct(percentage));
}

async function setPair(page: Page, [first, second]: Pair, touch = false) {
  await tool(page, "first").selectOption(first);
  await tool(page, "second").selectOption(second);
  await activate(tool(page, "add"), touch);
}

async function checkList(page: Page, expected: "incomplete" | "complete", touch = false) {
  await activate(tool(page, "check"), touch);
  await expect(result(page).locator("..")).toHaveAttribute("role", "status");
  await expect(result(page)).toHaveAttribute("data-result", expected);
  await expect(result(page)).toHaveText(/\p{L}{3}/u);
}

async function inspectPairs(page: Page, expected: readonly Pair[]) {
  const from = (pair: Pair) => [...pair].sort((a, b) => tiles.indexOf(a) - tiles.indexOf(b)).join("/");
  await expect(rows(page)).toHaveCount(expected.length);
  const actual = await rows(page).evaluateAll(items => items.map(item => [
    item.getAttribute("data-first"), item.getAttribute("data-second"), item.getAttribute("data-result"),
  ]));
  await expect(tool(page, "tally")).toHaveAttribute("data-total", String(expected.length));
  await expect(tool(page, "tally")).toHaveAttribute("data-wins", String(expected.filter(wins).length));
  expect(actual.map(([a, b, verdict]) => [a + "/" + b, verdict]).sort()).toEqual(
    expected.map(pair => [from(pair), wins(pair) ? "win" : "loss"]).sort());
}

async function comparisonBeforeRows(page: Page) {
  const box = await exact(page).locator("..").boundingBox();
  const firstRow = await rows(page).first().boundingBox();
  expect(box).toBeTruthy();
  expect(firstRow).toBeTruthy();
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual((firstRow?.y ?? 0) + 1);
}

async function selectedLabelFits(control: Locator, text: string) {
  const caption = control.locator("..").locator(".library-filter-caption");
  await expect(caption).toBeVisible();
  await expect(caption).toHaveText(text);
  await expect(control.locator("option:checked")).toHaveText(text);
  const included = await caption.evaluate(node => {
    const bounds = node.getBoundingClientRect();
    const style = getComputedStyle(node);
    const range = document.createRange();
    range.selectNodeContents(node);
    const lines = [...range.getClientRects()];
    return lines.length > 0 && lines.every(line =>
      line.left >= bounds.left - 1 && line.right <= bounds.right - parseFloat(style.paddingRight) + 1 &&
      line.top >= bounds.top - 1 && line.bottom <= bounds.bottom + 1);
  });
  expect(included, text).toBe(true);
}

async function snap(loc: Locator, info: TestInfo, name: string) {
  if (process.env.W57_SCREENSHOTS) await info.attach(name, { body: await loc.screenshot(), contentType: "image/png" });
}

test.use({ reducedMotion: "reduce" });
test.skip(!source, "The authorised problem library package is optional and its source is absent.");

for (const locale of locales) {
  test("W57 M118 tests the experiment, full unordered list and exact disclosure in " + locale, async ({ page }, info) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 1440, height: 1000 });
    await start(page, locale);
    const baseline = await getEvidence(page);
    await picture(page, locale);
    const panel = await open(page);
    await expect(tool(page, "draw")).toHaveAccessibleName(names[locale].draw);
    await expect(tool(page, "observed").getByRole("heading")).toHaveText(names[locale].observed);
    await expect(tool(page, "tray")).toHaveAccessibleName(new RegExp(tiles.map(tile => tileName(tile, locale)).join(".*"), "u"));
    await hiddenAnswers(page);
    await expect(fraction(page)).toBeHidden();
    await observed(page, 0, 0);
    const prediction = tool(page, "prediction");
    const savePrediction = tool(page, "save-prediction");
    await expect(prediction).toHaveAccessibleName(/\p{L}{3}/u);
    for (const invalid of ["-1", "101", "12.5"]) {
      await prediction.fill(invalid);
      await activate(savePrediction);
      await expect(prediction).toHaveAttribute("aria-invalid", "true");
      await expect(tool(page, "prediction-status")).not.toHaveAttribute("data-prediction", /.+/u);
    }
    await prediction.fill("0");
    await activate(savePrediction);
    await expect(prediction).toHaveValue("0");
    await expect(tool(page, "prediction-status")).toHaveAttribute("data-prediction", "0");
    await expect(prediction).not.toHaveAttribute("aria-invalid", "true");
    await prediction.fill("100");
    await activate(savePrediction);
    await expect(prediction).toHaveValue("100");
    await expect(tool(page, "prediction-status")).toHaveAttribute("data-prediction", "100");

    await prediction.fill("101");
    await fixedRolls(page, []);
    await activate(tool(page, "draw"));
    await finishRolls(page, 0);
    await expect(prediction).toBeFocused();
    await expect(prediction).toHaveAttribute("aria-invalid", "true");
    await observed(page, 0, 0);
    await prediction.fill("31");
    await fixedRolls(page, [loss, win, oppositeNumberSameShape]);
    await activate(tool(page, "draw"));
    await shownTrial(page, loss, locale);
    await observed(page, 1, 0, 0);
    await expect(prediction).toHaveCount(0);
    await expect(tool(page, "prediction-status")).toHaveAttribute("data-prediction", "31");
    await activate(tool(page, "draw"));
    await shownTrial(page, win, locale);
    await observed(page, 2, 1, 50);
    await activate(tool(page, "draw"));
    await shownTrial(page, oppositeNumberSameShape, locale);
    await observed(page, 3, 1);
    const approximation = { en: /About 33\.3\s*%/u, uk: /Приблизно 33,3\s*%/u, ru: /Около 33,3\s*%/u };
    await expect(tool(page, "observed-percent")).toHaveText(approximation[locale]);
    await finishRolls(page, 3);
    await activate(tool(page, "undo"));
    await observed(page, 2, 1, 50);
    await shownTrial(page, win, locale);
    await paperAlone(page);
    await hiddenAnswers(page);
    await snap(panel, info, "w57-" + locale + "-50-observed");

    await activate(tool(page, "add"));
    await expect(result(page)).toHaveAttribute("data-result", "missing");
    await setPair(page, [tiles[0], tiles[0]]);
    await expect(result(page)).toHaveAttribute("data-result", "self");
    await inspectPairs(page, []);
    const first = pairs.at(-1)!;
    await setPair(page, [first[1], first[0]]);
    await setPair(page, first);
    await expect(result(page)).toHaveAttribute("data-result", "duplicate");
    await setPair(page, [first[1], first[0]]);
    await expect(result(page)).toHaveAttribute("data-result", "duplicate");
    await inspectPairs(page, [first]);
    await checkList(page, "incomplete");
    await expect(fraction(page)).toBeHidden();

    for (const [a, b] of pairs.slice(0, -2).reverse()) await setPair(page, [b, a]);
    await inspectPairs(page, [first, ...pairs.slice(0, -2)]);
    await checkList(page, "incomplete");
    await expect(fraction(page)).toBeHidden();
    await setPair(page, pairs.at(-2)!);
    await inspectPairs(page, pairs);
    await expect(fraction(page)).toBeHidden();
    await checkList(page, "complete");
    await expect(fraction(page)).toContainText(/\b6\b.*\b15\b/u);
    await observed(page, 2, 1, 50);
    await hiddenAnswers(page);
    await paperAlone(page);
    await snap(panel, info, "w57-" + locale + "-complete-without-exact");

    const remove = rows(page).first().getByRole("button");
    await expect(remove).toHaveText(names[locale].remove);
    await expect(remove).toHaveAccessibleName(new RegExp(tileName(first[0], locale) + ".*" + tileName(first[1], locale), "u"));
    await activate(remove);
    await expect(rows(page)).toHaveCount(14);
    await expect(fraction(page)).toBeHidden();
    await activate(tool(page, "undo"));
    await inspectPairs(page, pairs);
    await expect(fraction(page)).toContainText(/\b6\b.*\b15\b/u);
    await hiddenAnswers(page);
    await answer(page).fill("39");
    await activate(button(page, locale, "check"));
    await expect(page.locator("#library-feedback")).toHaveAttribute("data-result", "incorrect");
    await hiddenAnswers(page);
    if (locale === "en") {
      await answer(page).fill("40");
      await activate(button(page, locale, "check"));
      await expect(page.locator("#library-feedback")).toHaveAttribute("data-result", "correct");
    } else {
      await activate(button(page, locale, "hint"));
      await expect(page.locator("#library-hint")).toHaveText(publicCase()[locale][1]);
      await hiddenAnswers(page);
      await activate(button(page, locale, "reveal"));
    }
    await expect(page.locator("#library-solution-heading")).toBeVisible();
    await expect(exact(page)).toContainText(pct(40));
    await expect(exact(page).locator("..").getByRole("heading")).toHaveText(names[locale].exact);
    await expect(tool(page, "comparison-observed")).toContainText(pct(50));
    await comparisonBeforeRows(page);
    await expect(tool(page, "observed")).not.toContainText(pct(40));
    await observed(page, 2, 1, 50);
    await picture(page, locale);
    await snap(panel, info, "w57-" + locale + "-50-and-40");
    await restartProblem(page, "confirm");
    await open(page);
    await observed(page, 0, 0);
    await inspectPairs(page, []);
    await hiddenAnswers(page);
    await paperAlone(page);
    expect(await getEvidence(page)).toEqual(baseline);
  });
}

test("W57 M118 enumerates all 30 ordered draws and distinguishes an observed 40% from exact", async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, "en");
  await open(page);
  await fixedRolls(page, ordered);
  let won = 0;
  for (const [index, pair] of ordered.entries()) {
    await activate(tool(page, "draw"));
    await shownTrial(page, pair);
    if (wins(pair)) won++;
    await observed(page, index + 1, won);
  }
  await finishRolls(page, ordered.length);
  expect(won).toBe(12);
  await observed(page, 30, 12, 40);
  await hiddenAnswers(page, true);
  await expect(fraction(page)).toBeHidden();
  for (const pair of pairs) await setPair(page, pair);
  await checkList(page, "complete");
  await hiddenAnswers(page, true);
  await expect(fraction(page)).toContainText(/\b6\b.*\b15\b/u);
  await activate(button(page, "en", "reveal"));
  await expect(exact(page)).toContainText(pct(40));
  await expect(tool(page, "comparison-observed")).toContainText(pct(40));
  await observed(page, 30, 12, 40);
  expect(await exact(page).innerText()).not.toEqual(await tool(page, "observed").innerText());
  await activate(rows(page).first().getByRole("button"));
  await expect(exact(page)).toBeHidden();
  await expect(fraction(page)).toBeHidden();
  await expect(page.locator("#library-solution-heading")).toBeVisible();
  await observed(page, 30, 12, 40);

  // With the ordinary solution already visible, build a second list without trials.
  await activate(tool(page, "reset"));
  await observed(page, 0, 0);
  for (const [a, b] of [...pairs].reverse()) await setPair(page, [b, a]);
  await expect(exact(page)).toBeHidden();
  await checkList(page, "complete");
  await expect(exact(page)).toContainText(pct(40));
  await expect(tool(page, "comparison-observed")).toHaveCount(0);
  await observed(page, 0, 0);
});

test("W57 M118 matches successive batches with the same single draws", async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, "en");
  await open(page);
  const twoBatches: Pair[] = [win, loss, oppositeNumberSameShape, [win[1], win[0]], loss,
    ...ordered.slice(14, 29)];
  const totals: number[] = [];
  let won = 0;
  await fixedRolls(page, twoBatches);
  for (const [index, pair] of twoBatches.entries()) {
    await activate(tool(page, "draw"));
    await shownTrial(page, pair);
    if (wins(pair)) won++;
    totals.push(won);
    if (index === 1) await observed(page, 2, 1, 50);
    if (index === 4) {
      await observed(page, 5, 2, 40);
      await hiddenAnswers(page, true);
    }
  }
  await finishRolls(page, 20);
  await observed(page, 20, totals[19]);
  await activate(tool(page, "reset"));
  await observed(page, 0, 0);
  await fixedRolls(page, twoBatches);
  for (const boundary of [10, 20]) {
    await activate(tool(page, "repeat"));
    await observed(page, boundary, totals[boundary - 1]);
    await shownTrial(page, twoBatches[boundary - 1]);
  }
  await finishRolls(page, 20);
  await expect(fraction(page)).toBeHidden();
  await hiddenAnswers(page, true);
});

test("W57 M118 counts only full batches and enforces the experiment limit", async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, "en");
  await open(page);
  const draw = tool(page, "draw");
  const repeat = tool(page, "repeat");
  const series = Array.from({ length: 1_000 }, (_, i) => i % 2 === 0 ? win : oppositeNumberSameShape);
  await fixedRolls(page, series);
  for (let batch = 1; batch <= 99; ++batch) await activate(repeat);
  await observed(page, 990, 495, 50);
  await expect(repeat).toBeEnabled();
  await activate(draw);
  await observed(page, 991, 496);
  await expect(repeat).toBeDisabled();
  await expect(tool(page, "observed").locator("..")).toContainText("Use single draws");
  await activate(repeat);
  await observed(page, 991, 496);
  for (let single = 992; single <= 1_000; ++single) await activate(draw);
  await observed(page, 1_000, 500, 50);
  await expect(draw).toBeDisabled();
  await expect(repeat).toBeDisabled();
  await expect(tool(page, "observed").locator("..")).toContainText("Reset the experiment work area");
  await activate(draw);
  await activate(repeat);
  await observed(page, 1_000, 500, 50);
  await shownTrial(page, oppositeNumberSameShape);
  await finishRolls(page, series.length);
  await activate(tool(page, "undo"));
  await observed(page, 999, 500);
  await expect(draw).toBeEnabled();
  await expect(repeat).toBeDisabled();
  await activate(tool(page, "reset"));
  await observed(page, 0, 0);
  await expect(draw).toBeEnabled();
  await expect(repeat).toBeEnabled();
  await hiddenAnswers(page);
});

test("W57 M118 preserves the experiment, ordinary help and answer across reload and languages", async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, "en");
  const baseline = await getEvidence(page);
  await open(page);
  await tool(page, "prediction").fill("21");
  await activate(tool(page, "save-prediction"));
  await fixedRolls(page, [win, loss]);
  await activate(tool(page, "draw"));
  await activate(tool(page, "draw"));
  await finishRolls(page, 2);
  await observed(page, 2, 1, 50);
  await shownTrial(page, loss);
  await setPair(page, [loss[1], loss[0]]);
  await setPair(page, win);
  await answer(page).fill("17");
  await activate(button(page, "en", "hint"));
  await expect(page.locator("#library-hint")).toHaveText(publicCase().en[1]);

  await activate(tool(page, "toggle"));
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await open(page);
  const directions = ["en", "uk", "ru", "en", "ru", "uk", "en"] as const;
  for (const [index, to] of directions.slice(1).entries()) {
    await switchLanguage(page, directions[index], to);
    await expect(page.locator("#library-question")).toContainText("M118");
    await expect(tool(page, "toggle")).toHaveAttribute("aria-expanded", "true");
    await expect(tool(page, "prediction-status")).toHaveAttribute("data-prediction", "21");
    await observed(page, 2, 1, 50);
    await shownTrial(page, loss, to);
    await inspectPairs(page, [loss, win]);
    await expect(answer(page)).toHaveValue("17");
    await expect(page.locator("#library-hint")).toHaveText(publicCase()[to][1]);
    await picture(page, to);
  }
  await activate(button(page, "en", "backToList"));
  await page.locator("#library-search").fill("M119");
  await activate(page.locator("#library-item-M119"));
  await expect(page.locator("#library-question")).toContainText("M119");
  await expect(tool(page, "toggle")).toHaveCount(0);
  await expect(answer(page)).toHaveValue("");
  await activate(button(page, "en", "backToList"));
  await page.locator("#library-search").fill("M118");
  await activate(page.locator("#library-item-M118"));
  await observed(page, 2, 1, 50);
  await inspectPairs(page, [loss, win]);
  await activate(tool(page, "reset"));
  await observed(page, 0, 0);
  await inspectPairs(page, []);
  await expect(answer(page)).toHaveValue("17");
  await expect(page.locator("#library-hint")).toHaveText(publicCase().en[1]);
  await hiddenAnswers(page);
  expect(await getEvidence(page)).toEqual(baseline);
});

test("W57 M118 recovers an older or malformed tool draft around existing work", async ({ page }) => {
  await start(page, "en");
  await open(page);
  await answer(page).fill("17");
  await activate(button(page, "en", "hint"));
  await expect(page.locator("#library-hint")).toHaveText(publicCase().en[1]);

  for (const mode of ["older", "malformed"] as const) {
    await setPair(page, win);
    await ready(page);
    await page.evaluate(async modification => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open("math-for-kids");
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
        request.onupgradeneeded = () => request.transaction?.abort();
      });
      try {
        await new Promise<void>((resolve, reject) => {
          const transaction = db.transaction("state", "readwrite");
          const store = transaction.objectStore("state");
          const read = store.get("profile");
          read.onsuccess = () => {
            const profile = read.result;
            const draft = profile.slices["library-v1/case/M118"];
            if (modification === "older") delete draft.probability;
            else draft.probability.undo = [{ trials: 1_001, wins: 1_002, pairs: [["1-circle", "1-circle"]] }];
            store.put(profile);
          };
          transaction.oncomplete = () => resolve();
          transaction.onerror = () => reject(transaction.error);
          transaction.onabort = () => reject(transaction.error);
        });
      } finally { db.close(); }
    }, mode);
    expect((await page.reload())?.status()).toBe(200);
    await expect(page.locator("#library-question")).toContainText("M118");
    await expect(answer(page)).toHaveValue("17");
    await expect(page.locator("#library-hint")).toHaveText(publicCase().en[1]);
    await open(page);
    await observed(page, 0, 0);
    await inspectPairs(page, []);
    await hiddenAnswers(page);
  }
});

test.describe("W57 emulated touch and text enlargement", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 320, height: 640 } });

  for (const locale of locales) {
    test("M118 controls and probability evidence fit at 320px with 200% text in " + locale, async ({ page }, info) => {
      test.setTimeout(60_000);
      await start(page, locale, true);
      const panel = await open(page, true);
      for (const [width, height, size] of sizes) {
        await page.setViewportSize({ width, height });
        const text = await phoneText(page, size);
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
        for (const id of ["toggle", "prediction", "save-prediction", "draw", "repeat", "first", "second", "add", "check", "undo", "reset"]) {
          const box = await tool(page, id).boundingBox();
          expect(box?.width, id).toBeGreaterThanOrEqual(44);
          expect(box?.height, id).toBeGreaterThanOrEqual(44);
          expect(box?.x, id).toBeGreaterThanOrEqual(-1);
          expect((box?.x ?? 0) + (box?.width ?? 0), id).toBeLessThanOrEqual(width + 1);
        }
        await text.evaluate(style => style.parentNode?.removeChild(style));
      }

      await page.setViewportSize({ width: 320, height: 640 });
      await phoneText(page, 200);
      expect(await page.evaluate(() => innerWidth)).toBe(320);
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      const last = ["2-triangle", "1-circle"] as const;
      const batch = [win, loss, oppositeNumberSameShape, ...Array(6).fill(loss), last] as Pair[];
      await tool(page, "first").selectOption("1-triangle");
      await tool(page, "second").selectOption("2-triangle");
      await snap(page.locator(".library-probability-pickers"), info, "w57-" + locale + "-320-selected-triangles");
      await selectedLabelFits(tool(page, "first"), tileName("1-triangle", locale));
      await selectedLabelFits(tool(page, "second"), tileName("2-triangle", locale));
      await setPair(page, win, true);
      await inspectPairs(page, [win]);
      await observed(page, 0, 0);
      await fixedRolls(page, batch);
      await activate(tool(page, "repeat"), true);
      await finishRolls(page, 10);
      await shownTrial(page, last, locale);
      await observed(page, 10, 2, 20);
      await snap(tool(page, "tray"), info, "w57-" + locale + "-320-draw-order");
      await inspectPairs(page, [win]);
      await checkList(page, "incomplete", true);
      await hiddenAnswers(page);
      await paperAlone(page);
      await picture(page, locale);
      await snap(panel, info, "w57-" + locale + "-320-touch");
      await activate(button(page, locale, "reveal"), true);
      await expect(page.locator("#library-solution-heading")).toBeVisible();
      await expect(exact(page)).toBeHidden();
      await observed(page, 10, 2, 20);
      for (const pair of pairs) {
        if (pair[0] === "1-circle" && pair[1] === "2-square") continue;
        await setPair(page, pair, true);
      }
      await checkList(page, "complete", true);
      await expect(exact(page)).toContainText(pct(40));
      await expect(tool(page, "comparison-observed")).toContainText(pct(20));
      await comparisonBeforeRows(page);
      await snap(exact(page).locator(".."), info, "w57-" + locale + "-320-comparison");
    });
  }
});
