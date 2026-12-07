import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { t } from "@/lib/i18n";
import HomePage from "./page";

describe("HomePage", () => {
  it("renders the headline as an h1 from the messages", () => {
    render(<HomePage />);
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1).toHaveTextContent(`${t("home.titleLine1")}${t("home.titleLine2")}`);
  });

  it("renders the lead from the messages", () => {
    render(<HomePage />);
    expect(screen.getByText(t("home.lead"))).toBeInTheDocument();
  });

  it("links to register and login", () => {
    render(<HomePage />);
    expect(screen.getByRole("link", { name: t("home.createAccount") })).toHaveAttribute(
      "href",
      "/register",
    );
    expect(screen.getByRole("link", { name: t("home.logIn") })).toHaveAttribute("href", "/login");
  });
});
