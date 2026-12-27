import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Locale } from "./content/publication";
import { checkForUpdate, readServerUpdate, readUpdate, subscribeToRelease } from "./content/published-release";
import { Button } from "./ui/controls";

const messages = {
  en: {
    ready: "A new workbook version is ready.",
    update: "Update workbook",
    waiting: "Finish saving your work before updating.",
    temporary: "Updating will clear any work kept only on this page.",
    rejected: "An answer you couldn’t save is still here. Updating will clear it.",
    language: "The language you chose for this visit hasn’t been saved.",
    inPicker: "A new workbook version is ready. Close this window to update.",
    unknown: "The new version couldn’t be confirmed. You can try loading again.",
  },
  uk: {
    ready: "Готова нова версія зошита.",
    update: "Оновити зошит",
    waiting: "Дочекайся збереження роботи перед оновленням.",
    temporary: "Після оновлення все, що зберігається лише на цій сторінці, зникне.",
    rejected: "Відповідь, яку не вдалося зберегти, ще тут. Після оновлення вона зникне.",
    language: "Вибрану для цього відвідування мову не збережено.",
    inPicker: "Готова нова версія зошита. Закрий це вікно, щоб оновити зошит.",
    unknown: "Не вдалося підтвердити нову версію. Спробуй завантажити ще раз.",
  },
  ru: {
    ready: "Готова новая версия тетради.",
    update: "Обновить тетрадь",
    waiting: "Дождись сохранения работы перед обновлением.",
    temporary: "После обновления всё, что хранится только на этой странице, исчезнет.",
    rejected: "Ответ, который не удалось сохранить, всё ещё здесь. После обновления он исчезнет.",
    language: "Выбранный для этого посещения язык не сохранён.",
    inPicker: "Готова новая версия тетради. Закрой это окно, чтобы обновить тетрадь.",
    unknown: "Не удалось подтвердить новую версию. Попробуй загрузить ещё раз.",
  },
};

function useUpdate() {
  return useSyncExternalStore(subscribeToRelease, readUpdate, readServerUpdate);
}

export function ReleasePickerNotice({ locale }: { locale: Locale }) {
  const update = useUpdate();
  return update ? <p role="status">{messages[locale].inPicker}</p> : null;
}

type UpdateProps = {
  locale: Locale;
  reload: () => void;
  canReload: () => boolean;
  settled?: boolean;
  warnRejected?: boolean;
  warnLanguage?: boolean;
  hasSession?: boolean;
};

export function ReleaseUpdate({
  locale, reload, canReload, settled = true, warnRejected, warnLanguage, hasSession = true,
}: UpdateProps) {
  const revision = useUpdate();
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [checking, setChecking] = useState(false);
  const request = useRef<AbortController | null>(null);
  const warnings = useId();
  const status = useRef<HTMLParagraphElement>(null);

  useEffect(() => () => request.current?.abort(), []);
  useLayoutEffect(() => {
    if (!revision && unconfirmed && document.activeElement === document.body) status.current?.focus();
  }, [revision, unconfirmed]);

  async function update() {
    if (!revision || request.current || !canReload()) return;
    const controller = new AbortController();
    request.current = controller;
    setChecking(true);
    try {
      const confirmed = await checkForUpdate(controller.signal);
      if (controller.signal.aborted) return;
      if (confirmed && canReload()) {
        reload();
      } else if (!readUpdate()) {
        setUnconfirmed(true);
      }
    } finally {
      if (!controller.signal.aborted) {
        request.current = null;
        setChecking(false);
      }
    }
  }

  if (!revision && !unconfirmed) return null;
  const text = messages[locale];
  return <div className={hasSession ? "save-notice" : undefined}>
    <p ref={status} role="status" tabIndex={-1}>{revision ? text.ready : text.unknown}</p>
    {revision && <>
      {!settled && <p>{text.waiting}</p>}
      {hasSession && <div id={warnings}>
        <p>{text.temporary}</p>
        {warnRejected && <p>{text.rejected}</p>}
        {warnLanguage && <p>{text.language}</p>}
      </div>}
      <Button variant="secondary" aria-disabled={!settled || checking}
        aria-describedby={hasSession ? warnings : undefined} onClick={() => void update()}>
        {text.update}
      </Button>
    </>}
  </div>;
}
