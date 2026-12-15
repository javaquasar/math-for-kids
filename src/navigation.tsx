import { createContext, useContext, useLayoutEffect, useRef, useState } from "react";
import type { ComponentProps, MouseEvent, ReactNode } from "react";
import { Link, useLocation, useNavigate, useNavigationType } from "react-router";
import { MotionSettings } from "./ui";

type ReturnPoint = { id: string; top: number; path: string; ruleOpen: boolean };
type SessionState = {
  still: boolean;
  setStill: (value: boolean) => void;
  remember: (point: ReturnPoint) => void;
  canReturn: (key: string, path: string) => boolean;
};
const Session = createContext<SessionState | null>(null);

export function WorkbookSession({ children }: { children: ReactNode }) {
  const [still, setStill] = useState(false);
  const history = useRef(new Map<string, ReturnPoint>());
  const location = useLocation();
  const action = useNavigationType();

  useLayoutEffect(() => {
    const paper = document.querySelector(".journey-paper");
    if (!paper) return;
    // Keep the keyboard target in view when rotation or text zoom changes the layout.
    const resize = new ResizeObserver(() => {
      const current = document.activeElement;
      if (!current?.matches(".journey :is(a, summary, input, button):focus-visible")) return;
      const rect = current.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) current.scrollIntoView({ block: "nearest" });
    });
    resize.observe(paper);
    return () => resize.disconnect();
  }, [location.key]);

  useLayoutEffect(() => {
    const heading = document.querySelector<HTMLElement>("main h1");
    document.title = location.pathname === "/" ? "Math for Kids" : heading?.innerText + " · Math for Kids";
    const saved = action === "POP" && history.current.get(location.key);
    const target = saved && document.getElementById(saved.id);
    if (target && saved) {
      const rule = document.querySelector<HTMLDetailsElement>(".study-note");
      if (rule instanceof HTMLDetailsElement) rule.open = saved.ruleOpen;
      window.scrollTo(0, saved.top);
      target.focus({ preventScroll: true });
    } else {
      window.scrollTo(0, 0);
      if (location.pathname !== "/" && location.key !== "default") heading?.focus({ preventScroll: true });
    }
  }, [location.key, location.pathname, action]);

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
};

export function PageLink({ to, back, id, returnFocusId, ...props }: PageLinkProps) {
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
    session?.remember({
      id: returnFocusId ?? id, top: window.scrollY, path: origin,
      ruleOpen: Boolean(document.querySelector("details.study-note[open]")),
    });
  }
  return (
    <Link {...props} id={id} to={to === "/" ? "/" : to + "/"} onClick={follow}
      replace={back} state={back ? null : { origin, key: location.key }} />
  );
}
