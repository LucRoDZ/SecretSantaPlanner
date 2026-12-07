"use client";

import { useId } from "react";
import { t } from "@/lib/i18n";
import { formatTileDate } from "./budget";

export interface DateTileProps {
  /** ISO date (YYYY-MM-DD) or "" when no date is set. */
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
}

/** Grey tile showing "Fri, Dec 25"; the native date input sits invisibly on top of it. */
export function DateTile({ value, onChange, disabled, error }: DateTileProps) {
  const errorId = useId();
  return (
    <div className="flex flex-col gap-1">
      <div className="relative rounded-tile bg-surface-2 p-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
        <span className="block text-secondary text-text-2">{t("groupForm.dateLabel")}</span>
        <span className="mt-1 block text-title font-semibold text-text">
          {value ? formatTileDate(value) : t("groupForm.dateEmpty")}
        </span>
        <input
          type="date"
          value={value}
          disabled={disabled}
          aria-label={t("groupForm.dateLabel")}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        />
      </div>
      {value && !disabled ? (
        <button
          type="button"
          onClick={() => onChange("")}
          className="inline-flex min-h-11 items-center self-start px-2 text-secondary text-text-2 underline focus-visible:outline-2 focus-visible:outline-accent"
        >
          {t("groupForm.dateClear")}
        </button>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-caption text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
