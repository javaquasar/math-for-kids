import { useSaved } from "./learner";
import { useLanguage } from "./language";
import { createContext, useContext, useLayoutEffect, useRef } from "react";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { Link, useLocation, useNavigate, useNavigationType } from "react-router";
import { MotionSettings } from "./ui";

import { divisibilityPath, workshopPath } from "./divisibility-route";
import { puzzlesPath } from "./puzzles-route";
import { terminologyPath } from "./terminology-route";
import { libraryMixedReturnId, libraryPath } from "./library-route";
import { referenceGuidePaths } from "./reference-index";
import { referenceGuideCopy } from "./content/reference-guide-copy";

type ReturnPoint = { id: string; top: number; path: string; ruleOpen: boolean; scope: string | null };
type SessionState = {
  still: boolean;
  setStill: (value: boolean) => void;
  remember: (point: ReturnPoint) => void;
  canReturn: (key: string, path: string) => boolean;
  storeReturnForReload: (key: unknown, origin: unknown) => void;
};
const Session = createContext<SessionState | null>(null);
const trainerReturnKey = "math-for-kids.trainer-return";
const puzzlesReturnKey = "math-for-kids.puzzles-return";
const libraryReturnKey = "math-for-kids.library-return";
const terminologyReturnKey = "math-for-kids.terminology-return";
const returnStorage = new Map([
  [divisibilityPath, trainerReturnKey], [puzzlesPath, puzzlesReturnKey], [libraryPath, libraryReturnKey],
  [terminologyPath, terminologyReturnKey],
]);

function returnScope() {
  return document.querySelector<HTMLElement>("main [data-return-scope]")?.dataset.returnScope ?? null;
}

function keepFocusInView(element: Element) {
  const viewport = window.visualViewport;
  const start = viewport?.offsetTop ?? 0;
  const size = viewport?.height ?? window.innerHeight;
  const end = start + size;
  const label = element instanceof HTMLInputElement ? element.closest("label") : null;
  const target = label && label.getBoundingClientRect().height <= size ? label : element;
  const { top, bottom, height } = target.getBoundingClientRect();
  const outside = top >= end || bottom <= start;
  const clipped = height <= size && (top < start || bottom > end);
  if (outside || clipped) {
    target.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
}

function restoreFocus(target: HTMLElement) {
  target.focus({ preventScroll: true });
  if (document.activeElement !== target) return false;
  keepFocusInView(target);
  return true;
}

export function WorkbookSession({ children }: { children: ReactNode }) {
  const { t, locale } = useLanguage();
  const [still, setStill] = useSaved("still", false);
  const history = useRef(new Map<string, ReturnPoint>());
  const location = useLocation();
  const action = useNavigationType();
  useLayoutEffect(() => {
    const path = normalized(location.pathname);
    const storageKey = returnStorage.get(path);
    if (!storageKey) return;
    try {
      const key = location.state?.key;
      const point = typeof key === "string" ? history.current.get(key) : undefined;
      const origin = location.state?.origin;
      const fromPractice = origin === "/practice";
      const fromOperations = path === terminologyPath && origin === referenceGuidePaths.operations;
      // Preserve the opening link across an ordinary refresh as well as a load retry.
      if (path !== divisibilityPath && point?.path === origin && (fromPractice || fromOperations)) {
        sessionStorage.setItem(storageKey, JSON.stringify({ key, point }));
        return;
      }
      const raw = sessionStorage.getItem(storageKey);
      if (!raw) return;
      if (path === divisibilityPath) sessionStorage.removeItem(storageKey);
      const entry = JSON.parse(raw) as { key?: string; point?: ReturnPoint };
      if (typeof entry.key === "string" && entry.key === location.state?.key &&
          entry.point?.path === location.state?.origin && typeof entry.point?.id === "string" &&
          Number.isFinite(entry.point.top)) {
        history.current.set(entry.key, entry.point);
      }
    } catch {
      // Back still has its ordinary origin link when session storage is disabled.
    }
  }, [location.pathname, location.state]);
  useLayoutEffect(() => {
    const path = normalized(location.pathname);
    const heading = document.querySelector<HTMLElement>("main h1");
    const guide = path === referenceGuidePaths.divisibility ? "divisibility"
      : path === referenceGuidePaths.operations ? "operations" : undefined;
    const title = guide ? [referenceGuideCopy[locale][guide].title] : path === "/review/C04" ? [t("Sharing"), t("Review")]
      : path.startsWith("/review/") ? [t("Review")]
      : path.startsWith("/reference/term/") ? [t("Terms and rules")]
      : path !== "/" && heading ? [heading.innerText] : [];
    document.title = [...title, t("Math for Kids")].join(" · ");
  }, [location.pathname, locale, t]);

  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    return () => { window.history.scrollRestoration = previous; };
  }, []);

  useLayoutEffect(() => {
    const paper = document.querySelector(".journey-paper");
    if (!paper) return;
    // Keep the keyboard target in view when rotation or text zoom changes the layout.
    function keepCurrentFocus() {
      const current = document.activeElement;
      if (current?.matches(".journey :is(h1, :is(a, summary, input, select, button):focus-visible)")) {
        keepFocusInView(current);
      }
    }
    // Native arrow-key navigation scrolls the radio, while the outline surrounds the label.
    function keepChoiceInView(event: Event) {
      if (event.target instanceof HTMLInputElement && event.target.matches('input[type="radio"]:focus-visible')) {
        keepFocusInView(event.target);
      }
    }
    paper.addEventListener("focusin", keepChoiceInView);
    const resize = new ResizeObserver(keepCurrentFocus);
    const viewport = window.visualViewport;
    resize.observe(paper);
    viewport?.addEventListener("resize", keepCurrentFocus);
    return () => {
      paper?.removeEventListener("focusin", keepChoiceInView);
      resize.disconnect();
      viewport?.removeEventListener("resize", keepCurrentFocus);
    };
  }, [location.pathname]);

  useLayoutEffect(() => {
    const path = normalized(location.pathname);
    // Settling a Library entry intent only updates the existing route's state.
    if (path === libraryPath && action === "REPLACE" && location.state?.libraryBrowseCleared === true) return;
    const heading = document.querySelector<HTMLElement>("main h1");
    const saved = action === "POP" && history.current.get(location.key);
    const returning = saved && saved.path === path;
    const trainerReturn = returning && (path === "/practice" || path.startsWith("/learn/")) &&
      (saved.id === "divisibility-link" || saved.id === "dv-workshop-link" || saved.id.startsWith("dv-path-"));
    const practiceReturn = returning && path === "/practice" &&
      ["puzzles-link", "library-link", libraryMixedReturnId, "terminology-link"].includes(saved.id);
    if (!trainerReturn && location.state?.resume && path.startsWith("/learn/")) {
      const top = location.state.top;
      if (heading) heading.focus({ preventScroll: true });
      if (typeof top === "number") window.scrollTo({ top, behavior: "instant" });
      return;
    }
    function restoredTarget(id: string) {
      const target = document.getElementById(id);
      if (target || id !== libraryMixedReturnId || document.querySelector("[data-library-return-pending]")) return target;
      return document.getElementById("library-link");
    }
    if (returning && saved.scope === returnScope()) {
      const rule = document.querySelector<HTMLDetailsElement>(".study-note");
      if (rule instanceof HTMLDetailsElement) rule.open = saved.ruleOpen;
      const target = restoredTarget(saved.id);
      if (target) {
        window.scrollTo({ top: saved.top, behavior: "instant" });
        if (restoreFocus(target)) return;
        if (path === "/practice" && target.closest("#workbook-nav")) {
          const menu = document.getElementById("dv-menu");
          if (menu && restoreFocus(menu)) return;
        }
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    if (heading && (returning || (path !== "/" && location.key !== "default"))) restoreFocus(heading);
    // The practice catalogue and lesson notes can fetch after a document retry.
    // Wait for the originating link only while focus stays where it landed.
    if (trainerReturn || practiceReturn) {
      const paper = document.querySelector("main");
      if (!paper) return;
      const fallback = document.activeElement;
      const observer = new MutationObserver(() => {
        if (document.activeElement !== fallback) {
          observer.disconnect();
          return;
        }
        const target = restoredTarget(saved.id);
        if (!target) return;
        window.scrollTo({ top: saved.top, behavior: "instant" });
        restoreFocus(target);
        observer.disconnect();
      });
      observer.observe(paper, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-library-return-pending"] });
      return () => observer.disconnect();
    }
  }, [location.key, location.pathname, location.state, action]);

  return (
    <Session.Provider value={{
      still, setStill,
      remember: point => history.current.set(location.key, point),
      canReturn: (key, path) => history.current.get(key)?.path === path,
      storeReturnForReload: (key, origin) => {
        if (typeof key !== "string") return;
        const point = history.current.get(key);
        if (!point || point.path !== origin) return;
        try {
          const storageKey = returnStorage.get(normalized(location.pathname)) ?? trainerReturnKey;
          sessionStorage.setItem(storageKey, JSON.stringify({ key, point }));
        } catch {
          // A storage restriction should not block an explicit retry.
        }
      },
    }}>
      <div data-still={still}>{children}</div>
    </Session.Provider>
  );
}

export function useReloadWithReturn() {
  const session = useContext(Session);
  const { state } = useLocation();
  return () => {
    session?.storeReturnForReload(state?.key, state?.origin);
    window.location.reload();
  };
}

export function useStill() {
  return useContext(Session)?.still ?? false;
}

export function Settings() {
  const session = useContext(Session);
  return session && <MotionSettings still={session.still} onStillChange={session.setStill} />;
}

export function normalized(path: string) {
  return path.replace(/\/$/, "") || "/";
}

export function useWorkshopNavigation() {
  const session = useContext(Session);
  const location = useLocation();
  const navigate = useNavigate();
  const openWorkshop = () => {
    session?.remember({
      id: "dv-activities", top: window.scrollY, path: divisibilityPath, ruleOpen: false, scope: returnScope(),
    });
    void navigate(divisibilityPath + "/", {
      state: { origin: divisibilityPath, key: location.key, workbookPath: workshopPath },
    });
  };
  const leaveWorkshop = () => {
    const { origin, key } = location.state ?? {};
    if (origin === divisibilityPath && session?.canReturn(key, origin)) {
      void navigate(-1);
      return;
    }
    void navigate(divisibilityPath + "/", {
      replace: true, state: origin === divisibilityPath ? { workshopReturn: true } : origin ? { origin, key } : null,
    });
  };
  return { openWorkshop, leaveWorkshop };
}

export function useOrigin() {
  const { state } = useLocation();
  return typeof state?.origin === "string" ? state.origin : null;
}

type PageLinkProps = Omit<ComponentProps<typeof Link>, "to" | "state"> & {
  to: string;
  id: string;
  back?: boolean;
  returnFocusId?: string;
  libraryBrowseRevision?: number;
  libraryResume?: boolean;
  onFollow?: () => void;
  fresh?: boolean;
  disclosure?: string;
  workbookPath?: string;
};

export function PageLink({ to, back, id, returnFocusId, libraryBrowseRevision, libraryResume, onFollow, fresh, disclosure, workbookPath, ...props }: PageLinkProps) {
  const session = useContext(Session);
  const navigate = useNavigate();
  const location = useLocation();
  const origin = normalized(location.pathname);
  function follow(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
    if (back && location.state?.origin === to && session?.canReturn(location.state.key, to)) {
      event.preventDefault();
      void navigate(-1);
      return;
    }
    const top = window.scrollY;
    session?.remember({
      id: returnFocusId ?? id, top, path: origin,
      ruleOpen: Boolean(document.querySelector("details.study-note[open]")),
      scope: returnScope(),
    });
    onFollow?.();
    if (origin === "/progress" && to.startsWith("/progress/skills/")) {
      event.preventDefault();
      void navigate(to + "/", { state: { origin, key: location.key, mapTop: top } });
    }
  }
  return (
    <Link {...props} id={id} to={to === "/" ? "/" : to + "/"} onClick={follow}
      replace={back} state={back ? null : {
        origin, key: location.key, fresh, disclosure,
        ...(workbookPath && { workbookPath }),
        ...(libraryBrowseRevision !== undefined && { libraryBrowseRevision }),
        ...(libraryResume && { libraryResume }),
      }} />
  );
}
