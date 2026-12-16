import { base } from "../../site.mjs";

export type Resource = { path: string; sha256: string };

export async function readBytes(step: Resource, signal: AbortSignal) {
  const response = await fetch(base + step.path, { signal, cache: "no-cache" });
  if (!response.ok) throw new Error("Missing card step");
  const bytes = await response.arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const digest = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
  if (digest !== step.sha256) throw new Error("Card step belongs to a different build");
  return bytes;
}

export async function readStep<T>(step: Resource, signal: AbortSignal): Promise<T> {
  const bytes = await readBytes(step, signal);
  return JSON.parse(new TextDecoder().decode(bytes)) as T;
}
