import type { MouseEvent, ReactNode } from "react";
import { useLayoutEffect } from "react";
import { Link, useLocation, useNavigate, useNavigationType } from "react-router";
import { useLanguage } from "./language";
import { useLearner, useProgress, writeSlice, readSlice } from "./learner";
import { normalized } from "./navigation";
import type { Profile } from "./storage/learner";

export const setPath = "/collections/garden-club";
type Trail = { path: string; top: number; focus: string; previous?: Trail; entryId?: string; revision?: number };
type GardenState = { trail?: Trail; restore?: Trail; resume?: boolean };
const routeKey = (path: string) => "garden-route/" + path;

export function useTrail() {
  const { pathname, state } = useLocation();
  const { profile } = useProgress();
  const { locale } = useLanguage();
  const { trail, resume } = (state ?? {}) as GardenState;
  return trail ?? (resume ? readSlice<Trail | undefined>(profile, routeKey(locale + normalized(pathname)), undefined) : undefined);
}

export function rememberOrigin(profile: Profile, path: string, trail?: Trail) {
  return writeSlice(profile, routeKey(path), trail);
}

export function GardenLink({ to, id, children, className, back, focus, next, entryId, revision, variant, choose }: {
  to: string; id: string; children: ReactNode; className?: string; back?: boolean; focus?: string;
  choose?: (profile: Profile) => Profile; next?: boolean; entryId?: string; revision?: number; variant?: "primary" | "secondary" | "quiet";
}) {
  const location = useLocation();
  const previous = useTrail();
  const navigate = useNavigate();
  const agent = useLearner();
  const path = normalized(location.pathname);
  const target = back && previous ? previous.path : to;
  function follow(e: MouseEvent<HTMLAnchorElement>) {
    if (e.button !== 0 || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const point: Trail = { path, previous, focus: focus ?? id, top: window.scrollY, entryId, revision };
    const trail = back ? previous?.previous : next && previous ? { ...previous, focus: focus ?? id, entryId } : point;
    if (!back && !next) agent.edit(old => writeSlice(choose ? choose(old) : old, "garden-return/" + location.key, point));
    void navigate(target === "/" ? target : target + "/", { replace: !!(back || next),
      state: { origin: trail?.path, trail, restore: back ? previous : undefined } });
  }
  return <Link to={target === "/" ? target : target + "/"} id={id} onClick={follow}
    className={className ?? (variant ? "wb-button" : undefined)} data-variant={variant}>{children}</Link>;
}

export function useGardenFocus(ready = true, targetOnly = false) {
  const location = useLocation();
  const action = useNavigationType();
  const agent = useLearner();
  const { t } = useLanguage();
  useLayoutEffect(() => {
    if (!ready) return;
    const { restore, resume } = (location.state ?? {}) as GardenState;
    const saved = action === "POP" ? readSlice<Trail | undefined>(
      agent.read().profile, "garden-return/" + location.key, undefined) : undefined;
    const target = resume ? "problem-text" : (saved ?? restore)?.focus;
    const top = (saved ?? restore)?.top;
    const frame = requestAnimationFrame(() => {
      const heading = document.querySelector<HTMLElement>("main h1");
      if (heading) document.title = heading.innerText + " · " + t("Math for Kids");
      // Keep Back focused if the learner reached it before the rule picture was ready.
      if (!target && document.activeElement?.matches("main #back")) return;
      // PageLink already restored its own origin before this Garden callback ran.
      if (document.activeElement?.closest(
        "header, #divisibility-link, #dv-workshop-link, #puzzles-link, #library-link, #library-mixed-return, #terminology-link, [id^='dv-path-']",
      )) return;
      const element = target ? document.getElementById(target) : null;
      if (targetOnly && (!element || (document.activeElement !== heading && document.activeElement !== document.body))) return;
      if (element && top != null) window.scrollTo({ top, behavior: "instant" });
      (element ?? heading)?.focus({ preventScroll: true });
      element?.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.key, location.state, action, agent, t, ready, targetOnly]);
}
