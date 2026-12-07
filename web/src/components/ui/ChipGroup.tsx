"use client";

import { useRef, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

export interface ChipOption {
  value: string;
  label: string;
}

export interface ChipGroupProps {
  /** Accessible name of the group. */
  label: string;
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function ChipGroup({ label, options, value, onChange, className }: ChipGroupProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function onKeyDown(event: KeyboardEvent, index: number) {
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
    const backward = event.key === "ArrowLeft" || event.key === "ArrowUp";
    if (!forward && !backward) return;
    event.preventDefault();
    const next = (index + (forward ? 1 : -1) + options.length) % options.length;
    onChange(options[next].value);
    refs.current[next]?.focus();
  }

  const selectedIndex = options.findIndex((o) => o.value === value);

  return (
    <div role="radiogroup" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {options.map((option, index) => {
        const checked = option.value === value;
        return (
          <button
            key={option.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            tabIndex={checked || (selectedIndex === -1 && index === 0) ? 0 : -1}
            onClick={() => onChange(option.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "h-12 rounded-full px-5 text-body transition-colors",
              "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              checked ? "bg-ink text-on-ink" : "bg-surface-2 text-text",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
