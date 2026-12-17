import { expect, test, type Page, type Response } from "./english-fixture";

const projectPath = "/math-for-kids/";
const learn = { path: "learn/", title: "Learn" };
const topic = { path: "topics/divisibility/", title: "Equal groups and patterns" };
const lesson = { path: "learn/sharing/another-round/", title: "Sharing" };
const review = { path: "review/", title: "Review" };
const card = { path: "review/C04/", title: "Can we stop sharing these 17 oranges?" };
const rule = { path: "reference/rule/R2/", title: "The remainder rule" };
const lessonAlt = "Three plates with four oranges on each and two outside.";
const cardAlt = "Four plates with three oranges on each and five oranges outside.";
const clue = "How many oranges do we need for one more round?";
const correction = "Give one of the 5 loose oranges to each of the 4 plates. One orange remains.";
const correctionAlt = "Four plates with four oranges on each and one outside.";

async function expectRoute(page: Page, route: { path: string; title: string }) {
  await expect(page).toHaveURL((url) => url.pathname === projectPath + route.path && !url.search && !url.hash);
  await expect(page.getByRole("main").getByRole("heading", {
    name: route.title, level: 1, exact: true,
  })).toBeVisible();
}

for (const route of [learn, topic, lesson, review, card, rule]) {
  test(`serves /${route.path} directly and restores it on refresh`, async ({ page }) => {
    const navigation = await page.goto(route.path);
    expect(navigation?.status()).toBe(200);
    await expectRoute(page, route);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    const refresh = await page.reload();
    expect(refresh?.status()).toBe(200);
    await expectRoute(page, route);

    if (route === lesson || route === card || route === rule) {
      const illustration = page.getByRole("main").getByRole("img", {
        name: route === card ? cardAlt : lessonAlt,
      });
      await expect(page.getByRole("main").getByRole("img")).toHaveCount(1);
      await expect(illustration).toBeVisible();
      const expectedPath = projectPath + (route === card ? "media/a.svg" : "media/s.svg");
      await expect.poll(() => illustration.evaluate((element) => {
        if (!(element instanceof HTMLImageElement) || !element.complete || !element.naturalWidth) return "";
        return new URL(element.currentSrc).pathname;
      })).toBe(expectedPath);
    }
  });
}

test("serves canonical route entries from links without a trailing slash", async ({ request }) => {
  for (const route of [learn, topic, lesson, review, card, rule]) {
    const response = await request.get(route.path.slice(0, -1));
    expect(response.status(), route.path).toBe(200);
    expect(new URL(response.url()).pathname).toBe(projectPath + route.path);
  }
});

test("returns 404 for unpublished paths, wrong case and missing or wrongly cased media", async ({ page, request }) => {
  for (const path of [
    "topics/factor-pairs/", "topics/Divisibility/", "learn/sharing/missing/",
    "learn/sharing/Another-Round/", "review/unknown/", "review/c04/", "reference/rule/r2/", "reference/rule/missing/",
  ]) {
    await test.step(path, async () => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(404);
      await expect(page.getByRole("link", { name: "Back to Math for Kids" })).toHaveAttribute("href", projectPath);
    });
  }
  await page.getByRole("link", { name: "Back to Math for Kids" }).click();
  await expectRoute(page, { path: "", title: "Math for Kids" });

  for (const path of ["media/missing.svg", "media/A.svg", "/Math-for-kids/review/C04/"]) {
    expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(404);
  }
});

test("opens C04 from Sharing and restores the trigger on browser and in-app Back", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("link", { name: "Explore lessons" }).press("Enter");
  await expectRoute(page, learn);
  await page.getByRole("main").getByRole("link", { name: topic.title, exact: true }).press("Enter");
  await expectRoute(page, topic);
  await page.getByRole("link", { name: "Start Sharing" }).press("Enter");
  await expectRoute(page, lesson);
  const tryOne = page.getByRole("link", { name: "Explain when to stop", exact: true });

  await tryOne.press("Enter");
  await expectRoute(page, card);
  const backToSharing = page.getByRole("link", { name: "Back to Sharing" });
  await expect(backToSharing).toBeVisible();
  await page.goBack();
  await expectRoute(page, lesson);
  await expect(tryOne).toBeFocused();

  await page.keyboard.press("Enter");
  await expectRoute(page, card);
  await backToSharing.press("Enter");
  await expectRoute(page, lesson);
  await expect(tryOne).toBeFocused();
});

test("uses Review as the return destination for a direct card and restores the Review link", async ({ page }) => {
  await page.goto(card.path);
  await expectRoute(page, card);
  const backToReview = page.getByRole("link", { name: "Back to Review" });
  await expect(backToReview).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to Sharing" })).toHaveCount(0);
  await backToReview.click();
  await expectRoute(page, review);

  const openCard = page.getByRole("link", { name: "04 Check the plates" });
  await openCard.press("Enter");
  await expectRoute(page, card);
  await backToReview.press("Enter");
  await expectRoute(page, review);
  await expect(openCard).toBeFocused();
  const navigation = page.getByRole("navigation");
  await navigation.getByRole("link", { name: "Learn", exact: true }).click();
  await expectRoute(page, learn);
  await navigation.getByRole("link", { name: "Review", exact: true }).click();
  await expectRoute(page, review);
});

test("opens C04 without loading or exposing the clue or correction", async ({ page }) => {
  const payloads: Response[] = [];
  const requests: string[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script" ||
        response.headers()["content-type"]?.startsWith("application/json")) payloads.push(response);
  });
  page.on("request", (request) => requests.push(new URL(request.url()).pathname));
  const document = await page.goto(card.path);
  await expectRoute(page, card);
  const main = page.getByRole("main");
  const choices = [
    "Yes, every plate has the same amount.",
    "No, we can give one more to every plate.",
  ];
  const radios = main.getByRole("radio");
  await expect(radios).toHaveCount(2);
  for (const [index, choice] of choices.entries()) {
    await expect(radios.nth(index)).toHaveAccessibleName(choice);
    await expect(radios.nth(index)).not.toBeChecked();
  }
  await expect(main.getByRole("button", { name: "Check", exact: true })).toBeVisible();
  await expect(main.getByRole("img")).toHaveCount(1);

  const rendered = await main.ariaSnapshot();
  const source = await document?.text();
  expect(payloads.length).toBeGreaterThan(0);
  const clientCode = (await Promise.all(payloads.map((response) => response.text()))).join("\n");
  for (const text of [
    clue, correction, correctionAlt,
    "Compare the number outside with the number of plates.",
    "Give each of the 3 plates one more orange. All 3 loose oranges are used.",
    "Three plates with four oranges on each. The loop is empty.",
    "a-final.svg", "b-final.svg", "answer-A", "answer-B",
  ]) {
    expect(rendered).not.toContain(text);
    expect(source).not.toContain(text);
    expect(clientCode).not.toContain(text);
  }
  const expectedOption = /["']?expectedOptionId["']?\s*:\s*["'](?:round|enough)["']/;
  expect(source).not.toMatch(expectedOption);
  expect(clientCode).not.toMatch(expectedOption);
  expect(requests).toContain(projectPath + "media/a.svg");
  expect(requests.filter((path) => path.startsWith(projectPath + "steps/"))).toEqual([
    projectPath + "steps/edition-en.json",
  ]);
  expect(requests).not.toContain(projectPath + "media/a-final.svg");
  expect(requests).not.toContain(projectPath + "media/b.svg");
});

test("retries the C04 proposal after its image is missing without disclosing the answer", async ({ page }) => {
  const picturePath = projectPath + "media/a.svg";
  await page.route((url) => url.pathname === picturePath, async (route) => {
    const missingURL = new URL("missing.svg", route.request().url());
    const response = await route.fetch({ url: missingURL.href });
    expect(response.status()).toBe(404);
    await route.fulfill({ response });
  }, { times: 1 });

  await page.goto(card.path);
  await expectRoute(page, card);
  const main = page.getByRole("main");
  await expect(main.getByRole("alert")).toContainText(cardAlt);
  await expect(main.getByRole("img")).toHaveCount(0);
  await expect(main.getByText(clue, { exact: true })).toHaveCount(0);
  await expect(main.getByText(correction, { exact: true })).toHaveCount(0);

  const restoredResponse = page.waitForResponse((response) => new URL(response.url()).pathname === picturePath);
  await main.getByRole("button", { name: "Try loading again" }).press("Enter");
  expect((await restoredResponse).status()).toBe(200);
  const restored = main.getByRole("img", { name: cardAlt, exact: true });
  await expect(restored).toBeVisible();
  await expect.poll(() => restored.evaluate((image) =>
    image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0)).toBe(true);
  await expect(main.getByRole("alert")).toHaveCount(0);
  await expect(main.getByRole("img")).toHaveCount(1);
  await expect(main.getByRole("img", { name: correctionAlt })).toHaveCount(0);
  await expect(main.getByText(correction, { exact: true })).toHaveCount(0);
});

test("keeps the Sharing and C04 navigation readable at QA02 widths and 200% text", async ({ page }) => {
  for (const route of [lesson, card]) {
    await page.goto(route.path);
    await expectRoute(page, route);
    const main = page.getByRole("main");
    const figure = main.getByRole("img");
    const continueLink = page.getByRole("link", { name: route === lesson ? "Explain when to stop" : "Back to Review" });
    for (const { width, height, enlarged } of [
      { width: 320, height: 640, enlarged: false },
      { width: 360, height: 720, enlarged: false },
      { width: 768, height: 1024, enlarged: false },
      { width: 944, height: 768, enlarged: false },
      { width: 320, height: 640, enlarged: true },
      { width: 360, height: 720, enlarged: true },
      { width: 944, height: 768, enlarged: true },
    ]) {
      await test.step(`${route.path} at ${width} px${enlarged ? " with 200% text" : ""}`, async () => {
        await page.setViewportSize({ width, height });
        if (enlarged) await page.addStyleTag({ content: "html { font-size: 200% !important; }" });

        for (const region of [page.locator("html"), main]) {
          const { clientWidth, scrollWidth } = await region.evaluate((node) => ({
            clientWidth: node.clientWidth, scrollWidth: node.scrollWidth,
          }));
          expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
        }
        const bounds = await figure.boundingBox();
        expect(bounds?.x).toBeGreaterThanOrEqual(0);
        expect((bounds?.x ?? width) + (bounds?.width ?? width)).toBeLessThanOrEqual(width);
        await continueLink.focus();
        await expect(continueLink).toBeFocused();
        await expect(continueLink).toBeInViewport();
      });
    }
  }
});
