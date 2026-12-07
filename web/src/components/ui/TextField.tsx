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
      <label htmlFor={inputId} className="mb-2 block text-secondary text-text-2">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "h-14 w-full rounded-field bg-surface-2 px-4 text-body text-text",
            "placeholder:text-text-2",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            "disabled:cursor-not-allowed disabled:opacity-40",
            error && "outline-2 outline-danger",
            inputClassName,
          )}
          {...rest}
        />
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
