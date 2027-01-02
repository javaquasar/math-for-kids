import * as Dialog from "@radix-ui/react-dialog";
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useLocation, useNavigate } from "react-router";
import type { Notes } from "./content/inventory-schema";
import type { Locale } from "./content/publication";
import { factorComparisonCopy } from "./content/factor-comparison-copy";
import { FactorComparison } from "./factor-comparison";
import { useLanguage } from "./language";
import { readSlice, useLearner, useProfileRefresh, useProgress } from "./learner";
import { changedAddend, sceneTotal } from "./math/static";
import { PageLink } from "./navigation";
import { usePractice, type CardInfo } from "./practice-session";
import { recallTerms, type ReferenceItem } from "./reference-index";
import { ReferenceGuideLinks } from "./reference-guide-links";
import { referenceGuideCopy } from "./content/reference-guide-copy";
import { Step } from "./step";
import { Button } from "./ui";
import { WorkbookDialogContent } from "./ui/dialog-content";
import { CardFigure } from "./ui/card-figure";

export function WordLookup({ card, index, disabled }: { card: CardInfo; index: number; disabled: boolean }) {
  const { t } = useLanguage();

  return <Dialog.Root>
    <Dialog.Trigger asChild><Button disabled={disabled} variant="quiet">{t("Look up the word")}</Button></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="wb-dialog-overlay" />
      <WorkbookDialogContent onCloseAutoFocus={event => {
        const field = document.getElementById("text");
        if (field) {
          event.preventDefault();
          field.focus();
        }
      }}>
        <Dialog.Title className="wb-dialog-title">{t("This will show the word.")}</Dialog.Title>
        <Dialog.Description className="wb-dialog-description">
          {t("You can keep working or see the word and continue with help.")}
        </Dialog.Description>
        <Dialog.Close asChild><Button>{t("Keep trying")}</Button></Dialog.Close>
        <PageLink to={"/reference/term/" + recallTerms[card.id]} id="word-entry" returnFocusId="text"
          role="button" className="wb-button" data-variant="secondary"
          disclosure={[card.locale, card.id, card.revision, index].join("/")}>{t("Show the word")}</PageLink>
      </WorkbookDialogContent>
    </Dialog.Portal>
  </Dialog.Root>;
}

// The session synthesizes an empty run for a language that has no saved response.
// Only a real unfinished local case can require consent or receive lookup help.
function unfinishedWord(card: CardInfo, runs: ReturnType<typeof usePractice>["runs"]) {
  const run = runs[card.id];
  return recallTerms[card.id] && run?.revision === card.revision &&
    run.identity === card.cases[run.index]?.equivalenceId && run.phase !== "explanation" && !run.lookedUp;
}

// A failed fetch has not shown the learner a word. Record help only after the
// reviewed entry and its diagram have both reached the screen.
export function VisibleWords({ ids }: { ids: string }) {
  const { locale } = useLanguage();
  const { presentWords } = usePractice();
  const previous = useRef(new Set<string>());
  useLayoutEffect(() => {
    const words = new Set(ids.split(" ").filter(Boolean));
    const visible = new Set([...words].map(id => locale + "/" + id));
    const added = [...words].filter(id => !previous.current.has(locale + "/" + id));
    previous.current = visible;
    if (added.length) presentWords(added);
  }, [locale, ids, presentWords]);
  return null;
}

function usePendingWords(ids: string) {
  const { workbook } = useLanguage();
  const { runs } = usePractice();
  const words = ids.split(" ");
  return workbook.inventory.cards.flatMap(card =>
    words.includes(card.id) && unfinishedWord(card, runs) ? [{ card, index: runs[card.id].index }] : []);
}

function useWordWarning(count: number) {
  const { locale, t } = useLanguage();
  return count > 1 ? referenceGuideCopy[locale].warning : {
    title: t("This will show the word."),
    description: t("You can keep working or see the word and continue with help."),
    show: t("Show the word"),
  };
}

export function useWordConfirmation() {
  const { locale, t } = useLanguage();
  const pending = usePendingWords(Object.keys(recallTerms).join(" "));
  const [request, setRequest] = useState<{ locale: Locale; count: number; reveal: () => void }>();
  const trigger = useRef<HTMLElement | null>(null);
  const approved = useRef<(() => void) | null>(null);
  const warning = useWordWarning(request?.count ?? 0);

  function confirm(ids: string, reveal: () => void, returnFocus?: HTMLElement | null) {
    const requested = ids.split(" ");
    const count = pending.filter(({ card }) => requested.includes(card.id)).length;
    if (!count) {
      reveal();
      return;
    }
    trigger.current = returnFocus ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    setRequest({ locale, count, reveal });
  }

  return { confirm, dialog: <Dialog.Root open={request?.locale === locale} onOpenChange={open => {
    if (!open) setRequest(undefined);
  }}>
    <Dialog.Portal>
      <Dialog.Overlay className="wb-dialog-overlay" />
      <WorkbookDialogContent onCloseAutoFocus={event => {
        event.preventDefault();
        const reveal = approved.current;
        approved.current = null;
        if (trigger.current?.isConnected) trigger.current.focus();
        trigger.current = null;
        reveal?.();
      }}>
        <Dialog.Title className="wb-dialog-title">{warning.title}</Dialog.Title>
        <Dialog.Description className="wb-dialog-description">{warning.description}</Dialog.Description>
        <Dialog.Close asChild><Button>{t("Keep trying")}</Button></Dialog.Close>
        <Button variant="secondary" onClick={() => {
          approved.current = request?.reveal ?? null;
          setRequest(undefined);
        }}>{warning.show}</Button>
      </WorkbookDialogContent>
    </Dialog.Portal>
  </Dialog.Root> };
}

// Rule names and definitions can supply a recall word just as a term entry can.
function suppliedWord(path: string, locale: string, titleOnly = false) {
  const aliases: Record<string, string> = {
    "/reference/rule/R2": "C06", "/reference/term/factor-pair": "C11", "/reference/rule/R4": "C11",
  };
  if (!titleOnly) {
    // The Ukrainian and Russian definitions explicitly name the remainder.
    if (locale !== "en") aliases["/reference/term/divisible"] = "C06";
    aliases["/reference/rule/R3"] = "C06";
    aliases["/reference/rule/R5"] = "C15";
  }
  return aliases[path] ?? Object.keys(recallTerms).find(id => path === "/reference/term/" + recallTerms[id]);
}

function StudyExample({ notes, entry }: { notes: Notes; entry: ReferenceItem }) {
  const { t } = useLanguage();
  const [first, second] = notes.scenes;
  let changed: number | undefined;
  let prompt: string;
  let step: string;
  let formula: ReactNode;
  if (first.kind === "sharing") {
    const { plates, each, outside } = first;
    prompt = t("studySharingAsk");
    step = t("studySharingStep");
    formula = <>{plates} × {each} + <mark>{outside}</mark> = {sceneTotal(first)}</>;
  } else if (first.kind === "array") {
    const { rows, columns } = first;
    prompt = t("studyArrayAsk");
    step = t("studyArrayStep");
    formula = <>{rows} × {columns} = {columns} × {rows} = {sceneTotal(first)}</>;
  } else if (first.kind === "digits" && second?.kind === "digits") {
    const { index, ...difference } = changedAddend(first.numeral, second.numeral);
    changed = index;
    prompt = t("studyDigitsAsk");
    step = t("studyDigitsStep", difference);
  } else {
    return <p>{entry.meaning}</p>;
  }
  return <section className="reference-study study-copy">
    <p className="study-note">{entry.meaning}</p>
    <div className="journey-split">
      <div className="practice-figures">
        {notes.scenes.map((scene, i) => <CardFigure key={i} scene={scene} study={{ changed }} />)}
      </div>
      <div className="study-copy">
        <h2>{t("Example")}</h2>
        <p>{notes.example}</p>
        <strong>{prompt}</strong>
        <details className="study-note">
          <summary>{t("studyStep")}</summary>
          <p>{step}</p>
          {formula && <p className="study-formula">{formula}</p>}
        </details>
      </div>
    </div>
  </section>;
}

export function ReferenceGuideWords({ ids, back, cancel, inline, focusWarning, approved, children }: {
  ids: string; back?: string; cancel?: () => void; inline?: boolean; focusWarning?: boolean; approved?: boolean;
  children: ReactNode | ((wordsVisible: boolean) => ReactNode);
}) {
  const { t, locale } = useLanguage();
  const pending = usePendingWords(ids);
  const location = useLocation();
  const navigate = useNavigate();
  const [accepted, setAccepted] = useState("");
  const heading = useRef<HTMLDivElement>(null);
  const focusOnReveal = useRef(false);
  const warningHeading = useRef<HTMLHeadingElement>(null);
  const consent = [location.key, locale, ...pending.map(({ card, index }) =>
    [card.id, card.revision, index].join("/"))].join(":");
  const guarded = pending.length > 0 && !approved && accepted !== consent;

  useLayoutEffect(() => {
    if (guarded || !focusOnReveal.current) return;
    focusOnReveal.current = false;
    const target = heading.current?.querySelector<HTMLElement>("h1[tabindex], h2[tabindex]") ?? heading.current;
    target?.focus();
  }, [guarded]);

  useLayoutEffect(() => {
    if (guarded && focusWarning) warningHeading.current?.focus();
  }, [guarded, focusWarning]);

  const card = pending[0]?.card;
  const Heading = inline ? "h2" : "h1";
  const warning = useWordWarning(pending.length);

  const render = typeof children === "function" ? children : undefined;
  if (!ids) return typeof children === "function" ? children(true) : children;

  const prompt = guarded && <section className="study-copy">
    <Heading ref={warningHeading} tabIndex={-1}>{warning.title}</Heading>
    <p>{warning.description}</p>
    <div className="division-actions">
      {cancel ? <Button onClick={cancel}>{t("Keep trying")}</Button>
        : back ? <PageLink back id="keep-trying" to={back} role="button" className="wb-button" data-variant="primary">
          {t("Keep trying")}
        </PageLink> : <Button onClick={() => card && void navigate(card.path + "/", { state: { resume: true } })}>
          {t("Keep trying")}
        </Button>}
      <Button variant="secondary" onClick={() => {
        focusOnReveal.current = true;
        setAccepted(consent);
      }}>{warning.show}</Button>
    </div>
  </section>;
  if (guarded && !render) return prompt;
  return <>
    {prompt}
    <div ref={heading} tabIndex={-1}>
      {!guarded && <VisibleWords ids={ids} />}
      {typeof children === "function" ? children(!guarded) : children}
    </div>
  </>;
}

function MultipleComparison({ locale }: { locale: Locale }) {
  const copy = factorComparisonCopy[locale];
  const [open, setOpen] = useState(false);
  return <section className="factor-comparison-disclosure">
    <Button id="factor-comparison-disclosure" variant="secondary" aria-expanded={open}
      aria-controls={open ? "factor-comparison-disclosure-panel" : undefined} onClick={() => setOpen(current => !current)}>
      {open ? copy.close : copy.open}
    </Button>
    {open && <div id="factor-comparison-disclosure-panel" className="factor-comparison-disclosure__panel">
      <ReferenceGuideWords ids="C11" inline focusWarning>
        <FactorComparison focusOnMount />
      </ReferenceGuideWords>
    </div>}
  </section>;
}

type Filter = { topic: string; kind: string; search: string };
const empty: Filter = { topic: "", kind: "", search: "" };

type ReferenceProps = {
  cancel?: ReactNode; deferWords?: boolean; path: string; caller?: CardInfo; children?: ReactNode; onDisplayed?: ReactNode;
};

export function Reference(props: ReferenceProps) {
  const { locale } = useLanguage();
  const { key } = useLocation();
  return props.path === "/reference"
    ? <ReferenceList key={locale + "/" + key} caller={props.caller} cancel={props.cancel} />
    : <ReferenceEntry {...props} />;
}

function ReferenceEntry({ path, caller, children, onDisplayed, cancel, deferWords }: ReferenceProps) {
  const { reference, workbook, t, locale } = useLanguage();
  const { runs } = usePractice();
  const location = useLocation();
  const navigate = useNavigate();
  const [accepted, setAccepted] = useState("");
  const card = workbook.inventory.cards.find(c => unfinishedWord(c, runs) && suppliedWord(path, locale) === c.id);
  const consent = card && [locale, card.id, card.revision, runs[card.id].index].join("/");
  const approved = card && caller === card && location.state?.disclosure === consent;
  const visit = [location.key, path, consent].join(":");
  const guarded = card && !approved && accepted !== visit;
  const { paths } = workbook;
  const origin = location.state?.origin;
  const back = caller?.path ?? [paths.learn, paths.lesson, paths.card, "/reference"].find(path => path === origin);
  if (guarded) return <section className="study-copy">
    <h1 tabIndex={-1}>{t("This will show the word.")}</h1>
    <p>{t("You can keep working or see the word and continue with help.")}</p>
    <div className="division-actions">
      {cancel ?? (back
        ? <PageLink back id="keep-trying" to={back} role="button" className="wb-button" data-variant="primary">
          {t("Keep trying")}
        </PageLink>
        : <Button onClick={() => void navigate(card.path + "/", { state: { resume: true } })}>{t("Keep trying")}</Button>)}
      <Button variant="secondary" onClick={() => setAccepted(visit)}>{t("Show the word")}</Button>
    </div>
  </section>;
  if (children) return <>{!deferWords && <VisibleWords ids={suppliedWord(path, locale) ?? ""} />}{children}</>;
  return <Step<ReferenceItem[]> file={reference}>{entries => {
    const entry = entries.find(e => e.path === path);
    const lesson = workbook.inventory.lessons.find(l => l.id === entry?.topic);
    if (!entry || !lesson) return <h1 tabIndex={-1}>{t("Page unavailable")}</h1>;
    return <Step<Notes> file={lesson.notes}>{notes => <>
      {onDisplayed}
      <VisibleWords ids={suppliedWord(path, locale) ?? ""} />
      <div className="journey-title"><p>{lesson.title} · {t(entry.kind === "rule" ? "Rule" : "Term")}</p>
        <h1 tabIndex={-1}>{entry.name}</h1></div>
      <StudyExample key={path} notes={notes} entry={entry} />
      {path === "/reference/term/factor" && <FactorComparison />}
      {path === "/reference/term/multiple" && <MultipleComparison key={locale + location.key} locale={locale} />}
    </>}</Step>;
  }}</Step>;
}

function VisibleGlossaryWords({ entries, pending, shown }: {
  entries: readonly ReferenceItem[]; pending: ReadonlyMap<string, string>; shown: RefObject<Set<string>>;
}) {
  const { locale } = useLanguage();
  const { presentWords } = usePractice();
  useLayoutEffect(() => {
    const visible = Object.keys(recallTerms).filter(id =>
      entries.some(entry => suppliedWord(entry.path, locale, true) === id));
    const newlyVisible = visible.filter(id => {
      const key = pending.get(id) ?? id;
      if (shown.current.has(key)) return false;
      shown.current.add(id);
      shown.current.add(key);
      return true;
    });
    if (newlyVisible.length) presentWords(newlyVisible);
  }, [entries, locale, pending, presentWords, shown]);
  return null;
}

function ReferenceList({ caller, cancel }: Pick<ReferenceProps, "caller" | "cancel">) {
  const { reference, workbook, t, locale } = useLanguage();
  const { runs, filters, setFilters } = usePractice();
  const location = useLocation();
  const navigate = useNavigate();
  const learner = useLearner();
  const { confirmedProfile } = useProgress();
  useProfileRefresh();
  const unfinished = usePendingWords(Object.keys(recallTerms).join(" "));
  const pending = new Map(unfinished.map(({ card, index }) => [
    card.id, [locale, card.id, card.revision, index, runs[card.id].identity, runs[card.id].check].join("/"),
  ]));
  const [accepted, setAccepted] = useState<ReadonlySet<string>>(() => new Set());
  const shown = useRef(new Set<string>());
  const heading = useRef<HTMLHeadingElement>(null);
  const focusOnReveal = useRef(false);
  const accepting = useRef(false);
  const guarded = [...pending.values()].some(key => !accepted.has(key));

  useLayoutEffect(() => {
    if (guarded || focusOnReveal.current) heading.current?.focus();
    focusOnReveal.current = false;
  }, [guarded]);

  async function approve() {
    if (accepting.current) return;
    accepting.current = true;
    // The scope comes from the in-language cases offered at activation. A
    // replacement appearing during the read still needs its own approval.
    const offered = [...pending.values()];
    await learner.refresh();
    accepting.current = false;
    focusOnReveal.current = true;
    setAccepted(previous => new Set([...previous, ...offered]));
  }

  const origin = location.state?.origin;
  const { paths } = workbook;
  const back = caller?.path ?? [paths.learn, paths.lesson, paths.card].find(path => path === origin);
  const waitingCard = unfinished[0]?.card;
  const warning = referenceGuideCopy[locale].glossaryWarning;
  if (guarded) return <section className="study-copy">
    <h1 id="reference-list-warning" ref={heading} tabIndex={-1}>{warning.title}</h1>
    <p>{warning.description}</p>
    <div className="division-actions">
      {cancel ?? (back
        ? <PageLink back id="keep-trying" to={back} role="button" className="wb-button" data-variant="primary">
          {t("Keep trying")}
        </PageLink>
        : <Button id="keep-trying" onClick={() => waitingCard && void navigate(waitingCard.path + "/", { state: { resume: true } })}>
          {t("Keep trying")}
        </Button>)}
      <Button id="reference-list-allow" variant="secondary" onClick={() => void approve()}>{warning.show}</Button>
    </div>
  </section>;

  const filter = filters[locale] ?? empty;
  // A stale tab may edit the filters, but it cannot expand the visible results
  // until the edit is saved against the current profile revision.
  const applied = readSlice<Partial<Record<Locale, Filter>>>(confirmedProfile, "filters", {})[locale] ?? empty;
  function change(patch: Partial<Filter>) {
    setFilters(old => ({ ...old, [locale]: { ...(old[locale] ?? empty), ...patch } }));
  }

  const content = <Step<ReferenceItem[]> file={reference}>{entries => {
    const query = applied.search.trim().toLocaleLowerCase(locale);
    const results = entries.filter(entry => (!applied.topic || applied.topic === entry.topic) &&
      (!applied.kind || applied.kind === entry.kind) &&
      [entry.name, ...entry.aliases].some(value => value.toLocaleLowerCase(locale).includes(query)));
    return <>
      <div className="reference-filters">
        <label className="wb-field"><span className="wb-field-label">{t("Search terms and rules")}</span>
          <input type="search" autoComplete="off" className="wb-input" value={filter.search}
            onChange={event => change({ search: event.target.value })} /></label>
        <label className="wb-field"><span className="wb-field-label">{t("Topic")}</span>
          <select className="wb-input" value={filter.topic} onChange={event => change({ topic: event.target.value })}>
            <option value="">{t("All topics")}</option>
            {workbook.inventory.lessons.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
          </select></label>
        <label className="wb-field"><span className="wb-field-label">{t("Type")}</span>
          <select className="wb-input" value={filter.kind} onChange={event => change({ kind: event.target.value })}>
            <option value="">{t("Everything")}</option>
            <option value="term">{t("Terms")}</option><option value="rule">{t("Rules")}</option>
          </select></label>
      </div>
      {!results.length && <div className="study-copy"><p role="status">{t("No matches yet.")}</p>
        <Button onClick={() => change(empty)}>{t("Clear search")}</Button></div>}
      <VisibleGlossaryWords entries={results} pending={pending} shown={shown} />
      <div className="reference-grid">{results.map(entry =>
        <PageLink className="reference-entry" to={entry.path} key={entry.path} data-kind={entry.kind}
          id={"open-" + entry.path.split("/").at(-1)}>
          <small>{workbook.inventory.lessons.find(l => l.id === entry.topic)?.title} · {t(entry.kind === "rule" ? "Rule" : "Term")}</small>
          {entry.name}
        </PageLink>)}</div>
    </>;
  }}</Step>;
  return <>
    <div className="journey-title"><p>{t("Learn")}</p><h1 id="reference-list-title" ref={heading} tabIndex={-1}>{t("Terms and rules")}</h1></div>
    <ReferenceGuideLinks />
    {content}
  </>;
}
