import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { trainerWords } from "./content/divisibility-navigation-copy";
import { LanguageButton, useLanguage } from "./language";
import { PageLink, Settings } from "./navigation";
import { Button } from "./ui";

const icons = {
  progress: "M5 19v-5m7 5V9m7 10V4",
  practice: "M5 4h8m6 7v9H5V4m4 8 9-9 3 3-9 9-4 1Z",
  search: "M15.5 15.5 21 21M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z",
  challenges: "m12 3 3 6 6 1-4.5 4.5 1 6-5.5-3-5.5 3 1-6L3 10l6-1Z",
  back: "M20 12H4m7-7-7 7 7 7",
  next: "M4 12h16m-7-7 7 7-7 7",
  learn: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  review: "M6 4h13a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM2 9v9q0 3 3 3h10M9 10h7m-7 3h4",
  home: "m2 11 10-8 10 8M5 9v12h5v-6h4v6h5V9",
};

export function WorkbookIcon({ name }: { name: keyof typeof icons }) {
  return <svg className="journey-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={icons[name]} /></svg>;
}

function WorkbookNav({ compact, children }: { compact: boolean; children: ReactNode }) {
  const { t, locale } = useLanguage();
  const [expanded, setExpanded] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  function closeOnEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || !expanded) return;
    event.preventDefault();
    setExpanded(false);
    trigger.current?.focus();
  }
  return <>
    {compact && <Button variant="secondary" id="dv-menu" ref={trigger}
      aria-expanded={expanded} aria-controls="workbook-nav" onClick={() => setExpanded(!expanded)} onKeyDown={closeOnEscape}>
      {trainerWords(locale)("menu")}
    </Button>}
    <nav id="workbook-nav" aria-label={t("Workbook")} onKeyDown={closeOnEscape}>{children}</nav>
  </>;
}

type Section = "learn" | "review" | "practice" | "challenges" | "progress";

export function WorkbookLayout({ section, compactKey, children }: {
  section: Section; compactKey?: string; children: ReactNode;
}) {
  const { t, workbook: { paths } } = useLanguage();
  return <div className="journey">
    <header className="journey-header">
      <PageLink id="cover" to="/" aria-label={t("Math for Kids home")}><WorkbookIcon name="home" /><span>{t("Math for Kids")}</span></PageLink>
      <WorkbookNav compact={Boolean(compactKey)} key={compactKey ?? "site"}>
        <PageLink id="learn" to={paths.learn} aria-current={section === "learn" ? "page" : undefined}><WorkbookIcon name="learn" />{t("Learn")}</PageLink>
        <PageLink id="review" to={paths.review} aria-current={section === "review" ? "page" : undefined}><WorkbookIcon name="review" />{t("Review")}</PageLink>
        <PageLink id="practice" to="/practice" aria-current={section === "practice" ? "page" : undefined}>
          <WorkbookIcon name="practice" />{t("gardenPractice")}
        </PageLink>
        <PageLink id="challenges" to="/challenges" aria-current={section === "challenges" ? "page" : undefined}>
          <WorkbookIcon name="challenges" />{t("gardenChallenges")}
        </PageLink>
        <PageLink id="my-progress" to="/progress" aria-current={section === "progress" ? "page" : undefined}>
          <WorkbookIcon name="progress" />{t("myProgress")}
        </PageLink>
      </WorkbookNav>
      <div className="language-tools"><LanguageButton /><Settings /></div>
    </header>
    <main className="journey-paper">{children}</main>
  </div>;
}

export function WorkbookBackLink({ to, place }: { to: string; place: string }) {
  const { t } = useLanguage();
  return <PageLink id="back" className="journey-back" to={to} back>
    <WorkbookIcon name="back" />{t("Back to {{place}}", { place })}
  </PageLink>;
}
