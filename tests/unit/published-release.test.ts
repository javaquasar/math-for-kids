import { afterEach, describe, expect, it, vi } from "vitest";
import { base } from "../../site.mjs";
import { publishedUpdate } from "../../src/content/published-release";
import { cachedStep, readStep } from "../../src/content/read-step";

const current = "a".repeat(40);
const next = "b".repeat(40);
const origin = "https://example.test";

afterEach(() => vi.unstubAllGlobals());

describe("W36 revision marker", () => {
  it("only requests the same-origin marker under the workbook prefix and bypasses the cache", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(next + "\n"));
    vi.stubGlobal("fetch", fetch);
    await expect(publishedUpdate(current, origin, new AbortController().signal)).resolves.toBe(next);
    expect(fetch).toHaveBeenCalledExactlyOnceWith(new URL(base + "revision.txt", origin), {
      cache: "no-store", mode: "same-origin", redirect: "error", signal: expect.any(AbortSignal),
    });
  });

  it.each([
    [200, current], [200, "local"], [200, "<html>" + next + "</html>"], [200, ""], [404, next], [503, next],
  ])("has no verified update for marker status %s with body %s", async (status, body) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(body, { status })));
    await expect(publishedUpdate(current, origin, new AbortController().signal)).resolves.toBeUndefined();
  });

  it("does not claim a new release for a local build, a failed request or a cancelled load", async () => {
    const fetch = vi.fn().mockRejectedValue(new Error("network unavailable"));
    vi.stubGlobal("fetch", fetch);
    const controller = new AbortController();
    await expect(publishedUpdate("local", origin, controller.signal)).resolves.toBeUndefined();
    await expect(publishedUpdate(current, origin, controller.signal)).resolves.toBeUndefined();
    controller.abort();
    await expect(publishedUpdate(current, origin, controller.signal)).resolves.toBeUndefined();
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

it("W36 refuses different bytes, then reuses only the verified original", async () => {
  const valid = '"verified step"';
  const altered = '"changed step"';
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(valid));
  const file = { path: "steps/synthetic.json", sha256: Buffer.from(digest).toString("hex") };
  const fetch = vi.fn().mockResolvedValueOnce(new Response(altered)).mockResolvedValueOnce(new Response(valid));
  const signal = new AbortController().signal;
  vi.stubGlobal("fetch", fetch);

  await expect(readStep(file, signal)).rejects.toThrow("failed verification");
  expect(cachedStep(file)).toBeUndefined();
  await expect(readStep(file, signal)).resolves.toBe("verified step");
  await expect(readStep(file, signal)).resolves.toBe("verified step");
  expect(fetch).toHaveBeenCalledTimes(2);
});
