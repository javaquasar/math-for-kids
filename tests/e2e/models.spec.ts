import { expect, test, type Locator } from "./english-fixture";

const arraysPath = "learn/arrays/rows-and-tiles/";
const digitsPath = "learn/digits/adding-digits/";

function button(scope: Locator, name: string) {
  return scope.getByRole("button", { name, exact: true });
}

function select(scope: Locator, name: string) {
  return scope.getByRole("combobox", { name, exact: true });
}

async function rectangle(lab: Locator, supply: number, rows: number, columns: number, spare = 0, missing = 0) {
  const picture = lab.getByTestId("rectangle");
  await expect(picture).toHaveAttribute("data-supply", String(supply));
  await expect(picture).toHaveAttribute("data-rows", String(rows));
  await expect(picture).toHaveAttribute("data-columns", String(columns));
  await expect(picture).toHaveAttribute("data-spare", String(spare));
  await expect(picture).toHaveAttribute("data-missing", String(missing));
}

async function numeral(lab: Locator, value: number, sum: number, remainder: number) {
  const picture = lab.getByTestId("numeral");
  await expect(picture).toHaveAttribute("data-value", String(value));
  await expect(picture).toHaveAttribute("data-sum", String(sum));
  await expect(picture).toHaveAttribute("data-remainder", String(remainder));
}

test.use({ hasTouch: true });

test("commits row proposals on Arrange, turns the same pair and leaves spares visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(arraysPath);
  const lab = page.getByRole("region", { name: "Arrays lab", exact: true });
  const status = lab.getByRole("status");
  const turn = button(lab, "Turn array");
  const arrange = button(lab, "Arrange");
  const rows = select(lab, "Rows");

  await rectangle(lab, 18, 3, 6);
  await expect(status).toHaveCount(1);
  await expect(status).toContainText("3 rows of 6");
  await turn.press("Enter");
  await rectangle(lab, 18, 6, 3);
  await expect(status).toContainText("6 rows of 3");
  await expect(turn).toBeFocused();
  await turn.press("Enter");
  await rectangle(lab, 18, 3, 6);

  await button(lab, "Show pairs").press("Enter");
  await expect(button(lab, "Hide pairs")).toBeVisible();
  for (const pair of ["1 × 18", "2 × 9", "3 × 6"]) await expect(lab.getByText(pair, { exact: true })).toBeVisible();
  await button(lab, "Hide pairs").press("Enter");

  await rows.selectOption("4");
  await rectangle(lab, 18, 3, 6);
  await arrange.press("Enter");
  await rectangle(lab, 18, 4, 4, 2);
  await expect(status).toContainText("4 rows of 4");
  await expect(status).toContainText("2 spare");
  await expect(turn).toBeDisabled();
  await button(lab, "Replay").press("Enter");
  await expect(lab.getByText("Before", { exact: true })).toBeVisible();
  await expect(lab.getByText("Now", { exact: true })).toBeVisible();
  await rectangle(lab, 18, 4, 4, 2);
  await button(lab, "Reset").press("Enter");
  await rectangle(lab, 18, 3, 6);
  await expect(rows).toHaveValue("3");
});

test("keeps the fixed 3 by 6 frame while checking 17, 18 and 19 tiles by keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(arraysPath);
  const lab = page.getByRole("region", { name: "Arrays lab", exact: true });
  await button(lab, "Check a frame").press("Enter");
  const status = lab.getByRole("status");
  const tiles = select(lab, "Tiles");
  const rows = select(lab, "Frame rows");
  const columns = select(lab, "Frame columns");
  const check = button(lab, "Check fit");

  await expect(rows).toHaveValue("3");
  await expect(columns).toHaveValue("6");
  await expect(status).not.toContainText(/exact fit|1 missing|1 spare/i);
  await tiles.selectOption("17");
  await expect(status).not.toContainText(/1 missing/i);
  await check.press("Enter");
  await rectangle(lab, 17, 3, 6, 0, 1);
  await expect(status).toContainText(/1 missing/i);

  await tiles.selectOption("18");
  await rectangle(lab, 17, 3, 6, 0, 1);
  await check.press("Enter");
  await rectangle(lab, 18, 3, 6);
  await expect(status).toContainText(/exact fit/i);

  await tiles.selectOption("19");
  await rectangle(lab, 18, 3, 6);
  await check.press("Enter");
  await rectangle(lab, 19, 3, 6, 1, 0);
  await expect(status).toContainText(/1 spare/i);
  await expect(status).toHaveCount(1);
  await expect(check).toBeFocused();
  await expect(check).toBeInViewport();
});

test("uses the latest digit on rapid input and cancels motion on Reset", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(digitsPath);
  const lab = page.getByRole("region", { name: "Digits lab", exact: true });
  const tens = button(lab, "Tens");
  const four = button(lab, "4");
  const six = button(lab, "6");
  const status = lab.getByRole("status");
  await numeral(lab, 132, 6, 0);
  await expect(tens).toHaveAttribute("aria-pressed", "true");
  await expect(status).toHaveCount(1);

  const start = new Date("2026-01-01T00:00:00Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(start.getTime() + 1000);
  await four.press("Enter");
  await numeral(lab, 142, 7, 1);
  await expect(lab).toHaveAttribute("data-moving", "true");
  await six.press("Enter");
  await numeral(lab, 162, 9, 0);
  await page.clock.runFor(1000);
  await expect(lab).not.toHaveAttribute("data-moving", "true");
  await numeral(lab, 162, 9, 0);
  await expect(status).toContainText(/162/);

  await four.press("Enter");
  await expect(lab).toHaveAttribute("data-moving", "true");
  const reset = button(lab, "Reset");
  await reset.press("Enter");
  await page.clock.runFor(1000);
  await numeral(lab, 132, 6, 0);
  await expect(lab).not.toHaveAttribute("data-moving", "true");
  await expect(tens).toHaveAttribute("aria-pressed", "true");
  await expect(reset).toBeFocused();
});

test("explains place values and zeros with keyboard, touch and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(digitsPath);
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  const lab = page.getByRole("region", { name: "Digits lab", exact: true });
  const zero = button(lab, "0");
  const status = lab.getByRole("status");
  await numeral(lab, 132, 6, 0);
  await button(lab, "4").press("Enter");
  await numeral(lab, 142, 7, 1);
  expect(await lab.getAttribute("data-moving")).not.toBe("true");
  await expect(status).toContainText(/\b7\b/);
  await expect(status).toContainText("47 groups of 3");
  await expect(status).toContainText("1 left");

  await button(lab, "Replay").press("Enter");
  await expect(lab.getByText("Before", { exact: true })).toBeVisible();
  await expect(lab.getByText("Now", { exact: true })).toBeVisible();
  await numeral(lab, 142, 7, 1);

  await zero.tap();
  await numeral(lab, 102, 3, 0);
  expect(await lab.ariaSnapshot()).toMatch(/1\s*(?:plus|\+)\s*0\s*(?:plus|\+)\s*2/i);
  await button(lab, "1").press("Enter");
  await numeral(lab, 112, 4, 1);
  await button(lab, "Hundreds").press("Enter");
  await numeral(lab, 112, 4, 1);
  await zero.press("Enter");
  await numeral(lab, 12, 3, 0);
  expect(await lab.ariaSnapshot()).toContain("0 hundreds, 1 ten, 2 ones");
  await button(lab, "Tens").press("Enter");
  await zero.press("Enter");
  await button(lab, "Ones").press("Enter");
  await zero.press("Enter");
  await numeral(lab, 0, 0, 0);
  await expect(status).toHaveCount(1);

  await expect(zero).toBeFocused();
  const keypadKey = await zero.boundingBox();
  expect(keypadKey?.width).toBeGreaterThanOrEqual(44);
  expect(keypadKey?.height).toBeGreaterThanOrEqual(44);
  const overflow = await page.locator("html, main").evaluateAll((regions) => regions
    .some((region) => region.scrollWidth > region.clientWidth));
  expect(overflow).toBe(false);
});

test("reduced motion shows comparisons by default and Replay reopens them", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const { path, name, change } of [
    { path: arraysPath, name: "Arrays lab", change: "Turn array" },
    { path: digitsPath, name: "Digits lab", change: "4" },
  ]) {
    await test.step(name, async () => {
      await page.goto(path);
      if (path === arraysPath) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
      const lab = page.getByRole("region", { name, exact: true });
      const compare = button(lab, "Compare");
      const before = lab.getByText("Before", { exact: true });
      const now = lab.getByText("Now", { exact: true });
      await expect(before).toHaveCount(0);

      await button(lab, change).tap();
      await expect(compare).toHaveAttribute("aria-pressed", "true");
      await expect(before).toBeVisible();
      await expect(now).toBeVisible();
      expect(await lab.getAttribute("data-moving")).not.toBe("true");

      await compare.press("Enter");
      await expect(compare).toHaveAttribute("aria-pressed", "false");
      await expect(before).toHaveCount(0);
      await expect(now).toHaveCount(0);
      await compare.press("Enter");
      await expect(compare).toHaveAttribute("aria-pressed", "true");
      await expect(before).toBeVisible();
      await expect(now).toBeVisible();

      await compare.press("Enter");
      await expect(before).toHaveCount(0);
      await button(lab, "Replay").press("Enter");
      await expect(compare).toHaveAttribute("aria-pressed", "true");
      await expect(before).toBeVisible();
      await expect(now).toBeVisible();
      expect(await lab.getAttribute("data-moving")).not.toBe("true");

      if (path === arraysPath) {
        await rectangle(lab, 18, 6, 3);
        const overflow = await lab.evaluate((region) => [document.documentElement, region]
          .some((element) => element.scrollWidth > element.clientWidth));
        expect(overflow).toBe(false);
      } else {
        await numeral(lab, 142, 7, 1);
      }
    });
  }
});

test("replays the changed tens digit without changing the selected ones place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(digitsPath);
  const lab = page.getByRole("region", { name: "Digits lab", exact: true });
  await numeral(lab, 132, 6, 0);

  const start = new Date("2026-01-01T00:00:00Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(start.getTime() + 1000);
  await button(lab, "4").press("Enter");
  await page.clock.runFor(1000);
  await numeral(lab, 142, 7, 1);
  await expect(lab).not.toHaveAttribute("data-moving", "true");
  const ones = button(lab, "Ones");
  await ones.press("Enter");
  await expect(ones).toHaveAttribute("aria-pressed", "true");

  await button(lab, "Replay").press("Enter");
  await expect(lab).toHaveAttribute("data-moving", "true");
  const outgoing = lab.getByTestId("numeral").locator("[data-outgoing]");
  await expect(outgoing).toHaveText("3");
  await expect(ones).toHaveAttribute("aria-pressed", "true");
  await numeral(lab, 142, 7, 1);
  await page.clock.runFor(1000);
  await expect(lab).not.toHaveAttribute("data-moving", "true");
  await expect(outgoing).toHaveCount(0);
  await expect(ones).toHaveAttribute("aria-pressed", "true");
  await numeral(lab, 142, 7, 1);
});
