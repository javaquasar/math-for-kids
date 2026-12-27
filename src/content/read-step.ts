import { base } from "../../site.mjs";
import { checkForUpdate } from "./published-release";

export type Resource = { path: string; sha256: string };
const verified = new Map<string, unknown>();

export function cachedStep<T>(step: Resource) {
  return verified.get(step.sha256) as T | undefined;
}

export async function readBytes(step: Resource, signal: AbortSignal) {
  try {
    const response = await fetch(base + step.path, { signal, cache: "no-cache" });
    if (!response.ok) throw new Error("Missing card step");
    const bytes = await response.arrayBuffer();
    const hash = await crypto.subtle.digest("SHA-256", bytes);
    const digest = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
    if (digest !== step.sha256) throw new Error("Card step failed verification");
    signal.throwIfAborted();
    return bytes;
  } catch (error) {
    void checkForUpdate(signal);
    throw error;
  }
}

export async function readStep<T>(step: Resource, signal: AbortSignal): Promise<T> {
  signal.throwIfAborted();
  const cached = cachedStep<T>(step);
  if (cached !== undefined) return cached;
  const bytes = await readBytes(step, signal);
  signal.throwIfAborted();
  const value = JSON.parse(new TextDecoder().decode(bytes)) as T;
  verified.set(step.sha256, value);
  return value;
}
