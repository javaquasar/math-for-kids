import { expect, test, type Page } from "@playwright/test";
import { openPuzzles, puzzleNode as node, puzzlePress as press, startLocale } from "./puzzle-controls";
import { checkLayout, getEvidence, ready, sizes, switchLanguage } from "./workshop-controls";

const directions = ["en", "uk", "en", "ru", "uk", "ru", "en"] as const;
const labels = {
  en: { first: "Row 1, column 1", turned: "Piece 1, rotation 90 degrees clockwise",
    success: "The two pieces fill the whole target exactly once." },
  uk: { first: "Ряд 1, стовпець 1", turned: "Деталь 1, поворот на 90 градусів за годинниковою стрілкою",
    success: "Дві деталі разом покривають кожну клітинку контуру рівно один раз." },
  ru: { first: "Ряд 1, столбец 1", turned: "Деталь 1, поворот на 90 градусов по часовой стрелке",
    success: "Две детали вместе закрывают каждую клетку контура ровно один раз." },
};
const board = (page: Page, name: string) => page.locator(`[data-board="${name}"]`);
const cell = (page: Page, name: string, key: string) => board(page, name).locator(`[data-cell="${key}"]`);
const worked = (page: Page) => node(page, "geometry-worked");
const result = (page: Page, kind: string) => expect(node(page, "geometry-feedback")).toHaveAttribute("data-result", kind);

async function enterGeometry(page: Page) {
  await press(page, "puzzles-topic-geometry");
  await expect(node(page, "puzzles-topic-geometry")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-case=square-strip]")).toBeVisible();
}

async function mark(page: Page, ...keys: string[]) {
  for (const key of keys) await cell(page, "source", key).press("Enter");
}

async function place(page: Page, piece: number, anchor: string, turns = 0) {
  await press(page, "geometry-piece-" + piece);
  for (let turn = 0; turn < turns; turn++) await press(page, "geometry-turn");
  await cell(page, "target", anchor).press("Enter");
  await expect(node(page, "geometry-place")).toBeEnabled();
  await press(page, "geometry-place");
  await expect(node(page, "geometry-piece-" + piece)).toBeFocused();
  await expect(node(page, "geometry-piece-" + piece)).toHaveAttribute("data-placed", "true");
}

async function assertBoard(page: Page, expected: string[][]) {
  const tiles = board(page, "worked-target").locator("[data-cell][data-inside=true]");
  await expect(tiles).toHaveCount(expected.length);
  const items = await tiles.evaluateAll(cells => cells.map(square => [
    square.getAttribute("data-cell"), square.getAttribute("data-piece"),
  ]));
  expect(items).toEqual(expected);
  await expect(board(page, "worked-target").locator("[data-overlap], [data-inside=false][data-piece]")).toHaveCount(0);
}

async function tileTargets(page: Page, name: string, expected: number) {
  const all = board(page, name).getByRole("button");
  await expect(all).toHaveCount(expected);
  for (const action of await all.all()) {
    const rect = await action.boundingBox();
    expect(rect?.width).toBeGreaterThanOrEqual(44);
    expect(rect?.height).toBeGreaterThanOrEqual(44);
    await expect(action).toHaveAccessibleName(/\S/);
  }
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
}

test.use({ hasTouch: true, reducedMotion: "reduce", viewport: { width: 360, height: 744 } });

for (const locale of ["en", "uk", "ru"] as const) {
  test(`D32 ${locale} cuts and turns both pieces by touch and keyboard at supported sizes`, async ({ page }, testInfo) => {
    await openPuzzles(page, locale);
    await enterGeometry(page);
    const first = cell(page, "source", "0,0");
    await expect(first).toHaveAccessibleName(labels[locale].first);
    await expect(worked(page)).toBeHidden();
    await expect(page.locator("[data-board^=worked]")).toHaveCount(0);
    await checkLayout(page, ["geometry-cut", "geometry-check", "geometry-show", "geometry-hint"]);
    await page.setViewportSize({ width: 944, height: 720 });
    await page.screenshot({ path: testInfo.outputPath("geometry-944.png"), fullPage: true });
    await page.setViewportSize({ width: 320, height: 640 });
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await tileTargets(page, "source", 4);
    await first.press("Tab");
    await expect(cell(page, "source", "0,1")).toBeFocused();
    expect(await cell(page, "source", "0,1").evaluate(el => el.matches(":focus-visible"))).toBe(true);
    await node(page, "geometry-hint").tap();
    await expect(node(page, "geometry-hint-text")).toBeVisible();
    await expect(page.locator("[data-board^=worked]")).toHaveCount(0);
    await first.tap();
    await expect(first).toHaveAttribute("aria-pressed", "true");
    await mark(page, "1,0");
    await node(page, "geometry-cut").tap();
    await expect(node(page, "geometry-piece-1")).toBeFocused();
    await checkLayout(page, ["geometry-piece-1", "geometry-piece-2", "geometry-turn", "geometry-undo", "geometry-place", "geometry-remove"]);
    await page.setViewportSize({ width: 320, height: 640 });
    for (const [width, height] of sizes) {
      await page.setViewportSize({ width, height });
      await tileTargets(page, "target", 4);
    }
    await page.setViewportSize({ width: 320, height: 640 });
    await node(page, "geometry-turn").tap();
    await expect(board(page, "piece")).toHaveAccessibleName(new RegExp(labels[locale].turned));
    await cell(page, "target", "0,2").tap();
    await expect(cell(page, "target", "0,2")).toHaveAttribute("data-anchor", "true");
    await expect(cell(page, "target", "0,3")).toHaveAttribute("data-preview", "true");
    await node(page, "geometry-place").tap();
    await expect(node(page, "geometry-piece-1")).toBeFocused();
    await place(page, 2, "0,0", 1);
    await press(page, "geometry-check");
    await result(page, "success");
    await expect(node(page, "geometry-feedback")).toHaveText(labels[locale].success);
    await assertBoard(page, [["0,0", "2"], ["0,1", "2"], ["0,2", "1"], ["0,3", "1"]]);
    const overflow = await worked(page).evaluate(solution => {
      const area = solution.getBoundingClientRect();
      const parts = [...solution.querySelectorAll("h3, h4, p, li, .geometry-panels, .geometry-panel, .geometry-board")];
      return parts.flatMap(part => {
        const range = document.createRange();
        range.selectNodeContents(part);
        const bounds = [part.getBoundingClientRect(), ...range.getClientRects()];
        return bounds.some(rect => rect.left < area.left - 1 || rect.right > area.right + 1)
          ? [part.textContent?.trim().slice(0, 60)] : [];
      });
    });
    expect(overflow).toEqual([]);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.screenshot({ path: testInfo.outputPath("geometry-320-200.png"), fullPage: true });
    await node(page, "geometry-restart").tap();
    await node(page, "geometry-restart-confirm").tap();
    await expect(first).toBeFocused();
    await expect(first).toHaveAttribute("aria-pressed", "false");
    await expect(worked(page)).toBeHidden();
  });
}

test("D32 retains the cut, rotations and editable overlap across language changes, case switching and reload", async ({ page }) => {
  await startLocale(page, "en");
  await page.goto("review/C05/");
  const answer = page.getByRole("textbox", { name: "Oranges left" });
  await answer.fill("3");
  await page.getByRole("button", { name: "Check", exact: true }).press("Enter");
  await expect(page.getByRole("heading", { name: "You got it!", exact: true })).toBeVisible();
  const before = await getEvidence(page);
  expect(before).toMatchObject({ attempts: [expect.anything()], pending: [] });
  await page.goto("practice/");
  await press(page, "puzzles-link");
  await expect(node(page, "puzzles-heading")).toBeVisible();
  await enterGeometry(page);
  await press(page, "geometry-check");
  await result(page, "needsCut");
  await press(page, "geometry-cut");
  await expect(page.locator(".geometry-notice").first()).toContainText("leave some unmarked");
  await mark(page, "0,0", "1,1");
  await press(page, "geometry-cut");
  await expect(page.locator(".geometry-notice").first()).toContainText("Corners alone");
  await mark(page, "1,1");
  await press(page, "geometry-cut");
  await expect(page.locator(".geometry-notice").first()).toContainText("cannot fill the target");
  await press(page, "geometry-undo");
  await expect(cell(page, "source", "0,0")).toHaveAttribute("aria-pressed", "true");
  await press(page, "geometry-hint");
  await press(page, "geometry-show");
  await expect(worked(page)).toContainText("different cut");
  await expect(board(page, "worked-source").locator("[data-cell][data-piece]")).toHaveCount(4);
  await expect(board(page, "worked-target").locator("[data-cell][data-piece]")).toHaveCount(4);
  await press(page, "geometry-restart");
  await press(page, "geometry-restart-confirm");
  await mark(page, "0,0", "1,0");
  await press(page, "geometry-cut");
  await place(page, 1, "0,0", 1);
  await place(page, 2, "0,1", 1);
  await press(page, "geometry-check");
  await result(page, "revise");
  await expect(node(page, "geometry-feedback")).toContainText("Squares covered twice (1)");
  await expect(node(page, "geometry-feedback")).toContainText("Target squares still empty (1)");
  await expect(cell(page, "target", "0,1")).toHaveAttribute("data-overlap", "true");
  await expect(cell(page, "target", "0,1")).toHaveAccessibleName(/Piece 1 \+ Piece 2/);
  await cell(page, "target", "0,2").press("Enter");
  await press(page, "geometry-check");
  await result(page, "pendingPreview");
  await expect(worked(page)).toBeHidden();
  await expect(cell(page, "target", "0,1")).toHaveAttribute("data-overlap", "true");
  await press(page, "geometry-cancel");
  await expect(node(page, "geometry-piece-2")).toBeFocused();
  await press(page, "geometry-check");
  await result(page, "revise");
  for (let index = 1; index < directions.length; index++) {
    await switchLanguage(page, directions[index - 1], directions[index]);
    await result(page, "revise");
    await expect(cell(page, "target", "0,1")).toHaveAttribute("data-overlap", "true");
    await expect(node(page, "geometry-piece-2")).toHaveAttribute("aria-pressed", "true");
    await expect(board(page, "piece")).toHaveAccessibleName(/90/);
  }
  await press(page, "puzzles-next");
  await expect(page.locator("[data-case=rectangle-stairs]")).toBeVisible();
  await expect(cell(page, "source", "0,0")).toHaveAttribute("aria-pressed", "false");
  await press(page, "puzzles-previous");
  await ready(page);
  expect((await page.reload())?.status()).toBe(200);
  await result(page, "revise");
  await expect(cell(page, "target", "0,1")).toHaveAttribute("data-overlap", "true");
  await place(page, 2, "0,3");
  await press(page, "geometry-check");
  await result(page, "revise");
  await expect(node(page, "geometry-feedback")).toContainText("Squares outside the outline (1)");
  await expect(node(page, "geometry-feedback")).toContainText("Target squares still empty (1)");
  await press(page, "geometry-remove");
  await expect(node(page, "geometry-piece-2")).toBeFocused();
  await expect(node(page, "geometry-piece-2")).toHaveAttribute("data-placed", "false");
  await place(page, 2, "0,2");
  await press(page, "geometry-check");
  await result(page, "success");
  await assertBoard(page, [["0,0", "1"], ["0,1", "1"], ["0,2", "2"], ["0,3", "2"]]);
  await press(page, "puzzles-back");
  await expect(node(page, "puzzles-link")).toBeFocused();
  expect(await getEvidence(page)).toEqual(before);
});

test("D32 builds the three nonrectangular targets from original legal cuts with both pieces intact", async ({ page }) => {
  await openPuzzles(page, "en");
  await enterGeometry(page);
  const constructions = [
    { id: "rectangle-stairs", marks: ["0,0", "0,1", "1,0"], first: ["0,0", 1], second: ["1,2", 1],
      target: [["0,0", "1"], ["0,1", "1"], ["1,1", "1"], ["1,2", "2"], ["2,2", "2"], ["2,3", "2"]] },
    { id: "corner-arrow", marks: ["0,0", "0,1", "1,1"], first: ["0,1", 2], second: ["1,0", 1],
      target: [["0,1", "1"], ["1,0", "2"], ["1,1", "1"], ["1,2", "1"], ["2,0", "2"], ["2,1", "2"], ["2,2", "2"]] },
    { id: "clipped-wave", marks: ["0,1", "0,2", "1,2"], first: ["1,3", 1], second: ["0,0", 0],
      target: [["0,0", "2"], ["0,1", "2"], ["1,0", "2"], ["1,1", "2"], ["1,2", "2"], ["1,3", "1"], ["2,2", "1"], ["2,3", "1"]] },
  ] as const;
  for (const example of constructions) {
    await press(page, "puzzles-next");
    await expect(page.locator(`[data-case="${example.id}"]`)).toBeVisible();
    await mark(page, ...example.marks);
    await press(page, "geometry-cut");
    await place(page, 1, example.first[0], example.first[1]);
    await place(page, 2, example.second[0], example.second[1]);
    await press(page, "geometry-check");
    await result(page, "success");
    await assertBoard(page, example.target.map(row => [...row]));
  }
  await expect(node(page, "puzzles-next")).toBeDisabled();
});

test("D32 waits for a pending placement even when the committed pieces already fit", async ({ page }) => {
  await openPuzzles(page, "en");
  await enterGeometry(page);
  await mark(page, "0,0", "1,0");
  await press(page, "geometry-cut");
  await place(page, 1, "0,0", 1);
  await place(page, 2, "0,2", 1);
  await cell(page, "target", "0,1").press("Enter");
  await expect(cell(page, "target", "0,1")).toHaveAttribute("data-anchor", "true");
  await press(page, "geometry-check");
  await result(page, "pendingPreview");
  await expect(node(page, "geometry-feedback")).toContainText("Place the previewed piece or cancel");
  await expect(worked(page)).toBeHidden();
  await cell(page, "target", "0,3").tap();
  await expect(node(page, "geometry-feedback")).not.toHaveAttribute("data-result");
  await expect(cell(page, "target", "0,3")).toHaveAttribute("data-anchor", "true");
  await node(page, "geometry-cancel").tap();
  await expect(board(page, "target").locator("[data-anchor], [data-preview]")).toHaveCount(0);
  await expect(cell(page, "target", "0,2")).toHaveAttribute("data-piece", "2");
  await expect(cell(page, "target", "0,3")).toHaveAttribute("data-piece", "2");
  await press(page, "geometry-check");
  await result(page, "success");
  await assertBoard(page, [["0,0", "1"], ["0,1", "1"], ["0,2", "2"], ["0,3", "2"]]);
});

test("D32 solves the square-to-strip construction entirely with taps from Practice", async ({ page }, testInfo) => {
  await startLocale(page, "en");
  expect((await page.goto("practice/"))?.status()).toBe(200);
  await ready(page);
  await node(page, "puzzles-link").tap();
  await node(page, "puzzles-topic-geometry").tap();
  for (const key of ["0,0", "1,0"]) await cell(page, "source", key).tap();
  await node(page, "geometry-cut").tap();
  await node(page, "geometry-turn").tap();
  await cell(page, "target", "0,0").tap();
  await node(page, "geometry-place").tap();
  await node(page, "geometry-piece-2").tap();
  await node(page, "geometry-turn").tap();
  await cell(page, "target", "0,2").tap();
  await node(page, "geometry-place").tap();
  await node(page, "geometry-check").tap();
  await result(page, "success");
  await assertBoard(page, [["0,0", "1"], ["0,1", "1"], ["0,2", "2"], ["0,3", "2"]]);
  await page.screenshot({ path: testInfo.outputPath("geometry-touch-360.png"), fullPage: true });
  await node(page, "puzzles-back").tap();
  await expect(node(page, "puzzles-link")).toBeVisible();
});

test("D32 does not steal focus from a quick keyboard Check after placing", async ({ page }) => {
  await openPuzzles(page, "en");
  await enterGeometry(page);
  await mark(page, "0,0", "1,0");
  await press(page, "geometry-cut");
  await expect(node(page, "geometry-piece-1")).toBeFocused();
  await place(page, 1, "0,0", 1);
  await press(page, "geometry-piece-2");
  await press(page, "geometry-turn");
  await cell(page, "target", "0,2").press("Enter");
  await expect(node(page, "geometry-place")).toBeEnabled();

  // Deliver the next focus move before any scheduled post-placement focus transfer.
  await page.evaluate(async () => {
    const place = document.getElementById("geometry-place")!;
    const check = document.getElementById("geometry-check")!;
    place.focus();
    place.click();
    check.focus();
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
  });
  await page.keyboard.press("Enter");
  await result(page, "success");
  await assertBoard(page, [["0,0", "1"], ["0,1", "1"], ["0,2", "2"], ["0,3", "2"]]);
});
