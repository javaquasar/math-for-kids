import { useSaved } from "./learner";
import { useLanguage } from "./language";
import { createContext, useContext, useLayoutEffect, useRef } from "react";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { Link, useLocation, useNavigate, useNavigationType } from "react-router";
import { MotionSettings } from "./ui";

type ReturnPoint = { id: string; top: number; path: string; ruleOpen: boolean; scope: string | null };
type SessionState = {
  still: boolean;
  setStill: (value: boolean) => void;
  remember: (point: ReturnPoint) => void;
  canReturn: (key: string, path: string) => boolean;
};
const Session = createContext<SessionState | null>(null);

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
  const { t } = useLanguage();
  const [still, setStill] = useSaved("still", false);
  const history = useRef(new Map<string, ReturnPoint>());
  const location = useLocation();
  const action = useNavigationType();
  useLayoutEffect(() => {
    const path = normalized(location.pathname);
    const heading = document.querySelector<HTMLElement>("main h1");
    const title = path === "/review/C04" ? [t("Sharing"), t("Review")]
      : path.startsWith("/review/") ? [t("Review")]
      : path.startsWith("/reference/term/") ? [t("Terms and rules")]
      : path !== "/" && heading ? [heading.innerText] : [];
    document.title = [...title, t("Math for Kids")].join(" · ");
  }, [location.pathname, t]);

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
  }, [location.key]);

  useLayoutEffect(() => {
    const path = normalized(location.pathname);
    const heading = document.querySelector<HTMLElement>("main h1");
    if (location.state?.resume && path.startsWith("/learn/")) {
      const top = location.state.top;
      if (heading) heading.focus({ preventScroll: true });
      if (typeof top === "number") window.scrollTo({ top, behavior: "instant" });
      return;
    }
    const saved = action === "POP" && history.current.get(location.key);
    const returning = saved && saved.path === path;
    if (returning && saved.scope === returnScope()) {
      const rule = document.querySelector<HTMLDetailsElement>(".study-note");
      if (rule instanceof HTMLDetailsElement) rule.open = saved.ruleOpen;
      const target = document.getElementById(saved.id);
      if (target) {
        window.scrollTo({ top: saved.top, behavior: "instant" });
        if (restoreFocus(target)) return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    if (heading && (returning || (path !== "/" && location.key !== "default"))) restoreFocus(heading);
  }, [location.key, location.pathname, location.state, action]);

  return (
    <Session.Provider value={{
      still, setStill,
      remember: point => history.current.set(location.key, point),
      canReturn: (key, path) => history.current.get(key)?.path === path,
    }}>
      <div data-still={still}>{children}</div>
    </Session.Provider>
  );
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

export function useOrigin() {
  const { state } = useLocation();
  return typeof state?.origin === "string" ? state.origin : null;
}

type PageLinkProps = Omit<ComponentProps<typeof Link>, "to" | "state"> & {
  to: string;
  id: string;
  back?: boolean;
  returnFocusId?: string;
  fresh?: boolean;
  disclosure?: string;
  workbookPath?: string;
};

export function PageLink({ to, back, id, returnFocusId, fresh, disclosure, workbookPath, ...props }: PageLinkProps) {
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
    if (origin === "/progress" && to.startsWith("/progress/skills/")) {
      event.preventDefault();
      void navigate(to + "/", { state: { origin, key: location.key, mapTop: top } });
    }
  }
  return (
    <Link {...props} id={id} to={to === "/" ? "/" : to + "/"} onClick={follow}
      replace={back} state={back ? null : { origin, key: location.key, fresh, disclosure, ...(workbookPath && { workbookPath }) }} />
  );
}
