import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import { base } from "../site.mjs";
import type { LibraryEdition } from "./content/library";
import { libraryWords } from "./content/library-copy";
import type { Resource } from "./content/read-step";
import { useLanguage } from "./language";
import { useProgress } from "./learner";
import { LibraryMark } from "./library-entry";
import { libraryPath } from "./library-route";
import { PageLink } from "./navigation";
import { Step } from "./step";
import { Button } from "./ui";
import { useRetryClientAssets } from "./use-retry-client-assets";
import "./learner-saving.css";

type LoadState = { kind: "loading" } | { kind: "error" } |
  { kind: "ready"; Catalogue: typeof import("./library-catalogue").LibraryCatalogue };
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
  void import("./library-catalogue").then(
    ({ LibraryCatalogue }) => publish({ kind: "ready", Catalogue: LibraryCatalogue }),
    () => publish({ kind: "error" }),
  );
}

// Direct visits can start the module before opening the locale and learner profile.
if (typeof window !== "undefined" && window.location.pathname.replace(/\/$/, "") === base.slice(0, -1) + libraryPath) {
  start();
}

function LibraryLoadError() {
  const { locale, t } = useLanguage();
  const copy = libraryWords(locale);
  const { notice, retry } = useRetryClientAssets();
  const message = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const current = document.activeElement;
    if (current === document.body || current?.id === "library-heading") message.current?.focus();
  }, []);

  return <section className="picture-error" aria-label={copy.title}>
    <p id="library-load-error" ref={message} role="alert" tabIndex={-1}>{copy.loadError}</p>
    <Button id="library-load-retry" aria-disabled={notice === "checking"} onClick={() => void retry()}>
      {t("Try loading again")}
    </Button>
    <p id="library-load-retry-status" role="status">{notice && copy[notice]}</p>
  </section>;
}

function LibraryContent({ file }: { file: Resource }) {
  const { locale, t } = useLanguage();
  const copy = libraryWords(locale);
  const state = useSyncExternalStore(subscribe, () => loaded, () => loading);
  useLayoutEffect(start, []);

  if (state.kind === "error") return <LibraryLoadError />;
  // Read the checked edition independently of the catalogue module.
  return <Step<LibraryEdition> file={file} loadingStatusId="library-load-status">{edition => {
    if (edition.locale !== locale) return <p className="library-unavailable" role="alert">{copy.unavailable}</p>;
    if (state.kind === "ready") return <state.Catalogue edition={edition} copy={copy} />;
    return <p id="library-load-status" role="status">{t("Opening the next step…")}</p>;
  }}</Step>;
}

export function LibraryPage() {
  const { locale, library, t } = useLanguage();
  const { status } = useProgress();
  const copy = libraryWords(locale);
  return <div className="problem-library">
    <div role="status" className="learner-save-status" id="save-working">
      {status === "saving" && <span>{t("saveWorking")}</span>}
    </div>
    <PageLink id="library-back" className="journey-back" to="/practice" back>
      <span aria-hidden="true">←</span><span>{copy.back}</span>
    </PageLink>
    <header className="library-hero">
      <div>
        <h1 id="library-heading" tabIndex={-1}>{copy.title}</h1>
        <p>{copy.intro}</p>
      </div>
      <LibraryMark />
    </header>
    {library ? <LibraryContent file={library} /> : <p className="library-unavailable">{copy.unavailable}</p>}
  </div>;
}
