import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./Badge";

describe("Badge", () => {
  it("renders children with the open variant by default", () => {
    render(<Badge>Label</Badge>);
    expect(screen.getByText("Label")).toHaveClass("bg-surface-2");
  });

  it("supports the drawn variant", () => {
    render(<Badge variant="drawn">Label</Badge>);
    expect(screen.getByText("Label")).toHaveClass("bg-accent", "text-on-accent");
  });
});
