import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NavBar } from "./NavBar";

describe("NavBar", () => {
  it("renders a labelled back link, the large title and the trailing slot", () => {
    render(<NavBar title="Groups" back={{ href: "/home" }} trailing={<span>extra</span>} />);
    expect(screen.getByRole("link", { name: "Back" }).getAttribute("href")).toBe("/home");
    expect(screen.getByRole("heading", { level: 1, name: "Groups" })).toBeTruthy();
    expect(screen.getByText("extra")).toBeTruthy();
  });
});
