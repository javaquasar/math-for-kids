import * as Dialog from "@radix-ui/react-dialog";
import { useState, type ReactNode } from "react";
import { labWording } from "./content/divisibility-lab-copy";
import { useLanguage } from "./language";
import { Button } from "./ui";
import { WorkbookDialogContent } from "./ui/dialog-content";

// Only the settings are staged here. Applying them preserves each round's saved answers.
export function RoundSettings<T extends object>({ current, summary, children, apply }: {
  current: T;
  summary: string[];
  children: (draft: T, edit: (changes: Partial<T>) => void) => ReactNode;
  apply: (draft: T) => void;
}) {
  const { locale } = useLanguage();
  const text = labWording(locale);
  const [draft, setDraft] = useState<T | null>(null);
  return <Dialog.Root open={draft !== null} onOpenChange={open => setDraft(open ? current : null)}>
    <Dialog.Trigger asChild>
      <Button id="dv-settings" variant="quiet">
        <span>{summary.join(" · ")}</span>
        <strong>{text("change")}</strong>
      </Button>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="wb-dialog-overlay" />
      <WorkbookDialogContent className="dv-dialog" aria-describedby={undefined}>
        <Dialog.Title className="wb-dialog-title">{text("settings")}</Dialog.Title>
        {draft && <>
          <div className="dv-settings">
            {children(draft, changes => setDraft({ ...draft, ...changes }))}
          </div>
          <div className="dv-actions">
            <Dialog.Close asChild>
              <Button id="dv-apply" onClick={() => apply(draft)}>{text("apply")}</Button>
            </Dialog.Close>
            <Dialog.Close asChild>
              <Button id="dv-cancel" variant="quiet">{text("cancel")}</Button>
            </Dialog.Close>
          </div>
        </>}
      </WorkbookDialogContent>
    </Dialog.Portal>
  </Dialog.Root>;
}
