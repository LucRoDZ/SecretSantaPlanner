import type { components } from "./api-types";
import { t } from "./i18n";

export type Currency = components["schemas"]["GroupDetail"]["currency"];

/** Group currencies (D40), in the order of the picker. Amounts are whole units. */
export const CURRENCIES: readonly Currency[] = [
  "EUR",
  "USD",
  "GBP",
  "CHF",
  "CAD",
  "AUD",
  "JPY",
  "SEK",
  "NOK",
  "DKK",
  "PLN",
];

/** "€30", "$30", "¥3,000": the amount in whole units with the currency symbol. */
export function formatAmount(amount: number, currency: Currency): string {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(amount);
}

/** The currency symbol alone ("€", "$", "¥"), for the big amount picker. */
export function currencySymbol(currency: Currency): string {
  const part = new Intl.NumberFormat("en", { style: "currency", currency })
    .formatToParts(0)
    .find((p) => p.type === "currency");
  return part?.value ?? currency;
}

type Budgeted = { budget_min: number | null; budget_max: number | null; currency: Currency };

/** "€30 max", "€10 min", "€10–€30", or null without a budget. */
export function formatBudget({ budget_min: min, budget_max: max, currency }: Budgeted): string | null {
  if (min !== null && max !== null) return `${formatAmount(min, currency)}–${formatAmount(max, currency)}`;
  if (max !== null) return t("money.max", { amount: formatAmount(max, currency) });
  if (min !== null) return t("money.min", { amount: formatAmount(min, currency) });
  return null;
}
