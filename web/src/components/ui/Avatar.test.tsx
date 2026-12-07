import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, initialOf } from "./Avatar";

describe("Avatar", () => {
  it("shows the image with a descriptive alt", () => {
    render(<Avatar name="Ana" src="/a.png" />);
    expect(screen.getByRole("img", { name: "Ana's photo" })).toHaveAttribute("src", "/a.png");
  });

  it("falls back to the initial without src", () => {
    render(<Avatar name="ana" />);
    expect(screen.getByText("A")).toBeInTheDocument();
  });

  it("falls back to the initial when the image fails", () => {
    render(<Avatar name="Zoe" src="/broken.png" />);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByText("Z")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Zoe's photo" }).tagName).toBe("SPAN");
  });

  it("takes the first visible letter, digits and accents included", () => {
    expect(initialOf("  émile")).toBe("É");
    expect(initialOf("42nd")).toBe("4");
    expect(initialOf("")).toBe("?");
  });
});
