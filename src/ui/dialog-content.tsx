import * as Dialog from "@radix-ui/react-dialog";
import { useLayoutEffect, useRef, type ComponentProps } from "react";

// Leave space between the 5px focus ring and the rounded dialog edge.
const outlineMargin = 12;

function showFocusedControl(dialog: HTMLDivElement, target: EventTarget | null) {
  if (!(target instanceof HTMLElement) || target === dialog || !dialog.contains(target)) return;
  if (dialog.scrollHeight <= dialog.clientHeight) return;

  const top = dialog.getBoundingClientRect().top + dialog.clientTop + outlineMargin;
  const height = dialog.clientHeight - 2 * outlineMargin;
  const label = target instanceof HTMLInputElement ? target.closest("label")?.getBoundingClientRect() : undefined;
  const bounds = label && label.height <= height ? label : target.getBoundingClientRect();
  const before = bounds.top - top;
  const after = bounds.bottom - (top + height);
  const distance = before < 0 || bounds.height > height ? before : Math.max(0, after);
  if (distance) dialog.scrollBy({ top: distance, behavior: "instant" });
}

type Props = Omit<ComponentProps<typeof Dialog.Content>, "ref">;

export function WorkbookDialogContent({ className, onFocusCapture, ...props }: Props) {
  const content = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // Saving feedback can wrap onto more lines while focus stays on the same button.
    const dialog = content.current;
    if (dialog) showFocusedControl(dialog, dialog.ownerDocument.activeElement);
  });
  return <Dialog.Content {...props} ref={content} className={className ? "wb-dialog " + className : "wb-dialog"}
    onFocusCapture={event => {
      // Radix prevents native scrolling when it sets initial focus or wraps Tab.
      showFocusedControl(event.currentTarget, event.target);
      onFocusCapture?.(event);
    }} />;
}
