import { expect, test, type Locator } from "@playwright/test";
import { libraryWords } from "../../src/content/library-copy";
import type { LibraryFigure } from "../../src/content/library";
import { libraryModelWords } from "../../src/content/library-model-copy";
import { libraryEdition, readLibrary } from "../../src/content/library-publication";
import { startLocale } from "./puzzle-controls";
import { ready } from "./workshop-controls";

const source = readLibrary("content");
const disclosed = new Set(["M071", "M079", "M102", "M104", "M113"]);
const viewport = { width: 320, height: 640 };
const svgLabels: Readonly<Partial<Record<string, string[]>>> = {
  M093: ["A", "B", "D", "C"],
  M101: ["A", "B", "C", "D"],
  M109: ["A", "B", "D", "C", "O"],
  M111: ["6", "1", "7", "3", "9", "2", "8", "4"],
  M114: ["14", "10", "?", "0"],
  M115: ["P", "Q", "R", "S"],
};

async function checkGivens(figure: Locator, id: string, givens: LibraryFigure) {
  const labels = svgLabels[id];
  if (labels) {
    await expect.soft(figure.locator("svg text")).toHaveText(labels);
  } else if (id === "M102") {
    const [start, target] = givens.rows.reduce<[string[], string[]]>(([left, right], row) => {
      const tiles = row.match(/[■□]/gu) ?? [];
      return [left.concat(tiles.slice(0, 3)), right.concat(tiles.slice(3))];
    }, [[], []]);
    const boards = figure.locator(".library-figure-grid");
    await expect(boards).toHaveCount(2);
    await expect.soft(boards.first().locator("[data-cell]")).toHaveText(start);
    await expect.soft(boards.last().locator("[data-cell]")).toHaveText(target);
    await expect.soft(figure).toContainText("→");
  } else if (givens.kind === "diagram") {
    // Read textContent to retain alignment spaces and line breaks in the givens.
    expect.soft(await figure.locator("pre").textContent()).toBe(givens.rows.join("\n"));
  } else {
    const cells = await figure.locator("[data-cell]").evaluateAll(elements => elements.map(element =>
      element.getAttribute("data-cell")));
    // Special illustrations expose visual marks via data-cell in their own reading order.
    if (id === "M121") {
      expect.soft(cells).toEqual(["□", "1", "□", "2", "□", "3"]);
    } else if (id === "M123") {
      expect.soft(cells).toEqual(["●", "●", "1", "●", "●", "2"]);
    } else {
      expect.soft(cells).toEqual(givens.rows.flatMap(row => row.split(" ")));
      if (id !== "M122") {
        await expect.soft(figure.locator("[data-cell]")).toHaveText(givens.rows.flatMap(row => row.split(" ")));
      }
    }
  }

  if (id === "M093" || id === "M109") {
    await expect.soft(figure.locator("svg rect")).toHaveCount(1);
    // M093 has DB as the sole diagonal. M109 supplies the centre and leaves the cuts to the learner.
    const lines = await figure.locator("svg line").evaluateAll(elements => elements.map(line =>
      ["x1", "y1", "x2", "y2"].map(name => Number(line.getAttribute(name)))));
    const vertex = (label: string) => figure.locator("svg g").filter({ hasText: new RegExp("^" + label + "$") })
      .locator("circle").evaluate(circle => [Number(circle.getAttribute("cx")), Number(circle.getAttribute("cy"))]);
    const [a, b, d] = await Promise.all([vertex("A"), vertex("B"), vertex("D")]);
    if (id === "M093") {
      expect.soft(lines).toEqual([[...d, ...b]]);
    } else {
      expect.soft(lines).toEqual([]);
      expect.soft(await vertex("O")).toEqual([(a[0] + b[0]) / 2, (a[1] + d[1]) / 2]);
    }
  }

  if (id === "M114") {
    // 10 is on the middle row and on the sight line from ? to 14. The answer stays a question mark.
    const geometry = await figure.locator("svg").evaluate(svg => {
      const marks = [...svg.querySelectorAll("g")].map(group => {
        const dot = group.querySelector("circle")!;
        return [Number(dot.getAttribute("cx")), Number(dot.getAttribute("cy"))];
      });
      const sightLine = svg.querySelector(".library-sight-line")!;
      const ends = ["x1", "y1", "x2", "y2"].map(name => Number(sightLine.getAttribute(name)));
      return { marks, ends };
    });
    const [far, near, camera] = geometry.marks;
    expect.soft(geometry.ends).toEqual([...far, ...camera]);
    expect.soft(near[0]).toBeCloseTo((far[0] + camera[0]) / 2);
    expect.soft(near[1]).toBeCloseTo((far[1] + camera[1]) / 2);
  }

  const legend = figure.locator("figcaption");
  if (id === "M065" || id === "M067") {
    await expect.soft(legend).toHaveText(givens.alt);
    await expect.soft(legend).toHaveAttribute("aria-hidden", "true");
  } else {
    await expect.soft(legend).toHaveCount(0);
  }
}

async function checkPrinterMarks(figure: Locator) {
  const rows = await figure.locator("pre").evaluate(pre => {
    const node = pre.firstChild;
    const context = document.createElement("canvas").getContext("2d");
    if (!node?.textContent || !context) throw new Error("Missing printer marks or canvas");
    const style = getComputedStyle(pre);
    context.font = style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
    const mark = context.measureText("■");
    const inkWidth = mark.actualBoundingBoxLeft + mark.actualBoundingBoxRight;
    return [...node.textContent.matchAll(/■+/gu)].map(match => {
      const starts = Array.from({ length: match[0].length }, (_, index) => {
        const range = document.createRange();
        range.setStart(node, match.index + index);
        range.setEnd(node, match.index + index + 1);
        return range.getBoundingClientRect().left;
      });
      return { count: starts.length, gaps: starts.slice(1).map((left, index) => left - starts[index] - inkWidth) };
    });
  });
  expect.soft(rows.map(row => row.count)).toEqual([2, 3, 5]);
  for (const { gaps } of rows) {
    for (const gap of gaps) expect.soft(gap, "Adjacent printer marks have visible space").toBeGreaterThanOrEqual(2);
  }
}

async function clippedMarks(figure: Locator) {
  return figure.evaluate(root => {
    const bounds = root.getBoundingClientRect();
    const outside = (box: DOMRect, container: DOMRect) => box.left < container.left - 1
      || box.right > container.right + 1 || box.top < container.top - 1 || box.bottom > container.bottom + 1;
    const clipped: string[] = [];
    if (bounds.left < 0 || bounds.right > document.documentElement.clientWidth + 1) clipped.push("figure");
    for (const mark of root.querySelectorAll("pre, [data-cell], figcaption, svg text, svg rect, svg line, svg path, svg circle, svg polygon")) {
      const box = mark.getBoundingClientRect();
      const svgBounds = mark instanceof SVGElement ? mark.ownerSVGElement?.getBoundingClientRect() : undefined;
      const style = getComputedStyle(mark);
      const label = mark.textContent?.trim() || mark.getAttribute("data-cell") || mark.localName;
      if ((!box.width && !box.height) || style.visibility !== "visible" || style.opacity === "0"
          || outside(box, bounds) || (svgBounds && outside(box, svgBounds))) {
        clipped.push(label);
        continue;
      }

      if (!(mark instanceof HTMLElement) || !mark.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(mark);
      if ([...range.getClientRects()].some(text => outside(text, bounds) || (mark.matches("pre, figcaption") && outside(text, box)))) {
        clipped.push(label);
      }
    }
    return clipped;
  });
}

test.skip(!source, "The authorised problem library is absent.");
test.describe.configure({ mode: "parallel", timeout: 90_000 });
test.use({ viewport, hasTouch: true, isMobile: true, reducedMotion: "reduce" });

for (const locale of ["en", "uk", "ru"] as const) {
  test("W48 compact figure access in " + locale, async ({ page }) => {
    const problems = libraryEdition(source ?? [], locale).problems.filter(item => item.figure);
    expect(problems, "Required illustrated originals").toHaveLength(37);
    const copy = libraryWords(locale);
    await startLocale(page, locale);
    expect((await page.goto("practice/library/"))?.status()).toBe(200);
    await ready(page);
    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("html")).toHaveCSS("font-size", "32px");

    for (const item of problems) {
      await test.step(item.id, async () => {
        const givens = item.figure!;
        await page.locator("#library-search").fill(item.id);
        await page.locator("#library-item-" + item.id).press("Enter");
        const article = page.getByRole("article", { name: copy.problem + " " + item.id, exact: true });
        await expect(article.locator("#library-question")).toBeFocused();
        await expect(article.locator(".library-problem-text")).toHaveText(item.question);
        const figure = article.getByRole("img", { name: givens.alt, exact: true });
        const original = article.locator(".library-model-original");
        const summary = original.locator("summary");
        if (disclosed.has(item.id)) {
          await expect.soft(summary).toHaveAccessibleName(libraryModelWords(locale).original);
          await expect.soft(figure).toHaveCount(0);
          const target = await summary.boundingBox();
          expect.soft(target?.width).toBeGreaterThanOrEqual(44);
          expect.soft(target?.height).toBeGreaterThanOrEqual(44);
          await summary.press("Enter");
          await expect.soft(summary).toBeFocused();
          await expect(original).toHaveAttribute("open", "");
        } else {
          await expect.soft(original).toHaveCount(0);
        }

        await expect(figure).toBeVisible();
        await expect.soft(article.locator(".library-figure")).toHaveCount(1);
        await checkGivens(figure, item.id, givens);
        expect.soft(await clippedMarks(figure), "All visual marks fit inside the original").toEqual([]);
        expect.soft(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
        if (item.id === "M091") {
          await checkPrinterMarks(figure);
          const normalText = await page.addStyleTag({ content: "html { font-size: 100% !important; }" });
          try {
            await expect.soft(page.locator("html")).toHaveCSS("font-size", "16px");
            await checkPrinterMarks(figure);
            expect.soft(await clippedMarks(figure)).toEqual([]);
            expect.soft(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
          } finally {
            await normalText.evaluate(node => { node.parentNode?.removeChild(node); });
          }
        }

        const check = article.getByRole("button", { name: copy.check, exact: true });
        const speech = await article.ariaSnapshot();
        expect.soft(speech).toContain(await figure.ariaSnapshot());
        const headingIndex = speech.indexOf("heading");
        const figureIndex = speech.indexOf(givens.alt);
        const checkIndex = speech.indexOf('button "' + copy.check + '"');
        expect.soft(headingIndex).toBeGreaterThanOrEqual(0);
        expect.soft(figureIndex).toBeGreaterThan(headingIndex);
        expect.soft(checkIndex).toBeGreaterThan(figureIndex);
        await expect.soft(check).toBeVisible();
        await expect.soft(article.locator(".library-solution")).toHaveCount(0);
        await expect.soft(article.locator("#library-feedback")).toBeEmpty();
        await expect.soft(article).not.toContainText(item.solution);
        expect.soft(speech).not.toContain(item.solution);

        if (disclosed.has(item.id)) {
          await summary.press("Enter");
          await expect.soft(summary).toBeFocused();
          await expect.soft(figure).toHaveCount(0);
          await summary.tap();
          await expect.soft(figure).toBeVisible();
        }
        await page.getByRole("button", { name: copy.backToList, exact: true }).press("Enter");
        await expect.soft(page.locator("#library-item-" + item.id)).toBeFocused();
      });
    }
  });
}
