"use client";

import { AlertCircle, Minus, Plus } from "lucide-react";
import { useId, useState } from "react";
import {
  BUDGET_MAX,
  BUDGET_MIN,
  BUDGET_STEP,
  clampAmount,
  quickAmounts,
  type BudgetMode,
  type BudgetState,
} from "@/components/create/budget";
import { ChipGroup } from "@/components/ui/ChipGroup";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { CURRENCIES, currencySymbol, formatAmount, type Currency } from "@/lib/money";

export interface BudgetFieldProps {
  value: BudgetState;
  onChange: (value: BudgetState) => void;
  disabled?: boolean;
  error?: string;
}

function currencyName(code: Currency): string {
  try {
    return new Intl.DisplayNames(["en"], { type: "currency" }).of(code) ?? code;
  } catch {
    return code;
  }
}

interface StepperProps {
  label: string;
  amount: number;
  currency: Currency;
  size: "big" | "small";
  disabled?: boolean;
  onChange: (amount: number) => void;
}

function AmountStepper({ label, amount, currency, size, disabled, onChange }: StepperProps) {
  const big = size === "big";
  const round = cn(
    "inline-flex shrink-0 items-center justify-center rounded-full bg-surface-2 text-text transition-colors active:bg-surface-3",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40",
    big ? "size-12" : "size-11",
  );
  return (
    <div className="flex items-center justify-center gap-3">
      <button
        type="button"
        className={round}
        disabled={disabled || amount <= BUDGET_MIN}
        aria-label={t("groupForm.decrease", { label })}
        onClick={() => onChange(clampAmount(amount - BUDGET_STEP))}
      >
        <Minus aria-hidden className="size-5" />
      </button>
      <output
        aria-label={t("groupForm.amountLabel", { label, amount: formatAmount(amount, currency) })}
        className={cn("flex items-baseline gap-1 font-voice font-bold tracking-tight text-text", big ? "text-display" : "text-[40px]")}
      >
        <span>{amount}</span>
        <span aria-hidden className={cn("text-text-2", big ? "text-title" : "text-secondary")}>
          {currencySymbol(currency)}
        </span>
      </output>
      <button
        type="button"
        className={round}
        disabled={disabled || amount >= BUDGET_MAX}
        aria-label={t("groupForm.increase", { label })}
        onClick={() => onChange(clampAmount(amount + BUDGET_STEP))}
      >
        <Plus aria-hidden className="size-5" />
      </button>
    </div>
  );
}

/** Budget picker: none, a max, a min or both; amounts with quick picks; a currency sheet. */
export function BudgetField({ value, onChange, disabled, error }: BudgetFieldProps) {
  const errorId = useId();
  const [pickingCurrency, setPickingCurrency] = useState(false);
  const { mode, currency } = value;

  const options: Array<{ value: BudgetMode; label: string }> = [
    { value: "none", label: t("groupForm.budgetNone") },
    { value: "max", label: t("groupForm.budgetMax") },
    { value: "min", label: t("groupForm.budgetMin") },
    { value: "both", label: t("groupForm.budgetBoth") },
  ];
  const single = mode === "max" || mode === "min";
  const key = mode === "min" ? "min" : "max";
  const quick = quickAmounts(currency);

  return (
    <fieldset className="flex flex-col gap-6" disabled={disabled}>
      <legend className="sr-only">{t("groupForm.budgetLabel")}</legend>
      <ChipGroup
        label={t("groupForm.budgetLabel")}
        options={options}
        value={mode}
        onChange={(next) => onChange({ ...value, mode: next as BudgetMode })}
      />

      {single ? (
        <div className="flex flex-col items-center gap-4">
          <AmountStepper
            size="big"
            label={t(mode === "min" ? "groupForm.minLabel" : "groupForm.maxLabel")}
            amount={value[key]}
            currency={currency}
            disabled={disabled}
            onChange={(amount) => onChange({ ...value, [key]: amount })}
          />
          <p className="text-secondary text-text-2">
            {t(mode === "min" ? "groupForm.minCaption" : "groupForm.maxCaption")}
          </p>
          <div role="group" aria-label={t("groupForm.quickAmounts")} className="flex gap-6">
            {quick.map((amount) => (
              <button
                key={amount}
                type="button"
                disabled={disabled}
                aria-pressed={value[key] === amount}
                onClick={() => onChange({ ...value, [key]: amount })}
                className={cn(
                  "min-h-11 text-body font-semibold focus-visible:outline-2 focus-visible:outline-accent",
                  value[key] === amount ? "text-accent" : "text-text-2",
                )}
              >
                {amount}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {mode === "both" ? (
        <div className="grid grid-cols-2 gap-4">
          {(["min", "max"] as const).map((k) => (
            <div key={k} className="flex flex-col items-center gap-2">
              <AmountStepper
                size="small"
                label={t(k === "min" ? "groupForm.minLabel" : "groupForm.maxLabel")}
                amount={value[k]}
                currency={currency}
                disabled={disabled}
                onChange={(amount) => onChange({ ...value, [k]: amount })}
              />
              <p className="text-secondary text-text-2">
                {t(k === "min" ? "groupForm.minCaption" : "groupForm.maxCaption")}
              </p>
            </div>
          ))}
        </div>
      ) : null}

      {mode !== "none" ? (
        <div className="flex justify-center">
          <button
            type="button"
            disabled={disabled}
            aria-label={t("groupForm.currencyChip", { currency })}
            onClick={() => setPickingCurrency(true)}
            className="h-12 rounded-full bg-surface-2 px-5 text-body font-semibold text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40"
          >
            {currency} {currencySymbol(currency)}
          </button>
        </div>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="flex items-center gap-1 text-caption text-danger">
          <AlertCircle aria-hidden className="size-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}

      <Sheet open={pickingCurrency} onOpenChange={setPickingCurrency} title={t("groupForm.currencyTitle")}>
        <ul className="flex max-h-[60dvh] flex-col overflow-y-auto">
          {CURRENCIES.map((code) => (
            <li key={code}>
              <button
                type="button"
                aria-pressed={code === currency}
                onClick={() => {
                  onChange({ ...value, currency: code });
                  setPickingCurrency(false);
                }}
                className="flex min-h-12 w-full items-center gap-4 text-left text-body focus-visible:outline-2 focus-visible:outline-accent"
              >
                <span aria-hidden className="w-8 font-semibold text-text-2">
                  {currencySymbol(code)}
                </span>
                <span className={cn("flex-1", code === currency ? "font-semibold text-accent" : "text-text")}>
                  {currencyName(code)}
                </span>
                <span className="text-secondary text-text-2">{code}</span>
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
    </fieldset>
  );
}
