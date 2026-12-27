import { expect, tabPastLanguage, test, type Page } from "./english-fixture";
import { base, cardPath, correctA, expectFigures, heading, questionA, wrongA } from "./c04-fixture";

const rulePath = "reference/rule/R2/";
const questionB = "Can we stop now with 3 oranges on each plate?";
const correctB = "No, the loose oranges make exactly one more round.";

async function openRule(page: Page) {
  await page.getByRole("button", { name: "Get a hint", exact: true }).click();
  await page.getByRole("link", { name: "See the rule", exact: true }).click();
  await expect(page).toHaveURL((url) => url.pathname === base + rulePath);
}

async function reopenCardFromReview(page: Page) {
  await page.getByRole("navigation", { name: "Workbook" }).getByRole("link", { name: "Review" }).click();
  await page.getByRole("link", { name: "04 Check the plates" }).click();
  await expect(page).toHaveURL((url) => url.pathname === base + cardPath);
}

async function backToOriginalCard(page: Page) {
  for (const path of ["review/", rulePath, cardPath]) {
    await page.goBack();
    await expect(page).toHaveURL((url) => url.pathname === base + path);
  }
}

test("keeps the rule, scroll position and original link through a card visit", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 525 });
  await page.goto("learn/sharing/another-round/");
  await page.locator("#sharing-rule-summary").click();
  const start = page.getByRole("link", { name: "Explain when to stop" });
  await start.scrollIntoViewIfNeeded();
  await start.focus();
  const top = await page.evaluate(() => window.scrollY);
  expect(top).toBeGreaterThan(0);
  await start.press("Enter");
  await page.getByRole("link", { name: "Back to Sharing" }).click();
  await expect(start).toBeFocused();
  await expect(page.getByText("The remainder is zero or more", { exact: false })).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeCloseTo(top, 0);
});

test("returns to the cover without losing motion settings or the pattern draft", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "Try the workbook" }).click();
  await page.getByLabel("Pattern title").fill("Blue stars");
  await page.getByRole("button", { name: "Back to cover" }).click();
  const explore = page.getByRole("link", { name: "Explore lessons" });
  await explore.click();
  await expect(page.getByRole("heading", { name: "Learn", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByLabel("Still steps").check();
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Back to cover" }).click();
  await expect(explore).toBeFocused();
  await page.getByRole("button", { name: "Try the workbook" }).click();
  await expect(page.getByLabel("Pattern title")).toHaveValue("Blue stars");
  await expect(page.locator("[data-still]")).toHaveAttribute("data-still", "true");
  expect(page.url()).not.toContain("Blue");
});

test("recovers from an unavailable in-app topic without inventing a place or progress", async ({ page }) => {
  await page.goto("learn/");
  await expect(page.getByRole("heading", { name: "Learn", exact: true })).toBeVisible();
  // Reproduce a stale browser history entry without requesting a server rewrite.
  await page.evaluate(() => {
    window.history.pushState(null, "", "../topics/retired/");
    window.dispatchEvent(new PopStateEvent("popstate"));
  });
  await expect(page.getByRole("heading", { name: "Choose another topic" })).toBeVisible();
  await page.getByRole("link", { name: "Back to topics" }).click();
  await expect(page.getByRole("heading", { name: "Learn", exact: true })).toBeVisible();
});

test("mobile keyboard order follows the visible header", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("learn/");
  const header = page.getByRole("banner");
  const controls = [
    header.getByRole("link", { name: "Math for Kids home" }),
    header.getByRole("link", { name: "Learn" }),
    header.getByRole("link", { name: "Review" }),
    header.getByRole("link", { name: "Practice" }),
    header.getByRole("link", { name: "Challenges" }),
    header.getByRole("link", { name: "My progress" }),
    header.getByRole("button", { name: "Settings" }),
  ];
  let previous: { x: number; y: number; height: number } | null = null;
  await expect(controls[0]).toBeVisible();
  for (const control of controls) {
    await tabPastLanguage(page);
    await expect(control).toBeFocused();
    const box = await control.boundingBox();
    if (previous && box) {
      const sameRow = box.y < previous.y + previous.height && previous.y < box.y + box.height;
      if (sameRow) expect(box.x).toBeGreaterThan(previous.x);
      else expect(box.y).toBeGreaterThan(previous.y);
    }
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    previous = box;
  }
});

test("keeps a restored draft in view after changing viewport and text size in R2", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.goto(cardPath);
  await expectFigures(page, ["a.svg"]);
  const draft = page.getByRole("radio", { name: wrongA, exact: true });
  await draft.check();
  await openRule(page);
  await page.setViewportSize({ width: 320, height: 480 });
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });

  await page.goBack();
  await expect(heading(page, questionA)).toBeVisible();
  await expect(draft).toBeChecked();
  await expect(draft).toBeFocused();
  await expect(draft).toBeInViewport({ ratio: 1 });
  await expect(draft.locator("xpath=..")).toBeInViewport({ ratio: 0.95 });
});

test("focuses the current case heading when the saved choice from an older entry is gone", async ({ page }) => {
  await page.goto(cardPath);
  await expectFigures(page, ["a.svg"]);
  const originalDraft = page.getByRole("radio", { name: wrongA, exact: true });
  await originalDraft.check();
  await openRule(page);
  await reopenCardFromReview(page);
  await expect(originalDraft).toBeChecked();
  await page.getByRole("radio", { name: correctA, exact: true }).check();
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await page.getByRole("button", { name: "Try another", exact: true }).click();
  await expect(heading(page, questionB)).toBeVisible();

  await backToOriginalCard(page);
  await expect(originalDraft).toHaveCount(0);
  const currentHeading = heading(page, questionB);
  await expect(currentHeading).toBeFocused();
  await expect(currentHeading).toBeInViewport({ ratio: 1 });
});

test("does not restore a saved hint control from A when the same ID is used by B", async ({ page }) => {
  await page.goto(cardPath);
  await expectFigures(page, ["a.svg"]);
  await page.getByRole("radio", { name: wrongA, exact: true }).check();
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(heading(page, "Not quite yet")).toBeVisible();
  await openRule(page);
  await reopenCardFromReview(page);
  await page.getByRole("button", { name: "Show why", exact: true }).click();
  await page.getByRole("button", { name: "Try another", exact: true }).click();
  await expect(heading(page, questionB)).toBeVisible();

  await backToOriginalCard(page);
  await expect(page.getByRole("button", { name: "Get a hint", exact: true })).toBeVisible();
  await expect(heading(page, questionB)).toBeFocused();
});

test("keeps newly focused page headings in view at 200 percent text size", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto("learn/sharing/another-round/");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await page.getByRole("link", { name: "Explain when to stop", exact: true }).press("Enter");
  await expect(heading(page, questionA)).toBeFocused();
  await expect(heading(page, questionA)).toBeInViewport({ ratio: 1 });
  await expectFigures(page, ["a.svg"]);

  await page.getByRole("button", { name: "Get a hint", exact: true }).press("Enter");
  await page.getByRole("link", { name: "See the rule", exact: true }).press("Enter");
  const ruleHeading = heading(page, "The remainder rule");
  await expect(ruleHeading).toBeFocused();
  await expect(ruleHeading).toBeInViewport({ ratio: 1 });
});

test("keeps a focused result heading visible when text enlarges on the same route", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto(cardPath);
  await expectFigures(page, ["a.svg"]);
  const check = page.getByRole("button", { name: "Check", exact: true });
  await page.getByRole("radio", { name: correctA, exact: true }).press("Space");
  await check.press("Enter");
  await page.getByRole("button", { name: "Try another", exact: true }).press("Enter");
  await expectFigures(page, ["b.svg"]);
  await page.getByRole("radio", { name: correctB, exact: true }).press("Space");
  await check.press("Enter");
  const result = heading(page, "You got it!");
  await expect(result).toBeFocused();
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  await expect(result).toBeFocused();
  await expect(result).toBeInViewport({ ratio: 1 });
});
