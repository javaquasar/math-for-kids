// The repository prefix is a mount point, never part of a route ID.
export const base = "/math-for-kids/";
export const output = "build/client";
export const previewPort = 4173;

export function buildRevision() {
  const revision = process.env.GITHUB_SHA ?? "local";
  if (!/^(local|[0-9a-f]{40})$/.test(revision)) throw new Error("Invalid build revision");
  return revision;
}
