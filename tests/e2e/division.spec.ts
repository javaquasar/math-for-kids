import { expect, test, type Locator, type Page } from "./english-fixture";
import { base, heading } from "./c04-fixture";

const sharingPath = "learn/sharing/another-round/";
const c05Path = "review/C05/";
const c05A = "Share 11 oranges equally among 4 plates. How many are left?";
const c05B = "Share 12 oranges equally among 4 plates. How many are left?";

function button(scope: Page | Locator, name: string) {
  return scope.getByRole("button", { name, exact: true });
}

function sharingLab(page: Page) {
  return page.getByRole("region", { name: "Sharing lab", exact: true });
}

function sharingWork(page: Page) {
  return page.getByRole("region", { name: "Sharing work", exact: true });
}

async function expectBoard(scope: Locator, total: number, counts: number[], loose: number) {
  const board = scope.getByTestId("division-board");
  await expect(board).toHaveAttribute("data-total", String(total));
  await expect(board).toHaveAttribute("data-plates", String(counts.length));
  await expect(board).toHaveAttribute("data-loose", String(loose));
  await expect.poll(() => board.locator("[data-count]").evaluateAll(
    (plates) => plates.map((plate) => Number(plate.getAttribute("data-count"))),
  )).toEqual(counts);
}

async function expectDistribution(lab: Locator, total: number, plates: number, each: number, loose: number) {
  await expectBoard(lab, total, Array<number>(plates).fill(each), loose);
  await expect(lab.getByTestId("division-equation"))
    .toHaveAttribute("aria-label", `${total} = ${plates} × ${each} + ${loose}`);
  const status = lab.getByRole("status");
  await expect(status).toHaveCount(1);
  await expect(status).toContainText(`${each} on each plate. ${loose ? `${loose} left.` : "None left."}`);
}

async function exploreC05Quantities(lab: Locator) {
  await expectDistribution(lab, 14, 3, 4, 2);
  const remove = button(lab, "Remove one orange");
  await remove.focus();
  for (let count = 0; count < 3; count++) await remove.press("Enter");
  await button(lab, "Add one plate").press("Enter");
  await expectDistribution(lab, 11, 4, 2, 3);
}

test.use({ hasTouch: true });

test("completes and reverses the next round and settles both rapid keyboard increments", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(sharingPath);
  const lab = sharingLab(page);
  const add = button(lab, "Add one orange");
  const remove = button(lab, "Remove one orange");
  await expectDistribution(lab, 14, 3, 4, 2);

  await add.press("Enter");
  await expectDistribution(lab, 15, 3, 5, 0);
  await expect(add).toBeFocused();
  await button(lab, "Replay").press("Enter");
  await expectDistribution(lab, 15, 3, 5, 0);
  await button(lab, "Compare").press("Enter");
  await expect(lab.getByText("Before", { exact: true })).toBeVisible();
  await expect(lab.getByText("Now", { exact: true })).toBeVisible();

  await remove.press("Enter");
  await expectDistribution(lab, 14, 3, 4, 2);
  await expect(remove).toBeFocused();
  await add.focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expectDistribution(lab, 16, 3, 5, 1);
  await expect(add).toBeFocused();
  await button(lab, "Reset").press("Enter");
  await expectDistribution(lab, 14, 3, 4, 2);
});

test("guides the learner from twelve through the complete round and into the next remainder", async ({ page }) => {
  await page.goto(sharingPath);
  const lab = sharingLab(page);
  await button(lab, "Guided steps").press("Enter");
  await expectDistribution(lab, 12, 3, 4, 0);
  for (const [total, each, loose] of [[13, 4, 1], [14, 4, 2], [15, 5, 0], [16, 5, 1]]) {
    await button(lab, "Add one orange").press("Enter");
    await expectDistribution(lab, total, 3, each, loose);
  }
});

test("Reset interrupts an unfinished round without letting it settle afterward", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(sharingPath);
  const lab = sharingLab(page);
  await expectDistribution(lab, 14, 3, 4, 2);

  const start = new Date("2026-01-01T00:00:00Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(start.getTime() + 1000);
  await button(lab, "Add one orange").press("Enter");
  await expect(lab.getByTestId("division-board")).toHaveAttribute("data-total", "15");
  await expect(lab).toHaveAttribute("data-moving", "true");
  await expect(lab.getByTestId("division-board").locator("svg text, ol")).toHaveCount(0);
  await expect(lab.getByTestId("division-equation")).toHaveCount(0);
  await expect(lab.getByRole("status")).toBeEmpty();
  const reset = button(lab, "Reset");
  await reset.press("Enter");
  await expect(lab).not.toHaveAttribute("data-moving", "true");
  await page.clock.runFor(1000);

  await expectDistribution(lab, 14, 3, 4, 2);
  await expect(reset).toBeFocused();
});

test("shares by hand and distinguishes uneven plates from a full round still available", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(sharingPath);
  const lab = sharingLab(page);
  await button(lab, "Share by hand").tap();
  await expectBoard(lab, 14, [0, 0, 0], 14);
  const check = button(lab, "Check arrangement");
  await check.press("Enter");
  await expect(lab).toContainText(/another round/i);
  await expectBoard(lab, 14, [0, 0, 0], 14);

  await button(lab, "Select a loose orange").press("Enter");
  await button(lab, "Give to plate 1").press("Enter");
  await expectBoard(lab, 14, [1, 0, 0], 13);
  await check.press("Enter");
  await expect(lab).toContainText(/same number/i);
  await expectBoard(lab, 14, [1, 0, 0], 13);

  await button(lab, "Take from plate 1").press("Enter");
  await expectBoard(lab, 14, [0, 0, 0], 14);
  const round = button(lab, "Give one to each");
  for (let each = 1; each <= 4; each++) {
    await round.press("Enter");
    await expectBoard(lab, 14, [each, each, each], 14 - 3 * each);
  }
  await check.press("Enter");
  await expectDistribution(lab, 14, 3, 4, 2);
  const sizes = await lab.evaluate((region) => ({
    width: region.clientWidth,
    scrollWidth: region.scrollWidth,
    documentWidth: document.documentElement.clientWidth,
    documentScrollWidth: document.documentElement.scrollWidth,
  }));
  expect(sizes.scrollWidth).toBeLessThanOrEqual(sizes.width);
  expect(sizes.documentScrollWidth).toBeLessThanOrEqual(sizes.documentWidth);
});

test("keeps the same quantities with reduced motion and reaches the zero and plate limits", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(sharingPath);
  const lab = sharingLab(page);
  await expectDistribution(lab, 14, 3, 4, 2);
  await button(lab, "Add one orange").press("Enter");
  await expectDistribution(lab, 15, 3, 5, 0);
  expect(await lab.getAttribute("data-moving")).not.toBe("true");
  await button(lab, "Replay").press("Enter");
  await expect(lab.getByText("Before", { exact: true })).toBeVisible();
  await expect(lab.getByText("Now", { exact: true })).toBeVisible();
  await expectDistribution(lab, 15, 3, 5, 0);

  const remove = button(lab, "Remove one orange");
  for (let total = 15; total > 2; total--) await remove.press("Enter");
  await expectDistribution(lab, 2, 3, 0, 2);
  await remove.press("Enter");
  await remove.press("Enter");
  await expectDistribution(lab, 0, 3, 0, 0);
  await expect(remove).toHaveAttribute("aria-disabled", "true");
  await remove.press("Enter");
  await expectDistribution(lab, 0, 3, 0, 0);

  const fewerPlates = button(lab, "Remove one plate");
  await fewerPlates.press("Enter");
  await fewerPlates.press("Enter");
  await expectDistribution(lab, 0, 1, 0, 0);
  await expect(fewerPlates).toHaveAttribute("aria-disabled", "true");
  await fewerPlates.press("Enter");
  await expectDistribution(lab, 0, 1, 0, 0);
});

test("shares the maximum cleanly from 23 over six plates to 24 over one", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(sharingPath);
  const lab = sharingLab(page);
  const addOrange = button(lab, "Add one orange");
  const addPlate = button(lab, "Add one plate");
  await expectDistribution(lab, 14, 3, 4, 2);
  for (let n = 14; n < 23; n++) await addOrange.press("Enter");
  for (let n = 3; n < 6; n++) await addPlate.press("Enter");
  await expectDistribution(lab, 23, 6, 3, 5);
  await expect(addPlate).toHaveAttribute("aria-disabled", "true");

  await addOrange.press("Enter");
  await expectDistribution(lab, 24, 6, 4, 0);
  await expect(addOrange).toHaveAttribute("aria-disabled", "true");
  await addOrange.press("Enter");
  await expectDistribution(lab, 24, 6, 4, 0);

  const removePlate = button(lab, "Remove one plate");
  for (let n = 6; n > 1; n--) await removePlate.press("Enter");
  await expectBoard(lab, 24, [24], 0);
  await expect(lab.getByTestId("division-equation")).toHaveAttribute("aria-label", "24 = 1 × 24 + 0");
  await expect(lab.getByRole("status")).toContainText(/24 on (?:the|each) plate\. None left\./);
  await expect(removePlate).toHaveAttribute("aria-disabled", "true");
});

test("C05 keeps manual work and the answer across hint return and Reset retains help", async ({ page }) => {
  await page.goto(c05Path);
  await expect(heading(page, c05A)).toBeVisible();
  const work = sharingWork(page);
  const input = page.getByRole("textbox", { name: "Oranges left", exact: true });
  await expectBoard(work, 11, [0, 0, 0, 0], 11);
  await expect(work.getByTestId("division-equation")).toHaveCount(0);
  for (const name of ["Check arrangement", "Give one to each", "Guided steps", "Explore", "Compare", "Replay"]) {
    await expect(button(work, name)).toHaveCount(0);
  }

  const tools = work.locator("#sharing-work-tools");
  await expect(button(work, "Select a loose orange")).toBeHidden();
  await tools.press("Enter");
  await button(work, "Select a loose orange").press("Enter");
  await button(work, "Give to plate 1").press("Enter");
  await expectBoard(work, 11, [1, 0, 0, 0], 10);
  await tools.press("Enter");
  await expect(button(work, "Select a loose orange")).toBeHidden();
  await expectBoard(work, 11, [1, 0, 0, 0], 10);
  await input.fill("3");
  await button(page, "Get a hint").press("Enter");
  await expect(button(page, "Hide hint")).toBeVisible();
  await page.getByRole("link", { name: "See the lesson", exact: true }).press("Enter");
  await expect(page).toHaveURL((url) => url.pathname === base + sharingPath);
  await expect(sharingLab(page)).toBeVisible();
  await page.getByRole("link", { name: "Back to card", exact: true }).press("Enter");

  await expect(page).toHaveURL((url) => url.pathname === base + c05Path);
  await expect(input).toHaveValue("3");
  await expect(input).toBeFocused();
  await expect(button(page, "Hide hint")).toBeVisible();
  await expectBoard(work, 11, [1, 0, 0, 0], 10);
  await tools.press("Enter");
  await button(work, "Reset").press("Enter");
  await expectBoard(work, 11, [0, 0, 0, 0], 11);
  await expect(input).toHaveValue("3");
  await expect(button(page, "Hide hint")).toBeVisible();
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
});

test("grades the same numbers visited in Sharing lab as assisted when C05 is opened from Review", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(sharingPath);
  await exploreC05Quantities(sharingLab(page));
  await page.getByRole("navigation").getByRole("link", { name: "Review", exact: true }).press("Enter");
  await expect(heading(page, "Review")).toBeVisible();
  await page.getByRole("main").getByRole("link", { name: "05 Share the oranges", exact: true }).press("Enter");
  await expect(heading(page, c05A)).toBeVisible();
  await expectBoard(sharingWork(page), 11, [0, 0, 0, 0], 11);
  await expect(button(page, "Get a hint")).toBeVisible();
  await page.getByRole("textbox", { name: "Oranges left", exact: true }).fill("3");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
});

test("uses a different case when Sharing lab offers a fresh card after showing A", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(sharingPath);
  const lab = sharingLab(page);
  await exploreC05Quantities(lab);
  await lab.getByRole("link", { name: "Try a fresh card", exact: true }).press("Enter");
  await expect(heading(page, c05B)).toBeVisible();
  const work = sharingWork(page);
  await expectBoard(work, 12, [0, 0, 0, 0], 12);
  await expect(work.getByTestId("division-equation")).toHaveCount(0);
  const input = page.getByRole("textbox", { name: "Oranges left", exact: true });
  await expect(input).toHaveValue("");
  await input.fill("0");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
});

test("uses picture taps and keyboard cancellation on C05 without filling or evaluating the answer", async ({ page }) => {
  await page.goto(c05Path);
  const work = sharingWork(page);
  const loose = work.locator('[data-target="loose"]');
  await loose.tap();
  await page.keyboard.press("Escape");
  await expect(work.locator('[data-target="plate-2"]')).toHaveCount(0);
  await loose.tap();
  await work.locator('[data-target="plate-2"]').tap();
  await expectBoard(work, 11, [0, 1, 0, 0], 10);
  await work.locator("#sharing-work-tools").press("Enter");
  await button(work, "Select a loose orange").press("Enter");
  await button(work, "Give to plate 1").press("Escape");
  await expect(button(work, "Give to plate 1")).toHaveAttribute("aria-disabled", "true");
  await loose.tap();
  await work.locator('[data-target="plate-1"]').tap();
  await expectBoard(work, 11, [1, 1, 0, 0], 9);
  await expect(page.getByRole("textbox")).toHaveValue("");
  await expect(work.getByTestId("division-equation")).toHaveCount(0);
  await expect(heading(page, c05A)).toBeVisible();
});

test("Reset remembers all shown cases and offers guided practice", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(sharingPath);
  const lab = sharingLab(page);
  await exploreC05Quantities(lab);
  await button(lab, "Add one orange").click();
  await expectDistribution(lab, 12, 4, 3, 0);
  for (const [controls, total, plates, each, loose] of [
    [["Add one orange", "Add one orange"], 14, 4, 3, 2],
    [["Remove one orange", "Remove one plate"], 13, 3, 4, 1],
    [["Add one orange", "Add one orange", "Add one orange"], 16, 3, 5, 1],
    [["Add one plate", "Add one plate"], 16, 5, 3, 1],
    [["Remove one plate"], 16, 4, 4, 0],
    [["Remove one orange", "Remove one orange", "Remove one orange", "Remove one orange", "Remove one orange", "Remove one orange"], 10, 4, 2, 2],
    [["Add one orange", "Add one plate"], 11, 5, 2, 1],
    [["Remove one orange", "Remove one orange"], 9, 5, 1, 4],
    [["Remove one orange", "Remove one orange"], 7, 5, 1, 2],
    [["Remove one plate", "Remove one plate"], 7, 3, 2, 1],
  ] as const) {
    for (const control of controls) await button(lab, control).press("Enter");
    await expectDistribution(lab, total, plates, each, loose);
  }
  await button(lab, "Reset").click();
  await expectDistribution(lab, 14, 3, 4, 2);
  await expect(lab.getByRole("link", { name: "Try a fresh card" })).toHaveCount(0);
  await lab.getByRole("link", { name: "Practise with help" }).click();
  for (const answer of ["3", "0"]) {
    if (answer === "0") await button(page, "Try another").click();
    await expect(page.getByText("Practice only. This won’t change your review date.", { exact: true })).toBeVisible();
    await page.getByRole("textbox").fill(answer);
    await button(page, "Check").click();
    await expect(heading(page, "You got it with help!")).toBeVisible();
  }
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  expect(await page.evaluate(() => new Promise<number>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const request = db.transaction("attempts").objectStore("attempts").count();
      request.onsuccess = () => { db.close(); resolve(request.result); };
      request.onerror = () => reject(request.error);
    };
  }))).toBe(0);
});
