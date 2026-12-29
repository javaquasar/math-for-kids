import { execFileSync } from "node:child_process";
import { appendFile } from "node:fs/promises";
import { inspectClient } from "./artifact.mjs";

const release = { requireLibrary: true };
const before = await inspectClient(release);
console.log("Testing", before.files.length, "files", before.sha256);
execFileSync(process.execPath, ["node_modules/@playwright/test/cli.js", "test"], { stdio: "inherit" });
const after = await inspectClient(release);
if (before.sha256 !== after.sha256) throw new Error("Client changed during browser tests");
if (process.env.GITHUB_STEP_SUMMARY) {
  await appendFile(process.env.GITHUB_STEP_SUMMARY,
    "Verified " + process.env.GITHUB_SHA + "\n\nClient SHA-256: " + after.sha256 + "\n");
}
console.log("Verified client SHA-256", after.sha256);
