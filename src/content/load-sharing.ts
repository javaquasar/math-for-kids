import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import { resolveSharing } from "./sharing.ts";

const digest = z.string().regex(/^[a-f0-9]{64}$/);
const review = z.strictObject({
  releaseId: z.string().min(1), locale: z.literal("en"), packageSha256: digest,
  media: z.record(z.string(), digest),
  // W04 will define the first routable entry after editorial approval.
  published: z.tuple([]),
});

function readText(root: string, relative: string, where: string) {
  let path = root;
  for (const part of relative.split("/")) {
    if (!readdirSync(path).includes(part)) {
      throw new Error(`${where}: missing file or wrong path case: ${relative}`);
    }
    path = join(path, part);
    if (lstatSync(path).isSymbolicLink()) throw new Error(`${where}: linked file: ${relative}`);
  }
  if (!lstatSync(path).isFile()) throw new Error(`${where}: expected file: ${relative}`);
  return readFileSync(path, "utf8").replaceAll("\r\n", "\n");
}

function sha(text: string) {
  return createHash("sha256").update(text).digest("hex");
}

// Build-time adapter only. No filesystem dependencies enter a browser card view.
export function loadSharing(root: string) {
  const manifest = review.parse(JSON.parse(readText(root, "review.json", "Review manifest")));
  const source = readText(root, "sharing.json", manifest.releaseId);
  const media = new Set(Object.keys(manifest.media));
  const result = resolveSharing(JSON.parse(source), (asset, where) => {
    const svg = readText(root, asset.relativePath, where);
    if (sha(svg) !== manifest.media[asset.relativePath] || !media.delete(asset.relativePath)) {
      throw new Error(where + ": missing review or changed media");
    }
    const size = `width="${asset.width}" height="${asset.height}" viewBox="0 0 ${asset.width} ${asset.height}"`;
    if (!svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" ' + size + '>')) {
      throw new Error(where + ": unexpected SVG format or dimensions");
    }
  });
  if (media.size) throw new Error("Unused media review: " + [...media].join(", "));
  if (manifest.releaseId !== result.releaseId || manifest.locale !== result.locale ||
      sha(source) !== manifest.packageSha256) {
    throw new Error(result.releaseId + ": package or edition differs from review.json");
  }
  return result;
}
