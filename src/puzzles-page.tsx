import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { base } from "../site.mjs";
import { useLanguage } from "./language";
import { useLearner, useProgress } from "./learner";
import { PageLink, useReloadWithReturn } from "./navigation";
import { Button } from "./ui";
import { puzzlesWords } from "./content/puzzles-copy";
import { puzzlesPath } from "./puzzles-route";
import "./puzzles-entry.css";
import "./learner-saving.css";

type LoadState = { kind: "loading" } | { kind: "error" } |
  { kind: "ready"; Puzzles: typeof import("./puzzles").Puzzles };
const loading: LoadState = { kind: "loading" };
let loaded: LoadState = loading;
let started = false;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function publish(state: LoadState) {
  loaded = state;
  listeners.forEach(listener => listener());
}

function start() {
  if (started) return;
  started = true;
  void import("./puzzles").then(
    ({ Puzzles }) => publish({ kind: "ready", Puzzles }),
    () => publish({ kind: "error" }),
  );
}

if (typeof window !== "undefined" && window.location.pathname.replace(/\/$/, "") === base.slice(0, -1) + puzzlesPath) {
  start();
}

function PuzzleLoadError() {
  const { locale } = useLanguage();
  const copy = puzzlesWords(locale);
  const learner = useLearner();
  const reload = useReloadWithReturn();
  const message = useRef<HTMLParagraphElement>(null);
  const check = useRef<AbortController | null>(null);
  const [notice, setNotice] = useState<"" | "checking" | "offline" | "waitForSave">("");
  useLayoutEffect(() => {
    const current = document.activeElement;
    if (current === document.body || current?.id === "puzzles-heading") message.current?.focus();
    return () => check.current?.abort();
  }, []);

  const canReload = () => ["ready", "stale"].includes(learner.read().status);
  async function retry() {
    if (check.current) return;
    if (!canReload()) return setNotice("waitForSave");
    if (!navigator.onLine) return setNotice("offline");
    const controller = new AbortController();
    check.current = controller;
    setNotice("checking");
    try {
      // A new document retries both the module and its stylesheet.
      const response = await fetch(window.location.href, {
        method: "HEAD", cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(6000)]),
      });
      if (controller.signal.aborted) return;
      if (!response.ok || !navigator.onLine) return setNotice("offline");
      if (!canReload()) return setNotice("waitForSave");
      reload();
    } catch {
      if (!controller.signal.aborted) setNotice("offline");
    } finally {
      check.current = null;
    }
  }

  return <section className="puzzles-load" aria-label={copy.title}>
    <p id="puzzles-load-error" ref={message} role="alert" tabIndex={-1}>{copy.loadError}</p>
    <Button id="puzzles-load-retry" aria-disabled={notice === "checking"} onClick={() => void retry()}>{copy.retry}</Button>
    <p role="status">{notice && copy[notice]}</p>
  </section>;
}

export function PuzzleMark() {
  return <span className="puzzles-mark" aria-hidden="true"><b>◆</b><b>●</b><b>▲</b></span>;
}

export function PuzzlesLink() {
  const { locale } = useLanguage();
  const copy = puzzlesWords(locale);
  return <PageLink to={puzzlesPath} id="puzzles-link" className="puzzles-link" aria-labelledby="puzzles-link-title">
    <PuzzleMark />
    <span><strong id="puzzles-link-title">{copy.title}</strong>{copy.intro}</span>
    <span aria-hidden="true">→</span>
  </PageLink>;
}

export function PuzzlesPage() {
  const { locale, t } = useLanguage();
  const { status } = useProgress();
  const copy = puzzlesWords(locale);
  const state = useSyncExternalStore(subscribe, () => loaded, () => loading);
  useLayoutEffect(start, []);

  return <div className="puzzles">
    <div role="status" className="learner-save-status" id="save-working">
      {status === "saving" && <span>{t("saveWorking")}</span>}
    </div>
    <PageLink id="puzzles-back" className="journey-back" to="/practice" back>
      <span aria-hidden="true">←</span><span>{copy.back}</span>
    </PageLink>
    <header className="puzzles-hero">
      <div>
        <h1 id="puzzles-heading" tabIndex={-1}>{copy.title}</h1>
        <p>{copy.intro}</p>
      </div>
      <PuzzleMark />
    </header>
    {state.kind === "loading" && <p className="puzzles-load" role="status">{copy.loading}</p>}
    {state.kind === "error" && <PuzzleLoadError />}
    {state.kind === "ready" && <state.Puzzles />}
  </div>;
}
