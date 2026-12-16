import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore,
  type Dispatch, type ReactNode, type SetStateAction } from "react";
import { LearnerStore, blankProfile, type Change, type Profile, type Submission } from "./storage/learner";
import { switchReview } from "./learning/review";
import { catalog } from "./review-catalog";
import { useLanguage } from "./language";
import { Button } from "./ui";

type Status = "opening" | "ready" | "saving" | "submitting" | "draftFailed" | "pending" | "unavailable" | "stale";
type View = { status: Status; profile: Profile; event?: Submission };

// One writer per tab. Edits render immediately, but feedback waits for a receipt.
class Coordinator {
  private db = new LearnerStore();
  private view: View = { status: "opening", profile: blankProfile() };
  private listeners = new Set<() => void>();
  private writing = false;
  private version = 0;
  read = () => this.view;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  };
  private publish(view: View) {
    this.view = view;
    this.listeners.forEach(fn => fn());
  }
  open = async (conflict = false) => {
    try {
      const { profile, pending } = await this.db.load();
      this.version = profile.revision;
      this.publish({ profile, event: pending, status: pending ? "pending" : conflict ? "stale" : "ready" });
    } catch {
      this.publish({ ...this.view, status: "unavailable" });
    }
  };
  refresh = async () => {
    const snapshot = this.view;
    if (this.writing || !["ready", "stale", "pending"].includes(snapshot.status)) return;
    try {
      const { profile, pending } = await this.db.load();
      if (this.view !== snapshot || this.writing || profile.revision <= this.version) return;
      this.version = profile.revision;
      this.publish({ profile, event: pending, status: pending ? "pending" : "ready" });
    } catch {
      // Preserve the last confirmed state and allow the ordinary store retry.
      if (this.view === snapshot) this.publish({ ...snapshot, status: "unavailable" });
    }
  };
  edit = (change: Change, submit?: (profile: Profile) => Submission | undefined) => {
    const { profile, status } = this.view;
    if (!["ready", "saving", "stale"].includes(status)) return;
    const updated = change(profile);
    const event = submit?.(updated);
    if (!event && updated === profile) return;
    this.publish({ status: event ? "submitting" : "saving", profile: updated, event });
    void this.flush();
  };
  private async flush() {
    if (this.writing) return;
    this.writing = true;
    try {
      while (true) {
        const { profile, event } = this.view;
        if (!await this.db.save(profile, this.version, event)) {
          await this.open(true);
          return;
        }
        this.version++;
        if (event) {
          await this.deliver(event);
          return;
        }
        if (profile === this.view.profile && !this.view.event) {
          this.publish({ profile: { ...profile, revision: this.version }, status: "ready" });
          return;
        }
      }
    } catch {
      this.publish({ ...this.view, status: "draftFailed" });
    } finally {
      this.writing = false;
      if (this.view.status === "saving") void this.flush();
    }
  }
  private async deliver(event: Submission) {
    try {
      const profile = await this.db.commit(event.eventId);
      this.version = profile.revision;
      this.publish({ profile, status: "ready" });
    } catch {
      this.publish({ ...this.view, status: "pending" });
    }
  }
  retry = () => {
    const { event, status } = this.view;
    if (status === "pending" && event) {
      this.publish({ ...this.view, status: "submitting" });
      void this.deliver(event);
    } else if (status === "draftFailed") {
      this.publish({ ...this.view, status: event ? "submitting" : "saving" });
      void this.flush();
    } else if (status === "unavailable") void this.open();
  };
}
// Static rendering cannot read a browser profile. Hydration opens IndexedDB first.
const preview: View = { status: "ready", profile: blankProfile() };
const serverSnapshot = () => preview;
const Context = createContext<Coordinator | null>(null);
export function useLearner() {
  const agent = useContext(Context);
  if (!agent) throw new Error("Missing learner store");
  return agent;
}
export function useProgress() {
  const agent = useLearner();
  return useSyncExternalStore(agent.subscribe, agent.read, serverSnapshot);
}
export function LearnerSession({ children }: { children: ReactNode }) {
  const [agent] = useState(() => new Coordinator());
  const { status, event, profile } = useSyncExternalStore(agent.subscribe, agent.read, serverSnapshot);
  const { t, locale, workbook } = useLanguage();
  useEffect(() => { void agent.open(); }, [agent]);
  const ready = status === "ready" || status === "stale";
  useEffect(() => {
    if (!ready) return;
    agent.edit(profile => {
      const current = profile.review;
      if (!current.round?.active) return profile;
      const review = switchReview(current, locale, catalog(workbook, profile));
      return current === review ? profile : { ...profile, review };
    });
  }, [agent, ready, workbook, locale]);
  if (status === "opening") return <main role="status">…</main>;
  const failed = status === "draftFailed" || status === "pending" || status === "unavailable";
  return <Context.Provider value={agent}>
    {failed && <div className="save-notice" role="alert">
      <p>{t(status === "unavailable" ? "storeUnavailable" : status === "pending" ? "savePending" : "saveMemory")}</p>
      {event && event.attempt.locale === locale && <p>{t(event.attempt.cardId.startsWith("P") ? "gardenProblem" : "savedCard")} {event.attempt.cardId.slice(1)}</p>}
      <Button id="retry-save" onClick={agent.retry}>{t("Try saving again")}</Button>
    </div>}
    {status === "stale" && <div className="save-notice" role="status">{t("changedTab")}</div>}
    {(status !== "unavailable" || profile.revision > 0) && <div data-save-state={status} inert={failed || status === "submitting"}>{children}</div>}
  </Context.Provider>;
}

export function readSlice<T>(profile: Profile, key: string, initial: T) {
  return (profile.slices[key] as T | undefined) ?? initial;
}
export function writeSlice(profile: Profile, key: string, value: unknown): Profile {
  return { ...profile, slices: { ...profile.slices, [key]: value } };
}
export function useSaved<T>(key: string, start: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const [initial] = useState(start);
  const { profile } = useProgress();
  const agent = useLearner();
  const change = useCallback((update: SetStateAction<T>) => agent.edit(old => {
    const previous = readSlice(old, key, initial);
    const next = typeof update === "function" ? (update as (before: T) => T)(previous) : update;
    return Object.is(previous, next) ? old : writeSlice(old, key, next);
  }), [agent, key, initial]);
  return [readSlice(profile, key, initial), change];
}
