import { expect, test, type Page } from "./english-fixture";
import { heading } from "./c04-fixture";

const lab = "learn/sharing/another-round/";

async function answer(page: Page, value: string) {
  await page.locator("#text").fill(value);
  await page.locator("#check").press("Enter");
}

test("a saved worked total rules out only its matching remainder on the next visit", async ({ page }) => {
  await page.goto("review/C03/");
  // Reach E by solving only A and revealing B–D. E is the first source for C05 A here.
  await answer(page, "13");
  await expect(heading(page, "You got it!")).toBeVisible();
  for (let i = 0; i < 4; i++) {
    await page.getByRole("button", { name: "Try another", exact: true }).press("Enter");
    await page.locator("#hint").press("Enter");
    await page.locator("#reveal").press("Enter");
  }
  await expect(page.getByText("11 = 4 × 2 + 3", { exact: true })).toBeVisible();
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  await page.goto(lab);
  await page.locator("#lab-card").press("Enter");
  await expect(heading(page, "Share 12 oranges equally among 4 plates. How many are left?")).toBeVisible();
  await answer(page, "0");
  await expect(heading(page, "You got it!")).toBeVisible();
});

async function seedOldExplanation(page: Page, file: "B" | "E") {
  await page.goto("revision.txt");
  const solution = await (await page.request.get(`steps/C03-${file}-explanation.json`)).json();
  await page.evaluate(solution => new Promise<void>((resolve, reject) => {
    const open = indexedDB.open("math-for-kids", 10);
    open.onupgradeneeded = () => {
      const db = open.result;
      const run = { index: 4, deliveryVersion: 2, revision: 1, check: "C03-check", identity: "C03-E",
        phase: "explanation", draft: { text: "", choice: "", first: "", second: "" }, attempts: [],
        marks: [], helped: true, exposed: true, clueOpen: false, replay: false, solution };
      db.createObjectStore("state", { keyPath: "id" }).put({ id: "profile", revision: 1, places: {},
        review: { skills: {}, evidence: {
          [JSON.stringify(["division.reconstruct-total", "C03-E"])]: {
            studied: false, helped: true, exposed: true, assessed: false, missed: false,
            revision: 1, checkId: "C03-check", instant: "2026-12-01T10:00:00.000Z",
          },
        }, cues: {}, cueEvents: {}, events: {}, order: 0, round: null },
        slices: { practice: { current: { C03: run }, drafts: { "en/C03/4": run } } } });
      db.createObjectStore("attempts", { keyPath: "eventId" });
      db.createObjectStore("pending", { keyPath: "eventId" });
    };
    open.onerror = () => reject(open.error);
    open.onsuccess = () => { open.result.close(); resolve(); };
  }), solution);
}

test("a mismatched saved picture is replaced by the verified explanation before showing it", async ({ page }) => {
  await seedOldExplanation(page, "B");
  await page.goto("review/C03/");
  await expect(page.getByText("11 = 4 × 2 + 3", { exact: true })).toBeVisible();
  await expect(page.getByText("14 = 4 × 3 + 2", { exact: true })).toHaveCount(0);
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  await page.goto("review/C05/");
  await answer(page, "3");
  await expect(heading(page, "You got it with help!")).toBeVisible();
});

test("reopening a pre-M1 explanation preserves the source and protects the target before revisiting it", async ({ page }) => {
  await seedOldExplanation(page, "E");
  await page.goto("review/C05/");
  await answer(page, "3");
  await expect(heading(page, "You got it with help!")).toBeVisible();
  await page.reload();
  await expect(heading(page, "You got it with help!")).toBeVisible();
  await page.goto("review/C03/");
  await expect(page.getByText("11 = 4 × 2 + 3", { exact: true })).toBeVisible();
});

test("a worked remainder supplies the matching starting total, even on a successful check", async ({ page }) => {
  await page.goto("review/C05/");
  for (const value of ["3", "0", "2"]) {
    await answer(page, value);
    await page.getByRole("button", { name: "Try another", exact: true }).press("Enter");
  }
  await answer(page, "1");
  await expect(page.getByText("The full rounds use 12 oranges. The number left outside the 3 plates is 1.", { exact: true })).toBeVisible();
  await expect(page.locator('[data-save-state="ready"]')).toBeVisible();
  await page.goto("review/C03/");
  await answer(page, "13");
  await expect(heading(page, "You got it with help!")).toBeVisible();
});
