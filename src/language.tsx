import { digitProofMessages } from "./digit-proof-messages";
import { predictionMessages } from "./prediction-messages";
import { progressMessages } from "./progress-messages";
import { problemMessages } from "./problem-messages";
import type { ProblemCatalogue, ProblemPrompt } from "./content/problem-schema";
import { checkFigures } from "./problem-figures";
import { reviewMessages } from "./review-messages";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { createInstance } from "i18next";
import { I18nextProvider, useTranslation } from "react-i18next";
import { useBlocker, useLocation, useNavigate } from "react-router";
import type { Locale, Workbook } from "./content/publication";
import { readStep, type Resource } from "./content/read-step";
import { referenceGuidePaths, type ReferenceItem } from "./reference-index";
import type { Edition } from "./content/editions";
import type { LibraryEdition } from "./content/library";
import { libraryPath } from "./library-route";
import { labMessages } from "./lab-messages";
import { prepareStep } from "./step";
import { ReleasePickerNotice, ReleaseUpdate } from "./release-update";
import { Button } from "./ui/controls";
import { base } from "../site.mjs";
import english from "../content/interface-en.json";
import ukrainian from "../content/interface-uk.json";
import russian from "../content/interface-ru.json";

declare const __EDITIONS__: Record<Locale, Resource>;
const names = { uk: "Українська", ru: "Русский", en: "English" };
const languages = Object.keys(names) as Locale[];
const strings = { uk: ukrainian, ru: russian, en: english };
const preference = "math-for-kids.language";

function savedLanguage() {
  try {
    const value = localStorage.getItem(preference);
    return languages.find(l => l === value);
  } catch { return undefined; }
}

function suggestion() {
  for (const tag of navigator.languages) {
    const match = languages.find(l => l === tag.toLowerCase().split("-")[0]);
    if (match) return match;
  }
}

function translator(edition: Edition) {
  const instance = createInstance();
  const lng = edition.locale;
  void instance.init({
    lng, fallbackLng: false, load: "currentOnly", keySeparator: false, nsSeparator: false,
    initAsync: false, interpolation: { escapeValue: false }, returnEmptyString: false,
    resources: { [lng]: { translation: { ...edition.messages, ...labMessages[lng], ...reviewMessages[lng], ...problemMessages[lng], ...progressMessages[lng], ...predictionMessages[lng], ...digitProofMessages[lng] } } },
  });
  return instance;
}

type Context = {
  workbook: Workbook; locale: Locale; reference: Resource; problems: Resource; library?: Resource; open: () => void;
  cases: Map<string, number>; unsavedLanguage: boolean; choosingLanguage: boolean;
};
const Language = createContext<Context | null>(null);
export function useLanguage() {
  const context = useContext(Language);
  const { t } = useTranslation();
  if (!context) throw new Error("Missing language provider");
  return { ...context, t };
}

async function prepare(edition: Edition, path: string, cases: Map<string, number>, signal: AbortSignal) {
  // Both guides and their illustrations are bundled in the client.
  if (Object.values(referenceGuidePaths).some(guide => path === guide)) return;
  const { workbook: book } = edition;
  if (path === "/challenges" || /^\/(problems|collections)\//.test(path)) {
    const catalogue = await prepareStep<ProblemCatalogue>(edition.problems, signal);
    if (catalogue.locale !== edition.locale) throw new Error("Missing practice edition");
    if (path.startsWith("/problems/")) {
      const problem = catalogue.problems.find(entry => entry.path === path);
      if (!problem) throw new Error("Missing problem");
      const item = problem.cases[cases.get(problem.id) ?? 0];
      const prompt = await prepareStep<ProblemPrompt>(item.prompt, signal);
      await checkFigures(prompt.blocks, signal);
    }
    return;
  }
  const card = book.inventory.cards.find(c => c.path === path);
  const lesson = book.inventory.lessons.find(l => l.path === path);
  const index = card ? cases.get(card.id) ?? 0 : 0;
  if (path.startsWith("/reference")) {
    const entries = await prepareStep<ReferenceItem[]>(edition.reference, signal);
    if (path !== "/reference" && path !== book.paths.rule) {
      const entry = entries.find(e => e.path === path);
      const topic = book.inventory.lessons.find(l => l.id === entry?.topic);
      if (!topic) throw new Error("Missing reference");
      await prepareStep(topic.notes, signal);
    }
  }
  if (lesson) await prepareStep(lesson.notes, signal);
  if (card && card.id !== "C04") await prepareStep(card.cases[index].prompt, signal);
  const picture = card?.id === "C04" ? book.prompts[index].picture
    : [book.paths.lesson, book.paths.topic, book.paths.rule, book.paths.learn].includes(path) ? book.study.picture : null;
  if (picture) {
    const image = new Image();
    image.src = base + picture.relativePath;
    await image.decode();
  }
}

function Globe() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <circle cx="12" cy="12" r="9.5" /><ellipse cx="12" cy="12" rx="4" ry="9.5" /><path d="M3 9h18M3 15h18" />
  </svg>;
}

export function LanguageButton() {
  const { locale, open, t } = useLanguage();
  return <Button id="language" variant="quiet" className="language-toggle" onClick={open}
    aria-label={t("Change language") + ", " + names[locale]}><Globe />{locale.toUpperCase()}</Button>;
}

export function ActiveEdition({ edition, open, cases, children, unsavedLanguage = false, choosingLanguage = false }: {
  edition: Edition; open: () => void; cases: Map<string, number>; children: ReactNode;
  unsavedLanguage?: boolean; choosingLanguage?: boolean;
}) {
  const instance = useMemo(() => translator(edition), [edition]);
  const { locale, workbook, reference, problems, library } = edition;
  return <I18nextProvider i18n={instance}>
    <Language.Provider value={{ locale, workbook, reference, problems, library, open, cases, unsavedLanguage, choosingLanguage }}>{children}</Language.Provider>
  </I18nextProvider>;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname.replace(/\/$/, "") || "/";
  const [saved] = useState(savedLanguage);
  const [choice, setChoice] = useState<Locale | undefined>(() => saved ?? suggestion());
  const [active, setActive] = useState<Edition>();
  const [picker, setPicker] = useState(!saved);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<"edition" | "lesson">();
  const [unsaved, setUnsaved] = useState(false);
  const [notice, setNotice] = useState("");
  const [cases] = useState(() => new Map<string, number>());
  const request = useRef<AbortController | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const selected = active?.locale ?? choice ?? "en";
  const text = strings[selected];
  const open = useCallback(() => {
    window.dispatchEvent(new Event("workbook-pause"));
    opener.current = document.activeElement as HTMLElement;
    setChoice(active?.locale);
    setFailure(undefined);
    setNotice("");
    setPicker(true);
  }, [active]);

  const cancel = useCallback(() => {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setFailure(undefined);
    setPicker(false);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.lang = selected;
    if (!active) document.title = text["Math for Kids"];
  }, [active, selected, text]);

  function save(locale: Locale) {
    try {
      localStorage.setItem(preference, locale);
      setUnsaved(false);
    } catch { setUnsaved(true); }
  }

  useEffect(() => {
    if (!saved) return;
    const controller = new AbortController();
    readStep<Edition>(__EDITIONS__[saved], controller.signal).then(result => {
      if (result.locale !== saved) throw new Error("Language mismatch");
      if (!controller.signal.aborted) setActive(result);
    }).catch(() => {
      if (!controller.signal.aborted) { setPicker(true); setFailure("edition"); }
    });
    return () => controller.abort();
  }, [saved]);

  const blocker = useBlocker(({ historyAction }) => !!active && picker && historyAction === "POP");
  useEffect(() => {
    if (blocker.state === "blocked") {
      cancel();
      blocker.reset();
    }
  }, [blocker, cancel]);
  useLayoutEffect(() => () => request.current?.abort(), [location.key]);

  async function apply(list = false) {
    if (!choice || request.current) return;
    if (choice === active?.locale) return cancel();
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    setBusy(true);
    setFailure(undefined);
    const destination = list ? "/learn" : path;
    let loaded = false;
    try {
      const edition = await readStep<Edition>(__EDITIONS__[choice], signal);
      if (edition.locale !== choice) throw new Error("Language mismatch");
      loaded = true;
      const origin = location.state?.origin;
      if (destination === "/reference/rule/R2" && typeof origin === "string" && origin.startsWith("/problems/")) {
        const catalogue = await prepareStep<ProblemCatalogue>(edition.problems, signal);
        const example = await prepareStep<ProblemPrompt>(catalogue.rule, signal);
        await checkFigures(example.blocks, signal);
      } else if (active?.library && destination === libraryPath) {
        if (!edition.library) throw new Error("Missing problem library edition");
        const bank = await prepareStep<LibraryEdition>(edition.library, signal);
        if (bank.locale !== choice) throw new Error("Problem library language mismatch");
      } else await prepare(edition, destination, cases, signal);
      if (!list && path.startsWith("/reference") && typeof origin === "string" && (origin.startsWith("/review/") || origin.startsWith("/problems/"))) {
        await prepare(edition, origin, cases, signal);
      }
      if (signal.aborted) return;
      save(choice);
      setActive(edition);
      setPicker(false);
      setNotice(strings[choice]["Language changed"]);
      if (path !== destination) void navigate(destination + "/", { replace: true });
    } catch {
      if (!signal.aborted) setFailure(loaded && destination !== libraryPath ? "lesson" : "edition");
    } finally {
      if (request.current === controller) { request.current = null; setBusy(false); }
    }
  }

  return <>
    {active && <ActiveEdition edition={active} open={open} cases={cases} unsavedLanguage={unsaved} choosingLanguage={picker}>
        {unsaved && <div role="alert" className="language-save">{text["We could not save your language on this device."]}
          <Button onClick={() => save(active.locale)}>{text["Try saving again"]}</Button></div>}
        <span className="language-notice" aria-live="polite">{notice}</span>
        {children}
    </ActiveEdition>}
    {!active && !picker && <main className="workbook-loading" role="status">…</main>}
    <Dialog.Root open={picker} onOpenChange={value => { if (!value && active) cancel(); }}>
      <Dialog.Portal>
        <Dialog.Overlay className={"wb-dialog-overlay" + (!active ? " first-language" : "")} />
        <Dialog.Content className="wb-dialog language-dialog" lang={selected}
          onOpenAutoFocus={event => {
            event.preventDefault();
            document.querySelector<HTMLInputElement>(".language-dialog input:checked, .language-dialog input[data-first]")?.focus();
          }}
          onCloseAutoFocus={event => {
            event.preventDefault();
            const element = opener.current;
            if (element?.isConnected) element.focus();
            else (document.querySelector<HTMLElement>("main h1") ?? document.getElementById("language"))?.focus();
          }}>
          <div className="picker-heading"><Globe />
            <Dialog.Title className="wb-dialog-title">{text["Choose a language"]}</Dialog.Title>
          </div>
          <Dialog.Description className="wb-dialog-description">{text["Learn in the language you choose."]}</Dialog.Description>
          <fieldset disabled={busy} aria-label={text.Language}>
            {languages.map(locale => <label key={locale} lang={locale}>
              <input type="radio" name="locale" checked={choice === locale} data-first={!choice && locale === "uk" || undefined}
                onChange={() => { setChoice(locale); setFailure(undefined); }} />
              {names[locale]}
            </label>)}
          </fieldset>
          {busy && <p role="status">{text["Loading…"]}</p>}
          {failure && <p role="alert">{failure === "lesson" ? text["This lesson is unavailable. Try again or open the lessons list."]
            : text["This edition could not be opened. Try again or keep your current language."]}</p>}
          {failure && (active ? <ReleasePickerNotice locale={selected} />
            : <ReleaseUpdate locale={selected} reload={() => window.location.reload()}
              canReload={() => request.current === null} hasSession={false} />)}
          <div className="division-actions">
            {active && <Button variant="secondary" onClick={cancel}>{text.Cancel}</Button>}
            {failure === "lesson" && destinationIsLesson(path) &&
              <Button variant="secondary" onClick={() => apply(true)}>{text["Open lessons"]}</Button>}
            <Button disabled={!choice || busy} onClick={() => apply()}>{active ? text.Apply : text.Continue}</Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  </>;
}

function destinationIsLesson(path: string) {
  return path !== "/learn" && path !== "/";
}
