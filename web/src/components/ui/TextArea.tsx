"use client";

import { AlertCircle } from "lucide-react";
import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  hint?: string;
  /** Shows "<length>/<maxLength>" under the field when maxLength is set. */
  showCount?: boolean;
}

/** Multi-line sibling of TextField: label above (no floating label on long text). */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, error, hint, showCount, className, id, maxLength, value, defaultValue, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;
  const length = String(value ?? defaultValue ?? "").length;

  return (
    <div className={cn("w-full", className)}>
      <label htmlFor={inputId} className="mb-1 block text-caption text-text-2">
        {label}
      </label>
      <textarea
        ref={ref}
        id={inputId}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "min-h-28 w-full resize-y rounded-field border bg-surface px-4 py-3 text-body text-text",
          "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent",
          "disabled:cursor-not-allowed disabled:opacity-40",
          error ? "border-danger" : "border-separator",
        )}
        {...rest}
      />
      <div className="mt-1 flex items-start justify-between gap-2">
        <div>
          {error ? (
            <p id={errorId} role="alert" className="flex items-center gap-1 text-caption text-danger">
              <AlertCircle aria-hidden className="size-4 shrink-0" />
              <span>{error}</span>
            </p>
          ) : null}
          {hint ? (
            <p id={hintId} className="text-caption text-text-2">
              {hint}
            </p>
          ) : null}
        </div>
        {showCount && maxLength !== undefined && value !== undefined ? (
          <p aria-hidden className="shrink-0 text-caption tabular-nums text-text-2">
            {length}/{maxLength}
          </p>
        ) : null}
      </div>
    </div>
  );
});
