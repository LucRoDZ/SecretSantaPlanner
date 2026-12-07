import type { Currency } from "@/lib/money";

export const BUDGET_MIN = 1;
export const BUDGET_MAX = 100_000;
export const BUDGET_STEP = 5;

export type BudgetMode = "none" | "max" | "min" | "both";

export interface BudgetState {
  mode: BudgetMode;
  min: number;
  max: number;
  currency: Currency;
}

export const DEFAULT_BUDGET: BudgetState = { mode: "none", min: 10, max: 30, currency: "EUR" };

export function clampAmount(value: number): number {
  if (!Number.isFinite(value)) return BUDGET_MIN;
  return Math.min(BUDGET_MAX, Math.max(BUDGET_MIN, Math.round(value)));
}

/** Quick amounts; the yen has no cents, so the usual figures are a hundred times bigger. */
export function quickAmounts(currency: Currency): number[] {
  const scale = currency === "JPY" ? 100 : 1;
  return [10, 20, 30, 50].map((n) => n * scale);
}

/** The fields the API takes for a budget state. */
export function budgetPayload(state: BudgetState) {
  return {
    budget_min: state.mode === "min" || state.mode === "both" ? state.min : null,
    budget_max: state.mode === "max" || state.mode === "both" ? state.max : null,
    currency: state.currency,
  };
}

/** The state shown for a group's stored budget. */
export function budgetFromGroup(group: {
  budget_min?: number | null;
  budget_max?: number | null;
  currency?: Currency;
}): BudgetState {
  const min = group.budget_min ?? null;
  const max = group.budget_max ?? null;
  const mode: BudgetMode =
    min !== null && max !== null ? "both" : max !== null ? "max" : min !== null ? "min" : "none";
  return {
    mode,
    min: min ?? DEFAULT_BUDGET.min,
    max: max ?? DEFAULT_BUDGET.max,
    currency: group.currency ?? DEFAULT_BUDGET.currency,
  };
}

/** "Fri, Dec 25" for an ISO date (YYYY-MM-DD), which has no time zone. */
export function formatTileDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}
