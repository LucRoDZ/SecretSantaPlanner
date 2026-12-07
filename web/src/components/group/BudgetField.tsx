"use client";

import { AlertCircle } from "lucide-react";
import { useId, useRef } from "react";
import { Switch } from "@/components/ui/Switch";
import { t } from "@/lib/i18n";

export const BUDGET_MIN = 1;
export const BUDGET_MAX = 1000;
const BUDGET_DEFAULT = 20;

export interface BudgetFieldProps {
  /** Euros, or null for "no budget". */
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  error?: string;
}

/** Slider and number field kept in sync, plus a switch that clears the budget. */
export function BudgetField({ value, onChange, disabled, error }: BudgetFieldProps) {
  const errorId = useId();
  const last = useRef(value ?? BUDGET_DEFAULT);
  if (value !== null && Number.isInteger(value) && value >= BUDGET_MIN) {
    last.current = Math.min(value, BUDGET_MAX);
  }

  const sliderValue = value !== null && Number.isFinite(value) ? Math.min(Math.max(value, BUDGET_MIN), BUDGET_MAX) : last.current;

  return (
    <fieldset className="flex flex-col gap-2" disabled={disabled}>
      <legend className="mb-1 text-secondary font-semibold text-text">{t("groupForm.budgetLabel")}</legend>
      <div className="flex items-center gap-3">
        <input
          type="range"
          min={BUDGET_MIN}
          max={BUDGET_MAX}
          step={1}
          value={sliderValue}
          disabled={value === null}
          aria-label={t("groupForm.budgetSlider")}
          onChange={(e) => onChange(Number(e.target.value))}
          className="h-11 min-w-0 flex-1 accent-accent disabled:opacity-40"
        />
        <div className="flex h-11 w-28 shrink-0 items-center gap-1 rounded-field border border-separator bg-surface px-3 focus-within:outline-2 focus-within:outline-accent">
          <span aria-hidden className="text-text-2">
            €
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={BUDGET_MIN}
            max={BUDGET_MAX}
            step={1}
            value={value ?? ""}
            aria-label={t("groupForm.budgetNumber")}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
            className="w-full min-w-0 bg-transparent text-body text-text outline-none"
          />
        </div>
      </div>
      <Switch
        label={t("groupForm.noBudget")}
        checked={value === null}
        onCheckedChange={(checked) => onChange(checked ? null : last.current)}
      />
      {error ? (
        <p id={errorId} role="alert" className="flex items-center gap-1 text-caption text-danger">
          <AlertCircle aria-hidden className="size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </fieldset>
  );
}
