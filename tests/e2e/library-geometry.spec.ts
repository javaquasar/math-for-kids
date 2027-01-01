import { existsSync } from "node:fs";
import { expect, test, type Locator, type Page, type TestInfo } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import { startLocale } from "./puzzle-controls";
import { getEvidence, ready, switchLanguage, type Locale } from "./workshop-controls";
import { restartProblem } from "./library-restart-controls";

const node = (page: Page, suffix: string) => page.locator("#library-geometry-" + suffix);
const paper = (page: Page) => page.locator("#library-answer");
const panel = (page: Page) => node(page, "work");
const grid = (page: Page) => node(page, "grid");
const feedback = (page: Page) => node(page, "feedback");
const measurement = (page: Page) => node(page, "measurement");
const amount = (page: Page, field: "cells" | "cm") => node(page, field);
const cuts = ["OA", "OB", "OC", "OD"] as const;
const interactive = ["M071", "M079", "M102", "M104", "M107", "M113"];
const whyMinimum = {
  en: /fewer triangles with a corner at O[^?]*\?/iu,
  uk: /меншою кількістю трикутників із вершиною O[^?]*\?/iu,
  ru: /меньшим количеством треугольников с вершиной O[^?]*\?/iu,
};

const originalNames = {
  en: {
    M100: "Four rows of four square cells. The top two rows are A and the bottom two are B.",
    M109: "A square with corners A, B, C, D in order and centre O.",
  },
  uk: {
    M100: "Чотири ряди по чотири квадратні клітинки. Два верхні ряди позначено A, два нижні — B.",
    M109: "Квадрат з послідовними вершинами A, B, C, D та центром O.",
  },
  ru: {
    M100: "Четыре ряда по четыре квадратные клетки. Два верхних ряда отмечены A, два нижних — B.",
    M109: "Квадрат с последовательными вершинами A, B, C, D и центром O.",
  },
};

type CaseId = "M100" | "M109";
type Piece = "A" | "B";
type Move = "up" | "down" | "left" | "right" | "rotate";
type Pose = readonly [row: number, column: number, vertical?: boolean];

const activate = (loc: Locator, touch: boolean) => touch ? loc.tap() : loc.press("Enter");
const original = (page: Page, locale: Locale, id: CaseId) =>
  page.getByRole("img", { name: originalNames[locale][id], exact: true });
const selectCut = (page: Page, cut: typeof cuts[number], touch: boolean) => activate(node(page, "cut-" + cut), touch);

async function shot(loc: Locator, info: TestInfo, name: string) {
  if (process.env.W55_SCREENSHOTS) await info.attach(name, { body: await loc.screenshot(), contentType: "image/png" });
}

async function start(page: Page, locale: Locale) {
  await startLocale(page, locale);
  expect((await page.goto("practice/library/"))?.status()).toBe(200);
  await ready(page);
  await expect(page.locator("html")).toHaveAttribute("lang", locale);
}

async function openCase(page: Page, id: string, touch = false) {
  await page.locator("#library-search").fill(id);
  await activate(page.locator("#library-item-" + id), touch);
  await expect(page.locator("#library-question")).toContainText(id);
  await ready(page);
}

async function openModel(page: Page, kind: "assembly" | "centre", touch = false) {
  const toggle = node(page, "toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toHaveAccessibleName(/\p{L}{3}/u);
  await expect(panel(page)).toBeHidden();
  await activate(toggle, touch);
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(panel(page)).toHaveAttribute("data-model", kind);
}

async function checkShape(page: Page, result: string, touch = false) {
  await activate(node(page, "check"), touch);
  await expect(feedback(page)).toHaveAttribute("role", "status");
  await expect(feedback(page)).toHaveAttribute("data-result", result);
  await expect(feedback(page)).toHaveText(/\p{L}{3}/u);
}

async function noPaperEffect(page: Page, typed = "") {
  await expect(paper(page)).toHaveValue(typed);
  await expect(page.locator("#library-feedback")).toBeEmpty();
  await expect(page.locator("#library-hint")).toHaveCount(0);
  await expect(page.locator("#library-solution-heading")).toHaveCount(0);
}

async function choosePiece(page: Page, piece: Piece, touch: boolean) {
  const control = node(page, "piece-" + piece);
  if (touch) await control.tap();
  else await control.press("Space");
  await expect(control).toBeChecked();
}

async function move(page: Page, step: Move, touch: boolean, count = 1) {
  const control = node(page, "move-" + step);
  for (let i = 0; i < count; ++i) await activate(control, touch);
}

async function assertBoard(page: Page, a: Pose, b: Pose) {
  const cells = grid(page).locator("td[data-pieces]");
  await expect(grid(page)).toHaveAccessibleName(/\p{L}{3}/u);
  await expect(cells).toHaveCount(64);
  const at = (row: number, col: number, pose: Pose) => {
    const [top, start, vertical] = pose;
    return row >= top && row < top + (vertical ? 4 : 2) &&
      col >= start && col < start + (vertical ? 2 : 4);
  };
  const expected = Array.from({ length: 64 }, (_, n) => {
    const row = 1 + Math.floor(n / 8);
    const col = 1 + n % 8;
    return [row, col, (at(row, col, a) ? "A" : "") + (at(row, col, b) ? "B" : "")];
  });
  const actual = await cells.evaluateAll(items => items.map(cell =>
    [Number(cell.getAttribute("data-row")), Number(cell.getAttribute("data-column")), cell.getAttribute("data-pieces")]));
  expect(actual).toEqual(expected);
  for (const cell of await grid(page).locator('td[data-pieces="AB"]').all()) {
    await expect(cell).toContainText("×");
  }
}

async function originalVisible(page: Page, locale: Locale, id: CaseId) {
  const figure = original(page, locale, id);
  await expect(figure).toHaveCount(1);
  await expect(figure).toBeVisible();
  expect(await panel(page).getByRole("img", { name: originalNames[locale][id], exact: true }).count()).toBe(0);
  return figure.locator(":scope > :not(figcaption)").evaluateAll(children => children.map(child => ({
    name: child.tagName, text: child.textContent,
    paths: child.querySelectorAll("line,polyline,polygon,rect").length,
  })));
}

async function inputMeasurement(page: Page, cells: string, cm: string, results: readonly [string, string], touch = false) {
  await expect(measurement(page)).toBeVisible();
  await amount(page, "cells").fill(cells);
  await amount(page, "cm").fill(cm);
  await activate(node(page, "measurement-check"), touch);
  const state = node(page, "measurement-feedback");
  await expect(state).toHaveAttribute("role", "status");
  await expect(state).toHaveAttribute("data-cells", results[0]);
  await expect(state).toHaveAttribute("data-cm", results[1]);
}

async function makeHorizontal(page: Page, touch = false) {
  await choosePiece(page, "B", touch);
  await move(page, "right", touch, 4);
  await move(page, "up", touch, 2);
}

async function checkSegments(page: Page, selected: readonly string[]) {
  const figure = node(page, "square");
  await expect(figure).toHaveAttribute("role", "img");
  await expect(figure).toHaveAccessibleName(/\p{L}{3}/u);
  const lines = await figure.locator("line[data-cut]").evaluateAll(nodes => nodes.map(line => ({
    id: line.getAttribute("data-cut"),
    start: [Number(line.getAttribute("x1")), Number(line.getAttribute("y1"))],
    end: [Number(line.getAttribute("x2")), Number(line.getAttribute("y2"))],
  })));
  expect(lines.map(line => line.id).sort()).toEqual([...selected].sort());
  if (lines.length > 0) {
    const centre = lines[0].start;
    expect(lines.every(line => line.start[0] === centre[0] && line.start[1] === centre[1])).toBe(true);
    expect(new Set(lines.map(line => line.end.join(","))).size).toBe(lines.length);
    if (selected.length === 2 && ((selected.includes("OA") && selected.includes("OC")) ||
      (selected.includes("OB") && selected.includes("OD")))) {
      expect(lines.map(line => line.end[0]).reduce((a, b) => a + b) / 2).toBe(centre[0]);
      expect(lines.map(line => line.end[1]).reduce((a, b) => a + b) / 2).toBe(centre[1]);
    }
  }
  for (const cut of cuts) await expect(node(page, "cut-" + cut)).toHaveAttribute("aria-pressed", String(selected.includes(cut)));
  const polygons = figure.locator("polygon[data-triangle]");
  const expectedSectors = ["AB", "BC", "CD", "DA"].filter(side => [...side].every(corner => selected.includes("O" + corner)));
  await expect(polygons).toHaveCount(expectedSectors.length);
  if (expectedSectors.length) {
    const sectors = await polygons.evaluateAll(nodes => nodes.map(polygon => polygon.getAttribute("data-triangle")).sort());
    expect(sectors).toEqual(expectedSectors);
    for (const polygon of await polygons.all()) {
      const side = await polygon.getAttribute("data-triangle");
      const points = (await polygon.getAttribute("points"))?.split(/\s+/u) ?? [];
      expect(points.length).toBe(3);
      expect(new Set(points)).toEqual(new Set([
        lines[0].start.join(","),
        ...lines.filter(line => side?.includes(line.id?.[1] ?? "")).map(line => line.end.join(",")),
      ]));
    }
  }
}

async function checkNarrow(page: Page, controls: Locator[]) {
  for (const control of controls) {
    await expect(control).toBeVisible();
    const box = await control.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.x).toBeGreaterThanOrEqual(-1);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(321);
  }
  expect(await page.evaluate(() => innerWidth)).toBe(320);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
}

async function expectDirectionPad(page: Page) {
  const centre = async (direction: Move) => {
    const box = await node(page, "move-" + direction).boundingBox();
    if (!box) throw new Error("Missing geometry move control: " + direction);
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  };
  const [up, left, down, right] = await Promise.all([centre("up"), centre("left"), centre("down"), centre("right")]);
  expect(Math.abs(up.x - down.x)).toBeLessThanOrEqual(1);
  expect(up.y).toBeLessThan(down.y);
  expect(left.x).toBeLessThan(down.x);
  expect(right.x).toBeGreaterThan(down.x);
  expect(Math.abs(left.y - down.y)).toBeLessThanOrEqual(1);
  expect(Math.abs(right.y - down.y)).toBeLessThanOrEqual(1);
}

async function corruptStoredGeometry(page: Page, mode: "older" | "malformed") {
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
        const tx = db.transaction("state", "readwrite");
        const store = tx.objectStore("state");
        const request = store.get("profile");
        request.onsuccess = () => {
          const saved = request.result;
          for (const id of ["M100", "M109"]) {
            const key = "library-v1/case/" + id;
            const draft = { ...saved.slices[key] };
            if (modification === "older") delete draft.geometry;
            else draft.geometry = { ...draft.geometry, undo: [{ pieces: { B: { row: -1 } }, cuts: ["OB", "OX"] }] };
            saved.slices[key] = draft;
          }
          store.put(saved);
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      });
    } finally { db.close(); }
  }, mode);
}

test.use({ reducedMotion: "reduce" });
test.skip(!existsSync("content/library.json"), "The authorised W15 package is optional and its source file is absent.");

test("W55 M100 checks cut, square, overlap, gaps and a separately measured horizontal rectangle", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await start(page, "en");
  await openCase(page, "M100");
  const source = await originalVisible(page, "en", "M100");
  const baseline = await getEvidence(page);
  await openModel(page, "assembly");
  await expect(node(page, "source")).toBeVisible();
  await expect(grid(page)).toBeHidden();
  await checkShape(page, "uncut");
  await node(page, "cut").press("Enter");
  await expect(node(page, "source")).toBeHidden();
  await assertBoard(page, [1, 1], [3, 1]);
  await expect(node(page, "piece-A")).toBeChecked();
  for (const [step, name] of [["up", "Move up"], ["left", "Move left"], ["down", "Move down"], ["right", "Move right"], ["rotate", "Turn 90°"]]) {
    await expect(node(page, "move-" + step)).toHaveAccessibleName(name);
  }
  const a = node(page, "piece-A");
  await expect(a).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(node(page, "piece-B")).toBeChecked();
  await page.keyboard.press("Tab");
  await expect(page.locator(":focus")).toHaveAttribute("id", /^library-geometry-move-/u);
  await page.keyboard.press("Shift+Tab");
  await expect(node(page, "piece-B")).toBeFocused();
  await expect(node(page, "position")).toHaveAttribute("role", "status");
  await checkShape(page, "square");
  await expect(measurement(page)).toBeHidden();

  await move(page, "up", false);
  await assertBoard(page, [1, 1], [2, 1]);
  await expect(node(page, "position")).toContainText("Piece B starts at row 2, column 1.");
  await checkShape(page, "overlap");
  await expect(measurement(page)).toBeHidden();
  await node(page, "undo").press("Enter");
  await move(page, "right", false);
  await assertBoard(page, [1, 1], [3, 2]);
  await checkShape(page, "gap");
  await node(page, "undo").press("Enter");
  await move(page, "down", false);
  await assertBoard(page, [1, 1], [4, 1]);
  await checkShape(page, "gap");
  await node(page, "undo").press("Enter");

  await makeHorizontal(page);
  await assertBoard(page, [1, 1], [1, 5]);
  await expect(node(page, "move-right")).toHaveAttribute("aria-disabled", "true");
  await expect(node(page, "move-up")).toHaveAttribute("aria-disabled", "true");
  await checkShape(page, "rectangle");
  await expect(amount(page, "cells")).toHaveValue("");
  await expect(amount(page, "cm")).toHaveValue("");
  await inputMeasurement(page, "", "", ["blank", "blank"]);
  await inputMeasurement(page, "8", "8", ["correct", "incorrect"]);
  await inputMeasurement(page, "2", "4", ["incorrect", "incorrect"]);
  await inputMeasurement(page, "7.5", "16", ["invalid", "correct"]);
  await inputMeasurement(page, "8", "16", ["correct", "correct"]);
  await move(page, "down", false);
  await expect(measurement(page)).toBeHidden();
  await checkShape(page, "gap");
  await node(page, "undo").press("Enter");
  await checkShape(page, "rectangle");
  await noPaperEffect(page);
  expect(await originalVisible(page, "en", "M100")).toEqual(source);
  expect(await getEvidence(page)).toEqual(baseline);
});

test("W55 M100 rejects equal-area overlap and accepts the rotated rectangle in Russian", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await start(page, "ru");
  await openCase(page, "M100");
  const source = await originalVisible(page, "ru", "M100");
  await openModel(page, "assembly");
  await node(page, "cut").press("Enter");
  await choosePiece(page, "B", false);
  await move(page, "up", false, 2);
  await move(page, "right", false, 2);
  await move(page, "rotate", false);
  await assertBoard(page, [1, 1], [1, 3, true]);
  await checkShape(page, "overlap");
  await shot(page.locator(".library-case"), info, "geometry-M100-ru-wide-overlap");
  await node(page, "clear").press("Enter");
  await expect(grid(page)).toBeHidden();
  await node(page, "undo").press("Enter");
  await assertBoard(page, [1, 1], [1, 3, true]);
  await node(page, "clear").press("Enter");
  await node(page, "cut").press("Enter");

  await choosePiece(page, "A", false);
  await move(page, "rotate", false);
  await choosePiece(page, "B", false);
  await move(page, "rotate", false);
  await move(page, "down", false, 2);
  await assertBoard(page, [1, 1, true], [5, 1, true]);
  await expect(node(page, "position")).toContainText("Начало части B — ряд 5, столбец 1.");
  await expect(node(page, "position")).toContainText("вертикально");
  await checkShape(page, "rectangle");
  await inputMeasurement(page, "8", "16", ["correct", "correct"]);
  await noPaperEffect(page);
  expect(await originalVisible(page, "ru", "M100")).toEqual(source);
  await shot(page.locator(".library-case"), info, "geometry-M100-ru-wide-vertical");
});

test("W55 M109 distinguishes a diagonal from a four-triangle construction and keeps the lower bound separate", async ({ page }, info) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await start(page, "ru");
  await openCase(page, "M109");
  const source = await originalVisible(page, "ru", "M109");
  const baseline = await getEvidence(page);
  await openModel(page, "centre");
  await checkSegments(page, []);
  await checkShape(page, "incomplete-cuts");
  await expect(feedback(page)).toHaveAttribute("data-conflict", "unfinished");
  await selectCut(page, "OA", false);
  await selectCut(page, "OB", false);
  await checkShape(page, "incomplete-cuts");
  await expect(feedback(page)).toHaveAttribute("data-conflict", "unfinished");
  await selectCut(page, "OB", false);
  await selectCut(page, "OC", false);
  await checkSegments(page, ["OA", "OC"]);
  await checkShape(page, "incomplete-cuts");
  await expect(feedback(page)).toHaveAttribute("data-conflict", "centre-on-edge");
  const edgeCopy = /хотя бы у одной части O лежит на стороне/iu;
  await expect(feedback(page)).toContainText(edgeCopy);
  await expect(node(page, "square")).toHaveAccessibleName(/треугольников с вершиной O ещё нет/iu);
  await shot(page.locator(".library-case"), info, "geometry-M109-ru-wide-diagonal");
  await selectCut(page, "OD", false);
  await checkSegments(page, ["OA", "OC", "OD"]);
  await checkShape(page, "incomplete-cuts");
  await expect(feedback(page)).toHaveAttribute("data-conflict", "centre-on-edge");
  await expect(feedback(page)).toContainText(edgeCopy);
  await expect(node(page, "square")).toHaveAccessibleName(/треугольники с вершиной O.*CD.*DA/iu);
  await selectCut(page, "OB", false);
  await checkShape(page, "complete-cuts");
  await checkSegments(page, [...cuts]);
  await expect(feedback(page)).toContainText(whyMinimum.ru);
  await noPaperEffect(page);
  expect(await originalVisible(page, "ru", "M109")).toEqual(source);
  expect(await getEvidence(page)).toEqual(baseline);
  await shot(page.locator(".library-case"), info, "geometry-M109-ru-wide-complete");

  await selectCut(page, "OA", false);
  await expect(feedback(page)).not.toHaveAttribute("data-result", "complete-cuts");
  await checkShape(page, "incomplete-cuts");
  await node(page, "undo").press("Enter");
  await checkShape(page, "complete-cuts");
  await node(page, "clear").press("Enter");
  await checkSegments(page, []);
  await node(page, "undo").press("Enter");
  await checkShape(page, "complete-cuts");
  await page.getByRole("button", { name: libraryWords("ru").reveal, exact: true }).press("Enter");
  const solution = page.locator(".library-solution");
  await expect(solution).toBeVisible();
  await expect(solution).toContainText(/всем четырём сторонам нужны треугольники/iu);
  expect(await originalVisible(page, "ru", "M109")).toEqual(source);
  await checkSegments(page, [...cuts]);
});

test("W55 preserves ordinary and construction drafts through reload, locale change and single-case Retry", async ({ page }) => {
  await start(page, "en");
  await page.locator("#library-activity").selectOption("interactive");
  await expect(page.locator(".library-count strong")).toHaveText("6");
  expect(await page.locator(".library-results .library-result").evaluateAll(items =>
    items.map(item => item.id.replace("library-item-", "")))).toEqual(interactive);
  await page.locator(".library-clear").press("Enter");

  await openCase(page, "M100");
  await paper(page).fill("12");
  await page.locator("#library-hint-toggle").press("Enter");
  await expect(page.locator("#library-hint")).toBeVisible();
  const evidence = await getEvidence(page);
  await openModel(page, "assembly");
  await node(page, "cut").press("Enter");
  await makeHorizontal(page);
  await checkShape(page, "rectangle");
  await inputMeasurement(page, "8", "16", ["correct", "correct"]);
  await node(page, "toggle").press("Enter");
  await expect(node(page, "toggle")).toBeFocused();
  await page.locator(".library-list-return").first().press("Enter");
  await openCase(page, "M109");
  await openModel(page, "centre");
  for (const cut of cuts) await selectCut(page, cut, false);
  await checkShape(page, "complete-cuts");
  await page.locator(".library-list-return").first().press("Enter");
  await openCase(page, "M100");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await expect(page.locator("#library-question")).toContainText("M100");
  await openModel(page, "assembly");
  await assertBoard(page, [1, 1], [1, 5]);
  await expect(node(page, "piece-B")).toBeChecked();
  await expect(amount(page, "cm")).toHaveValue("16");
  await expect(node(page, "measurement-feedback")).toHaveAttribute("data-cm", "correct");
  await switchLanguage(page, "en", "uk");
  await expect(node(page, "piece-B")).toBeChecked();
  await expect(amount(page, "cells")).toHaveValue("8");
  await expect(paper(page)).toHaveValue("12");
  await expect(page.locator("#library-hint")).toBeVisible();
  await expect(page.locator("#library-feedback")).toBeEmpty();
  expect(await getEvidence(page)).toEqual(evidence);

  await paper(page).fill("16");
  const words = libraryWords("uk");
  await page.getByRole("button", { name: words.check, exact: true }).press("Enter");
  await expect(page.locator("#library-feedback")).toHaveAttribute("data-result", "correct");
  await expect(page.locator("#library-solution-heading")).toBeVisible();
  await expect(original(page, "uk", "M100")).toBeVisible();
  await restartProblem(page, "confirm");
  await noPaperEffect(page);
  await openModel(page, "assembly");
  await expect(node(page, "source")).toBeVisible();
  await expect(grid(page)).toBeHidden();
  await page.locator(".library-list-return").first().press("Enter");
  await openCase(page, "M109");
  await expect(feedback(page)).toHaveAttribute("data-result", "complete-cuts");
  await checkSegments(page, [...cuts]);
});

test("W55 older and malformed optional geometry drafts recover with the ordinary response intact", async ({ page }) => {
  await start(page, "en");
  for (const mode of ["older", "malformed"] as const) {
    await openCase(page, "M100");
    await paper(page).fill("10");
    await openModel(page, "assembly");
    await node(page, "cut").press("Enter");
    await choosePiece(page, "B", false);
    await move(page, "right", false);
    await page.locator(".library-list-return").first().press("Enter");
    await openCase(page, "M109");
    await paper(page).fill("3");
    await openModel(page, "centre");
    await selectCut(page, "OA", false);
    await selectCut(page, "OC", false);
    await corruptStoredGeometry(page, mode);
    expect((await page.reload())?.status()).toBe(200);
    await expect(page.locator("#library-question")).toContainText("M109");
    await noPaperEffect(page, "3");
    await openModel(page, "centre");
    await checkSegments(page, []);
    await node(page, "toggle").press("Enter");
    await page.locator(".library-list-return").first().press("Enter");
    await openCase(page, "M100");
    await noPaperEffect(page, "10");
    await openModel(page, "assembly");
    await expect(node(page, "source")).toBeVisible();
    await node(page, "toggle").press("Enter");
    await page.locator(".library-list-return").first().press("Enter");
  }
});

test.describe("W55 geometry on narrow touch displays", () => {
  test.use({ viewport: { width: 320, height: 680 }, isMobile: true, hasTouch: true });

  for (const locale of ["en", "uk", "ru"] as const) {
    test("keeps M100 and M109 usable at 320px and 200% in " + locale, async ({ page }, info) => {
      await start(page, locale);
      await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      await expect(page.locator("html")).toHaveCSS("font-size", "32px");
      await openCase(page, "M100", true);
      const source = await originalVisible(page, locale, "M100");
      const baseline = await getEvidence(page);
      await openModel(page, "assembly", true);
      await checkNarrow(page, [node(page, "toggle"), node(page, "cut"), node(page, "check")]);
      await node(page, "cut").tap();
      await makeHorizontal(page, true);
      await assertBoard(page, [1, 1], [1, 5]);
      await checkShape(page, "rectangle", true);
      await inputMeasurement(page, "8", "16", ["correct", "correct"], true);
      await checkNarrow(page, [
        node(page, "move-up"), node(page, "move-left"), node(page, "move-down"), node(page, "move-right"),
        node(page, "move-rotate"), node(page, "undo"), node(page, "measurement-check"),
        page.locator(".library-geometry-piece-picker label").last(),
      ]);
      await expectDirectionPad(page);
      expect(await originalVisible(page, locale, "M100")).toEqual(source);
      await noPaperEffect(page);
      await shot(panel(page), info, "geometry-M100-" + locale + "-320-200");

      await page.locator(".library-list-return").first().tap();
      await openCase(page, "M109", true);
      const originalSquare = await originalVisible(page, locale, "M109");
      await openModel(page, "centre", true);
      await checkNarrow(page, [node(page, "toggle"), node(page, "check"), node(page, "cut-OC"), node(page, "cut-OD")]);
      for (const cut of ["OC", "OA"] as const) await selectCut(page, cut, true);
      await checkShape(page, "incomplete-cuts", true);
      await expect(feedback(page)).toHaveAttribute("data-conflict", "centre-on-edge");
      for (const cut of ["OD", "OB"] as const) await selectCut(page, cut, true);
      await checkShape(page, "complete-cuts", true);
      await expect(feedback(page)).toContainText(whyMinimum[locale]);
      await checkSegments(page, [...cuts]);
      expect(await originalVisible(page, locale, "M109")).toEqual(originalSquare);
      await noPaperEffect(page);
      expect(await getEvidence(page)).toEqual(baseline);
      await shot(panel(page), info, "geometry-M109-" + locale + "-320-200");
    });
  }
});
