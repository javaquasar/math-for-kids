import { expect, test, type Page } from "./english-fixture";
import { base, heading, questionA } from "./c04-fixture";

const initialQuestions = {
  C01: "Which oranges show the remainder?",
  C02: "Which picture has more plates?",
  C03: "How many oranges did we start with?",
  C04: questionA,
  C05: "Share 11 oranges equally among 4 plates. How many are left?",
  C06: "What do we call the amount left after all full rounds?",
  C07: "Do all the tiles fit into full rows of 5?",
  C08: "Which factor pair matches this rectangle?",
  C09: "Which statement matches this multiplication?",
  C10: "Will 19 tiles fit a 3 × 6 frame exactly?",
  C11: "What do we call each number we multiply to make a product?",
  C12: "What do the digits of 203 add up to?",
  C13: "Which number divides evenly by 3, and why?",
  C14: "Mia says both numbers divide evenly by 3 because they end in 3. Is she right?",
  C15: "What do we call the result of adding all the digits?",
};
const outcome = /^(You got it!|You got it with help!|You corrected it!|Not quite yet|Let’s look together)$/;
const addition203 = /\b2\s*(?:\+|plus)\s*0\s*(?:\+|plus)\s*3\b/i;
const addition401 = /\b4\s*(?:\+|plus)\s*0\s*(?:\+|plus)\s*1\b/i;
const sum = /\b(?:5|five)\b/i;
const digitSum = /\b(?:digit[\s-]+sums?|sum of (?:the )?digits)\b/i;
const firstChoices: Record<string, string> = {
  C01: "Outside the plates",
  C02: "Picture B",
  C07: "Yes, every tile belongs to a full row.",
  C09: "3 is a factor of 21 and 21 is a multiple of 3.",
  C10: "No",
  C13: "Only 132. Its digits add to a multiple of 3, but those of 142 do not.",
  C14: "No. Only the digits of 123 add to a multiple of 3.",
};
const firstTextAnswers: Record<string, { label: string; value: string }> = {
  C03: { label: "Starting total", value: "13" },
  C05: { label: "Oranges left", value: "3" },
  C06: { label: "Your word", value: "remainder" },
  C10: { label: "Product", value: "18" },
  C11: { label: "Your word", value: "factor" },
  C12: { label: "Your answer", value: "5" },
  C15: { label: "Your word", value: "digit sum" },
};

function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

async function promptOnly(page: Page) {
  await expect(page.getByRole("main").getByRole("heading", { name: outcome, level: 1 })).toHaveCount(0);
  await expect(button(page, "Try another")).toHaveCount(0);
}

async function learnerText(page: Page) {
  const main = page.getByRole("main");
  const svgText = await main.locator("svg text:visible").allTextContents();
  return [[await main.innerText(), ...svgText].join("\n"), await main.ariaSnapshot()];
}

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.locator("html, main").evaluateAll((regions) => regions
    .filter((region) => region.scrollWidth > region.clientWidth)
    .map((region) => `${region.tagName}: ${region.scrollWidth} > ${region.clientWidth}`));
  expect(overflow).toEqual([]);
}

test.use({ hasTouch: true });

test("lists C01 through C15 in Review and links the two new Learn lessons", async ({ page }) => {
  await page.goto("review/");
  await expect(heading(page, "Review")).toBeVisible();
  const reviewLinks = page.getByRole("main").getByRole("link");
  const publishedCards = await reviewLinks.evaluateAll((links) => links.map(
    (link) => new URL(link.getAttribute("href")!, location.href).pathname,
  ).filter((path) => /\/review\/C\d{2}\/$/.test(path)));
  expect([...new Set(publishedCards)].sort()).toEqual(Object.keys(initialQuestions).map((id) => base + `review/${id}/`));
  await expect(page.getByRole("main").getByRole("link", { name: "04 Check the plates", exact: true })).toBeVisible();

  await page.goto("learn/");
  for (const path of ["learn/arrays/rows-and-tiles/", "learn/digits/adding-digits/"]) {
    const shortcut = page.locator(`main a[href="${base + path}"]`);
    await expect(shortcut).toBeVisible();
    const navigationPromise = page.waitForURL((url) => url.pathname === base + path);
    await shortcut.press("Enter");
    await navigationPromise;
    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
    expect((await page.reload())?.status()).toBe(200);
    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto("learn/");
  }
});

for (const [id, question] of Object.entries(initialQuestions)) {
  const assessment = id === "C04" ? "" : " and accepts the independent answer";
  test(`${id} opens its first English prompt directly and on reload${assessment}`, async ({ page }) => {
    const path = `review/${id}/`;
    const phaseRequests: string[] = [];
    page.on("request", (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.startsWith(base + "steps/")) phaseRequests.push(pathname);
    });

    expect((await page.goto(path))?.status()).toBe(200);
    const title = heading(page, question);
    const expectedRequests = [base + "steps/edition-en.json"];
    if (id !== "C04") expectedRequests.push(base + `steps/${id}-A-prompt.json`);
    await expect(button(page, "Check")).toBeEnabled();
    await expect(title).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
    await promptOnly(page);
    expect([...new Set(phaseRequests)]).toEqual(expectedRequests);

    phaseRequests.length = 0;
    expect((await page.reload())?.status()).toBe(200);
    await expect(button(page, "Check")).toBeEnabled();
    await expect(title).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === base + path && !url.search && !url.hash);
    await promptOnly(page);
    expect([...new Set(phaseRequests)]).toEqual(expectedRequests);

    if (id === "C04") return;
    const textAnswer = firstTextAnswers[id];
    if (textAnswer) await page.getByRole("textbox", { name: textAnswer.label, exact: true }).fill(textAnswer.value);
    if (firstChoices[id]) await page.getByRole("radio", { name: firstChoices[id], exact: true }).check();
    if (id === "C08") {
      const sides = page.getByRole("combobox");
      await expect(sides).toHaveCount(2);
      await sides.nth(0).selectOption("5");
      await sides.nth(1).selectOption("3");
    }
    await button(page, "Check").press("Enter");
    await expect(heading(page, "You got it!")).toBeVisible();
  });
}

test("C05 distinguishes blank and fractional input from zero and preserves a zero draft", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("review/C05/");
  const left = page.getByRole("textbox", { name: "Oranges left", exact: true });
  const check = button(page, "Check");
  const alert = page.getByRole("alert");
  await expect(heading(page, initialQuestions.C05)).toBeVisible();

  await check.press("Enter");
  await expect(alert).toBeVisible();
  await expect(left).toBeFocused();
  await expect(left).toBeInViewport();
  await expect(left).toHaveValue("");
  await promptOnly(page);

  await left.fill("3.5");
  await check.press("Enter");
  await expect(alert).toBeVisible();
  await expect(left).toBeFocused();
  await expect(left).toHaveValue("3.5");
  await promptOnly(page);

  await left.fill("3");
  await check.press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
  await button(page, "Replay").press("Enter");
  await expect(button(page, "Show next step")).toBeVisible();
  await button(page, "Show next step").press("Enter");
  await button(page, "Try another").press("Enter");
  await expect(heading(page, "Share 12 oranges equally among 4 plates. How many are left?")).toBeVisible();
  await expect(left).toHaveValue("");
  await promptOnly(page);
  await noHorizontalOverflow(page);
  await check.press("Enter");
  await expect(alert).toBeVisible();
  await expect(left).toBeFocused();
  await expect(left).toHaveValue("");

  await left.fill("0");
  await button(page, "Pause").press("Enter");
  await page.getByRole("dialog").getByRole("button", { name: "Resume", exact: true }).press("Enter");
  await expect(button(page, "Pause")).toBeFocused();
  await expect(left).toHaveValue("0");
  await page.getByRole("navigation").getByRole("link", { name: "Review", exact: true }).press("Enter");
  await expect(heading(page, "Review")).toBeVisible();
  await page.goBack();
  await expect(left).toHaveValue("0");
  await promptOnly(page);
  await check.press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
  await expect(button(page, "Try another")).toBeVisible();
});

test("C10 retains the completed part, gives partial feedback and offers a fresh independent pair", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("review/C10/");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  const product = page.getByRole("textbox", { name: "Product", exact: true });
  const yes = page.getByRole("radio", { name: "Yes", exact: true });
  const no = page.getByRole("radio", { name: "No", exact: true });
  const alert = page.getByRole("alert");
  const check = button(page, "Check");
  await expect(product).toBeVisible();
  for (const text of await learnerText(page)) expect(text).not.toMatch(/\b(?:18|eighteen)\b/i);
  await noHorizontalOverflow(page);

  await product.fill("18");
  await check.press("Enter");
  await expect(alert).toBeVisible();
  await expect(yes).toBeFocused();
  await expect(yes).toBeInViewport();
  await expect(product).toHaveValue("18");
  await expect(yes).not.toBeChecked();
  await expect(no).not.toBeChecked();
  await promptOnly(page);

  await no.press("Space");
  await product.clear();
  await check.press("Enter");
  await expect(alert).toBeVisible();
  await expect(product).toBeFocused();
  await expect(product).toBeInViewport();
  await expect(no).toBeChecked();
  await promptOnly(page);

  await product.fill("18.5");
  await check.press("Enter");
  await expect(alert).toBeVisible();
  await expect(product).toBeFocused();
  await expect(no).toBeChecked();
  await promptOnly(page);

  await product.fill("18");
  await yes.press("Space");
  await check.press("Enter");
  await expect(heading(page, "Not quite yet")).toBeVisible();
  await expect(page.getByText("Your product is right. Compare it with the tiles available.", { exact: true })).toBeVisible();
  await button(page, "Try again").press("Enter");
  await expect(product).toBeFocused();

  await product.fill("18");
  await no.press("Space");
  await button(page, "Get a hint").press("Enter");
  await expect(button(page, "Hide hint")).toBeVisible();
  await expect(product).toHaveValue("18");
  await expect(no).toBeChecked();
  await noHorizontalOverflow(page);
  await check.press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();

  await button(page, "Try another").press("Enter");
  await expect(heading(page, "Will 20 tiles fit a 4 × 5 frame exactly?")).toBeVisible();
  await expect(product).toHaveValue("");
  await expect(yes).not.toBeChecked();
  await expect(no).not.toBeChecked();
  await expect(button(page, "Get a hint")).toBeVisible();
  await promptOnly(page);
  await product.fill("20");
  await page.getByText("Yes", { exact: true }).tap();
  await expect(yes).toBeChecked();
  await check.press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
});

test("C06 rejects an unapproved foreign form and accepts the normalized English term", async ({ page }) => {
  await page.goto("review/C06/");
  const word = page.getByRole("textbox", { name: "Your word", exact: true });
  const check = button(page, "Check");
  await expect(word).toBeVisible();
  for (const text of await learnerText(page)) expect(text).not.toMatch(/\bremainders?\b/i);
  await word.fill("остача");
  await check.press("Enter");
  await expect(heading(page, "Not quite yet")).toBeVisible();
  await button(page, "Try again").press("Enter");
  await expect(word).toBeFocused();
  await word.fill("  ReMaInDeR  ");
  await check.press("Enter");
  await expect(heading(page, "You corrected it!")).toBeVisible();
});

test("C11 keeps the recalled word out of the picture and visible prompt", async ({ page }) => {
  await page.goto("review/C11/");
  const word = page.getByRole("textbox", { name: "Your word", exact: true });
  await expect(word).toBeVisible();
  for (const text of await learnerText(page)) expect(text).not.toMatch(/\bfactors?\b/i);
  await word.fill("factor");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
});

test("C12 hides the sum while C15 shows the sum and hides its name", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("review/C12/");
  const answer = page.getByRole("textbox", { name: "Your answer", exact: true });
  await expect(answer).toBeVisible();
  await expect(page.getByRole("img", { name: "203. 2 plus 0 plus 3 equals a blank.", exact: true })).toBeVisible();
  for (const text of await learnerText(page)) {
    expect(text).toMatch(addition203);
    expect(text).not.toMatch(sum);
  }
  await noHorizontalOverflow(page);
  await answer.fill("5");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();

  await page.goto("review/C15/");
  const word = page.getByRole("textbox", { name: "Your word", exact: true });
  await expect(word).toBeVisible();
  const figure = page.getByRole("img", { name: "401. 4 plus 0 plus 1 equals 5.", exact: true });
  await expect(figure).toBeVisible();
  expect((await figure.locator(".card-diagram-digit-line").innerText()).replace(/\s/g, "")).toBe("401");
  for (const text of await learnerText(page)) {
    expect(text).toMatch(addition401);
    expect(text).toMatch(sum);
    expect(text).not.toMatch(digitSum);
    expect(text).not.toContain("Look at the plus signs. What is being added to get the result?");
  }
  await noHorizontalOverflow(page);
  await word.fill("5");
  await button(page, "Check").press("Enter");
  await expect(page.getByRole("alert")).toHaveText("Type a word or phrase.");
  await expect(word).toBeFocused();
  await promptOnly(page);
  await button(page, "Get a hint").press("Enter");
  await expect(button(page, "Hide hint")).toBeVisible();
  await expect(page.getByText("Look at the plus signs. What is being added to get the result?", { exact: false })).toBeVisible();
  for (const text of await learnerText(page)) expect(text).not.toMatch(digitSum);
  await word.fill(" DIGIT   SUM ");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
});

test("C03 keeps its draft and records no result when the deferred explanation is unavailable", async ({ page }) => {
  await page.route("**/steps/C03-A-explanation.json", route => route.abort(), { times: 1 });
  await page.goto("review/C03/");
  const total = page.getByRole("textbox", { name: "Starting total", exact: true });
  const check = button(page, "Check");
  await total.fill("13");
  await check.press("Enter");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(heading(page, initialQuestions.C03)).toBeVisible();
  await expect(total).toHaveValue("13");
  await expect(check).toBeDisabled();
  await promptOnly(page);

  await button(page, "Try loading again").press("Enter");
  await expect(check).toBeEnabled();
  await expect(total).toHaveValue("13");
  await promptOnly(page);
  await check.press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
});

for (const available of [false, true]) {
  test("C12 counts only a displayed lesson as help, notes available = " + available, async ({ page }) => {
    if (!available) await page.route("**/steps/digits-notes.json", route => route.abort());
    await page.goto("review/C12/");
    const draft = page.getByRole("textbox");
    await draft.fill("5");
    await page.getByRole("link", { name: "Learn", exact: true }).click();
    await page.getByRole("link", { name: /Digits Look for patterns/ }).click();
    if (available) await expect(page.getByText("Words to remember")).toBeVisible();
    else await expect(button(page, "Try loading again")).toBeVisible();
    await page.goBack();
    await expect(heading(page, "Learn")).toBeVisible();
    await page.goBack();
    await expect(draft).toHaveValue("5");
    await button(page, "Check").click();
    await expect(heading(page, available ? "You got it with help!" : "You got it!")).toBeVisible();
  });
}

test("C01 shares one draft between picture taps and keyboard choices", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("review/C01/");
  const loose = page.locator('[data-region="loose"]');
  await loose.tap();
  await expect(page.getByRole("radio", { name: "Outside the plates" })).toBeChecked();
  const plates = page.getByRole("radio", { name: "On the plates" });
  await plates.press("Space");
  await expect(loose).toHaveAttribute("data-selected", "false");
  await expect(page.locator('[data-region="plates"]')).toHaveAttribute("data-selected", "true");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "Not quite yet")).toBeVisible();
  await button(page, "Try again").press("Enter");
  await loose.tap();
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You corrected it!")).toBeVisible();
});
