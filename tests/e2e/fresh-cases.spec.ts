import { expect, test, type Page } from "./english-fixture";
import { base, heading } from "./c04-fixture";

type FreshCase = {
  id: string;
  next?: string;
  question: string;
  firstExplanation: string;
  replayHeading?: string;
  choice?: string;
  text?: [label: string, value: string];
  sides?: [string, string];
};

const freshCases: FreshCase[] = [
  { id: "C01", replayHeading: "Look closely", question: "Where is the remainder in this picture?", firstExplanation: "The 3 oranges outside the plates are the remainder.", choice: "Outside the plates" },
  { id: "C02", question: "Which picture has more oranges on each plate?", firstExplanation: "Both hold 12 oranges.", choice: "Picture A" },
  { id: "C03", question: "How many oranges are there in all?", firstExplanation: "Count the extra orange once to get 13.", text: ["Starting total", "14"] },
  { id: "C05", question: "Share 12 oranges equally among 4 plates. How many are left?", firstExplanation: "The 3 left cannot fill another round.", text: ["Oranges left", "0"] },
  { id: "C06", question: "What is the maths word for the number of loose oranges here?", firstExplanation: "The word is remainder.", text: ["Your word", "remainder"] },
  { id: "C07", question: "Do all the tiles fit into full rows of 4?", firstExplanation: "All 10 tiles form 2 full rows of 5.", choice: "No, at least one tile is left outside the full rows." },
  { id: "C08", replayHeading: "Look closely", question: "Which factor pair describes these sides?", firstExplanation: "Both arrangements use 15 tiles.", sides: ["4", "6"] },
  { id: "C09", question: "Which statement is true?", firstExplanation: "We multiply 3 by 7 to make 21.", choice: "20 is a multiple of 5 and 5 is a factor of 20." },
  { id: "C10", question: "Will 20 tiles fit a 4 × 5 frame exactly?", firstExplanation: "One of the 19 tiles stays outside", text: ["Product", "20"], choice: "Yes" },
  { id: "C11", question: "What is the maths word for one of the numbers multiplied to make this total?", firstExplanation: "Both 2 and 5 are factors of 10.", text: ["Your word", "factor"] },
  { id: "C12", question: "What do the digits of 407 add up to?", firstExplanation: "Start with 2. Adding 0 keeps it at 2.", text: ["Your answer", "11"] },
  { id: "C13", next: "G", question: "One class has 342 tickets. Another has 372. For each class, decide if all its tickets can go into packs of three. Choose the answer with its reason.", firstExplanation: "The sums are 6 and 7.", choice: "Both. Adding the digits gives a multiple of 3 each time." },
  { id: "C14", question: "Leo says neither number divides evenly by 3 because both end in 1. Is he right?", firstExplanation: "The last digit alone cannot decide it.", choice: "No. Only the digits of 201 add to a multiple of 3." },
  { id: "C15", question: "What is the maths name for the result shown here?", firstExplanation: "The digit sum of 401 is 5.", text: ["Your word", "digit sum"] },
];

function button(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true });
}

for (const fresh of freshCases) {
  test(`${fresh.id} replays a reveal and checks its next case with the applicable assistance history`, async ({ page }) => {
    const path = `review/${fresh.id}/`;
    const phaseRequests: string[] = [];
    page.on("request", (request) => phaseRequests.push(new URL(request.url()).pathname));
    await page.goto(path);
    const hint = button(page, "Get a hint");
    const why = button(page, "Show why");
    const check = button(page, "Check");
    const another = button(page, "Try another");
    const explanation = page.getByText(fresh.firstExplanation, { exact: false });
    const revealHeading = heading(page, "Let’s look together");
    const main = page.getByRole("main");

    await expect(hint).toBeEnabled();
    const firstQuestion = await main.getByRole("heading", { level: 1 }).innerText();
    await hint.press("Enter");
    await expect(why).toBeEnabled();
    await why.press("Enter");
    await expect(revealHeading).toBeVisible();
    await expect(explanation).toBeVisible();

    await button(page, "Replay").press("Enter");
    const nextStep = button(page, "Show next step");
    await expect(nextStep).toBeVisible();
    await expect(explanation).toHaveCount(0);
    expect(await main.ariaSnapshot()).not.toContain(fresh.firstExplanation);
    await expect(heading(page, fresh.replayHeading ?? firstQuestion)).toBeVisible();
    await nextStep.press("Enter");
    await expect(explanation).toBeVisible();
    await expect(revealHeading).toBeVisible();

    await another.press("Enter");
    await expect(heading(page, fresh.question)).toBeVisible();
    await expect(check).toBeEnabled();
    await expect(page).toHaveURL((url) => url.pathname === base + path && !url.search && !url.hash);
    await expect(hint).toBeVisible();
    await expect(button(page, "Hide hint")).toHaveCount(0);
    await expect(explanation).toHaveCount(0);
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
    expect(phaseRequests).toContain(base + `steps/${fresh.id}-${fresh.next ?? "B"}-prompt.json`);
    expect(phaseRequests).not.toContain(base + `steps/${fresh.id}-${fresh.next ?? "B"}-explanation.json`);

    if (fresh.text) {
      const [label, value] = fresh.text;
      const input = page.getByRole("textbox", { name: label, exact: true });
      await expect(input).toHaveValue("");
      await input.fill(value);
    }
    if (fresh.choice) {
      await page.getByRole("radio", { name: fresh.choice, exact: true }).check();
    }
    if (fresh.sides) {
      const sides = ["First side", "Second side"];
      for (const [index, value] of fresh.sides.entries()) {
        const side = page.getByRole("combobox", { name: sides[index], exact: true });
        await expect(side).toHaveValue("");
        await side.selectOption(value);
      }
    }
    await check.press("Enter");
    // A different picture still asks for the word just shown in the explanation.
    const recall = ["C06", "C11", "C15"].includes(fresh.id);
    await expect(heading(page, recall ? "You got it with help!" : "You got it!")).toBeVisible();
    if (fresh.id === "C05") {
      await expect(page.getByText("Three full rounds use all 12 oranges. Each plate has three oranges, and none are left outside, so the answer is 0.",
        { exact: true })).toBeVisible();
    }
    await expect(another).toBeVisible();
  });
}

test("C05 exact-sharing clue describes another full round without supplying zero", async ({ page }) => {
  await page.goto("review/C05/");
  const field = page.getByRole("textbox", { name: "Oranges left", exact: true });
  await field.fill("3");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it!")).toBeVisible();
  await button(page, "Try another").press("Enter");
  await expect(heading(page, "Share 12 oranges equally among 4 plates. How many are left?")).toBeVisible();
  await button(page, "Get a hint").press("Enter");
  await expect(field).toHaveAccessibleDescription("Give one orange to each plate in every full round. Can you use every orange?");
  await expect(field).toHaveValue("");
  await expect(page.getByTestId("division-equation")).toHaveCount(0);
  await field.fill("0");
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
});

test("C10 restores the draft and keyboard focus after consulting Arrays from its hint", async ({ page }) => {
  const card = "review/C10/";
  await page.goto(card);
  const product = page.getByRole("textbox", { name: "Product", exact: true });
  const no = page.getByRole("radio", { name: "No", exact: true });
  const clue = "Multiply the rows by the places in one row. Compare that number with your supply. An exact fit leaves no empty places and no spare tiles.";
  await expect(page.getByRole("group", { name: "Does it fit exactly? Every place must have one tile, and none may be left over.", exact: true })).toBeVisible();
  await product.fill("18");
  await no.press("Space");
  await expect(no).toBeChecked();
  await button(page, "Get a hint").press("Enter");
  await expect(product).toHaveAccessibleDescription(clue);

  await page.getByRole("link", { name: "See the lesson", exact: true }).press("Enter");
  await expect(page).toHaveURL((url) => url.pathname === base + "learn/arrays/rows-and-tiles/");
  await expect(heading(page, "Arrays")).toBeVisible();
  await page.getByRole("link", { name: "Back to card", exact: true }).press("Enter");

  await expect(page).toHaveURL((url) => url.pathname === base + card);
  await expect(heading(page, "Will 19 tiles fit a 3 × 6 frame exactly?")).toBeVisible();
  await expect(product).toBeFocused();
  await expect(product).toBeInViewport();
  await expect(product).toHaveValue("18");
  await expect(product).toHaveAccessibleDescription(clue);
  await expect(no).toBeChecked();
  await button(page, "Check").press("Enter");
  await expect(heading(page, "You got it with help!")).toBeVisible();
});
