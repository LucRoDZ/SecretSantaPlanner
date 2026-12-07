import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { TextField } from "./TextField";

describe("TextField", () => {
  it("links the label to the input and forwards the ref", async () => {
    const ref = createRef<HTMLInputElement>();
    render(<TextField ref={ref} label="Email" />);
    const input = screen.getByLabelText("Email");
    expect(ref.current).toBe(input);
    await userEvent.type(input, "a@b.c");
    expect(input).toHaveValue("a@b.c");
  });

  it("announces the error through aria-describedby", () => {
    render(<TextField label="Email" error="Not valid" hint="Hint text" />);
    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    const ids = input.getAttribute("aria-describedby")?.split(" ") ?? [];
    expect(ids).toHaveLength(2);
    expect(document.getElementById(ids[0])).toHaveTextContent("Not valid");
    expect(document.getElementById(ids[1])).toHaveTextContent("Hint text");
  });

  it("has no invalid state without error", () => {
    render(<TextField label="Email" />);
    expect(screen.getByLabelText("Email")).not.toHaveAttribute("aria-invalid");
  });
});
