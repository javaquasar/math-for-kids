import { expect, test, type Page } from "./english-fixture";

const arrays = "learn/arrays/rows-and-tiles/";
const digits = "learn/digits/adding-digits/";

function press(page: Page, name: string) {
  return page.getByRole("button", { name, exact: true }).press("Enter");
}

function follow(page: Page, name: string) {
  return page.getByRole("link", { name, exact: true }).press("Enter");
}

function choose(page: Page, name: string, value: string) {
  return page.getByRole("combobox", { name, exact: true }).selectOption(value);
}

test.use({ reducedMotion: "reduce" });

test("C10 keeps a partial response and working through pause and lesson help", async ({ page }) => {
  await page.goto(arrays);
  await choose(page, "Rows", "4");
  await press(page, "Arrange");
  await follow(page, "Try a fresh card");
  const product = page.getByRole("textbox", { name: "Product" });
  const row = page.getByRole("button", { name: "Row 1", exact: true });
  await expect(page.getByRole("heading", { name: /19 tiles/ })).toBeVisible();
  await row.press("Space");
  await product.fill("18");
  await press(page, "Check");
  await expect(page.getByRole("alert")).toBeVisible();
  await press(page, "Pause");
  await press(page, "Resume");
  await expect(row).toHaveAttribute("aria-pressed", "true");
  await press(page, "Get a hint");
  await follow(page, "See the lesson");
  await expect(page.getByTestId("rectangle")).toHaveAttribute("data-spare", "2");
  await follow(page, "Back to card");
  await expect(product).toHaveValue("18");
  await expect(row).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await press(page, "Clear marks");
  await expect(row).toHaveAttribute("aria-pressed", "false");
  await expect(product).toHaveValue("18");
  await page.getByRole("radio", { name: "No" }).check();
  await press(page, "Check");
  await expect(page.getByRole("heading", { name: "You got it with help!" })).toBeVisible();
  await follow(page, "Back to Arrays");
  await expect(page.getByTestId("rectangle")).toHaveAttribute("data-spare", "2");
});

test("checking the transposed C10 frame skips A even after reset", async ({ page }) => {
  await page.goto(arrays);
  await press(page, "Check a frame");
  await choose(page, "Frame columns", "3");
  await choose(page, "Frame rows", "6");
  await choose(page, "Tiles", "19");
  await press(page, "Check fit");
  await expect(page.getByRole("status")).toContainText("1 spare");
  await press(page, "Reset");
  await follow(page, "Try a fresh card");
  await expect(page.getByRole("heading", { name: /20 tiles/ })).toBeVisible();
  await page.getByRole("textbox").fill("20");
  await page.getByRole("radio", { name: "Yes" }).check();
  await press(page, "Check");
  await expect(page.getByRole("heading", { name: "You got it!", exact: true })).toBeVisible();
});

test("pending selection and manual marks do not count as help", async ({ page }) => {
  await page.goto(arrays);
  await press(page, "Check a frame");
  await choose(page, "Tiles", "19");
  await follow(page, "Try a fresh card");
  await expect(page.getByRole("heading", { name: /19 tiles/ })).toBeVisible();
  await press(page, "Row 2");
  await page.getByRole("textbox").fill("18");
  await page.getByRole("radio", { name: "No" }).check();
  await press(page, "Check");
  await expect(page.getByRole("heading", { name: "You got it!", exact: true })).toBeVisible();
});

test("C12 keeps zero visible, preserves work through help and leaves the sum blank", async ({ page }) => {
  await page.goto("review/C12/");
  await press(page, "0");
  const field = page.getByRole("textbox");
  await field.fill("0");
  await press(page, "Pause");
  await press(page, "Resume");
  await press(page, "Get a hint");
  await follow(page, "See the lesson");
  await follow(page, "Back to card");
  await expect(field).toHaveValue("0");
  await expect(page.getByRole("button", { name: "0", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("img", { name: /2 plus 0 plus 3 equals a blank/ })).toBeVisible();
  await press(page, "Clear marks");
  await expect(field).toHaveValue("0");
  await field.fill("5");
  await press(page, "Check");
  await expect(page.getByRole("heading", { name: "You got it with help!" })).toBeVisible();
});

test("C12 offers the unseen numeral after exploring the other case", async ({ page }) => {
  await page.goto(digits);
  for (const name of ["Hundreds", "2", "Tens", "0", "Ones", "3"]) await press(page, name);
  await expect(page.getByTestId("numeral")).toHaveAttribute("data-value", "203");
  await press(page, "Reset");
  await follow(page, "Try a fresh card");
  await expect(page.getByRole("img", { name: /407.*a blank/ })).toBeVisible();
  await press(page, "0");
  await page.getByRole("textbox").fill("11");
  await press(page, "Check");
  await expect(page.getByRole("heading", { name: "You got it!", exact: true })).toBeVisible();
});

test("C12 labels fully explored practice", async ({ page }) => {
  await page.goto(digits);
  for (const value of ["203", "407", "320", "608", "507", "802", "540", "906", "709", "805", "470", "260"]) {
    const [hundreds, tens, ones] = [...value];
    for (const control of ["Hundreds", hundreds, "Tens", tens, "Ones", ones]) await press(page, control);
    await expect(page.getByTestId("numeral")).toHaveAttribute("data-value", value);
  }
  await press(page, "Reset");
  await follow(page, "Practise with help");
  await page.getByRole("textbox").fill("5");
  await press(page, "Check");
  await expect(page.getByRole("heading", { name: "You got it with help!" })).toBeVisible();
});
