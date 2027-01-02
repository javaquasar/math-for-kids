import * as Dialog from "@radix-ui/react-dialog";
import { useRef, type ComponentProps } from "react";
import { puzzleResponseWords } from "./content/puzzle-response-copy";
import { useLanguage } from "./language";
import { puzzleQuestionId } from "./puzzle-cases";
import { Button } from "./ui";
import { WorkbookDialogContent } from "./ui/dialog-content";
import { WorkshopResponse } from "./workshop-response";
import "./puzzle-response.css";

type Props = Omit<ComponentProps<typeof WorkshopResponse>, "idPrefix" | "questionId" | "workedHeading" | "onRetry" | "correction" | "restart"> & {
  idPrefix: "pairs" | "logic" | "geometry";
  editTarget: string;
  initialTarget: string;
  modeName?: string;
  onRestart: () => void;
};

function focusControl(id: string) {
  (document.getElementById(id) ?? document.getElementById(puzzleQuestionId))?.focus();
}

export function PuzzleResponse({ idPrefix, editTarget, initialTarget, modeName = "", onRestart, ...response }: Props) {
  const { locale } = useLanguage();
  const copy = puzzleResponseWords(locale);
  const words = copy[idPrefix];
  return <WorkshopResponse {...response} idPrefix={idPrefix} workedHeading="h3"
    correction={!response.done && response.result ? <Button id={idPrefix + "-continue"}
      onClick={() => focusControl(editTarget)}>{words.edit}</Button> : undefined}
    restart={<PuzzleRestart key={locale + ":" + modeName} idPrefix={idPrefix}
      clear={words.clear} confirm={words.confirm} title={words.title} description={words.description(modeName)} keep={copy.keep}
      initialTarget={initialTarget} onRestart={onRestart} />} />;
}

function PuzzleRestart({ idPrefix, clear, confirm, title, description, keep, initialTarget, onRestart }: {
  idPrefix: string; clear: string; confirm: string; title: string; description: string; keep: string;
  initialTarget: string; onRestart: () => void;
}) {
  const trigger = useRef<HTMLButtonElement>(null);
  const keepButton = useRef<HTMLButtonElement>(null);
  const confirmed = useRef(false);
  return <Dialog.Root onOpenChange={open => { if (open) confirmed.current = false; }}>
    <Dialog.Trigger asChild>
      <Button id={idPrefix + "-restart"} ref={trigger} variant="secondary">{clear}</Button>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="wb-dialog-overlay" />
      <WorkbookDialogContent className="puzzle-restart-dialog"
        onOpenAutoFocus={event => {
          event.preventDefault();
          keepButton.current?.focus();
        }}
        onCloseAutoFocus={event => {
          if (!confirmed.current) return;
          event.preventDefault();
          if (trigger.current?.isConnected) focusControl(initialTarget);
        }}>
        <Dialog.Title className="wb-dialog-title">{title}</Dialog.Title>
        <Dialog.Description className="wb-dialog-description" tabIndex={0}>{description}</Dialog.Description>
        <div className="dw-actions">
          <Dialog.Close asChild><Button ref={keepButton} id={idPrefix + "-restart-keep"}>{keep}</Button></Dialog.Close>
          <Dialog.Close asChild>
            <Button id={idPrefix + "-restart-confirm"} variant="secondary" onClick={() => {
              confirmed.current = true;
              onRestart();
            }}>{confirm}</Button>
          </Dialog.Close>
        </div>
      </WorkbookDialogContent>
    </Dialog.Portal>
  </Dialog.Root>;
}
