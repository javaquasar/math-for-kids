import { useLanguage } from "./language";
import { useEffect, useState, type ReactNode } from "react";
import { readStep, type Resource } from "./content/read-step";
import { Button } from "./ui";

export async function prepareStep<T>(file: Resource, signal: AbortSignal) {
  const value = await readStep<T>(file, signal);
  if (!signal.aborted) verified.set(file.sha256, value);
  return value;
}

// Cache verified, immutable teaching content only. A return can restore focus synchronously.
const verified = new Map<string, unknown>();
export function Step<T>({ file, children }: { file: Resource; children: (value: T) => ReactNode }) {
  return <Load key={file.sha256} file={file}>{children}</Load>;
}

function Load<T>({ file, children }: { file: Resource; children: (value: T) => ReactNode }) {
  const { t } = useLanguage();
  const [payload, setPayload] = useState(() => verified.get(file.sha256) as T | undefined);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (failed || payload !== undefined) return;
    const controller = new AbortController();
    readStep<T>(file, controller.signal).then(result => {
      if (controller.signal.aborted) return;
      verified.set(file.sha256, result);
      setPayload(result);
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [file, failed, payload]);

  if (failed) return <div className="picture-error" role="alert">
    <p>{t("This step couldn’t load. You can try again.")}</p>
    <Button onClick={() => setFailed(false)}>{t("Try loading again")}</Button>
  </div>;
  if (payload === undefined) return <p role="status">{t("Opening the next step…")}</p>;
  return children(payload);
}
