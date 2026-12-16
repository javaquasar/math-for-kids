import { base } from "../../site.mjs";
import type { Profile } from "../../src/storage/learner";
import { expect, test, type Page } from "./english-fixture";
import { heading } from "./c04-fixture";

const database = "math-for-kids";
const sharingSkill = "division.find-remainder";
const due = "2026-05-04";
const draft = "rema";
const clue = "Think of the word for what stays outside the equal groups.";

type Snapshot = {
  version: number;
  profile: Profile;
  attempts: { eventId: string; attempt: { cardId: string; outcome: string }; clock: { day: string } }[];
  pending: unknown[];
};

function savedProfile(page: Page) {
  return page.evaluate(name => new Promise<Snapshot>((resolve, reject) => {
    const opening = indexedDB.open(name);
    opening.onerror = () => reject(opening.error);
    opening.onupgradeneeded = () => opening.transaction?.abort();
    opening.onsuccess = () => {
      const db = opening.result;
      const read = db.transaction(["state", "attempts", "pending"], "readonly");
      const profile = read.objectStore("state").get("profile");
      const attempts = read.objectStore("attempts").getAll();
      const pending = read.objectStore("pending").getAll();
      read.onabort = () => { db.close(); reject(read.error); };
      read.oncomplete = () => {
        db.close();
        resolve({ version: db.version, profile: profile.result, attempts: attempts.result, pending: pending.result });
      };
    };
  }), database);
}

function openPreviousSchema(page: Page) {
  return page.evaluate(name => new Promise<string>((resolve, reject) => {
    // Dexie schema 1 uses native version 10. The packaged W11 store uses version 20.
    const request = indexedDB.open(name, 10);
    request.onerror = () => resolve(request.error?.name ?? "unknown error");
    request.onupgradeneeded = () => request.transaction?.abort();
    request.onblocked = () => reject(new Error("Previous database open was blocked"));
    request.onsuccess = () => { request.result.close(); resolve("opened"); };
  }), database);
}

async function servedRevision(page: Page, marker: URL) {
  const response = await page.evaluate(async url => {
    const result = await fetch(url, { cache: "no-store" });
    return { status: result.status, revision: (await result.text()).trim() };
  }, marker.href);
  expect(response.status).toBe(200);
  return response.revision;
}

test.use({ serviceWorkers: "block", reducedMotion: "reduce", timezoneId: "UTC" });

test("rehearses forward recovery after a broken release without clearing upgraded progress", async ({ page, context, baseURL }, testInfo) => {
  const site = new URL(baseURL ?? "");
  expect(site.protocol).toBe("http:");
  expect(["127.0.0.1", "localhost", "[::1]"]).toContain(site.hostname);
  expect(site.pathname).toBe(base);
  await context.route("**/*", route => new URL(route.request().url()).origin === site.origin
    ? route.continue() : route.abort("blockedbyclient"));

  const expected = process.env.GITHUB_SHA ?? "local";
  expect(expected).toMatch(/^(local|[0-9a-f]{40})$/);
  const marker = new URL("revision.txt", site);
  const stale = (expected === "0".repeat(40) ? "1" : "0").repeat(40);
  const entry = (url: URL) => url.origin === site.origin &&
    url.pathname.startsWith(base + "assets/entry.client-") && url.pathname.endsWith(".js");
  const isMarker = (url: URL) => url.origin === marker.origin && url.pathname === marker.pathname;

  await test.step("Establish one confirmed attempt and one paused draft on the healthy package", async () => {
    await page.clock.setFixedTime(new Date("2026-05-01T12:00:00Z"));
    expect((await page.goto("review/C05/"))?.status()).toBe(200);
    const count = page.getByRole("textbox", { name: "Oranges left", exact: true });
    await count.fill("3");
    await page.getByRole("button", { name: "Check", exact: true }).click();
    await expect(heading(page, "You got it!")).toBeVisible();
    expect(await servedRevision(page, marker)).toBe(expected);

    expect((await page.goto("review/C06/"))?.status()).toBe(200);
    const word = page.getByRole("textbox", { name: "Your word", exact: true });
    await word.fill(draft);
    await page.getByRole("button", { name: "Get a hint", exact: true }).click();
    await expect(word).toHaveAccessibleDescription(clue);
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    await expect(page.getByRole("dialog")).toContainText("Your place is saved on this device.");
    await expect(page.locator('[data-save-state="ready"]')).toBeAttached();
  });

  const before = await savedProfile(page);
  expect(before.version).toBe(20);
  expect(before.attempts).toEqual([expect.objectContaining({
    eventId: expect.any(String), attempt: expect.objectContaining({ cardId: "C05", outcome: "independent" }),
    clock: expect.objectContaining({ day: "2026-05-01" }),
  })]);
  expect(before.pending).toEqual([]);
  expect(before.profile.review.skills[sharingSkill].due).toBe(due);
  expect(before.profile.places.en).toMatchObject({ path: "/review/C06", paused: true });

  const brokenAsset = await test.step("Detect a stale marker, failed entry module and an incompatible rollback", async () => {
    await page.route(isMarker, route => route.fulfill({ contentType: "text/plain", body: stale + "\n" }));
    await page.route(entry, route => route.fulfill({ status: 503, body: "Synthetic broken release" }));
    const failure = page.waitForResponse(response => entry(new URL(response.url())) && response.status() === 503);
    expect((await page.goto(site.href))?.status()).toBe(200);
    const asset = new URL((await failure).url()).pathname;
    await expect(page.getByRole("main").getByRole("status")).toHaveText("…");
    expect(await servedRevision(page, marker)).toBe(stale);
    expect(await openPreviousSchema(page)).toBe("VersionError");
    expect(await savedProfile(page)).toEqual(before);
    return asset;
  });

  await test.step("Restore the verified package and resume the original draft", async () => {
    await page.unroute(isMarker);
    await page.unroute(entry);
    const scripts = page.waitForResponse(response => entry(new URL(response.url())) && response.status() === 200);
    expect((await page.reload())?.status()).toBe(200);
    await scripts;
    expect(await servedRevision(page, marker)).toBe(expected);
    expect(await savedProfile(page)).toEqual(before);

    await page.goto("progress/skills/s05/");
    await expect(page.locator("main [data-attempt]")).toHaveCount(1);
    await expect(page.locator(`main time[datetime="${due}"]`)).not.toHaveCount(0);
    await page.goto(site.href);
    await page.getByRole("button", { name: "Resume card", exact: true }).click();
    await expect(page).toHaveURL(new URL("review/C06/", site).href);
    const word = page.getByRole("textbox", { name: "Your word", exact: true });
    await expect(word).toHaveValue(draft);
    await expect(word).toHaveAccessibleDescription(clue);
    const resumed = await savedProfile(page);
    expect(resumed.attempts).toEqual(before.attempts);
    expect(resumed.profile.review.skills[sharingSkill].due).toBe(due);
    expect(resumed.pending).toEqual([]);
  });

  await testInfo.attach("local-release-recovery", {
    contentType: "application/json",
    body: JSON.stringify({ lastGood: expected, attempted: stale, recovered: expected, failedAsset: brokenAsset,
      rollback: "VersionError", browserSchema: before.version, attempts: before.attempts.length, due }),
  });
});
