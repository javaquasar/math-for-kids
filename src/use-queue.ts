import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { base } from "../site.mjs";
import { useLanguage } from "./language";
import { useLearner, useProgress } from "./learner";
import { setPlace, type Profile } from "./storage/learner";
import { choosePractice } from "./practice-session";
import { chooseSharing } from "./card-session";
import { prepareStep } from "./step";
import { catalog } from "./review-catalog";
import { progressView } from "./learning/progress";
import { buildQueue, finishRound, reserveReview, resumeRound, startRound, studyClock } from "./learning/review";
import { skillPath } from "./progress-routes";

type Target = { cardId: string; lesson?: string; early?: boolean; mapTop?: number };

export function useQueue() {
  const { workbook, locale } = useLanguage();
  const agent = useLearner();
  const { profile } = useProgress();
  const navigate = useNavigate();
  const location = useLocation();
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
  function queue(old: Profile, topic?: string) {
    return buildQueue(old.review, casesFor(old), { clock: studyClock(), locale, topic });
  }
  function progress(old = profile) {
    return progressView(old.review, casesFor(old), { clock: studyClock(), locale });
  }
  async function begin(topic?: string, next = false, target?: Target) {
    if (pending.current) return;
    const controller = new AbortController();
    const { signal } = controller;
    pending.current = controller;
    setBusy(true);
    const current = agent.read().profile;
    const row = target && progress(current).rows.find(item => item.cardId === target.cardId);
    const choice = target ? (target.early ? row?.early : row?.ready) : queue(current, topic).choices
      .find(entry => !next || !topic || entry.case.topic === topic);
    const card = workbook.inventory.cards.find(c => c.id === choice?.case.cardId);
    try {
      if (!choice || !card || (next && choice.kind === "new")) {
        if (!target) void navigate("/review/");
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
      agent.edit(old => {
        if (target && old !== current) {
          const latest = progress(old).rows.find(item => item.cardId === target.cardId);
          const fresh = target.early ? latest?.early : latest?.ready;
          if (fresh?.case.equivalenceId !== choice.case.equivalenceId) return old;
        }
        const review = reserveReview(resumeRound(startRound(old.review, roundId)), choice);
        if (review.round?.active?.choice !== choice) return old;
        const chosen = card.id === "C04"
          ? chooseSharing(old, workbook.prompts.map(p => p.identity), index, locale)
          : choosePractice(old, card, index);
        // A lesson review keeps its own continuation across pause and reload.
        const lesson = target?.lesson ?? (next ? topic : undefined);
        const scoped = { ...review, round: { ...review.round, lesson } };
        return setPlace({ ...chosen, review: scoped }, locale, { path: card.path });
      });
      if (agent.read().profile.review.round?.active?.choice === choice) {
        void navigate(card.path + "/", { state: target || (next && topic) ?
          { origin: skillPath(card.id), mapTop: target?.mapTop ?? location.state?.mapTop } : { origin: "/review" } });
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
  return { profile, progress, queue: queue(profile), begin, end, busy, blocked: unavailable.length > 0 };
}
