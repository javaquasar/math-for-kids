import { expect, test } from "./english-fixture";
import { base, cardPath, clueA, correctA, expectFigures, heading, questionA, wrongA } from "./c04-fixture";

const reasonA = "Give one of the 5 loose oranges to each of the 4 plates. One orange remains.";
const questionB = "Can we stop now with 3 oranges on each plate?";
const correctB = "No, the loose oranges make exactly one more round.";
const proposedA = "Four plates with three oranges on each and five oranges outside.";
const correctedA = "Four plates with four oranges on each and one outside.";
const correctedB = "Three plates with four oranges on each. The loop is empty.";
const retainedMiss = "Your first try needs another look.";

test("completes independent A, replays its two steps, then checks a fresh B and returns to Sharing", async ({ page }) => {
  await page.goto("learn/sharing/another-round/");
  const tryOne = page.getByRole("link", { name: "Explain when to stop", exact: true });
  await tryOne.press("Enter");
  await expect(heading(page, questionA)).toBeFocused();
  await expectFigures(page, ["a.svg"]);

  const correct = page.getByRole("radio", { name: correctA, exact: true });
  await correct.press("Space");
  await expect(correct).toBeChecked();
  const check = page.getByRole("button", { name: "Check", exact: true });
  await check.press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
  await expect(page.getByText(reasonA, { exact: true })).toBeVisible();
  await expectFigures(page, ["a.svg", "a-final.svg"]);
  await expect(page.getByRole("img", { name: proposedA, exact: true })).toBeVisible();
  await expect(page.getByRole("img", { name: correctedA, exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Replay", exact: true }).press("Enter");
  await expectFigures(page, ["a.svg"]);
  await expect(page.getByRole("img", { name: correctedA, exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Show next step", exact: true }).press("Enter");
  await expectFigures(page, ["a.svg", "a-final.svg"]);
  await expect(heading(page, "You got it!")).toBeVisible();

  const another = page.getByRole("button", { name: "Try another", exact: true });
  await another.press("Enter");
  await expect(page).toHaveURL((url) => url.pathname === base + cardPath && !url.search && !url.hash);
  await expect(heading(page, questionB)).toBeVisible();
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await expectFigures(page, ["b.svg"]);
  await expect(page.getByText(reasonA, { exact: true })).toHaveCount(0);
  await page.getByRole("radio", { name: correctB, exact: true }).press("Space");
  await check.press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
  await expectFigures(page, ["b.svg", "b-final.svg"]);
  await expect(page.getByRole("img", { name: correctedB, exact: true })).toBeVisible();
  await expect(another).toBeVisible();

  await page.getByRole("link", { name: "Back to Sharing", exact: true }).press("Enter");
  await expect(heading(page, "Sharing")).toBeVisible();
  await expect(tryOne).toBeFocused();
});

test("keeps the original miss visible through disclosure and marks a same-case success as assisted", async ({ page }) => {
  await page.goto(cardPath);
  await expectFigures(page, ["a.svg"]);
  const check = page.getByRole("button", { name: "Check", exact: true });
  await page.getByRole("radio", { name: wrongA, exact: true }).press("Space");
  await check.press("Enter");
  await expect(heading(page, "Not quite yet")).toBeVisible();
  await expectFigures(page, ["a.svg"]);
  await expect(page.getByText(reasonA, { exact: true })).toBeHidden();

  await page.getByRole("button", { name: "Show why", exact: true }).press("Enter");
  await expect(heading(page, "One more round")).toBeVisible();
  await expect(page.locator('main [data-tone="success"]')).toHaveCount(0);
  await expect(page.getByText(retainedMiss, { exact: true })).toBeVisible();
  await expect(page.getByText(reasonA, { exact: true })).toBeVisible();
  await expectFigures(page, ["a.svg", "a-final.svg"]);

  await page.getByRole("button", { name: "Try again", exact: true }).press("Enter");
  await expect(page.getByRole("radio").first()).toBeFocused();
  await expect(heading(page, questionA)).toBeVisible();
  await expectFigures(page, ["a.svg"]);
  await page.getByRole("radio", { name: correctA, exact: true }).press("Space");
  await check.press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
  await expect(page.getByText(retainedMiss, { exact: true })).toBeVisible();
});

test("distinguishes an unaided correction from an independent first check", async ({ page }) => {
  await page.goto(cardPath);
  await expectFigures(page, ["a.svg"]);
  const check = page.getByRole("button", { name: "Check", exact: true });
  await page.getByRole("radio", { name: wrongA, exact: true }).press("Space");
  await check.press("Enter");
  await expect(heading(page, "Not quite yet")).toBeVisible();
  await page.getByRole("button", { name: "Try again", exact: true }).press("Enter");
  await expect(page.getByRole("radio").first()).toBeFocused();
  await expect(heading(page, questionA)).toBeVisible();
  await page.getByRole("radio", { name: correctA, exact: true }).press("Space");
  await check.press("Enter");
  await expect(heading(page, "You corrected it!")).toBeVisible();
  await expect(page.getByText(retainedMiss, { exact: true })).toBeVisible();
  await expectFigures(page, ["a.svg", "a-final.svg"]);
});

test("reveals the explanation on request without creating a miss", async ({ page }) => {
  await page.goto(cardPath);
  await expectFigures(page, ["a.svg"]);
  await page.getByRole("button", { name: "Get a hint", exact: true }).press("Enter");
  await expect(page.getByText(clueA, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Show why", exact: true }).press("Enter");

  await expect(heading(page, "One more round")).toBeVisible();
  await expect(page.locator('main [data-tone="success"]')).toHaveCount(0);
  await expect(page.getByText(retainedMiss, { exact: true })).toHaveCount(0);
  await expectFigures(page, ["a.svg", "a-final.svg"]);
  await page.getByRole("button", { name: "Try again", exact: true }).press("Enter");
  await expect(page.getByRole("radio").first()).toBeFocused();
  await expect(heading(page, questionA)).toBeVisible();
  const choice = page.getByRole("radio", { name: correctA, exact: true });
  await choice.press("Space");
  await expect(choice).toBeChecked();
  const check = page.getByRole("button", { name: "Check", exact: true });
  await expect(check).toBeEnabled();
  await check.press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
  await expect(page.getByText(retainedMiss, { exact: true })).toHaveCount(0);
});

test("blocks Check on a missing correction figure and keeps the selected answer for retry", async ({ page }) => {
  const correctionPath = base + "media/a-final.svg";
  let releaseMissingFigure!: () => void;
  const missingFigure = new Promise<void>((resolve) => {
    releaseMissingFigure = resolve;
  });
  await page.route((url) => url.pathname === correctionPath, async (route) => {
    await missingFigure;
    const missingURL = new URL("missing.svg", route.request().url());
    const response = await route.fetch({ url: missingURL.href });
    expect(response.status()).toBe(404);
    await route.fulfill({ response });
  }, { times: 1 });
  await page.goto(cardPath);
  await expectFigures(page, ["a.svg"]);
  const correct = page.getByRole("radio", { name: correctA, exact: true });
  const check = page.getByRole("button", { name: "Check", exact: true });
  await correct.press("Space");
  try {
    const pending = page.waitForRequest((request) => new URL(request.url()).pathname === correctionPath);
    await check.press("Enter");
    await pending;
    await expect(check).toBeDisabled();
    await page.keyboard.press("Enter");
    await expect(heading(page, questionA)).toBeVisible();
  } finally {
    releaseMissingFigure();
  }
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(heading(page, questionA)).toBeVisible();
  await expect(correct).toBeChecked();
  await expectFigures(page, ["a.svg"]);
  await expect(page.getByText(reasonA, { exact: true })).toBeHidden();

  await page.getByRole("button", { name: "Try loading again", exact: true }).press("Enter");
  await expect(check).toBeEnabled();
  await expect(correct).toBeChecked();
  await expect(heading(page, questionA)).toBeVisible();
  await expectFigures(page, ["a.svg"]);
  await check.press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
  await expect(page.getByText(retainedMiss, { exact: true })).toHaveCount(0);
  await expectFigures(page, ["a.svg", "a-final.svg"]);
});

for (const duringCard of [false, true]) {
  test(`opening the lesson rule ${duringCard ? "after" : "before"} starting the card gives the expected outcome`, async ({ page }) => {
    if (duringCard) {
      await page.goto(cardPath);
      await page.getByRole("radio", { name: wrongA }).check();
      await page.getByRole("link", { name: "Learn", exact: true }).click();
      await expect(heading(page, "Learn")).toBeVisible();
      await page.getByRole("link", { name: "Sharing Make equal groups", exact: true }).click();
      await expect(heading(page, "Sharing")).toBeVisible();
    } else {
      await page.goto("learn/sharing/another-round/");
    }
    await page.locator("#sharing-rule-summary").click();
    await expect(page.locator("details")).toHaveAttribute("open", "");
    await page.getByRole("link", { name: "Explain when to stop" }).click();
    if (duringCard) await expect(page.getByRole("radio", { name: wrongA })).toBeChecked();
    await page.getByRole("radio", { name: correctA }).check();
    await page.getByRole("button", { name: "Check", exact: true }).click();
    await expect(heading(page, duringCard ? "You got it with help!" : "You got it!")).toBeVisible();
  });
}

test("rejects a stale explanation without grading and requires another deliberate check", async ({ page }) => {
  await page.route("**/steps/A-explanation.json", route =>
    route.fulfill({ json: { expectedOptionId: "other" } }), { times: 1 });
  await page.goto(cardPath);
  const choice = page.getByRole("radio", { name: correctA });
  await choice.check();
  const check = page.getByRole("button", { name: "Check", exact: true });
  await check.click();
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(check).toBeDisabled();
  await page.getByRole("button", { name: "Try loading again" }).click();
  await expect(check).toBeEnabled();
  await expect(choice).toBeChecked();
  await expect(heading(page, questionA)).toBeVisible();
  await check.click();
  await expect(heading(page, "You got it!")).toBeVisible();
});

test("revisiting R2 through Forward counts as help on the fresh case", async ({ page }) => {
  await page.goto(cardPath);
  await page.getByRole("button", { name: "Get a hint" }).click();
  await page.getByRole("link", { name: "See the rule" }).click();
  await expect(heading(page, "The remainder rule")).toBeVisible();
  await page.goBack();
  await page.getByRole("button", { name: "Show why" }).click();
  await expect(page.getByText("1 < 4", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Try another" }).click();
  await expect(heading(page, questionB)).toBeVisible();
  await page.getByRole("radio", { name: correctB }).check();
  await page.goForward();
  await expect(heading(page, "The remainder rule")).toBeVisible();
  await page.goBack();
  await expect(heading(page, questionB)).toBeVisible();
  await expect(page.getByRole("radio", { name: correctB })).toBeChecked();
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(heading(page, "You got it with help!")).toBeVisible();
  await expect(page.getByText("0 < 3", { exact: true })).toBeVisible();
});

test("replay survives a detour and the tab title never discloses a previous solution", async ({ page }) => {
  await page.goto(cardPath);
  const stop = "We can stop now. There are fewer loose oranges than plates.";
  await page.getByRole("button", { name: "Get a hint" }).click();
  await page.getByRole("button", { name: "Show why" }).click();
  await expect(page.getByText(stop, { exact: false })).toBeVisible();
  await page.getByRole("link", { name: "Back to Review" }).click();
  await page.getByRole("link", { name: "04 Check the plates" }).click();
  await expect(heading(page, "One more round")).toBeVisible();
  await page.getByRole("button", { name: "Replay" }).click();
  await page.getByRole("link", { name: "Learn", exact: true }).click();
  await expect(heading(page, "Learn")).toBeVisible();
  await page.goBack();
  await expectFigures(page, ["a.svg"]);
  await expect(heading(page, questionA)).toBeVisible();
  await expect(page.getByText(stop, { exact: false })).toHaveCount(0);
  await expect(page.getByText("1 < 4", { exact: true })).toHaveCount(0);
  await expect(page).not.toHaveTitle(/one more round/i);
  await page.getByRole("button", { name: "Show next step" }).click();
  await expectFigures(page, ["a.svg", "a-final.svg"]);
  await page.getByRole("button", { name: "Try another" }).click();
  await expect(heading(page, questionB)).toBeVisible();
  await expect(page).not.toHaveTitle(/one more round|17 oranges/i);
  await expect(page.getByText(stop, { exact: false })).toHaveCount(0);
});
