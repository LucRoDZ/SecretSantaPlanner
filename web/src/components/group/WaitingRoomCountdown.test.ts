import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n";
import { countdownLabel, daysUntil } from "./WaitingRoomCountdown";

const now = new Date(2026, 11, 6, 23, 30);

describe("countdown", () => {
  it("counts whole calendar days, whatever the hour", () => {
    expect(daysUntil("2026-12-24", now)).toBe(18);
    expect(daysUntil("2026-12-24", new Date(2026, 11, 6, 0, 5))).toBe(18);
  });

  it("labels the days, the day before, the day itself", () => {
    expect(countdownLabel("2026-12-24", now)).toBe(t("group.daysToGo", { count: 18 }));
    expect(countdownLabel("2026-12-07", now)).toBe(t("group.daysToGoOne"));
    expect(countdownLabel("2026-12-06", now)).toBe(t("group.exchangeToday"));
  });

  it("says nothing without a date or once it has passed", () => {
    expect(countdownLabel(null, now)).toBeNull();
    expect(countdownLabel("2026-12-05", now)).toBeNull();
  });
});
