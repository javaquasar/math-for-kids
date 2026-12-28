import { useLanguage } from "./language";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { cachedStep, readStep, type Resource } from "./content/read-step";
import { Button } from "./ui";

export { readStep as prepareStep } from "./content/read-step";

type StepProps<T> = {
  file: Resource;
  children: (value: T) => ReactNode;
  failureMessage?: string;
  loadingStatusId?: string;
  loadingFocusId?: string;
  retryFocusId?: string;
};

export function Step<T>(props: StepProps<T>) {
  return <Load key={props.file.sha256} {...props} />;
}

function Load<T>({ file, children, failureMessage, loadingStatusId, loadingFocusId, retryFocusId }: StepProps<T>) {
  const { t } = useLanguage();
  const [payload, setPayload] = useState(() => cachedStep<T>(file));
  const [attempt, setAttempt] = useState(0);
  const [failure, setFailure] = useState<number>();
  const retry = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);

  useEffect(() => {
    if (payload !== undefined) return;
    const controller = new AbortController();
    readStep<T>(file, controller.signal).then(result => {
      if (controller.signal.aborted) return;
      restoreFocus.current = retry.current !== null && document.activeElement === retry.current;
      setPayload(result);
    }).catch(() => { if (!controller.signal.aborted) setFailure(attempt); });
    return () => controller.abort();
  }, [file, attempt, payload]);

  useLayoutEffect(() => {
    const active = document.activeElement;
    const waitingHere = loadingFocusId !== undefined && active?.id === loadingFocusId;
    if (payload === undefined) {
      if (failure !== undefined && waitingHere) retry.current?.focus();
      return;
    }
    const fromRetry = restoreFocus.current && active === document.body;
    restoreFocus.current = false;
    if (waitingHere || fromRetry) {
      const target = retryFocusId ? document.getElementById(retryFocusId) : document.querySelector<HTMLElement>("main h1");
      target?.focus();
    }
  }, [payload, failure, loadingFocusId, retryFocusId]);

  if (payload !== undefined) return children(payload);
  const loading = t("Opening the next step…");
  if (failure === undefined) return <p id={loadingStatusId} role="status">{loading}</p>;
  const trying = failure !== attempt;
  return <div className="picture-error">
    <p role="alert">{failureMessage ?? t("This step couldn’t load. You can try again.")}</p>
    <Button ref={retry} aria-disabled={trying} onClick={() => {
      if (!trying) setAttempt(attempt + 1);
    }}>{t("Try loading again")}</Button>
    {trying && <p role="status">{loading}</p>}
  </div>;
}
