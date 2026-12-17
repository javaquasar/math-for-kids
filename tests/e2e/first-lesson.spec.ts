import { expect, test, type Locator, type Page } from "./english-fixture";
import { base, clueA, correctA, expectFigures, heading, questionA, wrongA } from "./c04-fixture";

const questionB = "Can we stop now with 3 oranges on each plate?";
const correctB = "No, the loose oranges make exactly one more round.";
const reasonA = "Give one of the 5 loose oranges to each of the 4 plates. One orange remains.";
const acceptedA = "Four plates with four oranges on each and one outside.";
const reasonB = "Give each of the 3 plates one more orange. All 3 loose oranges are used.";
const acceptedB = "Three plates with four oranges on each. The loop is empty.";
const clueB = "Compare the number outside with the number of plates.";

async function keyboardFocus(target: Locator, phase: string) {
  await expect(target, phase).toBeFocused();
  await expect.soft(target, phase).toBeInViewport({ ratio: 0.95, timeout: 1200 });
  const label = target.locator("xpath=ancestor::label[1]");
  if (await label.count() && await label.evaluate((element) => element.getBoundingClientRect().height <= innerHeight)) {
    await expect.soft(label, phase + " outlined label").toBeInViewport({ ratio: 0.95, timeout: 1200 });
  }
  const ring = await target.evaluate((element) => {
    const label = element instanceof HTMLInputElement ? element.labels?.[0] : null;
    const style = getComputedStyle(label ?? element);
    return element.matches(":focus-visible") && style.outlineStyle !== "none" && parseFloat(style.outlineWidth) >= 2;
  });
  expect.soft(ring, phase + " has a visible keyboard outline").toBe(true);
}

async function layout(page: Page, phase: string) {
  const overflowing = await page.locator(
    "html, main, .journey-split, .study-copy, .card-actions, .card-choices, .card-frame, .wb-feedback, [role=dialog]",
  ).evaluateAll((regions) => regions
    .filter((region) => region.getClientRects().length && region.scrollWidth > region.clientWidth)
    .map((region) => `${region.tagName}.${region.className}: ${region.scrollWidth} > ${region.clientWidth}`));
  expect.soft(overflowing, phase + " horizontal overflow").toEqual([]);

  const controls = page.getByRole("main").getByRole("button")
    .or(page.getByRole("main").getByRole("link"))
    .or(page.getByRole("main").getByRole("radio"))
    .or(page.getByRole("dialog").getByRole("button"));
  const undersized = await controls.evaluateAll((elements) => elements.flatMap((element) => {
    const label = element instanceof HTMLInputElement ? element.labels?.[0] : null;
    const target = label ?? element;
    const { width, height } = target.getBoundingClientRect();
    return width >= 44 && height >= 44 ? [] : [`${target.textContent?.trim()}: ${width} × ${height}`];
  }));
  expect.soft(undersized, phase + " targets below 44 × 44 CSS px").toEqual([]);
}

async function hiddenAnswers(page: Page, ...answers: string[]) {
  const main = page.getByRole("main");
  const channels = [await main.textContent(), await main.ariaSnapshot()];
  for (const channel of channels) {
    for (const answer of answers) expect.soft(channel).not.toContain(answer);
  }
}

test.use({ hasTouch: true });

for (const { width, height, enlarged } of [
  { width: 360, height: 744, enlarged: false },
  { width: 320, height: 640, enlarged: true },
]) {
  test(`keeps C04 readable and keyboard focus visible at ${width}px${enlarged ? " with 200% text" : ""}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const requests: string[] = [];
    page.on("request", (request) => requests.push(new URL(request.url()).pathname));
    await page.goto("learn/sharing/another-round/");
    if (enlarged) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });

    const button = (name: string) => page.getByRole("button", { name, exact: true });
    const link = (name: string) => page.getByRole("link", { name, exact: true });
    const draft = page.getByRole("radio", { name: wrongA, exact: true });
    await link("Explain when to stop").press("Enter");
    await keyboardFocus(heading(page, questionA), "A prompt");
    await expectFigures(page, ["a.svg"]);
    await layout(page, "A prompt");
    await hiddenAnswers(page, clueA, reasonA, acceptedA);

    await page.keyboard.press("Tab");
    await keyboardFocus(draft, "First choice");
    await page.keyboard.press("Tab");
    await keyboardFocus(button("Check"), "Check before selecting");
    await page.keyboard.press("Enter");
    await expect(page.getByText("Choose an answer first.", { exact: true })).toBeVisible();
    await keyboardFocus(draft, "Blank check returns to first choice");
    await page.keyboard.press("Space");
    await expect(draft).toBeChecked();

    await button("Pause").press("Enter");
    await keyboardFocus(button("Resume"), "Pause dialog");
    await layout(page, "Pause dialog");
    await page.keyboard.press("Escape");
    await keyboardFocus(button("Pause"), "Pause dismissed");
    await expect(draft).toBeChecked();

    if (enlarged) await page.setViewportSize({ width, height: 480 });
    await button("Get a hint").press("Enter");
    const clue = page.getByText(clueA, { exact: true });
    await expect(clue).toBeVisible();
    await keyboardFocus(button("Hide hint"), "Hint open");
    await expect.configure({ soft: true, timeout: 1200 }).poll(() => clue.evaluate((element) => {
      const { top, bottom } = element.getBoundingClientRect();
      const visibleHeight = Math.min(innerHeight, bottom) - Math.max(0, top);
      return visibleHeight >= parseFloat(getComputedStyle(element).lineHeight);
    }), { message: "At least one line of the opened hint is in the viewport" }).toBe(true);
    await expect(draft).toHaveAccessibleDescription(clueA);
    await layout(page, "Hint open");
    await hiddenAnswers(page, reasonA, acceptedA);
    expect(requests).not.toContain(base + "media/a-final.svg");

    if (enlarged) await page.setViewportSize({ width, height });
    await page.keyboard.press("Tab");
    await keyboardFocus(button("Show why"), "Explain action after hint");
    await page.keyboard.press("Tab");
    await keyboardFocus(link("See the rule"), "Rule link after hint");
    await page.keyboard.press("Enter");
    await keyboardFocus(heading(page, "The remainder rule"), "Rule screen");
    await expectFigures(page, ["s.svg"]);
    await layout(page, "Rule screen");
    await page.keyboard.press("Shift+Tab");
    await keyboardFocus(link("Back to card"), "Rule return action");
    await page.keyboard.press("Enter");
    await expect(draft).toBeChecked();
    await expect(draft).toHaveAccessibleDescription(clueA);
    await keyboardFocus(draft, "Return from R2");

    await page.keyboard.press("Tab");
    await keyboardFocus(button("Check"), "Check retained choice");
    await page.keyboard.press("Enter");
    await keyboardFocus(heading(page, "Not quite yet"), "Miss feedback");
    await expectFigures(page, ["a.svg"]);
    await layout(page, "Miss feedback");
    await hiddenAnswers(page, reasonA, acceptedA);

    await button("Show why").press("Enter");
    await keyboardFocus(heading(page, "One more round"), "A explanation");
    await expectFigures(page, ["a.svg", "a-final.svg"]);
    await expect(page.getByText(reasonA, { exact: true })).toBeVisible();
    await layout(page, "A explanation");

    await button("Replay").press("Enter");
    await keyboardFocus(button("Show next step"), "First replay frame");
    await expectFigures(page, ["a.svg"]);
    await layout(page, "Replay");
    await hiddenAnswers(page, reasonA, acceptedA, "After one more round", "17 = 4 × 4 + 1");
    await page.keyboard.press("Enter");
    await keyboardFocus(button("Replay"), "Completed replay");
    await expectFigures(page, ["a.svg", "a-final.svg"]);

    await button("Try again").press("Enter");
    await keyboardFocus(draft, "Retry puts focus on the first choice");
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
    await expectFigures(page, ["a.svg"]);
    await layout(page, "A retry");
    await hiddenAnswers(page, reasonA, acceptedA);
    await page.keyboard.press("ArrowDown");
    const correctChoice = page.getByRole("radio", { name: correctA, exact: true });
    await keyboardFocus(correctChoice, "Retry's changed choice");
    await expect(correctChoice).toBeChecked();
    await page.keyboard.press("Tab");
    await keyboardFocus(button("Check"), "Check retry");
    await page.keyboard.press("Enter");
    await keyboardFocus(heading(page, "You got it with help!"), "Assisted retry result");
    await expect(page.getByText("Your first try needs another look.", { exact: true })).toBeVisible();
    await expectFigures(page, ["a.svg", "a-final.svg"]);

    await button("Try another").press("Enter");
    await keyboardFocus(heading(page, questionB), "Fresh B prompt");
    await expectFigures(page, ["b.svg"]);
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
    await layout(page, "B prompt");
    await hiddenAnswers(page, clueA, reasonA, reasonB, acceptedA, acceptedB, clueB, "12 = 3 × 4 + 0");
    expect(requests).not.toContain(base + "steps/B-explanation.json");
    expect(requests).not.toContain(base + "media/b-final.svg");
    await page.getByText(correctB, { exact: true }).tap();
    await expect(page.getByRole("radio", { name: correctB, exact: true })).toBeChecked();
    await button("Check").press("Enter");
    await keyboardFocus(heading(page, "You got it!"), "Independent B result");
    await expectFigures(page, ["b.svg", "b-final.svg"]);
    await layout(page, "B explanation");
    await link("Back to Sharing").press("Enter");
    await keyboardFocus(link("Explain when to stop"), "Return to Sharing");
  });
}
