import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { t } from "@/lib/i18n";
import { PasswordStrength } from "./PasswordStrength";

vi.mock("@zxcvbn-ts/core", () => ({
  ZxcvbnFactory: class {
    check(password: string) {
      return { score: password.length > 12 ? 4 : 0 };
    }
  },
}));
vi.mock("@zxcvbn-ts/language-common", () => ({ adjacencyGraphs: {}, dictionary: {} }));
vi.mock("@zxcvbn-ts/language-en", () => ({ translations: {}, dictionary: {} }));

describe("PasswordStrength", () => {
  it("shows nothing for an empty password", () => {
    render(<PasswordStrength password="" />);
    expect(screen.queryByRole("meter")).toBeNull();
  });

  it("changes its label with the score", async () => {
    const { rerender } = render(<PasswordStrength password="abc" />);
    expect(await screen.findByText(t("password.strength0"))).toBeInTheDocument();
    rerender(<PasswordStrength password="a very long passphrase" />);
    expect(await screen.findByText(t("password.strength4"))).toBeInTheDocument();
    expect(screen.getByRole("meter")).toHaveAttribute("aria-valuenow", "4");
  });
});
