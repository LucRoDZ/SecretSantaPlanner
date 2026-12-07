import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GiftTag } from "./GiftTag";

describe("GiftTag", () => {
  it("wraps its content in a tag with cut corners", () => {
    render(<GiftTag>Inside</GiftTag>);
    expect(screen.getByText("Inside").style.clipPath).toContain(
      "polygon",
    );
  });

  it("only the large tag carries the shadow", () => {
    const { container, rerender } = render(<GiftTag>a</GiftTag>);
    expect(container.firstElementChild?.className).not.toContain("drop-shadow");
    rerender(<GiftTag size="large">a</GiftTag>);
    expect(container.firstElementChild?.className).toContain("drop-shadow");
  });
});
