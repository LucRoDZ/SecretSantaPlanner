import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressBar } from "./ProgressBar";

describe("ProgressBar", () => {
  it("exposes progressbar aria attributes", () => {
    render(<ProgressBar value={3} max={4} label="Step" />);
    const bar = screen.getByRole("progressbar", { name: "Step" });
    expect(bar).toHaveAttribute("aria-valuenow", "3");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "4");
  });

  it("clamps out-of-range values", () => {
    render(<ProgressBar value={9} max={4} label="Step" />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "4");
  });
});
