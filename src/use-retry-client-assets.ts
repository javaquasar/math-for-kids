import { useLayoutEffect, useRef, useState } from "react";
import { useLearner } from "./learner";
import { useReloadWithReturn } from "./navigation";

type RetryStatus = "" | "checking" | "offline" | "waitForSave";

export function useRetryClientAssets() {
  const learner = useLearner();
  const reload = useReloadWithReturn();
  const check = useRef<AbortController | null>(null);
  const [notice, setNotice] = useState<RetryStatus>("");
  useLayoutEffect(() => () => check.current?.abort(), []);

  const canReload = () => ["ready", "stale"].includes(learner.read().status);
  async function retry() {
    if (check.current) return;
    if (!canReload()) return setNotice("waitForSave");
    if (!navigator.onLine) return setNotice("offline");
    const controller = new AbortController();
    check.current = controller;
    setNotice("checking");
    try {
      // A new document retries failed module and stylesheet requests together.
      // Keep Back available if the document itself cannot be fetched.
      const response = await fetch(window.location.href, {
        method: "HEAD", cache: "no-store", signal: AbortSignal.any([controller.signal, AbortSignal.timeout(6000)]),
      });
      if (controller.signal.aborted) return;
      if (!response.ok || !navigator.onLine) return setNotice("offline");
      if (!canReload()) return setNotice("waitForSave");
      reload();
    } catch {
      if (!controller.signal.aborted) setNotice("offline");
    } finally {
      check.current = null;
    }
  }

  return { notice, retry };
}
