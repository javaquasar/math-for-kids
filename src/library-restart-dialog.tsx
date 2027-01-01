import * as Dialog from "@radix-ui/react-dialog";
import { useRef } from "react";
import { libraryRestartWords } from "./content/library-restart-copy";
import type { Locale } from "./content/publication";
import type { LibraryWorkAtRisk } from "./learning/library-restart";
import { Button } from "./ui";
import { WorkbookDialogContent } from "./ui/dialog-content";
import "./library-restart.css";

export function LibraryRestartDialog({ locale, work, dismiss, confirm, returnFocus }: {
  locale: Locale; work: readonly LibraryWorkAtRisk[] | undefined;
  dismiss: () => void; confirm: () => void; returnFocus: () => void;
}) {
  const copy = libraryRestartWords(locale);
  const keep = useRef<HTMLButtonElement>(null);
  return <Dialog.Root open={work !== undefined} onOpenChange={open => { if (!open) dismiss(); }}>
    <Dialog.Portal>
      <Dialog.Overlay className="wb-dialog-overlay" />
      <WorkbookDialogContent id="library-restart-dialog" className="library-restart-dialog"
        onOpenAutoFocus={event => {
          event.preventDefault();
          keep.current?.focus();
        }}
        onCloseAutoFocus={event => {
          event.preventDefault();
          returnFocus();
        }}>
        <Dialog.Title className="wb-dialog-title">{copy.title}</Dialog.Title>
        <Dialog.Description className="wb-dialog-description" asChild>
          <div tabIndex={0}>
            <ul>{work?.map(kind => <li key={kind} data-work-at-risk={kind}>{copy.work[kind]}</li>)}</ul>
            <p>{copy.description}</p>
          </div>
        </Dialog.Description>
        <div className="library-restart-actions">
          <Dialog.Close asChild><Button ref={keep} id="library-restart-keep">{copy.keep}</Button></Dialog.Close>
          <Button id="library-restart-confirm" variant="secondary" onClick={confirm}>{copy.restart}</Button>
        </div>
      </WorkbookDialogContent>
    </Dialog.Portal>
  </Dialog.Root>;
}
