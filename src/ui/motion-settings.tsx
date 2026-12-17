import { useLanguage } from "../language";
import * as Dialog from "@radix-ui/react-dialog";
import { Button } from "./controls";
import { WorkbookDialogContent } from "./dialog-content";

type MotionSettingsProps = {
  still: boolean;
  onStillChange: (still: boolean) => void;
};

export function MotionSettings({ still, onStillChange }: MotionSettingsProps) {
  const { t, open } = useLanguage();
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="quiet">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
            <path d="M4 7h3m5 0h8M4 17h8m5 0h3" />
            <circle cx="9.5" cy="7" r="2.5" />
            <circle cx="14.5" cy="17" r="2.5" />
          </svg>
          <span>{t("Settings")}</span>
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="wb-dialog-overlay" />
        <WorkbookDialogContent>
          <Dialog.Title className="wb-dialog-title">{t("Settings")}</Dialog.Title>
          <Dialog.Description className="wb-dialog-description">
            {t("This choice resets when you reload. Your device’s reduced-motion preference also turns off transitions.")}
          </Dialog.Description>
          <label className="wb-motion-option">
            <input
              type="checkbox"
              checked={still}
              onChange={(event) => onStillChange(event.currentTarget.checked)}
            />
            <span>{t("Still steps")}</span>
          </label>
          <Button variant="secondary" onClick={open}>{t("Language")}</Button>
          <Dialog.Close asChild>
            <Button>{t("Close")}</Button>
          </Dialog.Close>
        </WorkbookDialogContent>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
