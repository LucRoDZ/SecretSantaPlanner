import { describe, expect, it } from "vitest";
import { authUrl, safeNext } from "@/lib/next-param";

describe("safeNext", () => {
  it("keeps same-site paths", () => {
    expect(safeNext("/join/abc123?x=1")).toBe("/join/abc123?x=1");
  });
  it.each([
    "//evil.com",
    "/\\evil.com",
    "/\t/evil.com",
    "/\n/evil.com",
    "https://evil.com",
    "javascript:alert(1)",
    "",
    null,
  ])(
    "refuses %s",
    (raw) => {
      expect(safeNext(raw)).toBe("/groups");
    },
  );
});

describe("authUrl", () => {
  it("carries next and the expired flag", () => {
    expect(authUrl("/login", "/groups/1", true)).toBe("/login?next=%2Fgroups%2F1&expired=1");
  });
  it("drops an unsafe next", () => {
    expect(authUrl("/register", "//evil.com")).toBe("/register");
  });
});
