"use client";

import { Check } from "lucide-react";
import { useId } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import type { Theme } from "@/lib/types";

const THEMES: Theme[] = ["red", "pine", "graphite"];

export interface ThemePickerProps {
  value: Theme;
  onChange: (theme: Theme) => void;
  disabled?: boolean;
}

export function ThemePicker({ value, onChange, disabled }: ThemePickerProps) {
  const labelId = useId();
  return (
    <div className="flex flex-col gap-2">
      <span id={labelId} className="text-secondary font-semibold text-text">
        {t("groupForm.themeLabel")}
      </span>
      <div role="radiogroup" aria-labelledby={labelId} className="flex gap-4">
        {THEMES.map((theme) => {
          const checked = theme === value;
          return (
            <label
              key={theme}
              data-theme={theme}
              className={cn(
                "flex min-h-11 flex-1 cursor-pointer flex-col items-center gap-1 text-caption text-text-2",
                disabled && "cursor-not-allowed opacity-40",
              )}
            >
              <input
                type="radio"
                name="theme"
                value={theme}
                checked={checked}
                disabled={disabled}
                onChange={() => onChange(theme)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  "inline-flex size-11 items-center justify-center rounded-full bg-accent text-on-accent",
                  "ring-offset-2 ring-offset-bg peer-focus-visible:ring-2 peer-focus-visible:ring-accent",
                  checked && "ring-2 ring-accent",
                )}
              >
                {checked ? <Check className="size-5" /> : null}
              </span>
              <span className={cn(checked && "font-semibold text-text")}>
                {t(`group.themes.${theme}`)}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
