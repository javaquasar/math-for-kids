import { expect, tabPastLanguage, test } from "./english-fixture";

const projectPath = "/math-for-kids/";
const workbookName = "Math for Kids";
const topicNames = ["Sharing into equal groups", "Rectangles and multiplication", "Divisibility rules"];

test("loads the production shell and its assets at the project URL after refresh", async ({ page }) => {
  const assetResponses: { path: string; status: number; type: string }[] = [];
  const requestFailures: string[] = [];
  const runtimeErrors: string[] = [];

  page.on("response", (response) => {
    const type = response.request().resourceType();
    if (type === "script" || type === "stylesheet") {
      assetResponses.push({ path: new URL(response.url()).pathname, status: response.status(), type });
    }
  });
  page.on("requestfailed", (request) => requestFailures.push(request.url()));
  page.on("pageerror", (error) => runtimeErrors.push(error.message));

  const navigation = await page.goto("./");
  expect(navigation?.status()).toBe(200);
  expect(new URL(page.url()).pathname).toBe(projectPath);
  await expect(page).toHaveTitle(workbookName);
  await expect(page.getByRole("main").getByRole("heading", { name: workbookName, level: 1 })).toBeVisible();
  const coverImage = page.getByRole("main").locator("img");
  await expect.poll(() => coverImage.evaluate(
    (image) => image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0,
  )).toBe(true);
  expect(assetResponses).toEqual(expect.arrayContaining([
    expect.objectContaining({ type: "script", status: 200 }),
    expect.objectContaining({ type: "stylesheet", status: 200 }),
  ]));

  const refresh = await page.reload();
  expect(refresh?.status()).toBe(200);
  expect(new URL(page.url()).pathname).toBe(projectPath);
  await expect(page.getByRole("button", { name: "Preview topics" })).toBeVisible();

  for (const asset of assetResponses) {
    expect(asset.path.startsWith(projectPath), asset.path).toBe(true);
    expect(asset.path.startsWith(`${projectPath}${projectPath.slice(1)}`), asset.path).toBe(false);
    expect(asset.status, asset.path).toBeLessThan(400);
  }
  expect(requestFailures).toEqual([]);
  expect(runtimeErrors).toEqual([]);
});

test("serves the packaged revision marker with the expected value", async ({ request }) => {
  const revision = await request.get("./revision.txt");
  expect(revision.status()).toBe(200);
  expect((await revision.text()).trim()).toBe(process.env.GITHUB_SHA ?? "local");
});

test("serves a real 404 with a prefixed return link for a missing route", async ({ page }) => {
  const navigation = await page.goto("./missing-route/");
  expect(navigation?.status()).toBe(404);
  expect(new URL(page.url()).pathname).toBe(`${projectPath}missing-route/`);

  const returnLink = page.getByRole("link", { name: "Back to Math for Kids" });
  await expect(returnLink).toHaveAttribute("href", projectPath);
  await returnLink.click();

  expect(new URL(page.url()).pathname).toBe(projectPath);
  await expect(page.getByRole("heading", { name: workbookName, level: 1 })).toBeVisible();
});

test("rejects a missing media request and requests outside the project prefix", async ({ request }) => {
  for (const path of ["./media/missing-picture.png", "/", "/math-for-kids-other/"]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(404);
  }
});

test("opens and closes the preview by keyboard with visible focus and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("./");

  const previewButton = page.getByRole("button", { name: "Preview topics" });
  const hideButton = page.getByRole("button", { name: "Hide topics" });
  const focusIndicator = () => previewButton.evaluate((element) => {
    const { outline, boxShadow } = getComputedStyle(element);
    return { outline, boxShadow };
  });
  const unfocused = await focusIndicator();
  await expect(previewButton).toHaveAttribute("aria-expanded", "false");
  for (const topic of topicNames) {
    await expect(page.getByText(topic, { exact: true })).toBeHidden();
  }

  await tabPastLanguage(page);
  await expect(page.getByRole("button", { name: "Settings" })).toBeFocused();
  await tabPastLanguage(page);
  await expect(page.locator("#first-lesson")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#today-review")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#explore")).toBeFocused();
  await expect(page.getByRole("link", { name: "Explore lessons" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Try the workbook" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(previewButton).toBeFocused();
  await expect.poll(focusIndicator).not.toEqual(unfocused);

  await page.keyboard.press("Enter");
  await expect(hideButton).toBeFocused();
  await expect(hideButton).toHaveAttribute("aria-expanded", "true");
  for (const topic of topicNames) {
    await expect(page.getByText(topic, { exact: true })).toBeVisible();
  }

  await page.keyboard.press("Space");
  await expect(previewButton).toBeFocused();
  await expect(previewButton).toHaveAttribute("aria-expanded", "false");
  for (const topic of topicNames) {
    await expect(page.getByText(topic, { exact: true })).toBeHidden();
  }
});

test.describe("touch layout", () => {
  test.use({ hasTouch: true });

  test("fits the QA02 widths and rotated tablet with text enlarged to 200%", async ({ page }) => {
    await page.goto("./");
    const previewButton = page.getByRole("button", { name: "Preview topics" });
    const hideButton = page.getByRole("button", { name: "Hide topics" });

    for (const { width, height } of [
      { width: 320, height: 640 },
      { width: 360, height: 720 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 944, height: 768 },
    ]) {
      await test.step(`${width} × ${height} CSS px`, async () => {
        await page.setViewportSize({ width, height });
        const bounds = await previewButton.boundingBox();
        expect(bounds?.width).toBeGreaterThanOrEqual(44);
        expect(bounds?.height).toBeGreaterThanOrEqual(44);

        await previewButton.tap();
        await expect(hideButton).toHaveAttribute("aria-expanded", "true");
        await expect(page.getByText(topicNames[0], { exact: true })).toBeVisible();
        const horizontalOverflow = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(horizontalOverflow).toBe(false);
        await hideButton.tap();
      });
    }

    await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
    for (const width of [320, 360]) {
      await test.step(`${width} CSS px at 200% text size`, async () => {
        await page.setViewportSize({ width, height: 720 });
        await previewButton.tap();
        for (const topic of topicNames) {
          await expect(page.getByText(topic, { exact: true })).toBeVisible();
        }

        for (const selector of ["html", ".cover-copy", ".topic-preview", ".workbook-note"]) {
          const element = page.locator(selector);
          await expect(element).toBeVisible();
          const { clientWidth, scrollWidth } = await element.evaluate((node) => ({
            clientWidth: node.clientWidth,
            scrollWidth: node.scrollWidth,
          }));
          expect(scrollWidth, `${selector} at ${width} CSS px and 200% text`).toBeLessThanOrEqual(clientWidth);
        }

        await hideButton.tap();
        await expect(previewButton).toHaveAttribute("aria-expanded", "false");
      });
    }
  });
});
