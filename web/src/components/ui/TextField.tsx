"use client";

import { AlertCircle } from "lucide-react";
import { forwardRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  hint?: string;
  /** Extra classes for the input itself (e.g. room for a trailing button). */
  inputClassName?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, error, hint, className, inputClassName, id, placeholder, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-error`;
  const hintId = `${inputId}-hint`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("w-full", className)}>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          // A single space keeps :placeholder-shown usable so the label floats when there is a value.
          placeholder={placeholder ?? " "}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "peer h-14 w-full rounded-field border bg-surface px-4 pt-5 text-body text-text",
            "placeholder:text-transparent focus:placeholder:text-text-2",
            "focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent",
            "disabled:cursor-not-allowed disabled:opacity-40",
            error ? "border-danger" : "border-separator",
            inputClassName,
          )}
          {...rest}
        />
        <label
          htmlFor={inputId}
          className={cn(
            "pointer-events-none absolute left-4 origin-left text-text-2 transition-all motion-reduce:transition-none",
            "top-1.5 text-caption",
            "peer-placeholder-shown:top-4 peer-placeholder-shown:text-body",
            "peer-focus:top-1.5 peer-focus:text-caption",
          )}
        >
          {label}
        </label>
      </div>
      {error ? (
        <p id={errorId} role="alert" className="mt-1 flex items-center gap-1 text-caption text-danger">
          <AlertCircle aria-hidden className="size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className="mt-1 text-caption text-text-2">
          {hint}
        </p>
      ) : null}
    </div>
  );
});
