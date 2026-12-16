import { expect, test } from "./english-fixture";
import { base, cardPath, clueA, correctA, expectFigures, heading, questionA, wrongA } from "./c04-fixture";

const rulePath = "reference/rule/R2/";

test.use({ trace: "on" });

test("keeps an unanswered draft through pause and R2, then records an assisted check", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  await page.goto(cardPath);
  await expect(heading(page, questionA)).toBeVisible();
  await expectFigures(page, ["a.svg"]);
  const check = page.getByRole("button", { name: "Check", exact: true });
  const draft = page.getByRole("radio", { name: wrongA, exact: true });
  await check.press("Enter");
  await expect(page.getByText("Choose an answer first.", { exact: true })).toBeVisible();
  await expect(draft).toBeFocused();
  await expect(draft).not.toBeChecked();
  expect(requests).not.toContain(base + "steps/A-explanation.json");

  await page.keyboard.press("Space");
  await expect(draft).toBeChecked();
  const pause = page.getByRole("button", { name: "Pause", exact: true });
  await pause.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Resume", exact: true }).press("Enter");
  await expect(dialog).toBeHidden();
  await expect(pause).toBeFocused();
  await expect(draft).toBeChecked();
  await pause.press("Enter");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(pause).toBeFocused();
  await expect(draft).toBeChecked();

  await page.getByRole("button", { name: "Get a hint", exact: true }).press("Enter");
  await expect(page.getByText(clueA, { exact: true })).toBeVisible();
  await expect(draft).toBeChecked();
  await expect(draft).toHaveAccessibleDescription(clueA);
  expect(requests).toContain(base + "steps/A-clue.json");
  expect(requests).not.toContain(base + "steps/A-explanation.json");
  expect(requests).not.toContain(base + "media/a-final.svg");
  const seeRule = page.getByRole("link", { name: "See the rule", exact: true });

  for (const browserBack of [false, true]) {
    await seeRule.press("Enter");
    await expect(page).toHaveURL((url) => url.pathname === base + rulePath);
    await expect(heading(page, "The remainder rule")).toBeVisible();
    await expectFigures(page, ["s.svg"]);
    if (browserBack) await page.goBack();
    else await page.getByRole("link", { name: "Back to card", exact: true }).press("Enter");

    await expect(heading(page, questionA)).toBeVisible();
    await expect(draft).toBeChecked();
    await expect(draft).toBeFocused();
    await expect(page.getByText(clueA, { exact: true })).toBeVisible();
    await expectFigures(page, ["a.svg"]);
  }

  await page.getByRole("button", { name: "Hide hint", exact: true }).press("Enter");
  await expect(page.getByText(clueA, { exact: true })).toBeHidden();
  await page.getByRole("radio", { name: correctA, exact: true }).press("Space");
  await check.press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
  await expectFigures(page, ["a.svg", "a-final.svg"]);

  await page.reload();
  await expect(heading(page, "You got it with help!")).toBeVisible();
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(page.getByText(clueA, { exact: true })).toBeHidden();
  await expectFigures(page, ["a.svg", "a-final.svg"]);
});
