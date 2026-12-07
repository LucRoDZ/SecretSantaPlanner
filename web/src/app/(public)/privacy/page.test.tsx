import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n";
import PrivacyPage from "./page";

describe("PrivacyPage", () => {
  it("lists what is kept, says there is no email and how to delete", () => {
    render(<PrivacyPage />);
    expect(screen.getByRole("heading", { level: 1, name: t("privacy.title") })).toBeInTheDocument();
    expect(screen.getByText(t("privacy.noEmail"))).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: t("privacy.deleteTitle") })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: t("privacy.back") })).toHaveAttribute("href", "/");
  });
});
