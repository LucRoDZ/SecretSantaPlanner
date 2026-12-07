import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TextArea } from "./TextArea";

describe("TextArea", () => {
  it("links label, error and hint", () => {
    render(<TextArea label="Message" error="Too long" hint="Optional" />);
    const field = screen.getByLabelText("Message");
    expect(field).toHaveAttribute("aria-invalid", "true");
    const ids = field.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(document.getElementById(ids[0])).toHaveTextContent("Too long");
    expect(document.getElementById(ids[1])).toHaveTextContent("Optional");
  });

  it("shows the character count of a controlled value", () => {
    render(<TextArea label="Message" value="hello" maxLength={280} showCount onChange={() => {}} />);
    expect(screen.getByText("5/280")).toBeInTheDocument();
  });
});
