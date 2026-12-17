import { expect, test, type Locator } from "./english-fixture";

type CardVisibility = {
  id: string;
  clue: string;
  reason: string;
  given?: RegExp;
  hidden?: RegExp;
};

const cards: CardVisibility[] = [
  { id: "C01", clue: "Imagine one more round.", reason: "The 3 oranges outside the plates are the remainder.", given: /which oranges show the remainder/i },
  { id: "C02", clue: "Count each plate once.", reason: "Both hold 12 oranges." },
  { id: "C03", clue: "Multiply to count the oranges on the plates.", reason: "Count the extra orange once to get 13.", hidden: /\b(?:13|thirteen)\b/i },
  { id: "C04", clue: "How many oranges do we need for one more round?", reason: "Give one of the 5 loose oranges to each of the 4 plates.", given: /five oranges outside/i, hidden: /four plates with four oranges on each and one outside/i },
  { id: "C05", clue: "Give every plate one orange at a time.", reason: "The 3 left cannot fill another round.", given: /11 oranges/i, hidden: /11\s*(?:=|equals)\s*4\s*(?:×|times)\s*2\s*(?:\+|plus)\s*3|2 on each plate\.\s*3 left/i },
  { id: "C06", clue: "Think of the word for what stays outside the equal groups.", reason: "The word is remainder.", hidden: /\bremainders?\b/i },
  { id: "C07", clue: "Count the tiles outside the complete rows.", reason: "All 10 tiles form 2 full rows of 5.", hidden: /10 is divisible by 5/i },
  { id: "C08", clue: "Count tiles along the top and down one side.", reason: "There are 3 rows of 5.", hidden: /\b(?:3\s*(?:×|times)\s*5|5\s*(?:×|times)\s*3)\b/i },
  { id: "C09", clue: "Find the product.", reason: "We multiply 3 by 7 to make 21." },
  { id: "C10", clue: "Multiply the rows by the places in one row.", reason: "One of the 19 tiles stays outside", given: /19 tiles/i, hidden: /\b18 places\b|\b1 (?:spare|missing)\b|3\s*(?:×|times)\s*6\s*(?:=|equals)\s*18/i },
  { id: "C11", clue: "Count the rows and the tiles in one row. What do we call each of the two numbers we multiply?", reason: "Each number is a factor.", hidden: /\bfactors?\b/i },
  { id: "C12", clue: "Trace the digits from left to right.", reason: "Add 3 to get 5.", given: /2\s*(?:plus|\+)\s*0\s*(?:plus|\+)\s*3/i, hidden: /(?:=|equals|sum is)\s*(?:5|five)\b/i },
  { id: "C13", clue: "Add the digits in each number.", reason: "The sums are 6 and 7.", hidden: /\b(?:6|7|six|seven)\b/i },
  { id: "C14", clue: "Keep the last digit the same.", reason: "The last digit alone cannot decide it.", hidden: /\b(?:6|7|six|seven)\b/i },
  { id: "C15", clue: "Look at the plus signs. What is being added to get the result?", reason: "The digit sum of 401 is 5.", given: /4\s*(?:plus|\+)\s*0\s*(?:plus|\+)\s*1\s*(?:equals|=)\s*5/i, hidden: /\b(?:digit[\s-]+sums?|sum of (?:the )?digits)\b/i },
];

async function expectConcealed(main: Locator, card: CardVisibility) {
  for (const text of [await main.innerText(), await main.ariaSnapshot()]) {
    expect(text).not.toContain(card.reason);
    if (card.hidden) expect(text).not.toMatch(card.hidden);
  }
}

test.use({ hasTouch: true, reducedMotion: "reduce" });

for (const card of cards) {
  test(`${card.id} keeps the assessed information hidden until its explanation in grayscale`, async ({ page }) => {
    await page.goto(`review/${card.id}/`);
    await page.addStyleTag({ content: "body { filter: grayscale(1); }" });
    const main = page.getByRole("main");
    const check = main.getByRole("button", { name: "Check", exact: true });
    const hint = main.getByRole("button", { name: "Get a hint", exact: true });
    const explanation = main.getByText(card.reason, { exact: false });
    const clue = main.getByText(card.clue, { exact: false });

    await expect(check).toBeEnabled();
    await expect(page.locator("body")).toHaveCSS("filter", "grayscale(1)");
    await expect(main.getByRole("radio", { checked: true })).toHaveCount(0);
    await expect(clue).toHaveCount(0);
    expect(await main.ariaSnapshot()).not.toContain(card.clue);
    if (card.given) expect(await main.ariaSnapshot()).toMatch(card.given);
    await expectConcealed(main, card);

    await hint.tap();
    await expect(clue).toBeVisible();
    expect(await main.ariaSnapshot()).toContain(card.clue);
    await expectConcealed(main, card);

    await main.getByRole("button", { name: "Show why", exact: true }).press("Enter");
    const title = card.id === "C04" ? "One more round" : "Let’s look together";
    await expect(main.getByRole("heading", { name: title, level: 1, exact: true })).toBeVisible();
    await expect(explanation).toBeVisible();
    expect(await main.ariaSnapshot()).toContain(card.reason);
  });
}
