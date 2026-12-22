import { base } from "../site.mjs";
import { divisibilityPath } from "./divisibility-route";

type Trainer = Awaited<typeof import("./divisibility")>["Divisibility"];
type LoadState = { kind: "loading" } | { kind: "error" } | { kind: "ready"; Trainer: Trainer };
const loading: LoadState = { kind: "loading" };
let state: LoadState = loading;
let started = false;
const listeners = new Set<() => void>();

export const readTrainer = () => state;
export const readTrainerOnServer = () => loading;

export function subscribeToTrainer(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function publish(next: LoadState) {
  state = next;
  for (const listener of listeners) listener();
}

export function startTrainer() {
  if (started) return;
  started = true;
  void import("./divisibility").then(
    ({ Divisibility }) => publish({ kind: "ready", Trainer: Divisibility }),
    () => publish({ kind: "error" }),
  );
}

// A direct entry can fetch the trainer while the locale and profile are opening.
if (typeof window !== "undefined" && window.location.pathname.replace(/\/$/, "") === base.slice(0, -1) + divisibilityPath) {
  startTrainer();
}
