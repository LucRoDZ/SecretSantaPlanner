import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n";

describe("t", () => {
  it("returns the text for a known key", () => {
    expect(t("common.appName")).toBe("Santa Planner");
  });

  it("refuses an unknown key at type level", () => {
    // @ts-expect-error unknown key must not typecheck
    const value = t("common.missing");
    expect(value).toBeUndefined();
  });
});
