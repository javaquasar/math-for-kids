import { base } from "../../site.mjs";

declare const __BUILD_REVISION__: string;
const releaseId = /^[0-9a-f]{40}$/;

export async function publishedUpdate(current: string, origin: string, signal: AbortSignal) {
  if (signal.aborted || !releaseId.test(current)) return undefined;
  try {
    const response = await fetch(new URL(base + "revision.txt", origin), {
      cache: "no-store",
      mode: "same-origin",
      redirect: "error",
      signal: AbortSignal.any([signal, AbortSignal.timeout(4000)]),
    });
    if (!response.ok) return undefined;
    const revision = (await response.text()).trim();
    if (!signal.aborted && releaseId.test(revision) && revision !== current) return revision;
  } catch {
    // When the marker is unavailable, the step can still be retried in place.
  }
}

const listeners = new Set<() => void>();
let revision: string | undefined;
let check = 0;

export function subscribeToRelease(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export const readUpdate = () => revision;
export const readServerUpdate = () => undefined;

export async function checkForUpdate(signal: AbortSignal) {
  if (signal.aborted || typeof window === "undefined") return undefined;
  const started = ++check;
  const found = await publishedUpdate(__BUILD_REVISION__, window.location.origin, signal);
  if (signal.aborted || started !== check) return undefined;
  if (found !== revision) {
    revision = found;
    listeners.forEach(listener => listener());
  }
  return found;
}
