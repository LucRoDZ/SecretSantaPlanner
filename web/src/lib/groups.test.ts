import { describe, expect, it } from "vitest";
import { formatExchangeDate, inviteUrl } from "./groups";

describe("groups helpers", () => {
  it("formats an exchange date without shifting the day", () => {
    expect(formatExchangeDate("2026-12-24")).toBe("Dec 24");
    expect(formatExchangeDate("2027-01-01")).toBe("Jan 1");
  });

  it("builds the invite link", () => {
    expect(inviteUrl("abc_DEF-1234", "https://santa.example")).toBe(
      "https://santa.example/join/abc_DEF-1234",
    );
  });
});
