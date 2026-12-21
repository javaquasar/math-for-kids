import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore,
  type Dispatch, type ReactNode, type SetStateAction } from "react";
import { LearnerStore, blankProfile, type Change, type Profile, type Submission } from "./storage/learner";
import { useLocation } from "react-router";
import { switchReview } from "./learning/review";
import { catalog } from "./review-catalog";
import { useLanguage } from "./language";
import { Button } from "./ui";
import { canReapplyGroupEdit, groupFieldDraft, groupsKey, latestGroupEdits, sameGroupField,
  type GroupEdit, type GroupField } from "./divisibility-groups-recovery";
import { groupRounds } from "./learning/divisibility-groups-book";

type Status = "opening" | "ready" | "saving" | "submitting" | "draftFailed" | "pending" | "unavailable" | "stale";
type Snapshot = { status: Status; profile: Profile; event?: Submission };
type View = Snapshot & { rejectedGroupEdits: readonly GroupEdit[] };

// One writer per tab. Edits render immediately, but feedback waits for a receipt.
class Coordinator {
  private db = new LearnerStore();
  private confirmed = blankProfile();
  private view: View = { status: "opening", profile: this.confirmed, rejectedGroupEdits: [] };
  private groupEdits: GroupEdit[] = [];
  private rejectedGroupEdits: GroupEdit[] = [];
  private listeners = new Set<() => void>();
  private writing = false;
  private refreshRequested = false;
  private version = 0;
  read = () => this.view;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => { this.listeners.delete(fn); };
  };
  private publish(view: Snapshot) {
    this.view = { ...view, rejectedGroupEdits: this.rejectedGroupEdits };
    this.listeners.forEach(fn => fn());
  }
  open = async (conflict = false) => {
    try {
      const { profile, pending } = await this.db.load();
      if (conflict) this.rejectGroupEdits();
      this.confirmed = profile;
      this.version = profile.revision;
      this.publish({ profile, event: pending, status: pending ? "pending" : conflict ? "stale" : "ready" });
    } catch {
      if (conflict) this.rejectGroupEdits();
      this.publish({ profile: this.confirmed, status: "unavailable" });
    }
  };
  refresh = async () => {
    const snapshot = this.view;
    if (this.writing) {
      this.refreshRequested = true;
      return;
    }
    if (!["ready", "stale", "pending"].includes(snapshot.status)) return;
    try {
      const { profile, pending } = await this.db.load();
      if (this.view !== snapshot || this.writing || profile.revision <= this.version) return;
      this.confirmed = profile;
      this.version = profile.revision;
      this.publish({ profile, event: pending, status: pending ? "pending" : "ready" });
    } catch {
      // Preserve the last confirmed state and allow the ordinary store retry.
      if (this.view === snapshot) this.publish({ ...snapshot, status: "unavailable" });
    }
  };
  edit = (change: Change, submit?: (profile: Profile) => Submission | undefined) => {
    this.stage(change, submit);
  };
  private stage(change: Change, submit?: (profile: Profile) => Submission | undefined, groupEdit?: GroupEdit) {
    const { profile, status } = this.view;
    if (!["ready", "saving", "stale"].includes(status)) return;
    const updated = change(profile);
    const event = submit?.(updated);
    if (!event && updated === profile) return;
    if (groupEdit) this.groupEdits.push(groupEdit);
    this.publish({ status: event ? "submitting" : "saving", profile: updated, event });
    void this.flush();
  }
  editGroupField = (edit: GroupField) => {
    const task = groupFieldDraft(this.view.profile, edit.caseId);
    if (!task || task.draft[edit.field] === edit.value) return;
    this.stage(profile => writeSlice(profile, groupsKey, groupRounds.edit(task.book, { [edit.field]: edit.value })),
      undefined, { ...edit, before: task.draft[edit.field] });
  };
  private rejectGroupEdits() {
    const rejected = latestGroupEdits(this.groupEdits);
    this.groupEdits = [];
    this.rejectedGroupEdits = [
      ...this.rejectedGroupEdits.filter(edit => !rejected.some(next => sameGroupField(edit, next))),
      ...rejected,
    ];
  }
  discardGroupEdit = (edit: GroupEdit) => {
    if (!this.rejectedGroupEdits.includes(edit)) return;
    this.rejectedGroupEdits = this.rejectedGroupEdits.filter(value => value !== edit);
    this.publish(this.view);
  };
  reapplyGroupEdit = async (edit: GroupEdit, stillHere: () => boolean) => {
    const snapshot = this.view;
    if (this.writing || !["ready", "stale"].includes(snapshot.status) ||
        !stillHere() || !this.rejectedGroupEdits.includes(edit)) return false;
    try {
      const { profile, pending } = await this.db.load();
      if (this.view !== snapshot || this.writing || !stillHere()) return false;
      this.confirmed = profile;
      this.version = profile.revision;
      const apply = !pending && canReapplyGroupEdit(profile, edit);
      if (apply) this.rejectedGroupEdits = this.rejectedGroupEdits.filter(value => value !== edit);
      this.publish({ profile, event: pending, status: pending ? "pending" : "stale" });
      if (apply) this.editGroupField(edit);
      return apply;
    } catch {
      if (this.view === snapshot) this.publish({ ...snapshot, status: "unavailable" });
      return false;
    }
  };
  private async flush() {
    if (this.writing) return;
    this.writing = true;
    try {
      while (true) {
        const { profile, event } = this.view;
        const confirming = this.groupEdits.length;
        if (!await this.db.save(profile, this.version, event)) {
          await this.open(true);
          return;
        }
        this.version++;
        // Later keystrokes may be waiting in the next snapshot.
        this.groupEdits.splice(0, confirming);
        this.confirmed = { ...profile, revision: this.version };
        if (event) {
          await this.deliver(event);
          return;
        }
        if (profile === this.view.profile && !this.view.event) {
          this.publish({ profile: this.confirmed, status: "ready" });
          return;
        }
      }
    } catch {
      this.publish({ ...this.view, status: "draftFailed" });
    } finally {
      this.finishWrite();
    }
  }
  private finishWrite() {
    this.writing = false;
    if (this.view.status === "saving") {
      void this.flush();
    } else if (this.refreshRequested) {
      this.refreshRequested = false;
      void this.refresh();
    }
  }
  private async deliver(event: Submission) {
    try {
      const profile = await this.db.commit(event.eventId);
      this.confirmed = profile;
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
      this.writing = true;
      void this.deliver(event).finally(() => this.finishWrite());
    } else if (status === "draftFailed") {
      this.publish({ ...this.view, status: event ? "submitting" : "saving" });
      void this.flush();
    } else if (status === "unavailable") void this.open();
  };
}
// Static rendering cannot read a browser profile. Hydration opens IndexedDB first.
const preview: View = { status: "ready", profile: blankProfile(), rejectedGroupEdits: [] };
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
// Re-read a confirmed profile when a queue or progress page becomes visible.
// A focus event can arrive between staging a draft and its IndexedDB acknowledgement.
export function useProfileRefresh(enabled = true) {
  const agent = useLearner();
  const { key } = useLocation();
  useEffect(() => {
    if (!enabled) return;
    const refresh = () => { if (!document.hidden) void agent.refresh(); };
    refresh();
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [agent, enabled, key]);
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
  }, [agent, ready, workbook, locale, profile.review.round?.active]);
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
// Versioned workbooks can read an earlier edition until the first edit.
// Only the new key is written, so an older client cannot reinterpret new answers.
export function useSaved<T>(key: string, start: T | (() => T), legacyKey?: string): [T, Dispatch<SetStateAction<T>>] {
  const [initial] = useState(start);
  const { profile } = useProgress();
  const agent = useLearner();
  const read = useCallback((source: Profile) =>
    readSlice(source, key, legacyKey ? readSlice(source, legacyKey, initial) : initial), [key, legacyKey, initial]);
  const change = useCallback((update: SetStateAction<T>) => agent.edit(old => {
    const previous = read(old);
    const next = typeof update === "function" ? (update as (before: T) => T)(previous) : update;
    return Object.is(previous, next) ? old : writeSlice(old, key, next);
  }), [agent, key, read]);
  return [read(profile), change];
}
