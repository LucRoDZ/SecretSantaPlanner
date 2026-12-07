import { describe, expect, it } from "vitest";
import { currencySymbol, formatAmount, formatBudget } from "./money";

describe("money", () => {
  it("formats whole amounts with the currency symbol", () => {
    expect(formatAmount(30, "EUR")).toBe("€30");
    expect(formatAmount(30, "USD")).toBe("$30");
    expect(formatAmount(3000, "JPY")).toBe("¥3,000");
    expect(currencySymbol("GBP")).toBe("£");
  });

  it("describes each budget mode", () => {
    expect(formatBudget({ budget_min: null, budget_max: null, currency: "EUR" })).toBeNull();
    expect(formatBudget({ budget_min: null, budget_max: 30, currency: "EUR" })).toBe("€30 max");
    expect(formatBudget({ budget_min: 10, budget_max: null, currency: "USD" })).toBe("$10 min");
    expect(formatBudget({ budget_min: 10, budget_max: 30, currency: "EUR" })).toBe("€10–€30");
  });
});
