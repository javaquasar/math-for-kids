import { expect, test, type Page } from "./english-fixture";
import { correctA } from "./c04-fixture";
import { studySnapshot } from "./workbook-study";

test.use({ timezoneId: "UTC", reducedMotion: "reduce" });

async function answer(page: Page, card: string, value: string) {
  await page.goto("review/" + card + "/");
  if (card === "C04") await page.getByRole("radio", { name: correctA }).check();
  else await page.getByRole("textbox").fill(value);
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.locator(".round-actions [role=status]")).toBeVisible();
}

test("lesson review keeps the selected lesson across reload and stops before another lesson", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-05-01T10:00Z"));
  await answer(page, "C04", "");
  await answer(page, "C05", "3");
  await answer(page, "C12", "5");
  await page.clock.setFixedTime(new Date("2026-05-04T10:00Z"));
  await page.goto("progress/");
  await expect(page.locator("#lesson-sharing")).toContainText("Ready now · 2");
  await expect(page.locator("#lesson-digits")).toContainText("Ready now · 1");
  await page.locator("#lesson-sharing").click();
  await page.locator("#review-lesson").click();
  await expect(page).toHaveURL(/review\/C04\/$/);
  await page.locator('[data-save-state="ready"]').waitFor();
  await page.reload();
  await page.locator("#next-card").click();
  await expect(page).toHaveURL(/review\/C05\/$/);
  await expect(page.locator("#next-card")).toHaveCount(0);
  await expect(page.locator("#end-round")).toBeVisible();
  await page.locator("#return-skill").click();
  await expect(page).toHaveURL(/progress\/skills\/s05\/$/);
  await page.locator("#resume-skill").click();
  await expect(page).toHaveURL(/review\/C05\/$/);
  await page.locator("#end-round").click();
  await page.locator("#my-progress").click();
  await expect(page.locator("#lesson-digits")).toContainText("Ready now · 1");
});

test("a missing due picture keeps history and permits a retry without a new attempt", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-05-01T10:00Z"));
  await answer(page, "C04", "");
  await page.clock.setFixedTime(new Date("2026-05-04T10:00Z"));
  await page.goto("progress/skills/s04/");
  await page.route("**/media/b.svg", route => route.abort());
  await page.locator("#review-skill").click();
  await expect(page.locator(".map-error")).toBeVisible();
  await expect(page.locator("[data-attempt]")).toHaveCount(1);
  await page.unroute("**/media/b.svg");
  await page.reload();
  await page.locator("#review-skill").click();
  await expect(page).toHaveURL(/review\/C04\/$/);
  await page.locator("#back").click();
  await expect(page.locator("[data-attempt]")).toHaveCount(1);
});

test("browser Back restores the skill row, including below the fold", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 610 });
  await page.goto("progress/");
  await page.locator("#lesson-sharing").click();
  await page.locator("#skill-C05").press("Enter");
  // The overview also has a #back link, which leads to Today.
  await expect(page).toHaveURL(/progress\/skills\/s05\/$/);
  await expect(page.locator("#skill-lesson")).toBeVisible();
  await page.locator("#back").press("Enter");
  await expect(page.locator("#skill-C05")).toBeFocused();
  const skill = page.locator("#skill-C06");
  await skill.press("Enter");
  await expect(page).toHaveURL(/progress\/skills\/s06\/$/);
  await expect(page.locator("#skill-lesson")).toBeVisible();
  await page.goBack();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(skill).toBeFocused();
  await expect(skill).toBeInViewport();
});

test("a confirmed answer in another tab appears once when returning to the map", async ({ page, context }) => {
  const date = new Date("2026-05-01T10:00Z");
  await page.clock.setFixedTime(date);
  await page.goto("progress/");
  await expect(page.locator("#map-lessons")).toBeVisible();
  const award = page.locator("[data-award=own]");
  await expect(award).toHaveCount(0);
  const tab = await context.newPage();
  await tab.clock.setFixedTime(date);
  await answer(tab, "C05", "3");
  const [, receipts, pending] = await studySnapshot(tab);
  expect(receipts).toEqual([expect.objectContaining({
    attempt: expect.objectContaining({ cardId: "C05", caseId: "A", locale: "en", outcome: "independent" }),
  })]);
  expect(pending).toEqual([]);
  await tab.close();

  await page.bringToFront();
  await page.waitForFunction(() => document.visibilityState === "visible");
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  // Wait for the focused tab to refresh its committed profile before counting awards.
  await award.waitFor({ state: "visible" });
  await expect(award).toHaveCount(1);
  await expect(award).toHaveAttribute("href", /\/progress\/skills\/s05\/$/u);
  await expect(award.locator("time")).toHaveAttribute("datetime", "2026-05-01");
  await page.reload();
  await expect(award).toHaveCount(1);
  await expect(award).toHaveAttribute("href", /\/progress\/skills\/s05\/$/u);
  await expect(award.locator("time")).toHaveAttribute("datetime", "2026-05-01");
});

test("a stale summary cannot hide a due skill or delay the next interval", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-05-01T10:00Z"));
  await answer(page, "C05", "3");
  await page.evaluate(() => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("state", "readwrite");
      tx.oncomplete = () => { db.close(); resolve(); };
      tx.onabort = () => reject(tx.error);
      const store = tx.objectStore("state");
      const read = store.get("profile");
      read.onsuccess = () => {
        const profile = read.result;
        profile.review.skills["division.find-remainder"] = { ...profile.review.skills["division.find-remainder"], due: "2026-06-30" };
        store.put(profile);
      };
    };
  }));
  await page.clock.setFixedTime(new Date("2026-05-04T10:00Z"));
  await page.goto("./");
  await expect(page.locator("#start-review")).toBeVisible();
  await page.locator("#my-progress").click();
  await page.locator("#progress-review").click();
  await page.getByRole("textbox").fill("0");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.locator(".round-actions time[datetime='2026-05-11']")).toBeVisible();
  await expect(page.locator(".round-actions [data-award=return]")).toHaveCount(1);
});
