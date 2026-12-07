import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { NavBar } from "./NavBar";

describe("NavBar", () => {
  it("renders a labelled back link, the centered title and the actions slot", () => {
    render(<NavBar title="Groups" back={{ href: "/home" }} actions={<span>extra</span>} />);
    expect(screen.getByRole("link", { name: "Back" }).getAttribute("href")).toBe("/home");
    expect(screen.getByText("Groups")).toBeTruthy();
    expect(screen.getByText("extra")).toBeTruthy();
  });

  it("renders a back button when given onClick", async () => {
    const onClick = vi.fn();
    render(<NavBar back={{ onClick }} />);
    await userEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("puts the chevron in a white disc over a photo", () => {
    render(<NavBar overPhoto back={{ href: "/" }} />);
    expect(screen.getByRole("link", { name: "Back" })).toHaveClass("bg-white");
  });
});
