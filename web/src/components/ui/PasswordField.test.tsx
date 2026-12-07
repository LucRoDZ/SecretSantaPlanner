import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PasswordField } from "./PasswordField";

describe("PasswordField", () => {
  it("toggles the input type with the eye button", async () => {
    render(<PasswordField label="Password" />);
    const input = screen.getByLabelText("Password");
    expect(input).toHaveAttribute("type", "password");
    const eye = screen.getByRole("button", { name: "Show password" });
    expect(eye).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(eye);
    expect(input).toHaveAttribute("type", "text");
    expect(screen.getByRole("button", { name: "Hide password" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("renders the strength slot", () => {
    render(<PasswordField label="Password" strength={<p>meter</p>} />);
    expect(screen.getByText("meter")).toBeInTheDocument();
  });

  it("keeps room for the eye button and the caller's input classes", () => {
    render(<PasswordField label="Password" inputClassName="font-mono" />);
    const input = screen.getByLabelText("Password");
    expect(input.className).toContain("pr-12");
    expect(input.className).toContain("font-mono");
  });
});
