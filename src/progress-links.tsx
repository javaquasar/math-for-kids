import { Link, useLocation } from "react-router";
import { useLanguage } from "./language";
import { useProgress } from "./learner";
import { progressView, type ProgressAward, type ProgressRow } from "./learning/progress";
import { studyClock } from "./learning/review";
import { skillPath, progressRoutes } from "./progress-routes";
import { catalog } from "./review-catalog";

export function LessonRound({ lesson, ready }: { lesson: string; ready: ProgressRow[] }) {
  const { t, workbook } = useLanguage();
  const title = workbook.inventory.lessons.find(item => item.id === lesson)?.title;
  return <div className="lesson-round">
    <strong>{t("roundLesson", { lesson: title })}</strong>
    <p>{t("allReady", { n: ready.length })}</p>
    {ready.length > 0 && ready.every(row => row.topic !== lesson) && <p>{t("otherLesson")}</p>}
  </div>;
}

export function StudyDate({ day }: { day: string }) {
  const { locale } = useLanguage();
  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return <time dateTime={day}>{date.format(new Date(day + "T12:00:00Z"))}</time>;
}

export function SkillReturn({ id }: { id: string }) {
  const { t } = useLanguage();
  const { state } = useLocation();
  const to = progressRoutes.find(path => path === state?.origin) ?? "/progress";
  return <Link to={to + "/"} id={id} replace state={{ mapTop: state?.mapTop, fromReview: true }}
    className={id === "back" ? "journey-back" : "wb-button"} data-variant="secondary">
    <span aria-hidden="true">←</span> {t(to === "/progress" ? "mapReturn" : "skillReturn")}
  </Link>;
}

const titles = { own: "mapOwn", word: "mapWord", return: "mapComeback" };
export function Stamp({ award }: { award: ProgressAward }) {
  const { t } = useLanguage();
  return <Link className="map-stamp" to={skillPath(award.cardId) + "/"} data-award={award.kind}>
    <svg viewBox="0 0 64 72" aria-hidden="true">
      <path d="M17 40 10 69l12-6 7 8 4-24 6 24 6-8 12 6-10-29Z" fill="currentColor" />
      <circle cx="32" cy="29" r="26" fill="white" stroke="currentColor" strokeWidth="5" />
      <circle cx="32" cy="29" r="20" fill="currentColor" opacity=".12" />
      <g fill="none" stroke="currentColor" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round">
        {award.kind === "own" ? <path d="M32 44V32Q16 32 19 19Q32 17 32 32Q32 16 46 16Q47 31 32 32"/> :
          award.kind === "word" ? <path d="M20 20h24v16H33l-8 6v-6h-5zM26 27h1m5 0h1m5 0h1"/> :
            <path d="M24 24h-6v-7m1 6a14 14 0 1 1 0 13m7-7 5 5 7-9"/>}
      </g>
    </svg>
    <span><strong>{t(titles[award.kind])}</strong>
      <span>{t("skill" + award.cardId)}</span>
      <StudyDate day={award.day} /></span>
  </Link>;
}

// Rebuild from confirmed events only. A second visit never issues a new award.
export function AwardNote({ eventId }: { eventId: string }) {
  const { workbook, locale } = useLanguage();
  const { profile } = useProgress();
  const view = progressView(profile.review, catalog(workbook, profile), { locale, clock: studyClock() });
  const earned = view.awards.find(award => award.eventId === eventId);
  return earned ? <Stamp award={earned} /> : null;
}
