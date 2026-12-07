import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Switch } from "./Switch";

describe("Switch", () => {
  it("is labelled and toggles with the keyboard", async () => {
    const onCheckedChange = vi.fn();
    render(<Switch label="Notify me" onCheckedChange={onCheckedChange} />);
    const sw = screen.getByRole("switch", { name: "Notify me" });
    expect(sw).toHaveAttribute("aria-checked", "false");
    await userEvent.tab();
    expect(sw).toHaveFocus();
    await userEvent.keyboard(" ");
    expect(onCheckedChange).toHaveBeenCalledWith(true);
    expect(sw).toHaveAttribute("aria-checked", "true");
  });

  it("toggles when the label is clicked", async () => {
    render(<Switch label="Notify me" />);
    await userEvent.click(screen.getByText("Notify me"));
    expect(screen.getByRole("switch")).toHaveAttribute("data-state", "checked");
  });
});
