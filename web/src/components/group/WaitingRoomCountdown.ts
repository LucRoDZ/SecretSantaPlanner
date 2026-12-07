import { t } from "@/lib/i18n";

/** Whole days from today (local calendar day) to an ISO date (YYYY-MM-DD). Negative once passed. */
export function daysUntil(isoDate: string, now: Date = new Date()): number {
  const [y, m, d] = isoDate.split("-").map(Number);
  const target = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86_400_000);
}

/** "18 days to go", "Exchange today", or null without a date or once it has passed. */
export function countdownLabel(isoDate: string | null, now: Date = new Date()): string | null {
  if (!isoDate) return null;
  const days = daysUntil(isoDate, now);
  if (days < 0) return null;
  if (days === 0) return t("group.exchangeToday");
  return days === 1 ? t("group.daysToGoOne") : t("group.daysToGo", { count: days });
}
