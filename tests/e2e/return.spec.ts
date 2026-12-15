import { expect, test } from "@playwright/test";

test("keeps the rule, scroll position and original link through a card visit", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 525 });
  await page.goto("learn/sharing/another-round/");
  await page.getByText("The remainder rule").click();
  const start = page.getByRole("link", { name: "Try one" });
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
    header.getByRole("button", { name: "Settings" }),
  ];
  let last = -1;
  await expect(controls[0]).toBeVisible();
  for (const control of controls) {
    await page.keyboard.press("Tab");
    await expect(control).toBeFocused();
    const box = await control.boundingBox();
    expect(box!.x).toBeGreaterThan(last);
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    last = box!.x;
  }
});
