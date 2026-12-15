import { useId, type ComponentPropsWithRef, type ReactNode } from "react";

type ButtonProps = ComponentPropsWithRef<"button"> & {
  variant?: "primary" | "secondary" | "quiet";
};

export function Button({
  variant = "primary",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={className ? `wb-button ${className}` : "wb-button"}
      type={type}
      data-variant={variant}
    />
  );
}

type TextFieldProps = ComponentPropsWithRef<"input"> & {
  label: string;
  hint?: string;
  error?: string;
};

export function TextField({
  label,
  hint,
  error,
  id,
  className,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint ? `${fieldId}-hint` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const description = [describedBy, hintId, errorId].filter(Boolean).join(" ");

  return (
    <div className="wb-field">
      <label className="wb-field-label" htmlFor={fieldId}>{label}</label>
      <input
        {...props}
        className={className ? `wb-input ${className}` : "wb-input"}
        id={fieldId}
        aria-describedby={description || undefined}
        aria-invalid={error ? true : invalid}
      />
      {hintId && <p className="wb-field-hint" id={hintId}>{hint}</p>}
      {errorId && <p className="wb-field-error" id={errorId}>{error}</p>}
    </div>
  );
}

type FeedbackProps = {
  tone: "clue" | "retry" | "success";
  children: ReactNode;
};

const feedbackIconPaths = {
  clue: "M9 18h6m-5 3h4m-5-6c0-2-3-2.5-3-6a6 6 0 1 1 12 0c0 3.5-3 4-3 6",
  retry: "M9 5 4 10l5 5m-5-5h10a5 5 0 0 1 0 10h-2",
  success: "m5 12 4 4L19 6",
};

export function Feedback({ tone, children }: FeedbackProps) {
  return (
    <div className="wb-feedback" data-tone={tone}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d={feedbackIconPaths[tone]} />
      </svg>
      <div>{children}</div>
    </div>
  );
}
