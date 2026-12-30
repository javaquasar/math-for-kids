import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, isAbsolute, relative, resolve } from "node:path";
import { createInterface } from "node:readline";
import { expect, test } from "@playwright/test";
import { base, output } from "../../site.mjs";

const stageIdleMs = 75_000;
// The smoke CLI owns its seven-minute budget. Allow it time to report and close.
const smokeProcessMs = 7 * 60_000 + 10_000;
const packageRoot = resolve(output);
const types: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".woff": "font/woff", ".woff2": "font/woff2", ".txt": "text/plain",
};
type Fault = "activity" | "drawing";

async function serve(fault: Fault | undefined, check: (site: string) => Promise<void>) {
  const server = createServer((request, response) => {
    void (async () => {
      const key = new URL(request.url ?? "/", "http://127.0.0.1").pathname;
      if (!key.startsWith(base)) {
        response.writeHead(404).end();
        return;
      }
      const entry = key.slice(base.length) + (key.endsWith("/") ? "index.html" : "");
      const filename = resolve(packageRoot, entry);
      const within = relative(packageRoot, filename);
      if (within.startsWith("..") || isAbsolute(within) ||
          (fault === "activity" && entry === "practice/terminology/index.html")) {
        response.writeHead(404).end();
        return;
      }
      const extension = extname(filename);
      let bytes = await readFile(filename);
      if (fault === "drawing" && extension === ".css") {
        bytes = Buffer.concat([bytes, Buffer.from("\n.library-figure svg.library-drawing { display: none !important }\n")]);
      }
      response.writeHead(200, {
        "Content-Type": types[extension] ?? "application/octet-stream", "Cache-Control": "no-store",
      }).end(bytes);
    })().catch((error: NodeJS.ErrnoException) => {
      response.writeHead(error.code === "ENOENT" ? 404 : 500).end();
    });
  });
  const listening = once(server, "listening");
  server.listen(0, "127.0.0.1");
  await listening;
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Smoke fixture must bind an ephemeral TCP port");
  try {
    await check("http://127.0.0.1:" + address.port + base);
  } finally {
    await new Promise<void>((complete, fail) => server.close(error => error ? fail(error) : complete()));
  }
}

async function smoke(site: string, revision: string, library: "required" | "absent" = "required") {
  const env: NodeJS.ProcessEnv = { ...process.env, SITE_URL: site, GITHUB_SHA: revision };
  if (library === "absent") env.SMOKE_EXPECT_LIBRARY = library;
  else delete env.SMOKE_EXPECT_LIBRARY;
  delete env.GITHUB_STEP_SUMMARY;
  const child = spawn(process.execPath, ["scripts/smoke.mjs"], { env, stdio: ["ignore", "pipe", "pipe"] });
  const closed = once(child, "close");
  const lines = createInterface({ input: child.stdout });
  let stage = "process startup";
  let stdout = "";
  let stderr = "";
  let watchdogFailure: string | undefined;

  function stop(reason: string) {
    if (watchdogFailure) return;
    watchdogFailure = reason;
    child.kill("SIGKILL");
    child.stdout.destroy();
    child.stderr.destroy();
  }

  const idle = setTimeout(() => stop("No stage progress for 75 seconds"), stageIdleMs);
  const deadline = setTimeout(() => stop("Smoke child exceeded its process deadline"), smokeProcessMs);
  lines.on("line", (line: string) => {
    stdout += line + "\n";
    if (line.startsWith("Checking ")) {
      stage = line.slice("Checking ".length);
      idle.refresh();
    } else if (line.startsWith("Verified ")) {
      stage = "process shutdown";
      idle.refresh();
    }
  });
  child.stderr.setEncoding("utf8").on("data", (chunk: string) => { stderr += chunk; });

  try {
    const [code, signal] = await closed as [number | null, NodeJS.Signals | null];
    const details = "Last stage: " + stage + "\nstdout:\n" + stdout + "\nstderr:\n" + stderr;
    if (watchdogFailure) throw new Error("Smoke fixture watchdog: " + watchdogFailure + "\n" + details);
    if (code === null || signal) throw new Error("Smoke child terminated with signal " + signal + "\n" + details);
    return { code, stdout, stderr, details };
  } finally {
    clearTimeout(idle);
    clearTimeout(deadline);
    lines.close();
  }
}

async function marker() {
  return (await readFile(resolve(packageRoot, "revision.txt"), "utf8")).trim();
}

async function rejectsAt(site: string, revision: string, stage: RegExp) {
  const result = await smoke(site, revision);
  expect(result.code, result.details).toBe(1);
  expect(result.stderr, result.details).toMatch(stage);
}

test.describe("W37 hosted smoke on a packaged loopback fixture", () => {
  test.setTimeout(smokeProcessMs + 15_000);

  if (process.env.GITHUB_ACTIONS === "true" || existsSync("content/library.json")) {
    test("opens all expected activities and restores the illustrated mixed position", async () => {
      const revision = await marker();
      await serve(undefined, async site => {
        const result = await smoke(site, revision);
        expect(result.code, result.details).toBe(0);
        expect(result.stdout).toContain("Verified " + revision);
      });
    });
    test("fails at the terminology stage if the expected activity is missing", async () => {
      const revision = await marker();
      await serve("activity", site => rejectsAt(site, revision, /Arithmetic terminology\]: HTTP status for http:\/\/127\.0\.0\.1:\d+\/math-for-kids\/practice\/terminology\//u));
    });
    test("fails at the mixed library stage when the required drawing is hidden", async () => {
      const revision = await marker();
      await serve("drawing", site => rejectsAt(site, revision, /Mixed library\][\s\S]*M101.s original drawing is visible/u));
    });
  } else {
    test("checks a deliberately library-free package with explicit local opt-in", async () => {
      const revision = await marker();
      await serve(undefined, async site => {
        const result = await smoke(site, revision, "absent");
        expect(result.code, result.details).toBe(0);
        expect(result.stdout).toContain("Verified " + revision);
        expect(result.stdout).toContain("(library absent)");
      });
    });

    test("the default still requires the library from the same package", async () => {
      const revision = await marker();
      await serve(undefined, site => rejectsAt(site, revision, /Mixed library\][\s\S]*#library-link/u));
    });
  }

  test("rejects a wrong served revision before opening the workbook", async () => {
    const revision = await marker();
    const wrong = revision === "1".repeat(40) ? "2".repeat(40) : "1".repeat(40);
    await serve(undefined, site => rejectsAt(site, wrong, /Revision marker/u));
  });
});
