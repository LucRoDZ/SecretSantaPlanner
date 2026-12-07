import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ThemePicker } from "./ThemePicker";

describe("ThemePicker", () => {
  it("is a radiogroup with three labelled options", async () => {
    const onChange = vi.fn();
    render(<ThemePicker value="red" onChange={onChange} />);
    expect(screen.getByRole("radiogroup", { name: "Theme" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByRole("radio", { name: "Christmas red" })).toBeChecked();
    await userEvent.click(screen.getByRole("radio", { name: "Graphite" }));
    expect(onChange).toHaveBeenCalledWith("graphite");
  });
});
