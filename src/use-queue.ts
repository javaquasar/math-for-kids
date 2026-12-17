import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { base } from "../site.mjs";
import { useLanguage } from "./language";
import { useLearner, useProfileRefresh, useProgress } from "./learner";
import { setPlace, type Profile } from "./storage/learner";
import { choosePractice } from "./practice-session";
import { chooseSharing } from "./card-session";
import { prepareStep } from "./step";
import { catalog } from "./review-catalog";
import { progressView } from "./learning/progress";
import { activeReviewRound, buildQueue, finishRound, reserveReview, resumeRound, startRound, studyClock,
  type ReviewChoice } from "./learning/review";
import { skillPath } from "./progress-routes";

type Target = { cardId: string; lesson?: string; early?: boolean; mapTop?: number };

function sameOffer(before: ReviewChoice, after: ReviewChoice | undefined) {
  return after && before.key === after.key && before.kind === after.kind && before.date === after.date &&
    before.case.cardId === after.case.cardId && before.case.topic === after.case.topic &&
    before.case.equivalenceId === after.case.equivalenceId && before.case.caseId === after.case.caseId &&
    before.case.checkId === after.case.checkId && before.case.revision === after.case.revision && before.case.locale === after.case.locale;
}

export function useQueue() {
  const { workbook, locale } = useLanguage();
  const agent = useLearner();
  const { profile } = useProgress();
  const navigate = useNavigate();
  const location = useLocation();
  useProfileRefresh(!location.pathname.startsWith("/review/C"));
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const [, refresh] = useState(0);
  // Retire the previous screen's request before the new screen can accept input.
  useLayoutEffect(() => {
    setBusy(false);
    setUnavailable([]);
    return () => {
      pending.current?.abort();
      pending.current = null;
    };
  }, [location.key, locale]);

  useEffect(() => {
    const update = () => refresh(n => n + 1);
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    const timer = window.setInterval(update, 60000);
    return () => {
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", update);
      clearInterval(timer);
    };
  }, []);

  function casesFor(old: Profile) {
    return catalog(workbook, old).map(item => unavailable.includes(item.cardId) ? { ...item, available: false } : item);
  }
  function queue(old: Profile, topic?: string, lesson?: string) {
    return buildQueue(old.review, casesFor(old), { clock: studyClock(), locale, topic, lesson });
  }
  function progress(old = profile) {
    return progressView(old.review, casesFor(old), { clock: studyClock(), locale });
  }
  function choose(old: Profile, topic: string | undefined, next: boolean, target: Target | undefined) {
    const round = activeReviewRound(old.review);
    if (round?.active || (round?.lesson && topic && round.lesson !== topic)) return;
    if (round && target?.lesson && round.lesson !== target.lesson) return;
    if (target?.early) return progress(old).rows.find(row => row.cardId === target.cardId &&
      (!target.lesson || row.topic === target.lesson))?.early;
    return queue(old, topic, target?.lesson).choices.find(entry =>
      target ? entry.kind !== "new" && entry.case.cardId === target.cardId : !next || entry.kind !== "new");
  }
  async function begin(topic?: string, next = false, target?: Target) {
    if (pending.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    pending.current = controller;
    setBusy(true);
    const current = agent.read().profile;
    const currentRound = activeReviewRound(current.review);
    const choice = choose(current, topic, next, target);
    const card = workbook.inventory.cards.find(c => c.id === choice?.case.cardId);
    try {
      if (!choice || !card) {
        if (next && !target) void navigate("/review/");
        return;
      }
      const index = card.id === "C04" ? workbook.prompts.findIndex(p => p.identity.caseId === choice.case.caseId)
        : card.cases.findIndex(c => c.caseId === choice.case.caseId);
      if (card.id === "C04") {
        const image = new Image();
        image.src = base + workbook.prompts[index].picture.relativePath;
        await image.decode();
      } else await prepareStep(card.cases[index].prompt, signal);
      if (signal.aborted) return;
      const roundId = crypto.randomUUID();
      const lesson = currentRound?.lesson ?? target?.lesson;
      const origin = target || lesson ? skillPath(card.id) : "/review";
      agent.edit(old => {
        const latestRound = activeReviewRound(old.review);
        if (latestRound?.id !== currentRound?.id || latestRound?.lesson !== currentRound?.lesson ||
            !sameOffer(choice, choose(old, topic, next, target))) return old;
        const review = reserveReview(resumeRound(startRound(old.review, roundId, lesson)), choice);
        if (review.round?.active?.choice !== choice) return old;
        const chosen = card.id === "C04"
          ? chooseSharing(old, workbook.prompts.map(p => p.identity), index, locale)
          : choosePractice(old, card, index);
        return setPlace({ ...chosen, review }, locale, { path: card.path, origin });
      });
      if (agent.read().profile.review.round?.active?.choice === choice) {
        void navigate(card.path + "/", { state: { origin, mapTop: target?.mapTop ?? location.state?.mapTop } });
      }
    } catch {
      if (!signal.aborted && card) setUnavailable(old => [...old, card.id]);
    } finally {
      if (!signal.aborted) { pending.current = null; setBusy(false); }
    }
  }

  function end() {
    agent.edit(old => setPlace({ ...old, review: finishRound(old.review) }, locale));
    void navigate("/", { state: { finished: true } });
  }
  const lesson = activeReviewRound(profile.review)?.lesson;
  const currentQueue = queue(profile);
  const saved = profile.places[locale];
  const activeCard = workbook.inventory.cards.find(card => card.id === currentQueue.active?.choice.case.cardId);
  const matchingPlace = workbook.inventory.cards.some(card => card.path === saved?.path && card.lesson === lesson) ||
    workbook.inventory.lessons.some(item => item.path === saved?.path && item.id === lesson);
  const place = activeCard ? (activeCard.path === saved?.path ? saved : undefined) : !lesson || matchingPlace ? saved : undefined;
  return { profile, progress, queue: currentQueue, place, lesson, begin, end, busy, blocked: unavailable.length > 0 };
}
